import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { User, LogOut, ShieldCheck, History, Settings, ChevronRight, Bell, CreditCard, HelpCircle, MapPin, Clock, XCircle } from 'lucide-react';
import { useUser } from '../context/UserContext';
import Toast from '../components/Toast';

export default function Profile() {
  const { user, logout, bookings, removeBooking } = useUser();
  const navigate = useNavigate();
  const [showToast, setShowToast] = useState(false);

  React.useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleCancelBooking = async (id: string) => {
    console.log("Profile: Request to cancel booking:", id);
    try {
      console.log("Profile: Calling removeBooking...");
      await removeBooking(id);
      console.log("Profile: removeBooking completed");
      setShowToast(true);
    } catch (error: any) {
      console.error("Profile: Cancel failed error:", error);
    }
  };

  const activeBookings = React.useMemo(() => {
    return bookings.filter(b => b.status === 'pending' || b.status === 'accepted' || b.status === 'in-progress');
  }, [bookings]);

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-[calc(100vh-160px)] py-16 px-4 bg-background page-transition">
      <div className="max-w-2xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="neumorphic-card overflow-hidden"
        >
          {/* Header with Glassmorphism */}
          <div className="relative h-48 bg-gradient-to-r from-primary to-secondary p-8 flex items-end overflow-hidden">
            {/* Decorative circles */}
            <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-[-20%] left-[-10%] w-48 h-48 bg-black/5 rounded-full blur-2xl"></div>
            
            <div className="relative z-10 flex items-center gap-6 w-full">
              <div className="w-28 h-28 glass-panel p-1 rounded-[32px] shadow-2xl">
                <div className="w-full h-full bg-white rounded-[28px] flex items-center justify-center text-primary">
                  <User size={48} />
                </div>
              </div>
              <div className="mb-2">
                <h2 className="text-3xl font-black text-white tracking-tight">{user.username}</h2>
                <p className="text-white/70 font-medium">{user.email}</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-8 md:p-12 space-y-10">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-6">
              <div className="p-6 bg-white shadow-sm rounded-3xl flex flex-col items-center text-center group hover:scale-105 transition-all duration-300">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
                  <ShieldCheck size={24} />
                </div>
                <p className="text-[10px] text-secondary-text font-black uppercase tracking-widest mb-1">Status</p>
                <p className="font-bold text-dark-text">Verified</p>
              </div>
              <div className="p-6 bg-white shadow-sm rounded-3xl flex flex-col items-center text-center group hover:scale-105 transition-all duration-300">
                <div className="w-12 h-12 bg-secondary/10 rounded-2xl flex items-center justify-center text-secondary mb-4 group-hover:scale-110 transition-transform">
                  <History size={24} />
                </div>
                <p className="text-[10px] text-secondary-text font-black uppercase tracking-widest mb-1">Assistance</p>
                <p className="font-bold text-dark-text">{activeBookings.length} Active</p>
              </div>
            </div>

            {/* Active Bookings Section */}
            {activeBookings.length > 0 && (
              <div className="space-y-6">
                <p className="text-[10px] font-black text-secondary-text uppercase tracking-[0.2em] mb-4 ml-2">Active Bookings</p>
                <div className="space-y-4">
                  <AnimatePresence mode="popLayout">
                    {activeBookings.map((booking) => (
                      <motion.div 
                        key={booking.id}
                        layout
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="p-5 bg-white shadow-sm rounded-3xl border border-gray-50 flex items-center gap-4 group"
                      >
                        <img 
                          src={booking.mechanic.image} 
                          alt="" 
                          className="w-14 h-14 rounded-2xl object-cover shadow-sm"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-dark-text truncate">{booking.mechanic.name}</h4>
                          <div className="flex items-center gap-3 mt-1">
                            <div className="flex items-center gap-1 text-[10px] text-secondary-text font-bold">
                              <MapPin size={12} className="text-primary" />
                              <span className="truncate max-w-[100px]">{booking.location}</span>
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-secondary-text font-bold">
                              <Clock size={12} className="text-primary" />
                              <span>{new Date(booking.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                          </div>
                        </div>
                        <button 
                          onClick={() => handleCancelBooking(booking.id)}
                          className="w-10 h-10 flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                          title="Cancel Booking"
                        >
                          <XCircle size={20} />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {/* Menu Items */}
            <div className="space-y-4">
              <p className="text-[10px] font-black text-secondary-text uppercase tracking-[0.2em] mb-4 ml-2">Account Settings</p>
              
              {[
                { icon: <Settings size={20} />, label: 'Profile Settings', color: 'text-gray-400' },
                { icon: <Bell size={20} />, label: 'Notifications', color: 'text-gray-400' },
                { icon: <CreditCard size={20} />, label: 'Payment Methods', color: 'text-gray-400' },
                { icon: <HelpCircle size={20} />, label: 'Support Center', color: 'text-gray-400' },
              ].map((item, i) => (
                <button 
                  key={i}
                  className="w-full p-5 flex items-center justify-between bg-white/50 hover:bg-white rounded-3xl transition-all duration-300 group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-white shadow-sm rounded-xl flex items-center justify-center text-secondary-text group-hover:text-primary transition-colors">
                      {item.icon}
                    </div>
                    <span className="font-bold text-dark-text">{item.label}</span>
                  </div>
                  <ChevronRight size={18} className="text-gray-300 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </button>
              ))}
              
              <div className="pt-6">
                <button 
                  onClick={handleLogout}
                  className="w-full p-5 flex items-center justify-center gap-3 bg-red-50 text-red-500 rounded-3xl hover:bg-red-100 transition-all duration-300 font-black uppercase tracking-widest text-xs"
                >
                  <LogOut size={20} />
                  Logout Account
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Footer Info */}
        <p className="text-center mt-12 text-[10px] font-bold text-secondary-text uppercase tracking-widest opacity-50">
          Helpra v1.0.4 • Member since {new Date().getFullYear()}
        </p>
      </div>

      <Toast 
        message="Booking Cancelled Successfully" 
        isVisible={showToast} 
        onClose={() => setShowToast(false)} 
      />
    </div>
  );
}
