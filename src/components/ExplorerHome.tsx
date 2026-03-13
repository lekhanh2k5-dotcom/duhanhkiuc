import { useState } from 'react';
import { Heart, MessageCircle, Share2, ArrowLeft, MapPin, Map, Scan, User, Library, Zap, Camera, Bell } from 'lucide-react';
import mapOld from '../assets/map_old.jpg';
import mapNow from '../assets/map_now.jpg';
import { Story, Screen } from '../App';

interface ExplorerHomeProps {
  onStorySelect: (story: Story) => void;
  onNavigate: (screen: Screen) => void;
  onArtifactSelect: () => void;    // → ArtifactViewer (T-54 tank)
  onSoldiersSelect: () => void;    // → StoryDetail (soldiers story)
  onNotifications: () => void;
  onBack: () => void;
}

const mockStories: Story[] = [
  {
    id: '1',
    title: 'Trận chiến Quảng Trị 1972',
    location: 'Thành Cổ Quảng Trị',
    year: '1972',
    veteranName: 'Nguyễn Văn B',
    veteranPhoto: 'https://images.unsplash.com/photo-1761580525127-392880387ca4?w=400',
    audioTranscript: 'Tháng 6 năm 1972, chúng tôi bảo vệ thành cổ trong 81 ngày đêm...',
    thumbnailUrl: mapOld,
    lat: 16.7465,
    lng: 107.1857,
  },
  {
    id: '2',
    title: 'Cầu Hiền Lương',
    location: 'Sông Bến Hải',
    year: '1954-1975',
    veteranName: 'Trần Văn C',
    veteranPhoto: 'https://images.unsplash.com/photo-1573484558036-07304d175b57?w=400',
    audioTranscript: 'Cây cầu này chia đôi đất nước, nhưng không thể chia đôi trái tim...',
    thumbnailUrl: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=800',
    lat: 16.9333,
    lng: 107.0500,
  },
];

// ─── Interactive AR 3D Objects config ────────────────────────────────────────
// Mỗi object là một hitbox với nhãn + màu riêng, khi tap → navigate tương ứng
const AR_HINT_DURATION = 3000; // ms

export default function ExplorerHome({ onStorySelect, onNavigate, onArtifactSelect, onSoldiersSelect, onNotifications, onBack }: ExplorerHomeProps) {
  const [timelineValue, setTimelineValue] = useState(50);
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>(null);
  const [tappedObject, setTappedObject] = useState<string | null>(null);

  const handleHotspotClick = (story: Story) => {
    setSelectedHotspot(story.id);
    setTimeout(() => onStorySelect(story), 300);
  };

  const handleARObjectTap = (id: string, action: () => void) => {
    setTappedObject(id);
    setTimeout(() => {
      action();
      setTappedObject(null);
    }, 400);
  };

  // AR objects visibility: only show when timeline is in "past" mode (< 50)
  const arObjectOpacity = timelineValue < 50 ? (50 - timelineValue) / 50 : 0;
  const arActive = timelineValue < 50;

  return (
    <div className="h-full w-full relative overflow-hidden bg-black">

      {/* ── Camera View Background ── */}
      <div className="absolute inset-0">
        {/* map_old — quá khứ (1972), hiện khi kéo sang trái */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-all duration-300"
          style={{
            backgroundImage: `url(${mapOld})`,
            opacity: 1 - timelineValue / 100,
          }}
        />
        {/* map_now — hiện tại (2026), hiện khi kéo sang phải */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-all duration-300"
          style={{
            backgroundImage: `url(${mapNow})`,
            opacity: timelineValue / 100,
          }}
        />

        {/* ══════════════════════════════════════════════
            AR INTERACTIVE 3D OBJECTS
            Opacity follows timeline slider (past = visible)
        ══════════════════════════════════════════════ */}
        <div
          className="absolute inset-0"
          style={{ opacity: arObjectOpacity, pointerEvents: arActive ? 'auto' : 'none' }}
        >

          {/* ── Object 1: Xe tăng T-54 ── */}
          <button
            onClick={() => handleARObjectTap('tank', onArtifactSelect)}
            className="absolute group"
            style={{ top: '42%', left: '28%' }}
          >
            {/* Outer pulse ring */}
            <div
              className="absolute -inset-4 rounded-xl opacity-40 group-hover:opacity-70 transition-opacity"
              style={{
                background: 'radial-gradient(ellipse, rgba(34,211,238,0.3) 0%, transparent 70%)',
                animation: 'ar-pulse 2.5s ease-in-out infinite',
              }}
            />
            {/* Hitbox frame */}
            <div
              className={`relative w-56 h-36 rounded-xl border-2 transition-all ${tappedObject === 'tank'
                ? 'border-white bg-white/20 scale-95'
                : 'border-cyan-400/80 bg-cyan-400/10 hover:bg-cyan-400/20 hover:border-cyan-400'
                }`}
              style={{ boxShadow: '0 0 20px rgba(34,211,238,0.4), inset 0 0 20px rgba(34,211,238,0.05)' }}
            >
              {/* Corner brackets */}
              {[['top-0 left-0', 'border-t-2 border-l-2'], ['top-0 right-0', 'border-t-2 border-r-2'],
              ['bottom-0 left-0', 'border-b-2 border-l-2'], ['bottom-0 right-0', 'border-b-2 border-r-2']
              ].map(([pos, cls], i) => (
                <div key={i} className={`absolute ${pos} w-4 h-4 border-cyan-400 ${cls}`} />
              ))}
              {/* Tank icon inside */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-5xl mb-1">🪖</div>
                  <div className="w-full h-0.5 bg-cyan-400/40" />
                </div>
              </div>
              {/* Scan line */}
              <div
                className="absolute left-0 right-0 h-px bg-cyan-400/60"
                style={{ animation: 'ar-scanline 2s linear infinite' }}
              />
            </div>
            {/* Label badge */}
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap">
              <div className="bg-black/80 backdrop-blur-sm border border-cyan-400/60 rounded-lg px-3 py-1.5 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
                <span className="text-cyan-400 text-sm">Xe tăng T-54</span>
                <Zap size={12} className="text-cyan-400" />
              </div>
              <p className="text-cyan-400/60 text-xs text-center mt-1">Sư đoàn Thiết giáp · 1972</p>
            </div>
            {/* Tap CTA */}
            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
              <span className="text-white/50 text-xs">Chạm để xem chi tiết </span>
            </div>
          </button>

          {/* ── Object 2: Đại đội Bộ binh ── */}
          <button
            onClick={() => handleARObjectTap('soldiers', onSoldiersSelect)}
            className="absolute group"
            style={{ top: '24%', left: '14%' }}
          >
            <div
              className="absolute -inset-4 rounded-xl opacity-40 group-hover:opacity-70 transition-opacity"
              style={{
                background: 'radial-gradient(ellipse, rgba(74,222,128,0.3) 0%, transparent 70%)',
                animation: 'ar-pulse 2s ease-in-out infinite',
                animationDelay: '0.6s',
              }}
            />
            <div
              className={`relative w-36 h-52 rounded-xl border-2 transition-all ${tappedObject === 'soldiers'
                ? 'border-white bg-white/20 scale-95'
                : 'border-green-400/80 bg-green-400/10 hover:bg-green-400/20 hover:border-green-400'
                }`}
              style={{ boxShadow: '0 0 18px rgba(74,222,128,0.4), inset 0 0 18px rgba(74,222,128,0.05)' }}
            >
              {[['top-0 left-0', 'border-t-2 border-l-2'], ['top-0 right-0', 'border-t-2 border-r-2'],
              ['bottom-0 left-0', 'border-b-2 border-l-2'], ['bottom-0 right-0', 'border-b-2 border-r-2']
              ].map(([pos, cls], i) => (
                <div key={i} className={`absolute ${pos} w-4 h-4 border-green-400 ${cls}`} />
              ))}
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
                {['🧍', '🧍', '🧍'].map((icon, i) => (
                  <span key={i} className="text-3xl" style={{ animationDelay: `${i * 0.3}s`, animation: 'ar-pulse 2s ease-in-out infinite' }}>
                    {icon}
                  </span>
                ))}
              </div>
              <div
                className="absolute left-0 right-0 h-px bg-green-400/60"
                style={{ animation: 'ar-scanline 1.6s linear infinite', animationDelay: '0.4s' }}
              />
            </div>
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap">
              <div className="bg-black/80 backdrop-blur-sm border border-green-400/60 rounded-lg px-3 py-1.5 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                <span className="text-green-400 text-sm">Đại đội Bộ binh</span>
              </div>
              <p className="text-green-400/60 text-xs text-center mt-1">12 chiến sĩ · Hành quân</p>
            </div>
            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
              <span className="text-white/50 text-xs">Chạm để nghe câu chuyện →</span>
            </div>
          </button>

          {/* ── Object 3: Trận địa Pháo binh ── */}
          <button
            onClick={() => handleARObjectTap('artillery', () => onNavigate('digital-library'))}
            className="absolute group"
            style={{ top: '58%', left: '60%' }}
          >
            <div
              className="absolute -inset-4 rounded-xl opacity-40 group-hover:opacity-70 transition-opacity"
              style={{
                background: 'radial-gradient(ellipse, rgba(249,115,22,0.3) 0%, transparent 70%)',
                animation: 'ar-pulse 3s ease-in-out infinite',
                animationDelay: '1.2s',
              }}
            />
            <div
              className={`relative w-48 h-32 rounded-xl border-2 transition-all ${tappedObject === 'artillery'
                ? 'border-white bg-white/20 scale-95'
                : 'border-orange-400/80 bg-orange-400/10 hover:bg-orange-400/20 hover:border-orange-400'
                }`}
              style={{ boxShadow: '0 0 18px rgba(249,115,22,0.4), inset 0 0 18px rgba(249,115,22,0.05)' }}
            >
              {[['top-0 left-0', 'border-t-2 border-l-2'], ['top-0 right-0', 'border-t-2 border-r-2'],
              ['bottom-0 left-0', 'border-b-2 border-l-2'], ['bottom-0 right-0', 'border-b-2 border-r-2']
              ].map(([pos, cls], i) => (
                <div key={i} className={`absolute ${pos} w-4 h-4 border-orange-400 ${cls}`} />
              ))}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-5xl">💥</span>
              </div>
              <div
                className="absolute left-0 right-0 h-px bg-orange-400/60"
                style={{ animation: 'ar-scanline 2.4s linear infinite', animationDelay: '0.8s' }}
              />
            </div>
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap">
              <div className="bg-black/80 backdrop-blur-sm border border-orange-400/60 rounded-lg px-3 py-1.5 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-pulse" />
                <span className="text-orange-400 text-sm">Trận địa Pháo binh</span>
              </div>
              <p className="text-orange-400/60 text-xs text-center mt-1">Cụm pho 130mm · Đồi A4</p>
            </div>
            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
              <span className="text-white/50 text-xs">Chạm để vào Thư viện →</span>
            </div>
          </button>

          {/* AR mode instruction */}
          {arObjectOpacity > 0.3 && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
              <div className="bg-black/50 backdrop-blur-sm border border-white/20 rounded-2xl px-5 py-3 text-center">
                <p className="text-white/70 text-sm">Chạm vào vật thể AR để tương tác</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Back Button ── */}
      <button
        onClick={onBack}
        className="absolute top-6 left-6 z-30 bg-black/60 backdrop-blur-sm text-white hover:bg-black/80 p-3 rounded-full transition-colors"
      >
        <ArrowLeft size={28} />
      </button>

      {/* ── Top Menu Bar ── */}
      <div className="absolute top-6 left-20 right-6 z-30 flex items-center gap-3">
        <button
          onClick={() => onNavigate('battle-map-overview')}
          className="bg-black/60 backdrop-blur-sm text-white hover:bg-black/80 px-5 py-3 rounded-full transition-colors flex items-center gap-2"
        >
          <Map size={22} />
          <span className="text-base">Bản đồ</span>
        </button>
        <button
          onClick={() => onNavigate('object-scanner')}
          className="bg-black/60 backdrop-blur-sm text-white hover:bg-black/80 px-5 py-3 rounded-full transition-colors flex items-center gap-2"
        >
          <Scan size={22} />
          <span className="text-base">Quét vật thể</span>
        </button>
        <button
          onClick={() => onNavigate('digital-library')}
          className="bg-black/60 backdrop-blur-sm text-white hover:bg-black/80 px-5 py-3 rounded-full transition-colors flex items-center gap-2"
        >
          <Library size={22} />
          <span className="text-base">Thư viện</span>
        </button>
        <button
          onClick={() => onNavigate('explorer-profile')}
          className="bg-black/60 backdrop-blur-sm text-white hover:bg-black/80 p-3 rounded-full transition-colors"
        >
          <User size={22} />
        </button>
        {/* Bell — Notification Center */}
        <button
          onClick={onNotifications}
          className="relative bg-black/60 backdrop-blur-sm text-white hover:bg-black/80 p-3 rounded-full transition-colors"
        >
          <Bell size={22} />
          {/* Unread dot */}
          <div className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full" />
        </button>
      </div>

      {/* ── Radar - Top Right ── */}
      <div className="absolute top-6 right-6 z-20">
        <div className="w-36 h-36 bg-black/70 backdrop-blur-sm rounded-full border-2 border-cyan-400/50 p-4">
          <div className="relative w-full h-full">
            <div className="absolute inset-0 border border-cyan-400/30 rounded-full" />
            <div className="absolute inset-2 border border-cyan-400/20 rounded-full" />
            <div className="absolute inset-4 border border-cyan-400/10 rounded-full" />
            <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-cyan-400 rounded-full -translate-x-1/2 -translate-y-1/2" />
            {/* AR object markers on radar */}
            <div className="absolute w-2.5 h-2.5 bg-cyan-400 rounded-full animate-ping" style={{ top: '30%', left: '35%' }} />
            <div className="absolute w-2.5 h-2.5 bg-green-400 rounded-full animate-ping" style={{ top: '20%', left: '20%', animationDelay: '0.4s' }} />
            <div className="absolute w-2.5 h-2.5 bg-orange-400 rounded-full animate-ping" style={{ top: '58%', left: '62%', animationDelay: '0.8s' }} />
            {mockStories.map((story, index) => (
              <div
                key={story.id}
                className="absolute w-2 h-2 bg-red-500 rounded-full animate-ping"
                style={{ top: `${50 + index * 15}%`, left: `${40 + index * 20}%`, animationDelay: `${index * 0.5}s` }}
              />
            ))}
            <div
              className="absolute top-1/2 left-1/2 w-full h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent origin-left"
              style={{ transform: 'translate(-50%, -50%)', animation: 'rotate 4s linear infinite' }}
            />
          </div>
        </div>
        <p className="text-white text-xs text-center mt-2">
          {arActive ? '3 vật thể AR' : '2 điểm gần'}
        </p>
      </div>

      {/* ── Story Hotspot Markers ── */}
      {mockStories.map((story, index) => (
        <button
          key={story.id}
          onClick={() => handleHotspotClick(story)}
          className={`absolute z-10 transition-all ${selectedHotspot === story.id ? 'scale-125' : 'hover:scale-110'}`}
          style={{ top: `${40 + index * 15}%`, left: `${30 + index * 30}%` }}
        >
          <div className="relative">
            <MapPin size={48} className="text-red-500 drop-shadow-lg animate-bounce" fill="currentColor" />
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black/80 text-white text-xs px-3 py-1 rounded-full whitespace-nowrap">
              {story.location}
            </div>
          </div>
        </button>
      ))}

      {/* ── Timeline Slider ── */}
      <div className="absolute bottom-24 left-0 right-0 z-20 px-8">
        <div className="bg-black/70 backdrop-blur-sm rounded-full px-8 py-5 mx-auto max-w-2xl">
          <div className="flex items-center gap-6">
            <span className="text-white text-xl min-w-fit">1972</span>
            <div className="flex-1 relative">
              <input
                type="range" min="0" max="100" value={timelineValue}
                onChange={e => setTimelineValue(Number(e.target.value))}
                className="w-full h-3 rounded-full appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #78350f 0%, #d97706 ${timelineValue}%, #3b82f6 ${timelineValue}%, #1d4ed8 100%)`,
                }}
              />
              <div
                className="absolute top-1/2 w-6 h-6 bg-white rounded-full shadow-lg -translate-y-1/2 pointer-events-none border-2 border-gray-800"
                style={{ left: `calc(${timelineValue}% - 12px)` }}
              />
            </div>
            <span className="text-white text-xl min-w-fit">2026</span>
          </div>
          <p className="text-white/70 text-center mt-2 text-sm">
            {arActive
              ? `⚡ Chế độ AR — ${Math.round((50 - timelineValue) / 50 * 100)}% quá khứ — Chạm vào vật thể 3D`
              : 'Kéo về 1972 để kích hoạt AR · Chạm vào vật thể để khám phá'}
          </p>
        </div>
      </div>

      {/* ══════════════════════════════════════
          NÚT QUÉT KỶ VẬT — Góc dưới bên trái
          Lớn, nổi bật để dễ thao tác khi cầm điện thoại
      ══════════════════════════════════════ */}
      <button
        onClick={() => onNavigate('object-scanner')}
        className="absolute left-6 bottom-36 z-30 flex items-center gap-3 bg-black/80 backdrop-blur-sm hover:bg-cyan-500 border-2 border-cyan-400/70 hover:border-cyan-400 text-white px-7 py-5 rounded-2xl transition-all active:scale-95 shadow-2xl group"
        style={{ boxShadow: '0 0 24px rgba(34,211,238,0.25)' }}
      >
        <div className="w-12 h-12 bg-cyan-500/20 group-hover:bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors">
          <Camera size={28} className="text-cyan-400 group-hover:text-white transition-colors" />
        </div>
        <div className="text-left">
          <p className="text-white text-xl leading-tight">Quét Kỷ Vật</p>
          <p className="text-white/50 group-hover:text-white/80 text-sm mt-0.5 transition-colors">Số hóa 3D ngay</p>
        </div>
      </button>

      {/* ── CSS ── */}
      <style>{`
        @keyframes rotate {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }
        @keyframes ar-pulse {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.05); }
        }
        @keyframes ar-scanline {
          0% { top: 0%; opacity: 1; }
          49% { top: 100%; opacity: 1; }
          50% { top: 100%; opacity: 0; }
          51% { top: 0%; opacity: 0; }
          52% { opacity: 1; }
          100% { top: 0%; opacity: 1; }
        }
      `}</style>
    </div>
  );
}