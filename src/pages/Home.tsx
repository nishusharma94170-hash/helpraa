import React from 'react';
import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Shield, Zap, Clock, Star, Truck, Fuel, Battery, Wrench, MapPin } from 'lucide-react';
import { useUser } from '../context/UserContext';

export default function Home() {
  const { isAuthenticated } = useUser();
  const navigate = useNavigate();

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('scroll') === 'services') {
      const element = document.getElementById('services-section');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        // Clean up URL
        window.history.replaceState({}, '', '/');
      }
    }
  }, []);

  const handleBookClick = (e: React.MouseEvent) => {
    if (!isAuthenticated) {
      e.preventDefault();
      alert('Please login to book assistance');
      navigate('/login', { state: { from: { pathname: '/booking' } } });
    }
  };
  const features = [
    { icon: <Truck size={32} />, title: 'Tow Service', desc: 'Secure towing for all vehicle types.', offset: 'mt-0' },
    { icon: <Fuel size={32} />, title: 'Fuel Help', desc: 'Emergency fuel delivery to your location.', offset: 'mt-12' },
    { icon: <Battery size={32} />, title: 'Battery Jump', desc: 'Quick jumpstart or battery replacement.', offset: 'mt-4' },
    { icon: <Wrench size={32} />, title: 'Tyre Fix', desc: 'On-site puncture repair and tyre change.', offset: 'mt-16' },
  ];

  const mechanics = [
    { name: 'Alex Rivera', rating: 4.9, specialty: 'Engine Specialist', image: 'https://i.pravatar.cc/150?u=alex', offset: 'mt-0' },
    { name: 'Sarah Chen', rating: 4.8, specialty: 'Electrical Expert', image: 'https://i.pravatar.cc/150?u=sarah', offset: 'mt-12' },
    { name: 'Marcus Thorne', rating: 5.0, specialty: 'Towing Pro', image: 'https://i.pravatar.cc/150?u=marcus', offset: 'mt-6' },
  ];

  return (
    <div className="page-transition bg-background min-h-screen overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden py-20">
        {/* Background Elements */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 rounded-full blur-[120px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/50 backdrop-blur-md border border-white/50 shadow-sm mb-8">
                <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse"></span>
                <span className="text-xs font-bold text-primary uppercase tracking-wider">Available 24/7 Nationwide</span>
              </div>
              <h1 className="text-6xl md:text-7xl font-extrabold text-dark-text leading-[1.1] mb-8 tracking-tight">
                Roadside help <br />
                <span className="text-gradient">in minutes.</span>
              </h1>
              <p className="text-xl text-secondary-text mb-10 max-w-xl leading-relaxed">
                Professional assistance at your fingertips. We connect you with top-rated mechanics nearby to get you back on the road safely.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <Link 
                  to="/booking" 
                  onClick={handleBookClick}
                  className="neumorphic-button px-10 py-4 text-lg font-bold text-primary flex items-center gap-2 group"
                >
                  Book Assistance <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link to="/how-it-works" className="text-secondary-text font-semibold hover:text-primary transition-colors flex items-center gap-2 group">
                  How it works
                </Link>
              </div>
              
              <div className="mt-12 flex items-center gap-4">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map(i => (
                    <img key={i} src={`https://i.pravatar.cc/100?u=user${i}`} className="w-10 h-10 rounded-full border-2 border-white shadow-sm" alt="User" />
                  ))}
                </div>
                <p className="text-sm text-secondary-text">
                  <span className="font-bold text-dark-text">500+</span> users helped today
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              {/* Main Visual Element - Glassmorphic Search Preview */}
              <div className="glass-panel p-8 relative z-10">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="font-bold text-dark-text">Request Help</h3>
                  <div className="p-2 bg-primary/10 rounded-xl text-primary">
                    <Truck size={20} />
                  </div>
                </div>
                
                <div className="space-y-6">
                  <div className="glass-search p-4 flex items-center gap-4">
                    <MapPin size={20} className="text-primary" />
                    <div className="flex-grow">
                      <p className="text-[10px] text-secondary-text font-bold uppercase tracking-wider">Your Location</p>
                      <p className="text-sm font-medium text-dark-text">Silicon Valley, CA</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="neumorphic-card p-4 border-primary/20 bg-primary/5">
                      <Fuel size={20} className="text-primary mb-2" />
                      <p className="text-xs font-bold text-dark-text">Fuel Delivery</p>
                    </div>
                    <div className="neumorphic-card p-4">
                      <Battery size={20} className="text-secondary-text mb-2" />
                      <p className="text-xs font-bold text-secondary-text">Battery Jump</p>
                    </div>
                  </div>
                  
                  <button className="w-full py-4 rounded-2xl bg-gradient-to-r from-primary to-secondary text-white font-bold shadow-lg shadow-primary/30">
                    Find Nearest Mechanic
                  </button>
                </div>
              </div>

              {/* Floating Elements */}
              <motion.div 
                animate={{ y: [0, -20, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-10 -right-10 glass-panel p-4 flex items-center gap-3 z-20"
              >
                <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center text-success">
                  <Shield size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-dark-text">Verified Pro</p>
                  <p className="text-[10px] text-secondary-text">Safety Guaranteed</p>
                </div>
              </motion.div>

              <motion.div 
                animate={{ y: [0, 20, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute -bottom-6 -left-10 glass-panel p-4 flex items-center gap-3 z-20"
              >
                <div className="flex items-center gap-1 text-warning">
                  <Star size={16} fill="currentColor" />
                  <span className="font-bold text-dark-text">4.9</span>
                </div>
                <p className="text-xs text-secondary-text font-medium">Top Rated Service</p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services-section" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-4xl font-bold text-dark-text mb-4">Our Services</h2>
            <p className="text-secondary-text">We provide a wide range of roadside assistance services to ensure you're never left stranded.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="neumorphic-card p-8 group"
              >
                <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-6 text-primary group-hover:scale-110 transition-transform duration-500">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-dark-text mb-3">{feature.title}</h3>
                <p className="text-secondary-text text-sm leading-relaxed mb-6">{feature.desc}</p>
                <Link to="/booking" className="text-primary font-bold text-sm flex items-center gap-2 group/link">
                  Book Now <ArrowRight size={16} className="group-hover/link:translate-x-1 transition-transform" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mechanics Section */}
      <section className="py-24 bg-white/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
            <div className="max-w-xl">
              <h2 className="text-4xl font-bold text-dark-text mb-4">Expert Mechanics</h2>
              <p className="text-secondary-text">Top-rated professionals ready to assist you anytime, anywhere.</p>
            </div>
            <Link to="/mechanics" className="neumorphic-button px-6 py-3 text-sm font-bold text-primary">
              View All Mechanics
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {mechanics.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="neumorphic-card p-6 flex items-center gap-6"
              >
                <div className="relative flex-shrink-0">
                  <img src={m.image} alt={m.name} className="w-20 h-20 rounded-2xl object-cover shadow-md" />
                  <div className="absolute -bottom-2 -right-2 bg-white px-2 py-0.5 rounded-lg shadow-sm border border-border flex items-center gap-1">
                    <Star size={10} className="text-warning" fill="currentColor" />
                    <span className="text-[10px] font-bold text-dark-text">{m.rating}</span>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-dark-text mb-0.5">{m.name}</h3>
                  <p className="text-xs text-primary font-bold uppercase tracking-wider mb-3">{m.specialty}</p>
                  <div className="flex items-center gap-1.5 text-secondary-text text-[10px] font-medium">
                    <MapPin size={12} />
                    <span>Available Nearby</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-panel p-12 md:p-20 text-center relative overflow-hidden"
          >
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-4xl md:text-5xl font-extrabold text-dark-text mb-6">
                Ready to get <span className="text-primary">moving again?</span>
              </h2>
              <p className="text-lg text-secondary-text mb-10 leading-relaxed">
                Don't wait in the cold. Book your assistance now and have a professional at your door in minutes.
              </p>
              <Link 
                to="/booking" 
                onClick={handleBookClick}
                className="neumorphic-button px-12 py-5 text-xl font-bold text-primary inline-block"
              >
                Book Assistance Now
              </Link>
            </div>
            
            {/* Decorative background blobs */}
            <div className="absolute -top-24 -left-24 w-64 h-64 bg-primary/5 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-secondary/5 rounded-full blur-3xl"></div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
