import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Navigation, CheckCircle2, AlertCircle, Star, Truck, Users, User as UserIcon, Wrench, Clock, Phone, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ProgressStepper from '../components/ProgressStepper';
import MechanicCard from '../components/MechanicCard';
import Loader, { SkeletonCard } from '../components/Loader';
import Toast from '../components/Toast';
import LeafletMapComponent from '../components/LeafletMapComponent';
import mechanicsData from '../data/mechanics.json';
import { useUser } from '../context/UserContext';
import { viewUsers, viewMechanics, updateBookingStatus } from '../lib/roles';

type VehicleType = 'Bike' | 'Car' | 'Truck' | 'Cycle';

interface Mechanic {
  id: string;
  name: string;
  rating: number;
  distance: string;
  specialty: string;
  experience: string;
  image?: string;
  avatar?: string;
  phone: string;
  availability?: string;
}

const defaultCenter = {
  lat: 37.7749,
  lng: -122.4194,
};

export default function Booking() {
  const [step, setStep] = React.useState(1);
  const [problem, setProblem] = React.useState('');
  const [vehicle, setVehicle] = React.useState<VehicleType | null>(null);
  const [location, setLocation] = React.useState('');
  const [mapCenter, setMapCenter] = React.useState(defaultCenter);
  const [mechanics, setMechanics] = React.useState<Mechanic[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [selectedMechanic, setSelectedMechanic] = React.useState<Mechanic | null>(null);
  const [recommendedMechanic, setRecommendedMechanic] = React.useState<Mechanic | null>(null);
  const [showToast, setShowToast] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [showTracking, setShowTracking] = React.useState(false);
  const [activeTrackingId, setActiveTrackingId] = React.useState<string | null>(null);
  const [mechanicPos, setMechanicPos] = React.useState({ lat: defaultCenter.lat + 0.01, lng: defaultCenter.lng + 0.01 });

  const navigate = useNavigate();
  const { isAuthenticated, user, addBooking, bookings, removeBooking, mechanics: globalMechanics } = useUser();

  const [allUsers, setAllUsers] = React.useState<any[]>([]);
  const [allMechanics, setAllMechanics] = React.useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (user?.role === 'admin') {
        const users = await viewUsers();
        const mechs = await viewMechanics();
        setAllUsers(users || []);
        setAllMechanics(mechs || []);
      }
    };
    fetchData();
  }, [user]);

  const handleBookingUpdate = async (bookingId: string, status: string) => {
    try {
      await updateBookingStatus(bookingId, status);
    } catch (err) {
      console.error('Failed to update booking status', err);
    }
  };

  const activeBookingsList = React.useMemo(() => {
    return bookings.filter(b => b.status === 'pending' || b.status === 'accepted' || b.status === 'in-progress');
  }, [bookings]);

  const currentBooking = React.useMemo(() => {
    const booking = activeBookingsList.find(b => b.id === activeTrackingId);
    if (booking && (!booking.lat || !booking.lng)) {
      return { ...booking, lat: defaultCenter.lat, lng: defaultCenter.lng };
    }
    return booking;
  }, [bookings, activeTrackingId]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/booking' } } });
    }
  }, [isAuthenticated, navigate]);

  // Reset mechanic position and map center when switching bookings
  useEffect(() => {
    if (activeTrackingId && currentBooking) {
      setMapCenter({ lat: currentBooking.lat, lng: currentBooking.lng });
      
      // Find the mechanic in our global list to get their set location
      const mechData = globalMechanics.find(m => m.id === currentBooking.mechanic.id);
      
      if (mechData && mechData.lat && mechData.lng) {
        // Use the mechanic's "one time set location" as the starting point
        setMechanicPos({ lat: mechData.lat, lng: mechData.lng });
      } else {
        // Fallback: Start from a random direction about 0.015 degrees away
        const angle = Math.random() * Math.PI * 2;
        const distance = 0.015;
        setMechanicPos({
          lat: currentBooking.lat + Math.cos(angle) * distance,
          lng: currentBooking.lng + Math.sin(angle) * distance,
        });
      }
    }
  }, [activeTrackingId, currentBooking, globalMechanics]);

  // Simulate mechanic movement
  useEffect(() => {
    if (showTracking && currentBooking) {
      const interval = setInterval(() => {
        setMechanicPos(prev => {
          const targetLat = currentBooking.lat;
          const targetLng = currentBooking.lng;
          
          // Move 5% closer each step for a smoother, longer animation
          const newLat = prev.lat - (prev.lat - targetLat) * 0.05;
          const newLng = prev.lng - (prev.lng - targetLng) * 0.05;
          
          return { lat: newLat, lng: newLng };
        });
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [showTracking, currentBooking]);

  const steps = ['Problem', 'Location', 'Best Option', 'Solution'];

  const handleLocationSelect = (loc: { lat: number; lng: number; address?: string }) => {
    setMapCenter({ lat: loc.lat, lng: loc.lng });
    if (loc.address) {
      setLocation(loc.address);
    } else {
      setLocation(`${loc.lat.toFixed(6)}, ${loc.lng.toFixed(6)}`);
    }
  };

  const handleCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          handleLocationSelect({ lat: latitude, lng: longitude, address: 'Current GPS Location' });
        },
        () => {
          setLocation('Downtown Area'); // Fallback
        }
      );
    } else {
      setLocation('Downtown Area');
    }
  };

  const startAnalysis = async () => {
    if (!problem || !vehicle) return;
    setLoading(true);
    
    // Background analysis (brief delay for realism)
    await new Promise(resolve => setTimeout(resolve, 800));
    
    setStep(2); // Move to Location step
    handleCurrentLocation(); // Auto-detect location
    setLoading(false);
  };

  const findBestOption = async () => {
    setLoading(true);
    setError(null);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      let filtered = (globalMechanics as Mechanic[]).filter((m: Mechanic) => 
        (m.specialty === vehicle || m.specialty === 'General') && m.availability !== 'offline' && m.availability !== 'unavailable'
      );
      
      // If none match specifically, show all available
      if (filtered.length === 0) {
        filtered = (globalMechanics as Mechanic[]).filter(m => m.availability !== 'offline' && m.availability !== 'unavailable');
      }
      
      // Randomize distances to simulate location change (0.5 to 5.0 km)
      const withNewDistances = filtered.map(m => ({
        ...m,
        distance: `${(Math.random() * 4.5 + 0.5).toFixed(1)} km`
      }));
      
      // Shuffle the mechanics
      const shuffled = [...withNewDistances].sort(() => Math.random() - 0.5);
      
      // Find the best one without mutating the shuffled list
      const best = [...shuffled].sort((a, b) => b.rating - a.rating)[0] || shuffled[0];
      
      setMechanics(shuffled);
      setRecommendedMechanic(best);
      setSelectedMechanic(best);
      setStep(3); // Move to Best Option step
    } catch (err) {
      setError('Could not find mechanics. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = () => {
    if (selectedMechanic) {
      const bookingId = Math.random().toString(36).substring(2, 9);
      addBooking({
        id: bookingId,
        mechanic: selectedMechanic,
        problem,
        location,
        lat: mapCenter.lat,
        lng: mapCenter.lng,
        timestamp: Date.now(),
        status: 'pending'
      });
      setActiveTrackingId(bookingId);
      
      setStep(4);
      setShowToast(true);
      // Removed automatic navigation to success page to allow waiting for confirmation
    }
  };

  const renderTracking = () => {
    if (activeBookingsList.length === 0) {
      setShowTracking(false);
      return null;
    }

    if (!activeTrackingId) {
      return (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-3 text-dark-text tracking-tight">Your Active Bookings</h2>
            <p className="text-secondary-text">Select a mechanic to track their progress in real-time</p>
          </div>

          <div className="space-y-4">
            {activeBookingsList.map((booking) => (
              <div 
                key={booking.id}
                onClick={() => setActiveTrackingId(booking.id)}
                className="neumorphic-card p-5 flex items-center gap-5 cursor-pointer hover:border-primary/20 transition-all"
              >
                <img src={booking.mechanic.avatar || booking.mechanic.image} alt="" className="w-14 h-14 rounded-2xl object-cover shadow-sm" />
                <div className="flex-1">
                  <h4 className="font-bold text-dark-text">{booking.mechanic.name}</h4>
                  <p className="text-xs text-secondary-text line-clamp-1">{booking.problem}</p>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold text-primary bg-primary/10 px-3 py-1 rounded-full inline-block uppercase tracking-wider">
                    TRACKING
                  </div>
                  <p className="text-[10px] text-secondary-text/60 mt-2 font-bold">
                    {new Date(booking.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <button 
            onClick={() => setShowTracking(false)}
            className="neumorphic-button w-full py-4 text-secondary-text font-bold"
          >
            Back to Booking
          </button>
        </motion.div>
      );
    }

    if (!currentBooking) return null;

    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-3 text-dark-text tracking-tight">
            {currentBooking.status === 'pending' ? 'Request Sent' : 'Live Tracking'}
          </h2>
          <p className="text-secondary-text font-medium">
            {currentBooking.status === 'pending' 
              ? `Waiting for ${currentBooking.mechanic.name} to confirm...` 
              : `Booking accepted! ${currentBooking.mechanic.name} is on the way!`}
          </p>
        </div>

        <div className="relative h-[450px] rounded-[32px] overflow-hidden shadow-inner border-4 border-white">
          <LeafletMapComponent 
            center={{ lat: currentBooking.lat, lng: currentBooking.lng }} 
            mechanicPos={mechanicPos}
          />
          <div className="absolute top-6 left-6 right-6 glass-panel p-4 flex items-center justify-between z-[1000]">
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full animate-pulse ${currentBooking.status === 'pending' ? 'bg-warning' : 'bg-success'}`}></div>
              <p className="text-xs font-bold text-dark-text uppercase tracking-wider">
                {currentBooking.status === 'pending' ? 'Awaiting Confirmation' : 'Live Connection'}
              </p>
            </div>
            {currentBooking.status !== 'pending' && (
              <p className="text-xs font-bold text-primary">ETA: ~12 mins</p>
            )}
          </div>
          
          {currentBooking.status === 'pending' && (
            <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px] z-[999] flex items-center justify-center pointer-events-none">
              <div className="bg-white/90 px-6 py-3 rounded-2xl shadow-xl flex items-center gap-3">
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                <span className="text-xs font-bold text-dark-text uppercase tracking-widest">Waiting for Mechanic</span>
              </div>
            </div>
          )}
        </div>

        <div className="neumorphic-card p-6 flex items-center gap-5">
          <img src={currentBooking.mechanic.avatar || currentBooking.mechanic.image} alt="" className="w-16 h-16 rounded-2xl object-cover shadow-md" />
          <div className="flex-1">
            <h4 className="font-bold text-dark-text text-lg">{currentBooking.mechanic.name}</h4>
            <div className="flex items-center gap-3 mt-1">
              <div className="flex items-center gap-1 text-warning">
                <Star size={14} fill="currentColor" />
                <span className="text-xs font-bold text-dark-text">{currentBooking.mechanic.rating}</span>
              </div>
              <span className="text-[10px] text-secondary-text font-bold uppercase tracking-widest bg-gray-100 px-2 py-0.5 rounded">PRO</span>
            </div>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => window.location.href = `tel:${currentBooking.mechanic.phone}`}
              className="w-12 h-12 neumorphic-button flex items-center justify-center text-primary hover:scale-105 active:scale-95 transition-all"
              title="Call Mechanic"
            >
              <Phone size={22} />
            </button>
            <button 
              onClick={() => {
                const cleanPhone = currentBooking.mechanic.phone.replace(/\D/g, '');
                window.open(`https://wa.me/${cleanPhone}`, '_blank');
              }}
              className="w-12 h-12 neumorphic-button flex items-center justify-center text-primary hover:scale-105 active:scale-95 transition-all"
              title="Chat with Mechanic"
            >
              <MessageSquare size={22} />
            </button>
          </div>
        </div>

        <div className="flex gap-4">
          <button 
            onClick={() => setActiveTrackingId(null)}
            className="flex-1 py-4 neumorphic-button text-secondary-text font-bold"
          >
            View All
          </button>
          <button 
            onClick={() => {
              removeBooking(currentBooking.id);
              setActiveTrackingId(null);
            }}
            className="flex-1 py-4 rounded-2xl bg-red-50 text-red-500 font-bold border border-red-100 hover:bg-red-100 transition-colors"
          >
            Cancel Booking
          </button>
        </div>
      </motion.div>
    );
  };

  const renderStep = () => {
    if (user?.role === 'mechanic') {
      return (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-3 text-dark-text tracking-tight">Mechanic Dashboard</h2>
            <p className="text-secondary-text">Manage your assigned service requests</p>
          </div>

          <div className="space-y-4">
            {bookings.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                <p className="text-secondary-text font-medium">No assigned bookings at the moment.</p>
              </div>
            ) : (
              bookings.map((booking) => (
                <div key={booking.id} className="neumorphic-card p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-dark-text text-lg">{booking.problem}</h4>
                      <p className="text-xs text-secondary-text font-medium mt-1">{booking.location}</p>
                    </div>
                    <div className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                      booking.status === 'pending' ? 'bg-warning/10 text-warning' :
                      booking.status === 'accepted' ? 'bg-success/10 text-success' :
                      'bg-gray-100 text-secondary-text'
                    }`}>
                      {booking.status || 'pending'}
                    </div>
                  </div>
                  
                    <div className="flex gap-3 pt-2">
                      {booking.status === 'pending' && (
                        <>
                          <button 
                            onClick={() => handleBookingUpdate(booking.id, 'accepted')}
                            className="flex-1 py-3 bg-success text-white rounded-xl font-bold text-xs shadow-lg shadow-success/20"
                          >
                            Accept
                          </button>
                          <button 
                            onClick={() => handleBookingUpdate(booking.id, 'rejected')}
                            className="flex-1 py-3 bg-red-50 text-red-500 rounded-xl font-bold text-xs border border-red-100"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {booking.status === 'accepted' && (
                        <button 
                          onClick={() => handleBookingUpdate(booking.id, 'in-progress')}
                          className="w-full py-3 bg-blue-500 text-white rounded-xl font-bold text-xs shadow-lg shadow-blue-500/20"
                        >
                          Start Service
                        </button>
                      )}
                      {booking.status === 'in-progress' && (
                        <button 
                          onClick={() => handleBookingUpdate(booking.id, 'completed')}
                          className="w-full py-3 bg-primary text-white rounded-xl font-bold text-xs shadow-lg shadow-primary/20"
                        >
                          Mark as Completed
                        </button>
                      )}
                    </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      );
    }

    if (user?.role === 'admin') {
      return (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-10"
        >
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-3 text-dark-text tracking-tight">Admin Control Panel</h2>
            <p className="text-secondary-text">System-wide overview of users and mechanics</p>
          </div>

          <div className="space-y-8">
            <section>
              <h3 className="text-xl font-bold text-dark-text mb-4 flex items-center gap-2">
                <Users size={20} className="text-primary" /> Registered Users ({allUsers.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {allUsers.map(u => (
                  <div key={u.id} className="neumorphic-card p-4 flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-secondary-text">
                      <UserIcon size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-dark-text text-sm">{u.username}</p>
                      <p className="text-[10px] text-secondary-text font-medium">{u.email}</p>
                    </div>
                    <div className="ml-auto">
                      <span className="text-[8px] font-black bg-primary/10 text-primary px-2 py-0.5 rounded uppercase tracking-widest">
                        {u.role}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-dark-text mb-4 flex items-center gap-2">
                <Wrench size={20} className="text-secondary" /> Active Mechanics ({allMechanics.length})
              </h3>
              <div className="grid grid-cols-1 gap-4">
                {allMechanics.map(m => (
                  <div key={m.id} className="neumorphic-card p-4 flex items-center gap-4">
                    <img src={m.avatar || m.image} alt="" className="w-12 h-12 rounded-xl object-cover" />
                    <div className="flex-1">
                      <p className="font-bold text-dark-text text-sm">{m.name}</p>
                      <p className="text-[10px] text-secondary-text font-medium">{m.specialty} • {m.experience}</p>
                    </div>
                    <div className="flex items-center gap-1 text-warning">
                      <Star size={12} fill="currentColor" />
                      <span className="text-xs font-bold text-dark-text">{m.rating}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </motion.div>
      );
    }

    if (showTracking) return renderTracking();

    switch (step) {
      case 1:
        return (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-10"
          >
            <div className="flex justify-between items-start">
              <div className="text-left">
                <h2 className="text-3xl font-bold text-dark-text tracking-tight mb-2">What's the issue?</h2>
                <p className="text-secondary-text font-medium">Describe your problem for instant assistance</p>
              </div>
              {activeBookingsList.length > 0 && (
                <button 
                  onClick={() => setShowTracking(true)}
                  className="neumorphic-button px-4 py-2 text-primary text-xs font-bold flex items-center gap-2"
                >
                  <Truck size={16} /> Booked ({activeBookingsList.length})
                </button>
              )}
            </div>

            <div className="space-y-8">
              <div>
                <p className="text-xs font-bold text-secondary-text uppercase tracking-widest mb-4">Select Vehicle Type</p>
                <div className="grid grid-cols-4 gap-4">
                  {(['Bike', 'Car', 'Truck', 'Cycle'] as VehicleType[]).map((type) => (
                    <button
                      key={type}
                      onClick={() => setVehicle(type)}
                      className={`p-4 rounded-2xl transition-all duration-300 text-sm font-bold ${
                        vehicle === type 
                          ? 'bg-white shadow-inner text-primary ring-2 ring-primary/20' 
                          : 'bg-white shadow-sm text-secondary-text hover:shadow-md'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-secondary-text uppercase tracking-widest mb-4">Problem Details</p>
                <textarea 
                  className="w-full p-6 bg-white/50 border-none rounded-3xl shadow-inner focus:ring-4 focus:ring-primary/5 outline-none transition-all min-h-[160px] text-dark-text font-medium placeholder:text-secondary-text/30"
                  placeholder="e.g. My car has a flat tire and I'm stuck on the highway..."
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                />
              </div>
              
              <div className="flex flex-wrap gap-3">
                {['Flat Tire', 'Engine Issue', 'Battery Dead', 'Fuel Out'].map(tag => (
                  <button 
                    key={tag}
                    onClick={() => setProblem(tag)}
                    className="px-4 py-2 bg-white shadow-sm hover:shadow-md rounded-full text-xs font-bold text-secondary-text transition-all"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-6">
              <button 
                disabled={!problem || !vehicle || loading}
                onClick={startAnalysis}
                className={`w-full py-5 rounded-3xl font-bold text-lg transition-all duration-300 ${
                  !problem || !vehicle 
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-primary to-secondary text-white shadow-xl shadow-primary/30 hover:scale-[1.02]'
                }`}
              >
                {loading ? 'Analyzing...' : 'Get Instant Help'}
              </button>
            </div>
          </motion.div>
        );

      case 2:
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-10"
          >
            <div className="text-center">
              <h2 className="text-3xl font-bold mb-3 text-dark-text tracking-tight">Confirm Your Location</h2>
              <p className="text-secondary-text font-medium">We've detected your location. You can adjust it on the map.</p>
            </div>

            <div className="space-y-8">
              <div className="relative h-[350px] rounded-[32px] overflow-hidden border-4 border-white shadow-inner">
                <LeafletMapComponent 
                  center={mapCenter} 
                  onLocationSelect={handleLocationSelect}
                />
              </div>

              <div className="glass-search p-2 flex items-center">
                <MapPin className="ml-4 text-primary" size={24} />
                <input 
                  type="text"
                  placeholder="Enter your address or landmark"
                  className="w-full pl-4 pr-6 py-4 bg-transparent border-none focus:ring-0 outline-none text-dark-text font-bold"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>

              <button 
                className="neumorphic-button flex items-center justify-center gap-3 w-full py-4 text-primary font-bold"
                onClick={handleCurrentLocation}
              >
                <Navigation size={20} /> Refresh Current Location
              </button>
            </div>

            <div className="flex gap-4 pt-6">
              <button onClick={() => setStep(1)} className="flex-1 py-4 neumorphic-button text-secondary-text font-bold">Back</button>
              <button 
                disabled={!location || loading}
                onClick={findBestOption}
                className="flex-[2] py-4 rounded-2xl bg-gradient-to-r from-primary to-secondary text-white font-bold shadow-xl shadow-primary/30"
              >
                {loading ? 'Searching...' : 'Find Best Mechanic'}
              </button>
            </div>
          </motion.div>
        );

      case 3:
        const otherMechanics = mechanics.filter(m => m.id !== recommendedMechanic?.id);
        
        return (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-10"
          >
            <div className="text-center">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-success/10 text-success rounded-full text-[10px] font-black uppercase tracking-widest mb-4">
                <CheckCircle2 size={14} /> RECOMMENDED OPTION
              </div>
              <h2 className="text-3xl font-bold mb-3 text-dark-text tracking-tight">Best Match Found</h2>
              <p className="text-secondary-text font-medium">Based on your issue: <span className="text-primary font-bold">"{problem}"</span></p>
            </div>

            {recommendedMechanic && (
              <div className="relative">
                {recommendedMechanic.rating >= 4.9 && (
                  <div className="absolute -top-3 -right-3 z-10 bg-gradient-to-r from-accent to-yellow-400 text-dark-text text-[10px] font-black px-3 py-1.5 rounded-xl shadow-lg rotate-12 uppercase tracking-widest">
                    TOP RATED
                  </div>
                )}
                <MechanicCard 
                  mechanic={recommendedMechanic}
                  isSelected={selectedMechanic?.id === recommendedMechanic.id}
                  onSelect={(mech) => setSelectedMechanic(mech)}
                />
              </div>
            )}

            <div className="bg-white/50 p-6 rounded-3xl shadow-inner space-y-4">
              <h4 className="text-sm font-bold flex items-center gap-2 text-dark-text">
                <AlertCircle size={18} className="text-primary" /> Why this mechanic?
              </h4>
              <ul className="text-xs text-secondary-text space-y-3 font-medium">
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                  Specialized in {vehicle} {problem.toLowerCase()}
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                  Closest professional at {recommendedMechanic?.distance}
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                  Highest rated expert available now
                </li>
              </ul>
            </div>

            {otherMechanics.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-dark-text tracking-tight">Other Available Experts</h3>
                  <span className="text-[10px] font-bold text-secondary-text uppercase tracking-widest bg-gray-100 px-2 py-1 rounded">{otherMechanics.length} more found</span>
                </div>
                <div className="grid grid-cols-1 gap-6">
                  {otherMechanics.map((m) => (
                    <MechanicCard 
                      key={m.id}
                      mechanic={m}
                      isSelected={selectedMechanic?.id === m.id}
                      onSelect={(mech) => setSelectedMechanic(mech)}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-4 pt-6">
              <button onClick={() => setStep(2)} className="flex-1 py-4 neumorphic-button text-secondary-text font-bold">Back</button>
              <button 
                disabled={!selectedMechanic}
                onClick={handleBooking}
                className="flex-[2] py-4 rounded-2xl bg-gradient-to-r from-primary to-secondary text-white font-bold shadow-xl shadow-primary/30"
              >
                Confirm & Book Now
              </button>
            </div>
          </motion.div>
        );

      case 4:
        const myLatestBooking = activeBookingsList.find(b => b.id === activeTrackingId) || activeBookingsList[activeBookingsList.length - 1];
        const isAccepted = myLatestBooking?.status === 'accepted';
        
        return (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-16 text-center space-y-10"
          >
            <div className={`w-28 h-28 ${isAccepted ? 'bg-success' : 'bg-primary'} rounded-[32px] flex items-center justify-center mx-auto text-white shadow-2xl relative transition-colors duration-500`}>
              {isAccepted ? <CheckCircle2 size={56} /> : <Clock className="animate-pulse" size={56} />}
              {!isAccepted && <div className="absolute inset-0 border-4 border-white/20 rounded-[32px] border-t-white animate-spin"></div>}
            </div>
            <div className="space-y-3">
              <h2 className="text-4xl font-extrabold text-dark-text tracking-tight">
                {isAccepted ? 'Booking Accepted!' : 'Request Sent'}
              </h2>
              <p className="text-secondary-text text-lg font-medium">
                {isAccepted 
                  ? 'The mechanic is now heading to your location.' 
                  : 'We are waiting for the mechanic to accept your service.'}
              </p>
            </div>
            <div className="neumorphic-card p-8 text-left space-y-6 max-w-md mx-auto">
              <div className="flex items-center gap-5">
                <img src={selectedMechanic?.avatar || selectedMechanic?.image} alt="" className="w-16 h-16 rounded-2xl object-cover shadow-md" />
                <div>
                  <p className="font-bold text-dark-text text-lg">{selectedMechanic?.name}</p>
                  <p className={`text-xs font-bold uppercase tracking-widest ${isAccepted ? 'text-primary' : 'text-warning'}`}>
                    {isAccepted ? 'Arriving in ~15 mins' : 'Awaiting Confirmation...'}
                  </p>
                </div>
              </div>
              <div className="h-px bg-gray-100" />
              <p className="text-sm text-secondary-text leading-relaxed font-medium">
                {isAccepted 
                  ? 'Booking accepted successfully! Now the mechanic will be coming to your location. Stay safe and keep your phone ready.' 
                  : 'The mechanic has received your problem details. Once they accept, you will see their live location.'}
              </p>
              
              <button 
                onClick={() => setShowTracking(true)}
                className="w-full py-4 bg-dark-text text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 shadow-lg hover:scale-[1.02] active:scale-95 transition-all"
              >
                <Truck size={18} /> View Live Tracking
              </button>
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-[calc(100vh-160px)] py-16 px-4 bg-background page-transition">
      <div className="max-w-3xl mx-auto">
        {user?.role === 'user' && (
          <div className="mb-12">
            <ProgressStepper currentStep={step} steps={steps} />
          </div>
        )}
        
        <div className="neumorphic-card p-8 md:p-12 relative overflow-hidden">
          {/* Decorative background blobs */}
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10"></div>
          <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-secondary/5 rounded-full blur-3xl -z-10"></div>

          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loader"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-12"
              >
                <div className="text-center mb-12">
                  <Loader />
                  <p className="mt-6 text-secondary-text font-bold animate-pulse">Finding the best match for you...</p>
                </div>
                <div className="grid grid-cols-1 gap-6">
                  <SkeletonCard />
                  <SkeletonCard />
                </div>
              </motion.div>
            ) : (
              renderStep()
            )}
          </AnimatePresence>
        </div>
      </div>

      <Toast 
        message="Booking Confirmed! Redirecting..." 
        isVisible={showToast} 
        onClose={() => setShowToast(false)} 
      />
    </div>
  );
}
