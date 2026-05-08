import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Settings, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  Search, 
  Filter, 
  MoreVertical,
  Mail,
  User as UserIcon,
  Shield,
  Trash2,
  Plus,
  X,
  Save,
  Wrench,
  Star,
  Image as ImageIcon,
  Phone as PhoneIcon,
  Clock,
  Lock,
  Pencil,
  MessageSquare as MessageSquareIcon
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import { db } from '../lib/firebase';
import { collection, query, getDocs, updateDoc, doc, deleteDoc, addDoc, setDoc, where, onSnapshot } from 'firebase/firestore';

export default function AdminDashboard() {
  const { user, mechanics, bookings, removeBooking } = useUser();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusMessage, setStatusMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
  
  // Management Forms State
  const [isCreating, setIsCreating] = useState<'user' | 'mechanic' | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ id: string, username: string } | null>(null);
  const [resetPasswordUI, setResetPasswordUI] = useState<{ id: string, username: string } | null>(null);
  const [newPasswordValue, setNewPasswordValue] = useState('password123');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [editingUserUI, setEditingUserUI] = useState<any | null>(null);
  const [editForm, setEditForm] = useState({ username: '', email: '' });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    username: '',
    password: 'password123', // Default for easy testing
    role: 'user',
    rating: 4.5,
    specialty: 'Car',
    experience: '',
    image: '',
    phone: '',
    availability: 'available'
  });

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      username: '',
      password: 'password123',
      role: 'user',
      rating: 4.5,
      specialty: 'Car',
      experience: '',
      image: '',
      phone: '',
      availability: 'available'
    });
    setIsCreating(null);
  };

  const repairUsernameMapping = async () => {
    try {
      const usersRef = collection(db, 'users');
      const usersSnap = await getDocs(usersRef);
      let count = 0;
      
      for (const userDoc of usersSnap.docs) {
        const data = userDoc.data();
        if (data.username && data.email) {
          await setDoc(doc(db, 'username_map', data.username.toLowerCase()), {
            email: data.email,
            uid: userDoc.id
          });
          count++;
        }
      }
      if (count > 0) {
        setStatusMessage({ type: 'success', text: `Successfully synced ${count} usernames!` });
      } else {
        setStatusMessage({ type: 'success', text: 'No synchronization needed.' });
      }
    } catch (error) {
      console.error("Error repairing mapping:", error);
      setStatusMessage({ type: 'error', text: "Failed to repair mapping. Check permissions." });
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("AdminDashboard: Creating user...", formData);
    try {
      const userRef = doc(collection(db, 'users'));
      const uid = userRef.id;
      
      const userData = {
        id: uid,
        uid: uid,
        username: formData.username,
        email: formData.email,
        password: formData.password, // Store password for prototype login
        role: formData.role,
        createdAt: new Date().toISOString()
      };

      console.log("AdminDashboard: Writing to users collection...");
      try {
        await setDoc(userRef, userData);
      } catch (e: any) {
        console.error("AdminDashboard: Users setDoc failed:", e);
        throw new Error(`Users collection permission error: ${e.message}`);
      }

      console.log("AdminDashboard: Writing to username_map collection...");
      try {
        await setDoc(doc(db, 'username_map', formData.username.toLowerCase()), {
          email: formData.email,
          uid: uid
        });
      } catch (e: any) {
        console.error("AdminDashboard: username_map setDoc failed:", e);
        throw new Error(`Username map permission error: ${e.message}`);
      }

      // 3. If role is mechanic, also create a skeleton mechanic profile
      if (formData.role === 'mechanic') {
        console.log("AdminDashboard: Writing to mechanics collection...");
        try {
          await setDoc(doc(db, 'mechanics', uid), {
            name: formData.username,
            specialty: 'General',
            experience: 'New',
            phone: formData.phone,
            rating: 5,
            availability: 'available',
            email: formData.email,
            image: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=200&q=80',
            distance: 'Recently Joined'
          });
        } catch (e: any) {
          console.error("AdminDashboard: mechanics setDoc failed:", e);
          throw new Error(`Mechanics collection permission error: ${e.message}`);
        }
      }

      console.log("AdminDashboard: User created successfully with UID:", uid);
      setStatusMessage({ type: 'success', text: 'User created successfully!' });
      resetForm();
    } catch (error: any) {
      console.error("Error creating user:", error);
      setStatusMessage({ type: 'error', text: `Failed to create user: ${error.message}` });
    }
  };

  const handleCreateMechanic = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("AdminDashboard: Creating mechanic...", formData);
    try {
      const mechanicRef = doc(collection(db, 'mechanics'));
      const id = mechanicRef.id;
      const email = formData.email || `${formData.name.toLowerCase().replace(/\s/g, '')}@helpra.com`;
      const username = formData.name.replace(/\s/g, '').toLowerCase();

      const mechanicData = {
        id: id,
        name: formData.name,
        rating: Number(formData.rating),
        specialty: formData.specialty,
        experience: formData.experience,
        image: formData.image,
        phone: formData.phone,
        availability: formData.availability,
        email: email,
        distance: 'Recently Joined'
      };

      console.log("AdminDashboard: Writing to mechanics collection...");
      try {
        await setDoc(mechanicRef, mechanicData);
      } catch (e: any) {
        console.error("AdminDashboard: Mechanics setDoc failed:", e);
        throw new Error(`Mechanics collection permission error: ${e.message}`);
      }
      
      // Also create a user record for this mechanic so they exist in user management
      console.log("AdminDashboard: Writing to users collection...");
      try {
        await setDoc(doc(db, 'users', id), {
          id: id,
          uid: id,
          username: username,
          email: email,
          role: 'mechanic',
          createdAt: new Date().toISOString()
        });
      } catch (e: any) {
        console.error("AdminDashboard: Users setDoc failed:", e);
        throw new Error(`Users collection permission error: ${e.message}`);
      }
      
      // Also mapping
      console.log("AdminDashboard: Writing to username_map collection...");
      try {
        await setDoc(doc(db, 'username_map', username), {
          email: email,
          uid: id
        });
      } catch (e: any) {
        console.error("AdminDashboard: username_map setDoc failed:", e);
        throw new Error(`Username map permission error: ${e.message}`);
      }

      console.log("AdminDashboard: Mechanic created successfully with ID:", id);
      setStatusMessage({ type: 'success', text: 'Mechanic created successfully!' });
      resetForm();
    } catch (error: any) {
      console.error("Error creating mechanic:", error);
      setStatusMessage({ type: 'error', text: `Failed to create mechanic: ${error.message}` });
    }
  };

  const handleDeleteUser = async (id: string, username: string) => {
    try {
      console.log(`AdminDashboard: Deleting user ${id}...`);
      
      // 1. Delete from users collection
      await deleteDoc(doc(db, 'users', id));
      
      // 2. Delete from username_map (to allow username reuse)
      try {
        const usernameSnap = await getDocs(query(collection(db, 'username_map'), where('uid', '==', id)));
        for (const d of usernameSnap.docs) {
          await deleteDoc(doc(db, 'username_map', d.id));
        }
      } catch (e) {
        console.warn("Could not delete from username_map:", e);
      }

      // 3. Delete from mechanics collection (in case they were a mechanic)
      try {
        await deleteDoc(doc(db, 'mechanics', id));
      } catch (e) {
        console.warn("Could not delete from mechanics:", e);
      }

      // Note: onSnapshot will handle UI update automatically
      setStatusMessage({ type: 'success', text: `User ${username} and associated data deleted successfully` });
      console.log(`AdminDashboard: User ${username} deleted.`);
      setConfirmDelete(null);
    } catch (error: any) {
      console.error("Error deleting user:", error);
      setStatusMessage({ type: 'error', text: `Failed to delete: ${error.message}` });
      setConfirmDelete(null);
    }
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUserUI) return;

    try {
      const userRef = doc(db, 'users', editingUserUI.id);
      const oldUsername = editingUserUI.username;
      const newUsername = editForm.username;
      const newEmail = editForm.email;

      // 1. Update users collection
      await updateDoc(userRef, {
        username: newUsername,
        email: newEmail
      });

      // 2. If username changed, update username_map
      if (oldUsername !== newUsername) {
        // Delete old mapping
        try {
          await deleteDoc(doc(db, 'username_map', oldUsername.toLowerCase()));
        } catch (e) {
          console.warn("Could not delete old username map - might not exist");
        }
        
        // Create new mapping
        await setDoc(doc(db, 'username_map', newUsername.toLowerCase()), {
          email: newEmail,
          uid: editingUserUI.id
        });
      } else if (editingUserUI.email !== newEmail) {
        // If only email changed, update existing mapping
        await updateDoc(doc(db, 'username_map', oldUsername.toLowerCase()), {
          email: newEmail
        });
      }

      // 3. If mechanic, update mechanics collection too
      if (editingUserUI.role === 'mechanic') {
        const mechRef = doc(db, 'mechanics', editingUserUI.id);
        await updateDoc(mechRef, {
          name: newUsername,
          email: newEmail
        });
      }

      setStatusMessage({ type: 'success', text: 'User updated successfully!' });
      setEditingUserUI(null);
      setActiveMenuId(null);
    } catch (error: any) {
      console.error("Error updating user:", error);
      setStatusMessage({ type: 'error', text: `Failed to update: ${error.message}` });
    }
  };

  const handleResetPassword = async () => {
    if (!resetPasswordUI) return;
    
    try {
      await updateDoc(doc(db, 'users', resetPasswordUI.id), { password: newPasswordValue });
      setStatusMessage({ type: 'success', text: `Password updated for ${resetPasswordUI.username}` });
      setResetPasswordUI(null);
      setNewPasswordValue('password123');
    } catch (error: any) {
      console.error("Error resetting password:", error);
      setStatusMessage({ type: 'error', text: `Failed to reset password: ${error.message}` });
    }
  };

  React.useEffect(() => {
    if (user?.role !== 'admin') return;

    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setUsers(usersList);
      setLoading(false);
    }, (error) => {
      console.error("Error listening to users:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-4">
        <AlertCircle size={48} className="text-red-500 mb-4" />
        <h2 className="text-2xl font-black text-dark-text mb-2">Access Denied</h2>
        <p className="text-secondary-text font-medium">You do not have permission to view this page.</p>
      </div>
    );
  }

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.email?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         u.username?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="min-h-screen py-16 px-4 md:px-8 bg-background page-transition">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
                <Shield size={24} />
              </div>
              <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">System Controller</span>
            </div>
            <h1 className="text-5xl font-black text-dark-text tracking-tight mb-2">Admin Dashboard</h1>
            <p className="text-secondary-text font-medium">Managing the Helpra ecosystem</p>
          </div>
          
          <div className="flex bg-white shadow-sm p-1 rounded-2xl overflow-x-auto max-w-full">
            {['overview', 'users', 'bookings', 'management'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                  activeTab === tab 
                    ? 'bg-dark-text text-white shadow-lg' 
                    : 'text-secondary-text hover:bg-gray-50'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </header>

        {statusMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-6 p-4 rounded-2xl flex items-center justify-between ${
              statusMessage.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
            }`}
          >
            <p className="font-bold">{statusMessage.text}</p>
            <button onClick={() => setStatusMessage(null)}>
              <X size={18} />
            </button>
          </motion.div>
        )}

        <AnimatePresence>
          {confirmDelete && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-text/20 backdrop-blur-sm">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl neumorphic-card"
              >
                <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-6">
                  <Trash2 size={32} />
                </div>
                <h3 className="text-2xl font-black text-dark-text mb-2">Delete User?</h3>
                <p className="text-secondary-text font-medium mb-8">
                  Are you sure you want to permanently delete <span className="text-dark-text font-bold">"{confirmDelete.username}"</span>? 
                  This action cannot be undone.
                </p>
                <div className="flex gap-4">
                  <button 
                    onClick={() => setConfirmDelete(null)}
                    className="flex-1 py-4 bg-gray-100 text-secondary-text rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => handleDeleteUser(confirmDelete.id, confirmDelete.username)}
                    className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-red-500/20 hover:scale-[1.02] active:scale-95 transition-all"
                  >
                    Delete Now
                  </button>
                </div>
              </motion.div>
            </div>
          )}

          {resetPasswordUI && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-text/20 backdrop-blur-sm">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl neumorphic-card"
              >
                <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6">
                  <Lock size={32} />
                </div>
                <h3 className="text-2xl font-black text-dark-text mb-2">Set Password</h3>
                <p className="text-secondary-text font-medium mb-6">
                  Update password for <span className="text-dark-text font-bold">{resetPasswordUI.username}</span>.
                </p>
                <div className="space-y-4 mb-8">
                  <div className="relative">
                    <Shield className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                      type="text"
                      className="w-full pl-14 pr-6 py-4 bg-gray-50 rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-primary/5 transition-all shadow-inner"
                      value={newPasswordValue}
                      onChange={(e) => setNewPasswordValue(e.target.value)}
                      placeholder="New password"
                    />
                  </div>
                </div>
                <div className="flex gap-4">
                  <button 
                    onClick={() => {
                      setResetPasswordUI(null);
                      setNewPasswordValue('password123');
                    }}
                    className="flex-1 py-4 bg-gray-100 text-secondary-text rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleResetPassword}
                    className="flex-1 py-4 bg-dark-text text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg hover:scale-[1.02] active:scale-95 transition-all"
                  >
                    Update
                  </button>
                </div>
              </motion.div>
            </div>
          )}

          {editingUserUI && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-text/20 backdrop-blur-sm">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl neumorphic-card"
              >
                <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6">
                  <Pencil size={32} />
                </div>
                <h3 className="text-2xl font-black text-dark-text mb-2">Edit User</h3>
                <p className="text-secondary-text font-medium mb-6">
                  Update credentials for <span className="text-dark-text font-bold">{editingUserUI.username}</span>.
                </p>
                
                <form onSubmit={handleUpdateUser} className="space-y-4 mb-8">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-4">Username</label>
                    <div className="relative">
                      <UserIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input 
                        type="text"
                        required
                        className="w-full pl-14 pr-6 py-4 bg-gray-50 rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-primary/5 transition-all shadow-inner"
                        value={editForm.username}
                        onChange={(e) => setEditForm({...editForm, username: e.target.value})}
                        placeholder="Username"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-4">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input 
                        type="email"
                        required
                        className="w-full pl-14 pr-6 py-4 bg-gray-50 rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-primary/5 transition-all shadow-inner"
                        value={editForm.email}
                        onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                        placeholder="Email"
                      />
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button 
                      type="button"
                      onClick={() => setEditingUserUI(null)}
                      className="flex-1 py-4 bg-gray-100 text-secondary-text rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-gray-200 transition-all"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 py-4 bg-dark-text text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg hover:scale-[1.02] active:scale-95 transition-all"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                  { label: 'Total Users', value: users.length, icon: <Users />, color: 'primary' },
                  { label: 'Active Mechanics', value: mechanics.length, icon: <Settings />, color: 'secondary' },
                  { label: 'Total Bookings', value: bookings.length, icon: <TrendingUp />, color: 'primary' },
                  { label: 'System Health', value: '100%', icon: <CheckCircle2 />, color: 'green-500' },
                ].map((stat, i) => (
                  <div key={i} className="neumorphic-card p-8 flex flex-col items-center text-center group cursor-default">
                    <div className={`w-14 h-14 bg-${stat.color === 'green-500' ? 'green-50' : stat.color + '/10'} rounded-2xl flex items-center justify-center text-${stat.color === 'green-500' ? 'green-500' : stat.color} mb-6 group-hover:scale-110 transition-transform`}>
                      {stat.icon}
                    </div>
                    <p className="text-[10px] text-secondary-text font-black uppercase tracking-widest mb-2">{stat.label}</p>
                    <p className="text-3xl font-black text-dark-text tracking-tight">{stat.value}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="neumorphic-card p-8">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-black text-dark-text">Recent Bookings</h3>
                  </div>
                  <div className="space-y-4">
                    {bookings.slice(0, 5).map((booking) => (
                      <div key={booking.id} className="p-4 bg-white/50 rounded-2xl flex items-center justify-between border border-gray-100/50">
                        <div className="flex items-center gap-4">
                          <img src={booking.mechanic.image} alt="" className="w-10 h-10 rounded-xl object-cover" />
                          <div>
                            <p className="text-sm font-bold text-dark-text">{booking.problem}</p>
                            <p className="text-[10px] text-secondary-text font-medium">{booking.userEmail}</p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${
                          booking.status === 'completed' ? 'bg-green-100 text-green-600' : 
                          booking.status === 'cancelled' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                        }`}>
                          {booking.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="neumorphic-card p-8">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-black text-dark-text">Available Mechanics</h3>
                  </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {mechanics.map((mechanic) => (
                        <div key={mechanic.id} className="p-4 bg-white/50 rounded-2xl flex flex-col items-center text-center border border-gray-100/50 group">
                          <img src={mechanic.image} alt="" className="w-12 h-12 rounded-2xl object-cover mb-3 shadow-sm group-hover:scale-105 transition-transform" />
                          <p className="text-xs font-bold text-dark-text mb-1 truncate w-full">{mechanic.name}</p>
                          <p className="text-[10px] text-secondary-text font-medium mb-3">{mechanic.specialty}</p>
                          <div className="flex gap-2 w-full">
                            <button 
                              onClick={() => window.location.href = `tel:${mechanic.phone}`}
                              className="flex-1 p-2 bg-white rounded-xl shadow-sm text-primary hover:bg-primary/5 transition-colors flex justify-center"
                              title="Call"
                            >
                              <PhoneIcon size={12} />
                            </button>
                            <button 
                              onClick={() => {
                                const cleanPhone = mechanic.phone.replace(/\D/g, '');
                                window.open(`https://wa.me/${cleanPhone}`, '_blank');
                              }}
                              className="flex-1 p-2 bg-white rounded-xl shadow-sm text-primary hover:bg-primary/5 transition-colors flex justify-center"
                              title="Chat"
                            >
                              <MessageSquareIcon size={12} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'users' && (
            <motion.div
              key="users"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="neumorphic-card overflow-hidden"
            >
              <div className="p-8 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  <div>
                    <h3 className="text-2xl font-black text-dark-text">User Management</h3>
                    <p className="text-sm text-secondary-text font-medium">Review and manage platform users</p>
                  </div>

                  <div className="flex bg-gray-100 p-1 rounded-2xl">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'user', label: 'Users' },
                      { id: 'mechanic', label: 'Mechanics' },
                      { id: 'admin', label: 'Admins' }
                    ].map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setRoleFilter(f.id)}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                          roleFilter === f.id 
                            ? 'bg-white text-primary shadow-sm' 
                            : 'text-secondary-text hover:text-dark-text'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
                  <input 
                    type="text" 
                    placeholder="Search users..."
                    className="pl-12 pr-6 py-3 bg-gray-50 rounded-2xl border-none outline-none font-bold text-sm min-w-[300px] focus:ring-4 focus:ring-primary/5 shadow-inner"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="px-8 py-5 text-[10px] font-black text-secondary-text uppercase tracking-widest">User</th>
                      <th className="px-8 py-5 text-[10px] font-black text-secondary-text uppercase tracking-widest">Role</th>
                      <th className="px-8 py-5 text-[10px] font-black text-secondary-text uppercase tracking-widest">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary font-black uppercase">
                              {u.username?.[0] || <UserIcon size={18} />}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-dark-text">{u.username}</p>
                              <div className="flex items-center gap-1 text-[10px] text-secondary-text">
                                <Mail size={10} /> {u.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                            u.role === 'admin' ? 'bg-purple-100 text-purple-600' :
                            u.role === 'mechanic' ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-2 relative">
                             <button 
                               onClick={() => setResetPasswordUI({ id: u.id, username: u.username })}
                               className="p-2 text-gray-400 hover:text-primary hover:bg-white rounded-xl shadow-sm transition-all"
                               title="Set Password"
                             >
                               <Lock size={18} />
                             </button>

                             <div className="relative">
                               <button 
                                 onClick={() => setActiveMenuId(activeMenuId === u.id ? null : u.id)}
                                 className={`p-2 rounded-xl transition-all ${activeMenuId === u.id ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:text-primary hover:bg-white shadow-sm'}`}
                               >
                                 <MoreVertical size={18} />
                               </button>

                               <AnimatePresence>
                                 {activeMenuId === u.id && (
                                   <>
                                     <div 
                                       className="fixed inset-0 z-[60]"
                                       onClick={() => setActiveMenuId(null)}
                                     />
                                     <motion.div 
                                       initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                       animate={{ opacity: 1, scale: 1, y: 0 }}
                                       exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                       className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-gray-100 p-2 z-[70] origin-top-right"
                                     >
                                       <button 
                                          onClick={() => {
                                            setEditingUserUI(u);
                                            setEditForm({ username: u.username || '', email: u.email || '' });
                                          }}
                                          className="w-full flex items-center gap-3 px-4 py-3 text-xs font-black uppercase tracking-widest text-secondary-text hover:text-primary hover:bg-primary/5 rounded-xl transition-all"
                                       >
                                         <Pencil size={14} /> Edit Profile
                                       </button>
                                       <button 
                                          onClick={() => {
                                            setResetPasswordUI({ id: u.id, username: u.username });
                                            setActiveMenuId(null);
                                          }}
                                          className="w-full flex items-center gap-3 px-4 py-3 text-xs font-black uppercase tracking-widest text-secondary-text hover:text-primary hover:bg-primary/5 rounded-xl transition-all"
                                       >
                                         <Lock size={14} /> Reset Password
                                       </button>
                                       {u.email !== user.email && (
                                         <button 
                                           onClick={() => {
                                             setConfirmDelete({ id: u.id, username: u.username });
                                             setActiveMenuId(null);
                                           }}
                                           className="w-full flex items-center gap-3 px-4 py-3 text-xs font-black uppercase tracking-widest text-red-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                         >
                                           <Trash2 size={14} /> Delete User
                                         </button>
                                       )}
                                     </motion.div>
                                   </>
                                 )}
                               </AnimatePresence>
                             </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {filteredUsers.length === 0 && (
                <div className="p-20 text-center">
                  <p className="text-secondary-text font-bold italic">No users found matching your search</p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'bookings' && (
            <motion.div
              key="bookings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-black text-dark-text tracking-tight">System Bookings</h3>
                <div className="flex gap-4">
                   <button className="flex items-center gap-2 px-5 py-2.5 bg-white shadow-sm rounded-xl text-xs font-black uppercase tracking-widest text-secondary-text hover:text-dark-text transition-colors">
                     <Filter size={14} /> Filter
                   </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {bookings.map((booking) => (
                  <div key={booking.id} className="neumorphic-card p-6 flex flex-col gap-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img src={booking.mechanic.image} alt="" className="w-12 h-12 rounded-2xl object-cover" />
                        <div>
                          <p className="text-xs font-black text-dark-text">{booking.mechanic.name}</p>
                          <p className="text-[10px] text-secondary-text font-medium">{new Date(booking.timestamp).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${
                        booking.status === 'completed' ? 'bg-green-100 text-green-600' : 
                        booking.status === 'cancelled' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                      }`}>
                        {booking.status}
                      </span>
                    </div>
                    
                    <div className="p-4 bg-gray-50 rounded-2xl">
                      <p className="text-[10px] font-black text-secondary-text uppercase tracking-widest mb-1">Issue Reported</p>
                      <p className="text-sm font-bold text-dark-text">{booking.problem}</p>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                       <div className="flex items-center gap-2">
                         <div className="w-6 h-6 bg-primary/10 rounded-md flex items-center justify-center text-primary">
                            <UserIcon size={12} />
                         </div>
                         <p className="text-[10px] font-bold text-secondary-text truncate max-w-[120px]">{booking.userEmail}</p>
                       </div>
                       <div className="flex items-center gap-2">
                         <button 
                           onClick={() => window.location.href = `tel:${booking.mechanic.phone}`}
                           className="w-8 h-8 flex items-center justify-center text-primary hover:bg-primary/5 rounded-lg transition-all"
                           title="Call Mechanic"
                         >
                           <PhoneIcon size={16} />
                         </button>
                         <button 
                           onClick={() => {
                             const cleanPhone = booking.mechanic.phone.replace(/\D/g, '');
                             window.open(`https://wa.me/${cleanPhone}`, '_blank');
                           }}
                           className="w-8 h-8 flex items-center justify-center text-primary hover:bg-primary/5 rounded-lg transition-all"
                           title="Chat with Mechanic"
                         >
                           <MessageSquareIcon size={16} />
                         </button>
                         <button className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline ml-2">Details</button>
                         {booking.status !== 'cancelled' && booking.status !== 'completed' && (
                           <button 
                             onClick={async () => {
                               try {
                                 await removeBooking(booking.id);
                                 setStatusMessage({ type: 'success', text: 'Booking cancelled' });
                               } catch (e) {
                                 console.error(e);
                                 setStatusMessage({ type: 'error', text: 'Failed to cancel' });
                               }
                             }}
                             className="w-8 h-8 flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                             title="Cancel Booking"
                           >
                             <X size={16} />
                           </button>
                         )}
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'management' && (
            <motion.div
              key="management"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="flex flex-col md:flex-row gap-6">
                <button 
                  onClick={() => setIsCreating('user')}
                  className={`flex-1 p-8 rounded-[2.5rem] border-2 transition-all text-left group ${
                    isCreating === 'user' ? 'border-primary bg-primary/5' : 'border-dashed border-gray-200 hover:border-primary/50 bg-white'
                  }`}
                >
                  <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                    <UserIcon size={28} />
                  </div>
                  <h3 className="text-xl font-black text-dark-text mb-2">Create User</h3>
                  <p className="text-sm text-secondary-text font-medium">Add a new customer to the platform</p>
                </button>

                <button 
                  onClick={() => setIsCreating('mechanic')}
                  className={`flex-1 p-8 rounded-[2.5rem] border-2 transition-all text-left group ${
                    isCreating === 'mechanic' ? 'border-secondary bg-secondary/5' : 'border-dashed border-gray-200 hover:border-secondary/50 bg-white'
                  }`}
                >
                  <div className="w-14 h-14 bg-secondary/10 rounded-2xl flex items-center justify-center text-secondary mb-6 group-hover:scale-110 transition-transform">
                    <Wrench size={28} />
                  </div>
                  <h3 className="text-xl font-black text-dark-text mb-2">Create Mechanic</h3>
                  <p className="text-sm text-secondary-text font-medium">Onboard a service professional</p>
                </button>

                <button 
                  onClick={repairUsernameMapping}
                  className="flex-1 p-8 rounded-[2.5rem] border-2 border-dashed border-gray-200 transition-all text-left group hover:border-dark-text/50 bg-white"
                >
                  <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center text-dark-text mb-6 group-hover:scale-110 transition-transform">
                    <Shield size={28} />
                  </div>
                  <h3 className="text-xl font-black text-dark-text mb-2">Sync Usernames</h3>
                  <p className="text-sm text-secondary-text font-medium">Repair login mappings for existing users</p>
                </button>
              </div>

              {isCreating === 'user' && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="neumorphic-card p-8 md:p-12 relative overflow-hidden"
                >
                  <button onClick={resetForm} className="absolute top-8 right-8 p-3 text-secondary-text hover:text-dark-text hover:bg-gray-100 rounded-2xl transition-all">
                    <X size={20} />
                  </button>
                  
                  <div className="mb-10">
                    <h3 className="text-3xl font-black text-dark-text tracking-tight mb-2">New User Profile</h3>
                    <p className="text-secondary-text font-medium text-lg">Enter basic identity details</p>
                  </div>

                      <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                           <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-1">Username</label>
                           <div className="relative">
                              <UserIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                              <input 
                                type="text" 
                                required
                                className="w-full pl-14 pr-6 py-4 bg-gray-50 rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-primary/5 transition-all shadow-inner"
                                placeholder="johndoe"
                                value={formData.username}
                                onChange={(e) => setFormData({...formData, username: e.target.value})}
                              />
                           </div>
                        </div>

                        <div className="space-y-2">
                           <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-1">Email Address</label>
                           <div className="relative">
                              <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                              <input 
                                type="email" 
                                required
                                className="w-full pl-14 pr-6 py-4 bg-gray-50 rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-primary/5 transition-all shadow-inner"
                                placeholder="john@example.com"
                                value={formData.email}
                                onChange={(e) => setFormData({...formData, email: e.target.value})}
                              />
                           </div>
                        </div>

                        <div className="space-y-2">
                           <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-1">Password</label>
                           <div className="relative">
                              <Shield className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                              <input 
                                type="text" 
                                required
                                className="w-full pl-14 pr-6 py-4 bg-gray-50 rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-primary/5 transition-all shadow-inner"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({...formData, password: e.target.value})}
                              />
                           </div>
                        </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-1">Phone Number</label>
                       <div className="relative">
                          <PhoneIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                          <input 
                            type="tel" 
                            className="w-full pl-14 pr-6 py-4 bg-gray-50 rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-primary/5 transition-all shadow-inner"
                            placeholder="1234567890"
                            value={formData.phone}
                            onChange={(e) => setFormData({...formData, phone: e.target.value})}
                          />
                       </div>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-1">Account Role</label>
                       <select 
                          className="w-full px-6 py-4 bg-gray-50 rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-primary/5 transition-all shadow-inner appearance-none"
                          value={formData.role}
                          onChange={(e) => setFormData({...formData, role: e.target.value})}
                       >
                          <option value="user">Standard User</option>
                          <option value="mechanic">Mechanic</option>
                          <option value="admin">Administrator</option>
                       </select>
                    </div>

                    <div className="md:col-span-2 pt-4">
                      <button 
                        type="submit"
                        className="w-full md:w-auto px-12 py-5 bg-dark-text text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
                      >
                        <Save size={18} /> Save User Account
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}

              {isCreating === 'mechanic' && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="neumorphic-card p-8 md:p-12 relative overflow-hidden"
                >
                  <button onClick={resetForm} className="absolute top-8 right-8 p-3 text-secondary-text hover:text-dark-text hover:bg-gray-100 rounded-2xl transition-all">
                    <X size={20} />
                  </button>
                  
                  <div className="mb-10">
                    <h3 className="text-3xl font-black text-dark-text tracking-tight mb-2">Onboard Mechanic</h3>
                    <p className="text-secondary-text font-medium text-lg">Define professional service details</p>
                  </div>

                  <form onSubmit={handleCreateMechanic} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-1">Garage / Mechanic Name</label>
                       <div className="relative">
                          <Wrench className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                          <input 
                            type="text" 
                            required
                            className="w-full pl-14 pr-6 py-4 bg-gray-50 rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-secondary/5 transition-all shadow-inner"
                            placeholder="Sharma Auto Garage"
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                          />
                       </div>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-1">Star Rating (0-5)</label>
                       <div className="relative">
                          <Star className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                          <input 
                            type="number" 
                            step="0.1"
                            min="0"
                            max="5"
                            required
                            className="w-full pl-14 pr-6 py-4 bg-gray-50 rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-secondary/5 transition-all shadow-inner"
                            placeholder="4.7"
                            value={formData.rating}
                            onChange={(e) => setFormData({...formData, rating: Number(e.target.value)})}
                          />
                       </div>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-1">Expertise / Specialty</label>
                       <select 
                          className="w-full px-6 py-4 bg-gray-50 rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-secondary/5 transition-all shadow-inner appearance-none"
                          value={formData.specialty}
                          onChange={(e) => setFormData({...formData, specialty: e.target.value})}
                       >
                          <option value="Car">Car Specialist</option>
                          <option value="Bike">Bike Specialist</option>
                          <option value="General">General Mechanic</option>
                       </select>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-1">Years of Experience</label>
                       <div className="relative">
                          <Clock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                          <input 
                            type="text" 
                            required
                            className="w-full pl-14 pr-6 py-4 bg-gray-50 rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-secondary/5 transition-all shadow-inner"
                            placeholder="12 years"
                            value={formData.experience}
                            onChange={(e) => setFormData({...formData, experience: e.target.value})}
                          />
                       </div>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-1">Contact Number</label>
                       <div className="relative">
                          <PhoneIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                          <input 
                            type="tel" 
                            required
                            className="w-full pl-14 pr-6 py-4 bg-gray-50 rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-secondary/5 transition-all shadow-inner"
                            placeholder="+91 98100 00101"
                            value={formData.phone}
                            onChange={(e) => setFormData({...formData, phone: e.target.value})}
                          />
                       </div>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-1">Profile Photo (URL)</label>
                       <div className="relative">
                          <ImageIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                          <input 
                            type="url" 
                            required
                            className="w-full pl-14 pr-6 py-4 bg-gray-50 rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-secondary/5 transition-all shadow-inner"
                            placeholder="https://..."
                            value={formData.image}
                            onChange={(e) => setFormData({...formData, image: e.target.value})}
                          />
                       </div>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-1">Initial Availability</label>
                       <select 
                          className="w-full px-6 py-4 bg-gray-50 rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-secondary/5 transition-all shadow-inner appearance-none"
                          value={formData.availability}
                          onChange={(e) => setFormData({...formData, availability: e.target.value})}
                       >
                          <option value="available">Available Now</option>
                          <option value="busy">Busy / On-Call</option>
                          <option value="unavailable">Offline</option>
                       </select>
                    </div>

                    <div className="md:col-span-2 pt-4">
                      <button 
                        type="submit"
                        className="w-full md:w-auto px-12 py-5 bg-secondary text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 shadow-xl shadow-secondary/20 hover:scale-[1.02] active:scale-95 transition-all"
                      >
                        <Save size={18} /> Register Mechanic
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
