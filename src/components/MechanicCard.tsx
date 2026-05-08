import React, { Key } from 'react';
import { Star, MapPin, Phone, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';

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
}

interface MechanicCardProps {
  key?: Key;
  mechanic: Mechanic;
  onSelect?: (mechanic: Mechanic) => void;
  isSelected?: boolean;
}

export default function MechanicCard({ mechanic, onSelect, isSelected }: MechanicCardProps) {
  const mechanicImage = mechanic.avatar || mechanic.image;
  
  return (
    <motion.div 
      whileHover={{ y: -8 }}
      className={`neumorphic-card p-6 cursor-pointer transition-all duration-300 ${
        isSelected ? 'border-2 border-primary/30 ring-4 ring-primary/5' : ''
      }`}
      onClick={() => onSelect?.(mechanic)}
    >
      <div className="flex gap-5">
        <div className="relative flex-shrink-0">
          <img 
            src={mechanicImage} 
            alt={mechanic.name} 
            className="w-20 h-20 rounded-2xl object-cover shadow-md"
            referrerPolicy="no-referrer"
          />
          <div className="absolute -bottom-2 -right-2 bg-white px-2 py-0.5 rounded-lg shadow-sm border border-border flex items-center gap-1">
            <Star size={12} className="text-warning" fill="currentColor" />
            <span className="text-xs font-bold text-dark-text">{mechanic.rating}</span>
          </div>
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-start mb-1">
            <h3 className="font-bold text-lg text-dark-text tracking-tight">{mechanic.name}</h3>
          </div>
          <p className="text-xs font-bold text-primary uppercase tracking-wider mb-2">{mechanic.specialty} Specialist</p>
          <p className="text-xs text-secondary-text mb-3">{mechanic.experience} experience</p>
          <div className="flex items-center gap-1.5 text-secondary-text text-[10px] font-medium">
            <MapPin size={12} />
            <span>{mechanic.distance} away</span>
          </div>
        </div>
      </div>
      
      <div className="mt-6 flex gap-3">
        <button 
          onClick={(e) => {
            e.stopPropagation();
            window.location.href = `tel:${mechanic.phone}`;
          }}
          className="flex-1 py-2.5 px-3 neumorphic-button text-dark-text text-xs font-bold flex items-center justify-center gap-2 transition-transform active:scale-95"
        >
          <Phone size={14} />
          Call
        </button>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            // Clean phone number for WhatsApp link (digits only)
            const cleanPhone = mechanic.phone.replace(/\D/g, '');
            window.open(`https://wa.me/${cleanPhone}`, '_blank');
          }}
          className="flex-1 py-2.5 px-3 neumorphic-button text-dark-text text-xs font-bold flex items-center justify-center gap-2 transition-transform active:scale-95"
        >
          <MessageSquare size={14} />
          Chat
        </button>
        {onSelect && (
          <button 
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all duration-300 border-2 ${
              isSelected 
                ? 'bg-success border-success text-white shadow-lg shadow-success/20' 
                : 'bg-primary border-primary text-white shadow-lg shadow-primary/20 hover:scale-105'
            }`}
          >
            {isSelected ? 'Selected' : 'Book Now'}
          </button>
        )}
      </div>
    </motion.div>
  );
}
