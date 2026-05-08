import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Phone, 
  AlertCircle, 
  Wrench, 
  Calendar,
  MessageSquare,
  MoreVertical,
  Navigation,
  Check,
  X,
  User,
  Briefcase,
  Camera,
  Save,
  Edit2
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import { db } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import Toast from '../components/Toast';
import LeafletMapComponent from '../components/LeafletMapComponent';

export default function MechanicDashboard() {
  const { user, bookings, mechanics } = useUser();
  const [activeTab, setActiveTab] = useState('incoming');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [trackingBookingId, setTrackingBookingId] = useState<string | null>(null);

  // Profile Form State
  const mechanicProfile = mechanics.find(m => m.id === user?.uid);
  const [profileForm, setProfileForm] = useState({
    avatar: mechanicProfile?.image || (mechanicProfile as any)?.avatar || '',
    experience: mechanicProfile?.experience || '',
    specialty: mechanicProfile?.specialty || 'General',
    phone: mechanicProfile?.phone || '',
    lat: mechanicProfile?.lat || 0,
    lng: mechanicProfile?.lng || 0
  });

  // Sync form when mechanicProfile loads
  useEffect(() => {
    if (mechanicProfile && !isEditingProfile) {
      setProfileForm({
        avatar: mechanicProfile.image || (mechanicProfile as any).avatar || '',
        experience: mechanicProfile.experience || '',
        specialty: mechanicProfile.specialty || 'General',
        phone: mechanicProfile.phone || '',
        lat: mechanicProfile.lat || 0,
        lng: mechanicProfile.lng || 0
      });
    }
  }, [mechanicProfile, isEditingProfile]);

  if (!user || user.role !== 'mechanic') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-4">
        <AlertCircle size={48} className="text-red-500 mb-4" />
        <h2 className="text-2xl font-black text-dark-text mb-2">Access Denied</h2>
        <p className="text-secondary-text font-medium">You must be logged in as a mechanic to view this page.</p>
      </div>
    );
  }

  const handleUpdateStatus = async (bookingId: string, status: string) => {
    try {
      const bookingRef = doc(db, 'bookings', bookingId);
      await updateDoc(bookingRef, { status });
      setToastMessage(`Booking ${status} successfully!`);
      setShowToast(true);
    } catch (error) {
      console.error("Error updating booking status:", error);
    }
  };

  const handleToggleAvailability = async () => {
    if (!user || !mechanicProfile) return;
    
    const newStatus = mechanicProfile.availability === 'available' ? 'offline' : 'available';
    
    try {
      const mechanicRef = doc(db, 'mechanics', user.uid);
      await updateDoc(mechanicRef, { availability: newStatus });
      setToastMessage(`You are now ${newStatus === 'available' ? 'ONLINE' : 'OFFLINE'}`);
      setShowToast(true);
    } catch (error: any) {
      console.error("Error updating availability:", error);
      setToastMessage(`Failed to update status: ${error.message}`);
      setShowToast(true);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSaving(true);
    try {
      const mechanicRef = doc(db, 'mechanics', user.uid);
      await updateDoc(mechanicRef, {
        avatar: profileForm.avatar,
        image: profileForm.avatar, // keep legacy field for safety
        experience: profileForm.experience,
        specialty: profileForm.specialty,
        phone: profileForm.phone,
        lat: profileForm.lat,
        lng: profileForm.lng
      });
      setToastMessage("Profile updated successfully!");
      setShowToast(true);
      setIsEditingProfile(false);
    } catch (error: any) {
      console.error("Error updating profile:", error);
      setToastMessage(`Update failed: ${error.message}`);
      setShowToast(true);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateCurrentLocation = () => {
    if (!navigator.geolocation) {
      setToastMessage("Geolocation is not supported by your browser");
      setShowToast(true);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setProfileForm({
          ...profileForm,
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setToastMessage("Location captured! Please save your changes.");
        setShowToast(true);
      },
      (error) => {
        setToastMessage(`Error getting location: ${error.message}`);
        setShowToast(true);
      }
    );
  };

  const incomingBookings = bookings.filter(b => b.status === 'pending');
  const activeBookings = bookings.filter(b => b.status === 'accepted' || b.status === 'in-progress');
  const pastBookings = bookings.filter(b => b.status === 'completed' || b.status === 'cancelled');

  return (
    <div className="min-h-screen py-16 px-4 md:px-8 bg-background page-transition">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-secondary/10 text-secondary rounded-xl flex items-center justify-center">
                <Wrench size={24} />
              </div>
              <span className="text-[10px] font-black text-secondary uppercase tracking-[0.2em]">Service Professional</span>
            </div>
            <h1 className="text-5xl font-black text-dark-text tracking-tight mb-2">Mechanic Dashboard</h1>
            <p className="text-secondary-text font-medium">Managing your service requests</p>
          </div>
          
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex items-center gap-4 bg-white p-3 pr-5 rounded-2xl shadow-sm">
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-black text-secondary-text uppercase tracking-widest mb-0.5">Your Status</span>
                <span className={`text-xs font-black uppercase tracking-wider ${mechanicProfile?.availability === 'available' ? 'text-green-500' : 'text-gray-400'}`}>
                  {mechanicProfile?.availability === 'available' ? 'Available' : 'Offline'}
                </span>
              </div>
              <button 
                onClick={handleToggleAvailability}
                className={`w-14 h-7 rounded-full p-1.5 transition-all duration-500 flex items-center ${
                  mechanicProfile?.availability === 'available' 
                    ? 'bg-green-500 shadow-lg shadow-green-500/20' 
                    : 'bg-gray-200'
                }`}
              >
                <motion.div 
                  layout
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  animate={{ x: mechanicProfile?.availability === 'available' ? 28 : 0 }}
                  className="w-4 h-4 bg-white rounded-full shadow-md"
                />
              </button>
            </div>

            <div className="flex bg-white shadow-sm p-1 rounded-2xl flex-wrap">
            {[
              { id: 'incoming', label: 'Incoming', count: incomingBookings.length, icon: Calendar },
              { id: 'active', label: 'Active', count: activeBookings.length, icon: Clock },
              { id: 'history', label: 'History', count: pastBookings.length, icon: CheckCircle2 },
              { id: 'profile', label: 'Profile', count: 0, icon: User }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
                  activeTab === tab.id 
                    ? 'bg-secondary text-white shadow-lg' 
                    : 'text-secondary-text hover:bg-gray-50'
                }`}
              >
                <tab.icon size={14} />
                {tab.label}
                {tab.count > 0 && (
                  <span className={`w-4 h-4 rounded flex items-center justify-center text-[10px] ${
                    activeTab === tab.id ? 'bg-white/20' : 'bg-gray-100 text-secondary-text'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </header>

        <AnimatePresence mode="wait">
          {activeTab === 'profile' ? (
            <motion.div
              key="profile"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-4xl mx-auto"
            >
              <div className="neumorphic-card overflow-hidden">
                <div className="bg-dark-text/5 h-32 md:h-48 relative">
                   {/* Background pattern */}
                </div>
                
                <div className="px-8 pb-12 -mt-16 relative">
                  <div className="flex flex-col md:flex-row items-end gap-8 mb-12">
                    <div className="relative group">
                      <div className="w-32 h-32 rounded-[2.5rem] bg-white p-2 shadow-2xl relative z-10 overflow-hidden">
                        {profileForm.avatar ? (
                          <img 
                            src={profileForm.avatar} 
                            alt={user.username} 
                            className="w-full h-full object-cover rounded-[2rem]"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-50 flex items-center justify-center text-gray-300 rounded-[2rem]">
                            <User size={48} />
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex-1 pb-2">
                       <h2 className="text-3xl font-black text-dark-text mb-1">{user.username}</h2>
                       <p className="text-secondary-text font-bold mb-4">{profileForm.specialty} Mechanic</p>
                       <div className="flex flex-wrap gap-4">
                          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm text-xs font-bold text-secondary-text">
                            <Briefcase size={14} className="text-primary" />
                            {profileForm.experience}
                          </div>
                          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm text-xs font-bold text-secondary-text">
                            <Phone size={14} className="text-secondary" />
                            {profileForm.phone || 'No phone set'}
                          </div>
                       </div>
                    </div>

                    <button 
                      onClick={() => setIsEditingProfile(!isEditingProfile)}
                      className={`py-4 px-8 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-2 transition-all ${
                        isEditingProfile 
                          ? 'bg-gray-100 text-secondary-text' 
                          : 'bg-primary text-white shadow-lg'
                      }`}
                    >
                      {isEditingProfile ? <X size={16} /> : <Edit2 size={16} />}
                      {isEditingProfile ? 'Cancel' : 'Edit Profile'}
                    </button>
                  </div>

                  {isEditingProfile && (
                    <motion.form 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      onSubmit={handleUpdateProfile}
                      className="space-y-8 bg-gray-50/50 p-8 rounded-[2.5rem] border-2 border-dashed border-gray-200"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-4">Profile Image URL</label>
                          <div className="relative">
                            <Camera className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input 
                              type="text"
                              className="w-full pl-14 pr-6 py-4 bg-white rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-primary/5 transition-all shadow-sm"
                              value={profileForm.avatar}
                              onChange={(e) => setProfileForm({...profileForm, avatar: e.target.value})}
                              placeholder="https://images.unsplash.com/..."
                            />
                          </div>
                        </div>

                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-4">Phone Number</label>
                          <div className="relative">
                            <Phone className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input 
                              type="text"
                              className="w-full pl-14 pr-6 py-4 bg-white rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-primary/5 transition-all shadow-sm"
                              value={profileForm.phone}
                              onChange={(e) => setProfileForm({...profileForm, phone: e.target.value})}
                              placeholder="+1 234 567 8900"
                            />
                          </div>
                        </div>

                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-4">Work Experience</label>
                          <div className="relative">
                            <Briefcase className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input 
                              type="text"
                              className="w-full pl-14 pr-6 py-4 bg-white rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-primary/5 transition-all shadow-sm"
                              value={profileForm.experience}
                              onChange={(e) => setProfileForm({...profileForm, experience: e.target.value})}
                              placeholder="e.g. 5+ years expertise"
                            />
                          </div>
                        </div>

                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-4">Specialty</label>
                          <select 
                            className="w-full px-6 py-4 bg-white rounded-2xl border-none outline-none font-bold text-dark-text focus:ring-4 focus:ring-primary/5 transition-all shadow-sm appearance-none"
                            value={profileForm.specialty}
                            onChange={(e) => setProfileForm({...profileForm, specialty: e.target.value})}
                          >
                            <option value="General">General</option>
                            <option value="Car">Car</option>
                            <option value="Bike">Bike</option>
                            <option value="Truck">Truck</option>
                          </select>
                        </div>

                        <div className="space-y-3 md:col-span-2">
                          <label className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-4">Service Base Location</label>
                          <div className="flex flex-col md:flex-row gap-4">
                            <div className="relative flex-1">
                              <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                              <div className="w-full pl-14 pr-6 py-4 bg-white rounded-2xl font-bold text-dark-text shadow-sm truncate">
                                {profileForm.lat ? `${profileForm.lat.toFixed(6)}, ${profileForm.lng.toFixed(6)}` : 'No location set'}
                              </div>
                            </div>
                            <button 
                              type="button"
                              onClick={handleUpdateCurrentLocation}
                              className="py-4 px-8 bg-secondary text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg hover:scale-[1.02] active:scale-95 transition-all"
                            >
                              Get Current Location
                            </button>
                          </div>
                          <p className="text-[10px] text-secondary-text ml-4 italic">* Setting this allows users to track your arrival distance.</p>
                        </div>
                      </div>

                      <div className="flex justify-end gap-4">
                         <button 
                          type="submit"
                          disabled={isSaving}
                          className="py-4 px-10 bg-dark-text text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-2 shadow-lg hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                        >
                          {isSaving ? <Clock className="animate-spin" size={16} /> : <Save size={16} />}
                          Save Changes
                        </button>
                      </div>
                    </motion.form>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {(activeTab === 'incoming' ? incomingBookings : 
                activeTab === 'active' ? activeBookings : pastBookings).map((booking) => (
                <motion.div 
                  key={booking.id}
                  layout
                  className="neumorphic-card p-8 flex flex-col group"
                >
                  <div className="flex items-start justify-between mb-8">
                    <div className="p-4 bg-gray-50 rounded-2xl group-hover:bg-primary/5 transition-colors">
                      <Wrench size={32} className="text-primary" />
                    </div>
                    <div className="flex items-center gap-1 bg-white shadow-sm px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-secondary-text">
                      <Calendar size={12} className="text-secondary" />
                      {new Date(booking.timestamp).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="mb-8">
                    <h3 className="text-xl font-black text-dark-text mb-2 line-clamp-1">{booking.problem}</h3>
                    <div className="flex items-center gap-2 text-secondary-text font-bold text-sm">
                      <MapPin size={16} className="text-primary" />
                      <span className="truncate">{booking.location}</span>
                    </div>
                  </div>

                  <div className="space-y-4 mb-10">
                    <div className="flex items-center justify-between p-4 bg-white shadow-inner rounded-2xl">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-secondary-text font-bold text-xs uppercase">
                          {booking.userEmail?.[0]}
                        </div>
                        <p className="text-xs font-bold text-dark-text truncate max-w-[120px]">{booking.userEmail}</p>
                      </div>
                      <div className="flex gap-2">
                         <button className="p-2 text-primary hover:bg-primary/5 rounded-lg transition-colors">
                           <Phone size={16} />
                         </button>
                         <button className="p-2 text-secondary hover:bg-secondary/5 rounded-lg transition-colors">
                           <MessageSquare size={16} />
                         </button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto grid grid-cols-2 gap-4">
                    {booking.status === 'pending' ? (
                      <>
                        <button 
                          onClick={() => handleUpdateStatus(booking.id, 'accepted')}
                          className="py-4 bg-secondary text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-lg shadow-secondary/20 hover:scale-[1.02] active:scale-95 transition-all"
                        >
                          <Check size={16} /> Accept
                        </button>
                        <button 
                          onClick={() => handleUpdateStatus(booking.id, 'rejected')}
                          className="py-4 bg-white text-secondary-text rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-sm border border-gray-100 hover:bg-red-50 hover:text-red-500 hover:border-red-100 transition-all"
                        >
                          <X size={16} /> Reject
                        </button>
                      </>
                    ) : booking.status === 'accepted' ? (
                      <>
                        <button 
                           onClick={() => handleUpdateStatus(booking.id, 'in-progress')}
                           className="py-4 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                        >
                          Start Service
                        </button>
                        <button 
                           onClick={() => setTrackingBookingId(trackingBookingId === booking.id ? null : booking.id)}
                           className={`py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 border-2 transition-all ${
                             trackingBookingId === booking.id ? 'bg-secondary text-white border-secondary' : 'bg-white text-secondary-text border-gray-100'
                           }`}
                        >
                          <Navigation size={16} /> {trackingBookingId === booking.id ? 'Close Map' : 'Track on Map'}
                        </button>
                      </>
                    ) : booking.status === 'in-progress' ? (
                      <>
                        <button 
                          onClick={() => handleUpdateStatus(booking.id, 'completed')}
                          className="py-4 bg-green-500 text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-lg shadow-green-500/20"
                        >
                          <CheckCircle2 size={16} /> Complete
                        </button>
                        <button 
                          onClick={() => setTrackingBookingId(trackingBookingId === booking.id ? null : booking.id)}
                          className={`py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 border-2 transition-all ${
                             trackingBookingId === booking.id ? 'bg-secondary text-white border-secondary' : 'bg-white text-secondary-text border-gray-100'
                           }`}
                        >
                          <Navigation size={16} /> {trackingBookingId === booking.id ? 'Close Map' : 'Track on Map'}
                        </button>
                      </>
                    ) : (
                      <div className="col-span-2 p-4 bg-gray-50 rounded-2xl text-center">
                         <p className="text-[10px] font-black text-secondary-text uppercase tracking-widest">Order {booking.status}</p>
                      </div>
                    )}
                  </div>

                  {trackingBookingId === booking.id && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-6 pt-6 border-t border-gray-100"
                    >
                      <div className="rounded-3xl overflow-hidden border-2 border-primary/20 shadow-inner h-[250px] relative">
                         <LeafletMapComponent 
                            center={{ lat: (booking as any).lat, lng: (booking as any).lng }}
                            mechanicPos={{ lat: mechanicProfile?.lat || 0, lng: mechanicProfile?.lng || 0 }}
                         />
                         <div className="absolute top-4 left-4 right-4 glass-panel p-2 flex items-center justify-between z-[1000]">
                            <p className="text-[8px] font-black uppercase tracking-widest text-dark-text">Live Tracking</p>
                            <p className="text-[8px] font-black text-primary px-2 py-1 bg-white rounded-full">Both positions visible</p>
                         </div>
                      </div>
                      <p className="text-[10px] text-secondary-text font-medium mt-3 text-center italic">* Both your and customer's locations are pinned on the map.</p>
                    </motion.div>
                  )}
                </motion.div>
              ))}

              {(activeTab === 'incoming' && incomingBookings.length === 0) ||
               (activeTab === 'active' && activeBookings.length === 0) ||
               (activeTab === 'history' && pastBookings.length === 0) ? (
                <div className="col-span-full py-32 text-center">
                  <div className="w-20 h-20 bg-gray-50 rounded-[2.5rem] flex items-center justify-center text-gray-300 mx-auto mb-6">
                    <Clock size={40} />
                  </div>
                  <h3 className="text-xl font-black text-dark-text mb-2">No bookings found</h3>
                  <p className="text-secondary-text font-medium italic">All quiet for now...</p>
                </div>
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Toast 
        message={toastMessage} 
        isVisible={showToast} 
        onClose={() => setShowToast(false)} 
      />
    </div>
  );
}
