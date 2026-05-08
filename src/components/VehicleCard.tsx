import React, { Key } from 'react';
import { Bike, Car, Truck } from 'lucide-react';
import { motion } from 'motion/react';

interface VehicleCardProps {
  key?: Key;
  type: 'Bike' | 'Car' | 'Truck';
  isSelected?: boolean;
  onSelect: (type: 'Bike' | 'Car' | 'Truck') => void;
}

export default function VehicleCard({ type, isSelected, onSelect }: VehicleCardProps) {
  const icons = {
    Bike: <Bike size={32} />,
    Car: <Car size={32} />,
    Truck: <Truck size={32} />,
  };

  const descriptions = {
    Bike: 'Fastest for minor repairs',
    Car: 'Standard roadside help',
    Truck: 'Heavy duty & towing',
  };

  return (
    <motion.div
      whileTap={{ scale: 0.95 }}
      whileHover={{ y: -8 }}
      className={`neumorphic-card p-6 flex flex-col items-center text-center gap-4 cursor-pointer transition-all duration-300 border-2 ${
        isSelected 
          ? 'border-primary/50 bg-white shadow-lg scale-105' 
          : 'border-transparent hover:border-primary/20'
      }`}
      onClick={() => onSelect(type)}
    >
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 ${
        isSelected 
          ? 'bg-gradient-to-br from-primary to-secondary text-white shadow-lg shadow-primary/30 rotate-12' 
          : 'bg-gray-100 text-gray-500 shadow-inner'
      }`}>
        {icons[type]}
      </div>
      <div>
        <h3 className={`font-black text-xl mb-1 transition-colors ${isSelected ? 'text-primary' : 'text-dark-text'}`}>{type}</h3>
        <p className="text-[10px] font-bold text-secondary-text uppercase tracking-widest leading-tight">{descriptions[type]}</p>
      </div>
      
      {isSelected && (
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full border-2 border-white shadow-md flex items-center justify-center"
        >
          <div className="w-2 h-2 bg-white rounded-full"></div>
        </motion.div>
      )}
    </motion.div>
  );
}
