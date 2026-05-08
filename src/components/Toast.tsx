import { CheckCircle, X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ToastProps {
  message: string;
  isVisible: boolean;
  onClose: () => void;
}

export default function Toast({ message, isVisible, onClose }: ToastProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.9 }}
          className="fixed bottom-28 left-1/2 -translate-x-1/2 z-[100] glass-panel px-6 py-5 rounded-[2.5rem] shadow-2xl flex items-center gap-4 min-w-[320px] border border-white/50 backdrop-blur-xl"
        >
          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-green-500/30">
            <CheckCircle size={22} />
          </div>
          <div className="flex-1">
            <p className="text-[10px] font-black text-green-600 uppercase tracking-widest mb-0.5">Success</p>
            <span className="font-bold text-dark-text text-sm">{message}</span>
          </div>
          <button 
            onClick={onClose} 
            className="w-8 h-8 bg-white/50 rounded-full flex items-center justify-center text-gray-400 hover:text-dark-text hover:bg-white transition-all shadow-sm"
          >
            <X size={16} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
