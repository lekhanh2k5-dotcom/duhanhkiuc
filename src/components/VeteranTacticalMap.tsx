import { ArrowLeft, Mic, Compass, MapPin, Star } from 'lucide-react';
import { Location } from '../App';
import { Screen } from '../App';

interface VeteranTacticalMapProps {
  onLocationSelect: (location: Location) => void;
  onNavigate: (screen: Screen) => void;
  onBack: () => void;
}

const mockLocations: Location[] = [
  {
    id: '1',
    name: 'Thành Cổ Quảng Trị',
    description: 'Di tích lịch sử quốc gia đặc biệt',
    lat: 16.7465,
    lng: 107.1857,
    type: 'major'
  },
  {
    id: '2',
    name: 'Cầu Hiền Lương',
    description: 'Dòng sông Bến Hải',
    lat: 16.9333,
    lng: 107.0500,
    type: 'major'
  },
  {
    id: '3',
    name: 'Vùng Đồi A4',
    description: 'Trận địa pháo binh',
    lat: 16.7800,
    lng: 107.1200,
    type: 'battle'
  }
];

const mockNearbyMemories = [
  { name: 'Nguyễn Văn A', distance: '0.5km', unit: 'Sư đoàn 304', photo: 'https://images.unsplash.com/photo-1761580525127-392880387ca4?w=200' },
  { name: 'Trần Văn B', distance: '1.2km', unit: 'Sư đoàn 308', photo: 'https://images.unsplash.com/photo-1573484558036-07304d175b57?w=200' },
  { name: 'Lê Văn C', distance: '2.1km', unit: 'Đại đoàn 12', photo: 'https://images.unsplash.com/photo-1761580525127-392880387ca4?w=200' }
];

export default function VeteranTacticalMap({ onLocationSelect, onNavigate, onBack }: VeteranTacticalMapProps) {
  return (
    <div className="h-full w-full relative overflow-hidden bg-[#2a3a2a]">
      {/* 3D Tactical Map */}
      <div className="absolute inset-0">
        {/* Simulated 3D Terrain */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#3a4a3a] to-[#2a3a2a]">
          {/* Topographic lines */}
          <svg className="absolute inset-0 w-full h-full opacity-30">
            <pattern id="topo" width="100" height="100" patternUnits="userSpaceOnUse">
              <circle cx="50" cy="50" r="30" fill="none" stroke="#556B2F" strokeWidth="1" />
              <circle cx="50" cy="50" r="20" fill="none" stroke="#556B2F" strokeWidth="1" />
              <circle cx="50" cy="50" r="10" fill="none" stroke="#556B2F" strokeWidth="1" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#topo)" />
          </svg>

          {/* Roads - Sepia toned */}
          <svg className="absolute inset-0 w-full h-full">
            <line x1="10%" y1="30%" x2="90%" y2="35%" stroke="#8B7355" strokeWidth="8" opacity="0.6" />
            <line x1="30%" y1="10%" x2="40%" y2="90%" stroke="#8B7355" strokeWidth="6" opacity="0.5" />
            <line x1="60%" y1="20%" x2="70%" y2="80%" stroke="#8B7355" strokeWidth="6" opacity="0.5" />
          </svg>

          {/* Red Heat Zones */}
          <div className="absolute top-[25%] left-[40%] w-48 h-48 bg-red-600/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute top-[60%] left-[65%] w-32 h-32 bg-red-600/20 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        {/* Location Pins */}
        {mockLocations.map((location, index) => (
          <button
            key={location.id}
            onClick={() => onLocationSelect(location)}
            className="absolute group transition-transform hover:scale-110"
            style={{
              top: `${30 + index * 25}%`,
              left: `${35 + index * 15}%`,
            }}
          >
            {location.type === 'major' ? (
              <>
                <Star size={80} className="text-yellow-400 drop-shadow-2xl" fill="currentColor" />
                <div className="absolute -top-20 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-sm text-white px-6 py-3 rounded-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-2xl">{location.name}</p>
                  <p className="text-xl text-white/60">{location.description}</p>
                </div>
              </>
            ) : (
              <>
                <MapPin size={64} className="text-red-500 drop-shadow-lg" fill="currentColor" />
                <div className="absolute -top-16 left-1/2 -translate-x-1/2 bg-black/80 text-white px-4 py-2 rounded-lg text-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                  {location.name}
                </div>
              </>
            )}
          </button>
        ))}
      </div>

      {/* Header Controls */}
      <div className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-b from-black/60 to-transparent px-8 py-6">
        <div className="flex items-center gap-6">
          <button
            onClick={onBack}
            className="text-white hover:bg-white/20 p-4 rounded-xl transition-colors"
          >
            <ArrowLeft size={48} strokeWidth={2.5} />
          </button>

          {/* Search Bar with Voice */}
          <div className="flex-1 bg-white/90 backdrop-blur-sm rounded-2xl px-8 py-5 flex items-center gap-4">
            <Mic size={40} className="text-[#556B2F]" />
            <input
              type="text"
              placeholder="Nói hoặc gõ tên địa điểm..."
              className="flex-1 bg-transparent text-3xl text-gray-800 outline-none placeholder:text-gray-400"
            />
          </div>

          <button
            onClick={() => onNavigate('veteran-profile')}
            className="w-20 h-20 rounded-full overflow-hidden border-4 border-white shadow-xl hover:scale-105 transition-transform"
          >
            <img
              src="https://images.unsplash.com/photo-1761580525127-392880387ca4?w=200"
              alt="Profile"
              className="w-full h-full object-cover"
            />
          </button>
        </div>
      </div>

      {/* Compass */}
      <div className="absolute top-32 right-8 z-20">
        <div className="w-32 h-32 bg-black/70 backdrop-blur-sm rounded-full border-4 border-[#556B2F] flex items-center justify-center shadow-2xl">
          <Compass size={64} className="text-white" />
        </div>
      </div>

      {/* Bottom Sheet - Nearby Memories */}
      <div className="absolute bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-sm rounded-t-3xl shadow-2xl px-8 py-8">
        <div className="w-24 h-2 bg-gray-300 rounded-full mx-auto mb-6" />

        <h2 className="text-4xl mb-6 text-gray-800">Ký ức đồng đội quanh đây</h2>

        <div className="space-y-4 max-h-64 overflow-y-auto">
          {mockNearbyMemories.map((memory, index) => (
            <div
              key={index}
              className="bg-gray-50 rounded-2xl px-6 py-5 flex items-center gap-6 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-gray-300">
                <img
                  src={memory.photo}
                  alt={memory.name}
                  className="w-full h-full object-cover grayscale"
                />
              </div>
              <div className="flex-1">
                <p className="text-3xl text-gray-800">{memory.name}</p>
                <p className="text-2xl text-gray-500">{memory.unit}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl text-[#556B2F]">{memory.distance}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
