import { Shield, Users, Clock, Award, CheckCircle2, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';

export default function About() {
  const navigate = useNavigate();
  const values = [
    { icon: <Shield size={32} />, title: 'Safety First', desc: 'All our mechanics are verified and background-checked for your peace of mind.' },
    { icon: <Users size={32} />, title: 'Expert Network', desc: 'Access to the largest network of professional roadside assistance providers.' },
    { icon: <Clock size={32} />, title: '24/7 Support', desc: 'Day or night, rain or shine, we are here to get you back on the road.' },
    { icon: <Award size={32} />, title: 'Quality Service', desc: 'Consistently rated 4.8+ stars by thousands of satisfied travelers.' },
  ];

  return (
    <div className="page-transition bg-background min-h-screen">
      {/* Hero Section */}
      <section className="relative py-32 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse delay-700"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-2 glass-panel mb-8"
          >
            <span className="w-2 h-2 bg-primary rounded-full animate-ping"></span>
            <span className="text-xs font-bold text-primary uppercase tracking-widest">Our Story</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-black mb-8 text-dark-text tracking-tight"
          >
            Redefining <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Roadside Help</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-secondary-text max-w-3xl mx-auto leading-relaxed font-medium"
          >
            Helpra was born from a simple idea: that getting help on the road should be as easy as ordering a ride. We're building the future of vehicle assistance.
          </motion.p>
        </div>
      </section>

      {/* Mission & Stats */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl font-black mb-8 text-dark-text tracking-tight">Why We Exist</h2>
              <p className="text-lg text-secondary-text mb-8 leading-relaxed font-medium">
                Founded in 2024, Helpra was born out of a simple frustration: waiting hours for a tow truck in the middle of nowhere. We believed technology could bridge the gap between stranded drivers and local experts.
              </p>
              <p className="text-lg text-secondary-text mb-12 leading-relaxed font-medium">
                Today, we serve over 25 cities with a fleet of dedicated professionals. Our platform uses advanced matching algorithms to ensure you get the right help for your specific vehicle type in record time.
              </p>
              
              <div className="grid grid-cols-2 gap-8">
                <div className="neumorphic-card p-8 text-center group hover:scale-105 transition-all duration-300">
                  <p className="text-4xl font-black text-primary mb-2">98%</p>
                  <p className="text-xs text-secondary-text font-bold uppercase tracking-widest">Success Rate</p>
                </div>
                <div className="neumorphic-card p-8 text-center group hover:scale-105 transition-all duration-300">
                  <p className="text-4xl font-black text-secondary mb-2">15m</p>
                  <p className="text-xs text-secondary-text font-bold uppercase tracking-widest">Avg. Arrival</p>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-[40px] blur-2xl -z-10"></div>
              <img 
                src="https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&q=80&w=1000" 
                alt="Our Team" 
                className="rounded-[40px] shadow-2xl border-8 border-white w-full h-[500px] object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute -bottom-10 -left-10 glass-panel p-8 max-w-[240px] animate-float">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-success rounded-2xl flex items-center justify-center text-white shadow-lg shadow-success/20">
                    <CheckCircle2 size={24} />
                  </div>
                  <p className="font-bold text-dark-text leading-tight">Verified Professionals</p>
                </div>
                <p className="text-xs text-secondary-text font-medium">Every mechanic on our platform undergoes rigorous background checks.</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-32 bg-white/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-black mb-6 text-dark-text tracking-tight">Our Core Values</h2>
            <p className="text-lg text-secondary-text font-medium max-w-2xl mx-auto">The principles that drive every assistance call and every line of code we write.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {values.map((v, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="neumorphic-card p-10 text-center group hover:-translate-y-2 transition-all duration-300"
              >
                <div className="w-20 h-20 mx-auto bg-white shadow-sm rounded-3xl flex items-center justify-center text-primary mb-8 group-hover:scale-110 transition-transform duration-300">
                  {v.icon}
                </div>
                <h3 className="text-xl font-bold mb-4 text-dark-text">{v.title}</h3>
                <p className="text-sm text-secondary-text leading-relaxed font-medium">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32">
        <div className="max-w-5xl mx-auto px-4">
          <div className="neumorphic-card p-12 md:p-20 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/5 to-secondary/5 -z-10"></div>
            <h2 className="text-4xl md:text-5xl font-black mb-8 text-dark-text tracking-tight">Ready to experience the future?</h2>
            <p className="text-xl text-secondary-text mb-12 max-w-2xl mx-auto font-medium">Join thousands of drivers who trust Helpra for their roadside safety.</p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <button 
                onClick={() => navigate('/booking')}
                className="px-10 py-5 bg-gradient-to-r from-primary to-secondary text-white rounded-3xl font-bold text-lg shadow-xl shadow-primary/30 hover:scale-105 transition-all flex items-center justify-center gap-3"
              >
                Get Started Now <ArrowRight size={20} />
              </button>
              <button 
                onClick={() => navigate('/?scroll=services')}
                className="px-10 py-5 neumorphic-button text-secondary-text font-bold text-lg"
              >
                View Services
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
