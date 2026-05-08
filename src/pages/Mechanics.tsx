import React from 'react';
import { Search, Filter, Star, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import MechanicCard from '../components/MechanicCard';
import Loader, { SkeletonCard } from '../components/Loader';
import { useUser } from '../context/UserContext';
import mechanicsData from '../data/mechanics.json';

interface Mechanic {
  id: string | number;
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

export default function Mechanics() {
  const { mechanics: globalMechanics } = useUser();
  const [filtered, setFiltered] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [filter, setFilter] = React.useState('All');
  const [searchTerm, setSearchTerm] = React.useState('');

  React.useEffect(() => {
    if (globalMechanics) {
      setLoading(false);
    }
  }, [globalMechanics]);

  React.useEffect(() => {
    let result = (globalMechanics || []).filter(m => m.availability !== 'offline' && m.availability !== 'unavailable');
    if (filter !== 'All') {
      result = result.filter(m => m.specialty === filter);
    }
    if (searchTerm) {
      result = result.filter(m => m.name?.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    setFiltered(result);
  }, [filter, searchTerm, globalMechanics]);

  return (
    <div className="page-transition bg-background min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 mb-16">
          <div>
            <h1 className="text-5xl font-extrabold text-dark-text mb-3 tracking-tight">Our Professionals</h1>
            <p className="text-secondary-text text-lg">Highly rated mechanics ready to help you anytime.</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-6 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-72">
              <div className="glass-search p-1 flex items-center">
                <Search className="ml-3 text-secondary-text" size={20} />
                <input 
                  type="text" 
                  placeholder="Search by name..."
                  className="w-full pl-3 pr-4 py-3 bg-transparent border-none focus:ring-0 outline-none text-dark-text font-medium placeholder:text-secondary-text/50"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="flex items-center gap-2 neumorphic-card p-1.5 rounded-2xl">
              {['All', 'Bike', 'Car', 'Truck'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${
                    filter === f 
                      ? 'bg-white shadow-sm text-primary' 
                      : 'text-secondary-text hover:text-dark-text'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {[1, 2, 3, 4, 5, 6].map(i => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24 neumorphic-card max-w-2xl mx-auto">
            <div className="w-24 h-24 bg-white shadow-sm rounded-3xl flex items-center justify-center mx-auto mb-6 text-secondary-text/30">
              <Filter size={40} />
            </div>
            <h3 className="text-2xl font-bold text-dark-text mb-3">No mechanics found</h3>
            <p className="text-secondary-text mb-8">Try adjusting your filters or search term to find what you're looking for.</p>
            <button 
              onClick={() => {setFilter('All'); setSearchTerm('');}}
              className="neumorphic-button px-8 py-3 text-primary font-bold"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {filtered.map((m) => (
              <MechanicCard key={m.id} mechanic={m} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
