import React, { useState } from 'react';
import { CheckCircle, MapPin, Phone, ArrowLeft, Home, Sparkles, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import Toast from '../components/Toast';

export default function Success() {
  const location = useLocation();
  const navigate = useNavigate();
  const { removeBooking } = useUser();
  const { mechanic, bookingId } = location.state || {};
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showToast, setShowToast] = useState(false);

  if (!mechanic) {
    return <Navigate to="/" replace />;
  }

  const handleCancel = () => {
    if (bookingId) {
      removeBooking(bookingId);
      setShowToast(true);
      setTimeout(() => {
        navigate('/');
      }, 2000);
    }
  };

  return (
    <div className="min-h-[calc(100vh-160px)] flex items-center justify-center p-6 bg-background relative overflow-hidden page-transition">
      {/* Background Blobs */}
      <div className="absolute top-0 left-0 w-full h-full -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse delay-700"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="max-w-md w-full neumorphic-card p-10 text-center"
      >
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.2 }}
          className="w-24 h-24 bg-white shadow-xl rounded-full flex items-center justify-center mx-auto mb-8 text-green-500 relative"
        >
          <div className="absolute inset-0 bg-green-500/10 rounded-full animate-ping"></div>
          <CheckCircle size={48} />
        </motion.div>

        <h1 className="text-4xl font-black text-dark-text mb-3 tracking-tight">Booking Confirmed!</h1>
        <p className="text-secondary-text font-medium mb-10">Your assistance is on the way.</p>

        <div className="glass-panel rounded-3xl p-6 mb-10 text-left border border-white/50 shadow-inner">
          <div className="flex items-center gap-5 mb-6">
            <div className="relative">
              <img 
                src={mechanic.image} 
                alt={mechanic.name} 
                className="w-16 h-16 rounded-2xl object-cover shadow-lg"
                referrerPolicy="no-referrer"
              />
              <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-green-500 border-2 border-white rounded-full flex items-center justify-center text-white">
                <Sparkles size={12} />
              </div>
            </div>
            <div>
              <h3 className="font-black text-xl text-dark-text">{mechanic.name}</h3>
              <p className="text-xs font-bold text-primary uppercase tracking-widest">Heading to your location</p>
            </div>
          </div>
          
          <div className="space-y-4 pt-6 border-t border-white/30">
            <div className="flex items-center gap-4 text-sm font-medium text-gray-600">
              <div className="w-10 h-10 bg-white/50 rounded-xl flex items-center justify-center shadow-sm text-primary">
                <MapPin size={20} />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Estimated Arrival</p>
                <p className="text-dark-text font-black">12 mins</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-sm font-medium text-gray-600">
              <div className="w-10 h-10 bg-white/50 rounded-xl flex items-center justify-center shadow-sm text-primary">
                <Phone size={20} />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Contact Number</p>
                <p className="text-dark-text font-black">{mechanic.phone}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <Link to="/" className="w-full py-5 bg-gradient-to-r from-primary to-secondary text-white rounded-3xl font-bold text-lg shadow-xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3">
            <Home size={22} /> Back to Home
          </Link>
          
          <AnimatePresence mode="wait">
            {!showCancelConfirm ? (
              <motion.button 
                key="cancel-btn"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowCancelConfirm(true)}
                className="w-full py-4 text-secondary-text font-black text-sm flex items-center justify-center gap-2 hover:text-red-500 transition-colors uppercase tracking-widest"
              >
                <ArrowLeft size={18} /> Cancel Booking
              </motion.button>
            ) : (
              <motion.div 
                key="confirm-box"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-6 bg-red-50 rounded-3xl border border-red-100 space-y-4"
              >
                <div className="flex items-center gap-3 text-red-600 justify-center">
                  <AlertTriangle size={20} />
                  <p className="font-bold text-sm uppercase tracking-wider">Are you sure?</p>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setShowCancelConfirm(false)}
                    className="flex-1 py-3 bg-white text-secondary-text rounded-2xl font-bold text-xs shadow-sm hover:shadow-md transition-all"
                  >
                    Keep Booking
                  </button>
                  <button 
                    onClick={handleCancel}
                    className="flex-1 py-3 bg-red-500 text-white rounded-2xl font-bold text-xs shadow-lg shadow-red-200 hover:bg-red-600 transition-all"
                  >
                    Yes, Cancel
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <Toast 
        message="Booking Cancelled Successfully" 
        isVisible={showToast} 
        onClose={() => setShowToast(false)} 
      />
    </div>
  );
}
