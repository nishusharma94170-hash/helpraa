import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { User, Mail, Lock, CheckCircle2, AlertCircle, ArrowRight, Sparkles } from 'lucide-react';
import { useUser } from '../context/UserContext';

export default function Signup() {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('user');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const { signup } = useUser();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      setSuccess(true);
      const userRole = email.toLowerCase() === 'badsahilpmj@gmail.com' ? 'admin' : role;
      await signup(email, password, username, userRole, phone);
      
      setTimeout(() => {
        if (userRole === 'admin') navigate('/admin-dashboard');
        else if (userRole === 'mechanic') navigate('/mechanic-dashboard');
        else navigate('/booking');
      }, 2000);
    } catch (err: any) {
      setSuccess(false);
      let message = 'Signup failed';
      if (err.code === 'auth/operation-not-allowed') {
        message = 'Email/Password auth is not enabled in Firebase Console. Please enable it in Authentication -> Sign-in method.';
      } else if (err.code === 'auth/email-already-in-use') {
        message = 'This email is already in use. Try logging in instead.';
      } else if (err.code === 'auth/weak-password') {
        message = 'Password is too weak. Please use at least 6 characters.';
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
        <div className="absolute top-40 right-10 w-80 h-80 bg-secondary/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-40 left-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md neumorphic-card p-10 md:p-12"
      >
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-white shadow-sm rounded-3xl flex items-center justify-center text-secondary mx-auto mb-6">
            <Sparkles size={40} />
          </div>
          <h2 className="text-4xl font-black text-dark-text mb-3 tracking-tight">Join Helpra</h2>
          <p className="text-secondary-text font-medium">Create an account for instant help</p>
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
            <CheckCircle2 size={18} /> Account created!
          </motion.div>
        )}

        <form onSubmit={handleSignup} className="space-y-6">
          <div className="space-y-2">
            <p className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-2">Email Address</p>
            <div className="relative group">
              <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
              <input 
                type="email" 
                required
                placeholder="you@example.com"
                className="w-full pl-14 pr-6 py-4 bg-white/50 border-none rounded-2xl shadow-inner focus:ring-4 focus:ring-primary/5 outline-none transition-all font-bold text-dark-text placeholder:text-gray-300"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-2">Username</p>
            <div className="relative group">
              <User className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
              <input 
                type="text" 
                required
                placeholder="johndoe"
                className="w-full pl-14 pr-6 py-4 bg-white/50 border-none rounded-2xl shadow-inner focus:ring-4 focus:ring-primary/5 outline-none transition-all font-bold text-dark-text placeholder:text-gray-300"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-2">Phone Number</p>
            <div className="relative group">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors font-bold">+</span>
              <input 
                type="tel" 
                required
                placeholder="1234567890"
                className="w-full pl-14 pr-6 py-4 bg-white/50 border-none rounded-2xl shadow-inner focus:ring-4 focus:ring-primary/5 outline-none transition-all font-bold text-dark-text placeholder:text-gray-300"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-2">Account Type</p>
            <div className="flex gap-8 px-4">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input 
                  type="radio" 
                  name="role" 
                  value="user" 
                  checked={role === 'user'} 
                  onChange={(e) => setRole(e.target.value)}
                  className="w-5 h-5 accent-primary cursor-pointer"
                />
                <span className={`text-sm font-bold transition-colors ${role === 'user' ? 'text-primary' : 'text-secondary-text'}`}>User</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group">
                <input 
                  type="radio" 
                  name="role" 
                  value="mechanic" 
                  checked={role === 'mechanic'} 
                  onChange={(e) => setRole(e.target.value)}
                  className="w-5 h-5 accent-primary cursor-pointer"
                />
                <span className={`text-sm font-bold transition-colors ${role === 'mechanic' ? 'text-primary' : 'text-secondary-text'}`}>Mechanic</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-2">Password</p>
              <div className="relative group">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
                <input 
                  type="password" 
                  required
                  placeholder="••••••"
                  className="w-full pl-14 pr-6 py-4 bg-white/50 border-none rounded-2xl shadow-inner focus:ring-4 focus:ring-primary/5 outline-none transition-all font-bold text-dark-text placeholder:text-gray-300"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[10px] font-black text-secondary-text uppercase tracking-widest ml-2">Confirm</p>
              <div className="relative group">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
                <input 
                  type="password" 
                  required
                  placeholder="••••••"
                  className="w-full pl-14 pr-6 py-4 bg-white/50 border-none rounded-2xl shadow-inner focus:ring-4 focus:ring-primary/5 outline-none transition-all font-bold text-dark-text placeholder:text-gray-300"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button type="submit" className="w-full py-5 bg-gradient-to-r from-primary to-secondary text-white rounded-3xl font-bold text-lg shadow-xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3">
              Create Account <ArrowRight size={20} />
            </button>
          </div>
        </form>

        <div className="mt-12 text-center">
          <p className="text-secondary-text font-medium text-sm">
            Already have an account? <Link to="/login" className="text-primary font-black hover:underline ml-1">Log In</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
