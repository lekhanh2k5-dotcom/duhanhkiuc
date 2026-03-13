import { ArrowLeft, Search, Star, MapPin } from 'lucide-react';

interface BattleMapOverviewProps {
  onLocationSelect: () => void;
  onBack: () => void;
}

const mockLocations = [
  { id: '1', name: 'Thành Cổ Quảng Trị', stories: 42, lat: 30, lng: 40, type: 'major' },
  { id: '2', name: 'Cầu Hiền Lương', stories: 28, lat: 55, lng: 35, type: 'major' },
  { id: '3', name: 'Đồi A4', stories: 15, lat: 45, lng: 65, type: 'battle' },
  { id: '4', name: 'Sông Thạch Hãn', stories: 19, lat: 65, lng: 50, type: 'battle' }
];

const veteranAvatars = [
  { id: '1', photo: 'https://images.unsplash.com/photo-1761580525127-392880387ca4?w=100', top: 35, left: 38 },
  { id: '2', photo: 'https://images.unsplash.com/photo-1573484558036-07304d175b57?w=100', top: 58, left: 33 },
  { id: '3', photo: 'https://images.unsplash.com/photo-1761580525127-392880387ca4?w=100', top: 48, left: 63 }
];

export default function BattleMapOverview({ onLocationSelect, onBack }: BattleMapOverviewProps) {
  return (
    <div className="h-full w-full relative overflow-hidden bg-gradient-to-br from-gray-900 to-gray-800">
      {/* 3D Topographic Map */}
      <div className="absolute inset-0">
        {/* Terrain base */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#2a4a2a] to-[#1a3a1a]">
          {/* Elevation lines */}
          <svg className="absolute inset-0 w-full h-full opacity-20">
            <defs>
              <pattern id="topo-lines" width="120" height="120" patternUnits="userSpaceOnUse">
                <path d="M 60,10 Q 80,30 90,50 T 110,90" fill="none" stroke="#4ade80" strokeWidth="1" />
                <path d="M 30,20 Q 50,40 60,60 T 80,100" fill="none" stroke="#4ade80" strokeWidth="1" />
                <path d="M 10,50 Q 30,70 40,90" fill="none" stroke="#4ade80" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#topo-lines)" />
          </svg>

          {/* 3D terrain effect */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        </div>

        {/* Red Heatmap Zones */}
        <div className="absolute top-[32%] left-[35%] w-64 h-64 bg-red-600/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-[60%] left-[60%] w-48 h-48 bg-red-600/25 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '1.5s' }} />
        <div className="absolute top-[42%] left-[58%] w-56 h-56 bg-red-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '0.8s' }} />
      </div>

      {/* Back Button */}
      <button 
        onClick={onBack}
        className="absolute top-6 left-6 z-30 bg-black/60 backdrop-blur-sm text-white hover:bg-black/80 p-3 rounded-full transition-colors"
      >
        <ArrowLeft size={32} />
      </button>

      {/* Search Bar - Glassmorphism */}
      <div className="absolute top-6 left-20 right-6 z-20">
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-6 py-4 flex items-center gap-4 shadow-xl">
          <Search size={28} className="text-white/80" />
          <input 
            type="text" 
            placeholder="Tìm địa điểm lịch sử..."
            className="flex-1 bg-transparent text-white text-xl outline-none placeholder:text-white/50"
          />
        </div>
      </div>

      {/* Gold Star Markers */}
      {mockLocations.map((location) => (
        <button
          key={location.id}
          onClick={onLocationSelect}
          className="absolute group transition-transform hover:scale-110 z-10"
          style={{
            top: `${location.lat}%`,
            left: `${location.lng}%`,
          }}
        >
          {location.type === 'major' ? (
            <>
              <Star size={64} className="text-yellow-400 drop-shadow-2xl animate-pulse" fill="currentColor" />
              <div className="absolute -top-20 left-1/2 -translate-x-1/2 bg-black/90 backdrop-blur-sm text-white px-5 py-3 rounded-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-xl">{location.name}</p>
                <p className="text-sm text-yellow-400">{location.stories} câu chuyện</p>
              </div>
            </>
          ) : (
            <>
              <MapPin size={48} className="text-red-500 drop-shadow-lg" fill="currentColor" />
              <div className="absolute -top-16 left-1/2 -translate-x-1/2 bg-black/80 text-white px-4 py-2 rounded-lg text-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                {location.name}
              </div>
            </>
          )}
        </button>
      ))}

      {/* Veteran Avatars */}
      {veteranAvatars.map((avatar) => (
        <div
          key={avatar.id}
          className="absolute z-10"
          style={{
            top: `${avatar.top}%`,
            left: `${avatar.left}%`,
          }}
        >
          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-cyan-400 shadow-lg shadow-cyan-400/50 animate-pulse">
            <img 
              src={avatar.photo}
              alt="Veteran"
              className="w-full h-full object-cover grayscale"
            />
          </div>
        </div>
      ))}

      {/* Bottom Sheet - Glassmorphism */}
      <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/90 to-black/60 backdrop-blur-xl border-t border-white/10 rounded-t-3xl px-6 py-6">
        <div className="w-16 h-1.5 bg-white/30 rounded-full mx-auto mb-4" />
        
        <h2 className="text-2xl text-white mb-4">Ký ức quanh đây</h2>
        
        <div className="space-y-3 max-h-48 overflow-y-auto">
          {mockLocations.slice(0, 3).map((location) => (
            <button
              key={location.id}
              onClick={onLocationSelect}
              className="w-full bg-white/10 backdrop-blur-sm hover:bg-white/20 border border-white/10 rounded-xl px-5 py-4 flex items-center justify-between transition-colors"
            >
              <div className="text-left">
                <p className="text-lg text-white">{location.name}</p>
                <p className="text-sm text-white/60">{location.stories} câu chuyện</p>
              </div>
              <div className="flex items-center gap-2">
                <Star size={20} className="text-yellow-400" fill="currentColor" />
                <span className="text-white/80 text-sm">Xem ngay</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="absolute top-32 right-6 z-20 bg-black/60 backdrop-blur-sm rounded-2xl px-6 py-5 space-y-3">
        <div className="flex items-center gap-3">
          <Star size={24} className="text-yellow-400" fill="currentColor" />
          <span className="text-white text-sm">Địa điểm chính</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 bg-red-600/40 rounded-full" />
          <span className="text-white text-sm">Vùng giao tranh</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-full border-2 border-cyan-400 bg-gray-600" />
          <span className="text-white text-sm">Cựu chiến binh</span>
        </div>
      </div>
    </div>
  );
}
