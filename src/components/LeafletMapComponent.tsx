import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix for default marker icons in Leaflet with Vite
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapProps {
  center: { lat: number; lng: number };
  onLocationSelect?: (location: { lat: number; lng: number; address?: string }) => void;
  mechanicPos?: { lat: number; lng: number };
}

const MechanicIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #3b82f6; width: 36px; height: 36px; border-radius: 12px; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4); transform: rotate(45deg);"><div style="transform: rotate(-45deg); display: flex; align-items: center; justify-content: center;"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-4.493-1.498a1 1 0 0 1-.684-.948V6a2 2 0 0 0-2-2h-2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg></div></div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

// Component to handle map clicks and marker updates
function MapEvents({ onLocationSelect }: { onLocationSelect?: (loc: { lat: number; lng: number }) => void }) {
  useMapEvents({
    click(e) {
      if (onLocationSelect) {
        onLocationSelect({ lat: e.latlng.lat, lng: e.latlng.lng });
      }
    },
  });
  return null;
}

// Component to update map view when center changes
function ChangeView({ center }: { center: { lat: number; lng: number } }) {
  const map = useMap();
  useEffect(() => {
    map.setView([center.lat, center.lng]);
  }, [center, map]);
  return null;
}

const LeafletMapComponent: React.FC<MapProps> = ({ center, onLocationSelect, mechanicPos }) => {
  return (
    <div className="rounded-[2rem] overflow-hidden border-4 border-white shadow-xl bg-gray-50 h-[350px] relative neumorphic-card">
      <MapContainer 
        center={[center.lat, center.lng]} 
        zoom={13} 
        scrollWheelZoom={false}
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ChangeView center={center} />
        <MapEvents onLocationSelect={onLocationSelect} />
        <Marker position={[center.lat, center.lng]} />
        {mechanicPos && (
          <Marker position={[mechanicPos.lat, mechanicPos.lng]} icon={MechanicIcon} />
        )}
      </MapContainer>
      
      {onLocationSelect && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-[1000] glass-panel px-5 py-2.5 rounded-2xl border border-white/50 text-[10px] font-black text-dark-text shadow-xl flex items-center gap-3 backdrop-blur-md">
          <div className="w-2.5 h-2.5 bg-primary rounded-full animate-ping" />
          <span className="uppercase tracking-[0.2em]">Click map to set location</span>
        </div>
      )}
    </div>
  );
};

export default React.memo(LeafletMapComponent);
