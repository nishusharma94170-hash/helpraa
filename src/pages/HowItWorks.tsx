import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { MapPin, Search, CheckCircle2, Navigation, ArrowRight, Shield, Clock, Zap, HelpCircle } from 'lucide-react';

export default function HowItWorks() {
  const steps = [
    {
      number: '01',
      title: 'Describe Your Issue',
      desc: 'Tell us what happened with your vehicle. Whether it\'s a flat tire, engine trouble, or you\'ve run out of fuel, our system analyzes your needs instantly.',
      icon: <Search className="w-8 h-8" />,
      color: 'bg-blue-500/10 text-blue-500',
    },
    {
      number: '02',
      title: 'Set Your Location',
      desc: 'Confirm your current location on our interactive map. We use high-precision GPS to ensure our mechanics find you exactly where you are.',
      icon: <MapPin className="w-8 h-8" />,
      color: 'bg-orange-500/10 text-orange-500',
    },
    {
      number: '03',
      title: 'Match with Experts',
      desc: 'Our intelligent matching algorithm finds the best-rated mechanic specialized in your vehicle type and specific problem within your vicinity.',
      icon: <CheckCircle2 className="w-8 h-8" />,
      color: 'bg-green-500/10 text-green-500',
    },
    {
      number: '04',
      title: 'Track in Real-Time',
      desc: 'Watch your mechanic navigate to you in real-time. Get live ETAs and stay updated on their progress until they arrive at your door.',
      icon: <Navigation className="w-8 h-8" />,
      color: 'bg-purple-500/10 text-purple-500',
    },
  ];

  return (
    <div className="page-transition bg-background min-h-screen">
      {/* Hero Section */}
      <section className="relative py-32 overflow-hidden">
        {/* Background Blobs */}
        <div className="absolute top-0 left-0 w-full h-full -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse delay-700"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 glass-panel mb-8">
                <span className="w-2 h-2 bg-primary rounded-full animate-ping"></span>
                <span className="text-xs font-bold text-primary uppercase tracking-widest">The Process</span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-black text-dark-text leading-tight mb-8 tracking-tight">
                Help is just <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">four steps away.</span>
              </h1>
              <p className="text-xl text-secondary-text leading-relaxed mb-12 font-medium">
                We've redesigned roadside assistance from the ground up to be fast, 
                transparent, and reliable. No more waiting on hold for hours.
              </p>
              <Link to="/booking" className="px-10 py-5 bg-gradient-to-r from-primary to-secondary text-white rounded-3xl font-bold text-lg shadow-xl shadow-primary/30 hover:scale-105 transition-all inline-flex items-center gap-3">
                Experience it now <ArrowRight size={20} />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Steps Grid */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-start">
            <div className="lg:sticky lg:top-32">
              <h2 className="text-4xl font-black text-dark-text mb-8 tracking-tight">A seamless journey to safety.</h2>
              <p className="text-secondary-text text-lg leading-relaxed mb-12 font-medium">
                Our platform handles the complexity so you can focus on staying safe. 
                From the moment you report an issue to the final repair, we're with you.
              </p>
              
              <div className="space-y-6">
                {[
                  { icon: <Shield size={24} />, title: 'Fully Insured', desc: 'Every service is protected by our comprehensive insurance.' },
                  { icon: <Clock size={24} />, title: '24/7 Availability', desc: 'Our network of mechanics operates around the clock.' },
                  { icon: <Zap size={24} />, title: 'Instant Dispatch', desc: 'No middleman. Direct connection to the nearest expert.' },
                ].map((item, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="flex gap-5 p-6 neumorphic-card group hover:scale-105 transition-all duration-300"
                  >
                    <div className="w-12 h-12 bg-white shadow-sm rounded-2xl flex items-center justify-center text-primary shrink-0 group-hover:scale-110 transition-transform">
                      {item.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-dark-text text-lg mb-1">{item.title}</h4>
                      <p className="text-sm text-secondary-text font-medium leading-relaxed">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="space-y-12">
              {steps.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="relative p-10 neumorphic-card group hover:-translate-y-2 transition-all duration-500"
                >
                  <div className="absolute -top-10 -right-6 text-9xl font-black text-primary/5 -z-10 group-hover:text-primary/10 transition-colors pointer-events-none">
                    {step.number}
                  </div>
                  <div className={`w-20 h-20 ${step.color} rounded-3xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 shadow-sm`}>
                    {step.icon}
                  </div>
                  <h3 className="text-2xl font-bold text-dark-text mb-4 tracking-tight">{step.title}</h3>
                  <p className="text-secondary-text leading-relaxed font-medium">
                    {step.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-32 bg-white/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/10 text-primary rounded-full text-[10px] font-black uppercase tracking-widest mb-4">
              <HelpCircle size={14} /> Common Questions
            </div>
            <h2 className="text-4xl font-black mb-6 text-dark-text tracking-tight">Everything you need to know</h2>
            <p className="text-lg text-secondary-text font-medium">Quick answers to frequently asked questions about Helpra.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-5xl mx-auto">
            {[
              { q: 'How fast will a mechanic arrive?', a: 'On average, our mechanics arrive within 15-30 minutes depending on your location and traffic conditions.' },
              { q: 'Are the prices fixed?', a: 'We provide an upfront estimate. The final price is based on standard labor rates and any parts required for the repair.' },
              { q: 'Do I need a membership?', a: 'No. Helpra is a pay-per-use service. You only pay when you need help, with no monthly fees.' },
              { q: 'What if my car needs towing?', a: 'If on-site repair isn\'t possible, our mechanics can arrange for a secure tow to the nearest service center.' },
            ].map((faq, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="neumorphic-card p-8 space-y-4"
              >
                <h4 className="text-lg font-bold text-primary flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                  {faq.q}
                </h4>
                <p className="text-secondary-text leading-relaxed font-medium">{faq.a}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-32">
        <div className="max-w-5xl mx-auto px-4">
          <div className="neumorphic-card p-12 md:p-20 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/5 to-secondary/5 -z-10"></div>
            <h2 className="text-4xl md:text-5xl font-black mb-8 text-dark-text tracking-tight">Ready for peace of mind?</h2>
            <p className="text-xl text-secondary-text mb-12 max-w-2xl mx-auto font-medium">
              Join thousands of drivers who trust Helpra for their roadside needs.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link to="/booking" className="px-12 py-5 bg-gradient-to-r from-primary to-secondary text-white rounded-3xl font-bold text-lg shadow-xl shadow-primary/30 hover:scale-105 transition-all w-full sm:w-auto">
                Book Assistance Now
              </Link>
              <Link to="/signup" className="px-12 py-5 neumorphic-button text-secondary-text font-bold text-lg w-full sm:w-auto">
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
