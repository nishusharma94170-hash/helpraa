import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Mail, User, Lock, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { useUser } from '../context/UserContext';

export default function Login() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useUser();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      setSuccess(true);
      const userData = await login(identifier, password);
      
      setTimeout(() => {
        if (userData?.role === 'admin') {
          navigate('/admin-dashboard', { replace: true });
        } else if (userData?.role === 'mechanic') {
          navigate('/mechanic-dashboard', { replace: true });
        } else {
          const from = (location.state as any)?.from?.pathname || '/booking';
          navigate(from, { replace: true });
        }
      }, 1500);
    } catch (err: any) {
      setSuccess(false);
      let message = 'Login failed';
      if (err.code === 'auth/invalid-credential') {
        message = 'Invalid email or password. Please check your credentials and try again.';
      } else if (err.code === 'auth/user-not-found') {
        message = 'No account found with this email.';
      } else if (err.code === 'auth/wrong-password') {
        message = 'Incorrect password.';
      } else if (err.code === 'auth/too-many-requests') {
        message = 'Too many failed login attempts. Please try again later or reset your password.';
      } else if (err.message) {
        message = err.message;
      }
      setError(message);
    }
  };

  return (
    <div className="min-h-[calc(100vh-160px)] flex items-center justify-center px-4 py-20 bg-background relative overflow-hidden page-transition">
      {/* Background Blobs */}
      <div className="absolute top-0 left-0 w-full h-full -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse delay-700"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md neumorphic-card p-10 md:p-12"
      >
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-white shadow-sm rounded-3xl flex items-center justify-center text-primary mx-auto mb-6">
            <User size={40} />
          </div>
          <h2 className="text-4xl font-black text-dark-text mb-3 tracking-tight">Welcome Back</h2>
          <p className="text-secondary-text font-medium">Log in to access your dashboard</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-500 text-xs font-bold uppercase tracking-wider"
          >
            <AlertCircle size={18} /> {error}
          </motion.div>
        )}

        {success && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8 p-4 bg-green-50 border border-green-100 rounded-2xl flex items-center gap-3 text-green-500 text-xs font-bold uppercase tracking-wider"
          >
            <CheckCircle2 size={18} /> Login successful!
          </motion.div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <p className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-2">Email or Username</p>
            <div className="relative group">
              <User className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
              <input 
                type="text" 
                required
                placeholder="Username or your@email.com"
                className="w-full pl-14 pr-6 py-4 bg-white/50 border-none rounded-2xl shadow-inner focus:ring-4 focus:ring-primary/5 outline-none transition-all font-bold text-dark-text placeholder:text-gray-300"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-2">Password</p>
            <div className="relative group">
              <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
              <input 
                type="password" 
                required
                placeholder="••••••••"
                className="w-full pl-14 pr-6 py-4 bg-white/50 border-none rounded-2xl shadow-inner focus:ring-4 focus:ring-primary/5 outline-none transition-all font-bold text-dark-text placeholder:text-gray-300"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-4">
            <button type="submit" className="w-full py-5 bg-gradient-to-r from-primary to-secondary text-white rounded-3xl font-bold text-lg shadow-xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3">
              Log In <ArrowRight size={20} />
            </button>
          </div>
        </form>

        <div className="mt-12 text-center">
          <p className="text-secondary-text font-medium text-sm">
            Don't have an account? <Link to="/signup" className="text-primary font-black hover:underline ml-1">Sign Up</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
