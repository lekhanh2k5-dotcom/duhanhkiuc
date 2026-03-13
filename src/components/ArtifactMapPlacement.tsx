import { useState, useRef, useCallback } from 'react';
import { ArrowLeft, MapPin, CheckCircle } from 'lucide-react';

interface ArtifactMapPlacementProps {
  onSave: () => void;
  onBack: () => void;
}

// ─── Mock locations hiển thị trên bản đồ ─────────────────────────────────────
const MAP_MARKERS = [
  { id: 'm1', label: 'Thành Cổ Quảng Trị', x: 48, y: 44, color: '#ef4444' },
  { id: 'm2', label: 'Cầu Hiền Lương', x: 52, y: 28, color: '#f97316' },
  { id: 'm3', label: 'Sông Thạch Hãn', x: 42, y: 52, color: '#3b82f6' },
  { id: 'm4', label: 'Đồi A4', x: 62, y: 38, color: '#8b5cf6' },
  { id: 'm5', label: 'Căn cứ Carroll', x: 34, y: 35, color: '#10b981' },
];

// ─── Tọa độ thực base (Quảng Trị) ──────────────────────────────────────────
const BASE_LAT = 16.7465;
const BASE_LNG = 107.1857;

export default function ArtifactMapPlacement({ onSave, onBack }: ArtifactMapPlacementProps) {
  // Map dragging state
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, ox: 0, oy: 0 });

  // Form state
  const [artifactName, setArtifactName] = useState('');
  const [story, setStory] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // ── Computed coordinates from offset ──
  const lat = (BASE_LAT + offset.y * 0.0003).toFixed(4);
  const lng = (BASE_LNG - offset.x * 0.0003).toFixed(4);

  // ── Drag handlers (mouse + touch) ──
  const onMouseDown = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  }, [offset]);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    setOffset({
      x: dragStart.current.ox + (e.clientX - dragStart.current.x),
      y: dragStart.current.oy + (e.clientY - dragStart.current.y),
    });
  }, [isDragging]);

  const onMouseUp = useCallback(() => setIsDragging(false), []);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    const t = e.touches[0];
    setIsDragging(true);
    dragStart.current = { x: t.clientX, y: t.clientY, ox: offset.x, oy: offset.y };
  }, [offset]);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging) return;
    const t = e.touches[0];
    setOffset({
      x: dragStart.current.ox + (t.clientX - dragStart.current.x),
      y: dragStart.current.oy + (t.clientY - dragStart.current.y),
    });
  }, [isDragging]);

  const handleSave = () => {
    if (!artifactName.trim()) return;
    setIsSaving(true);
    setTimeout(() => {
      setSaved(true);
      setTimeout(() => onSave(), 1600);
    }, 1200);
  };

  // ── Saved animation ──
  if (saved) {
    return (
      <div className="h-full w-full bg-gray-950 flex flex-col items-center justify-center gap-8 px-8">
        <div className="w-28 h-28 bg-blue-500/20 border-2 border-blue-500 rounded-full flex items-center justify-center">
          <CheckCircle size={64} className="text-blue-400" />
        </div>
        <div className="text-center">
          <h2 className="text-white text-4xl mb-3">Đã lưu vào Thư Viện!</h2>
          <p className="text-white/60 text-xl">"{artifactName}" đã được ghim tại</p>
          <p className="text-blue-400 text-2xl mt-1">{lat}°N, {lng}°E</p>
        </div>
        <div className="w-full max-w-sm">
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
              style={{ animation: 'save-prog 1.6s ease forwards' }} />
          </div>
          <p className="text-white/40 text-center text-sm mt-2">Đang chuyển về Thư Viện Số...</p>
        </div>
        <style>{`@keyframes save-prog { from { width:0 } to { width:100% } }`}</style>
      </div>
    );
  }

  return (
    <div className="h-full w-full relative overflow-hidden bg-gray-950 flex flex-col">

      {/* ══════════════════════════════════════
          BẢN ĐỒ CHIẾN THUẬT — Full-screen draggable
      ══════════════════════════════════════ */}
      <div
        className={`absolute inset-0 ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={() => setIsDragging(false)}
      >
        {/* Map image layer — moves with drag */}
        <div
          className="absolute"
          style={{
            inset: '-15%',
            transform: `translate(${offset.x}px, ${offset.y}px)`,
            transition: isDragging ? 'none' : 'transform 0.15s ease-out',
          }}
        >
          <img
            src="https://images.unsplash.com/photo-1694610018733-1053fcfb5289?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920"
            alt="Bản đồ chiến thuật"
            className="w-full h-full object-cover"
            style={{ filter: 'sepia(0.5) hue-rotate(60deg) saturate(0.7) brightness(0.55)', userSelect: 'none' }}
            draggable={false}
          />

          {/* Tactical grid overlay */}
          <div className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'linear-gradient(rgba(74,222,128,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(74,222,128,0.4) 1px, transparent 1px)',
              backgroundSize: '60px 60px',
            }}
          />

          {/* Map markers */}
          {MAP_MARKERS.map(m => (
            <div
              key={m.id}
              className="absolute flex flex-col items-center pointer-events-none"
              style={{ left: `${m.x}%`, top: `${m.y}%`, transform: 'translate(-50%, -100%)' }}
            >
              <div className="bg-black/80 border rounded-lg px-2 py-1 whitespace-nowrap mb-1"
                style={{ borderColor: m.color }}>
                <span className="text-xs" style={{ color: m.color }}>{m.label}</span>
              </div>
              <MapPin size={20} fill={m.color} style={{ color: m.color }} />
            </div>
          ))}
        </div>

        {/* Dark vignette */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.7) 100%)' }} />
      </div>

      {/* ══════════════════════════════════════
          HUD — Top bar
      ══════════════════════════════════════ */}
      <div className="relative z-20 bg-black/70 backdrop-blur-sm border-b border-white/10 px-6 py-4 flex items-center gap-4 flex-shrink-0">
        <button onClick={onBack}
          className="bg-white/10 hover:bg-white/20 text-white p-3 rounded-full transition-colors">
          <ArrowLeft size={26} />
        </button>
        <div>
          <h1 className="text-white text-2xl">Chọn vị trí kỷ vật</h1>
          <p className="text-green-400/80 text-sm font-mono">
            {lat}°N &nbsp; {lng}°E &nbsp;·&nbsp; Quảng Trị, Việt Nam
          </p>
        </div>
        {/* Coordinate readout */}
        <div className="ml-auto bg-black/60 border border-green-500/30 rounded-xl px-4 py-2 text-right">
          <p className="text-green-400 text-xs">ĐỘ CHÍNH XÁC</p>
          <p className="text-white text-sm">±5 mét</p>
        </div>
      </div>

      {/* ══════════════════════════════════════
          PIN CỐ ĐỊNH Ở GIỮA MÀN HÌNH
      ══════════════════════════════════════ */}
      <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none"
        style={{ bottom: '45%' }}>
        <div className="relative flex flex-col items-center">
          {/* Instruction bubble */}
          <div className="bg-black/85 backdrop-blur-sm border border-white/20 rounded-2xl px-5 py-3 mb-4 whitespace-nowrap">
            <p className="text-white text-base text-center">
              {isDragging ? '📍 Thả tay để ghim vị trí này' : '👆 Kéo bản đồ để chỉ định vị trí tìm thấy'}
            </p>
          </div>
          {/* Shadow on map */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-3 rounded-full bg-black/50 blur-sm" />
          {/* Pin icon */}
          <div className={`transition-transform ${isDragging ? '-translate-y-3' : ''}`}>
            <div className="relative">
              {/* Glow ring */}
              <div className="absolute -inset-3 rounded-full bg-blue-500/20 animate-pulse" />
              <MapPin size={56} className="text-blue-400 drop-shadow-2xl" fill="rgba(59,130,246,0.9)"
                style={{ filter: 'drop-shadow(0 0 12px rgba(59,130,246,0.8))' }} />
            </div>
          </div>
          {/* Crosshair lines */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
            <div className="absolute w-32 h-px bg-blue-400/30 -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute w-px h-32 bg-blue-400/30 -translate-x-1/2 -translate-y-1/2" />
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          BOTTOM SHEET — Form nhập liệu
      ══════════════════════════════════════ */}
      <div className="absolute bottom-0 left-0 right-0 z-20 bg-gray-900/97 backdrop-blur-xl border-t border-white/10 rounded-t-3xl px-6 pt-5 pb-6">
        {/* Handle bar */}
        <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mb-5" />

        {/* Thumbnail + tọa độ */}
        <div className="flex gap-4 mb-5">
          <div className="w-20 h-20 rounded-xl overflow-hidden border-2 border-cyan-500/40 flex-shrink-0">
            <img src="https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=200"
              alt="Kỷ vật" className="w-full h-full object-cover"
              style={{ filter: 'hue-rotate(160deg) saturate(0.6)' }} />
          </div>
          <div className="flex-1">
            <p className="text-cyan-400 text-sm mb-1">Mô hình 3D đã quét</p>
            <p className="text-white text-xl mb-1">Chiếc Bi-đông</p>
            <div className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 rounded-lg px-3 py-1.5">
              <MapPin size={14} className="text-blue-400" />
              <span className="text-blue-400 text-sm font-mono">{lat}°N, {lng}°E</span>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="space-y-3 mb-5">
          <div>
            <label className="block text-white/50 text-sm mb-1.5">Tên kỷ vật *</label>
            <input
              type="text"
              value={artifactName}
              onChange={e => setArtifactName(e.target.value)}
              placeholder="VD: Bi-đông nước của ông nội..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-base outline-none placeholder:text-white/25 focus:border-blue-500/60 transition-colors"
            />
          </div>
          <div>
            <label className="block text-white/50 text-sm mb-1.5">Câu chuyện ngắn</label>
            <textarea
              value={story}
              onChange={e => setStory(e.target.value)}
              rows={2}
              placeholder="Kỷ vật này được tìm thấy ở đâu, thuộc về ai..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-base outline-none placeholder:text-white/25 focus:border-blue-500/60 transition-colors resize-none"
            />
          </div>
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          disabled={!artifactName.trim() || isSaving}
          className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-900/40 disabled:text-white/30 text-white rounded-2xl py-6 text-2xl transition-all active:scale-98 flex items-center justify-center gap-3 shadow-2xl"
          style={{ boxShadow: artifactName.trim() ? '0 0 30px rgba(59,130,246,0.45)' : 'none' }}
        >
          {isSaving ? (
            <>
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Đang lưu...
            </>
          ) : (
            <>
              <MapPin size={28} />
              Lưu Kỷ Vật Vào Thư Viện
            </>
          )}
        </button>
        {!artifactName.trim() && (
          <p className="text-white/30 text-center text-sm mt-2">Vui lòng nhập tên kỷ vật</p>
        )}
      </div>
    </div>
  );
}
