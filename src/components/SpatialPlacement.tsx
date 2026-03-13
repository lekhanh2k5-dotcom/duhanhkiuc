/**
 * Screen 21: SPATIAL VETERAN PLACEMENT — Thả Kỷ Vật vào Không Gian 3D
 *
 * Routing:  VeteranHome (scan 100%) → spatial-placement → artifact-recording
 *
 * Tính năng:
 *  - 360° panorama có thể xoay bằng vuốt
 *  - Kỷ vật 3D lơ lửng, có thể CHẠM & KÉO bằng tay (pointer events)
 *  - Thanh trượt Scale (thu nhỏ / phóng to)
 *  - Chuyển chế độ: Di chuyển ↔ Xoay
 *  - Nút "XÁC NHẬN VỊ TRÍ" → hiệu ứng neo cứng → navigate
 */
import { useState, useRef, useCallback, useEffect } from 'react';
import {
  ArrowLeft, Move, RotateCw, MapPin, Check,
  Volume2, ZoomIn, ZoomOut, Mic,
} from 'lucide-react';
import { Location } from '../App';

interface SpatialPlacementProps {
  selectedLocation: Location | null;
  onConfirm: () => void;   // → artifact-recording (Screen 15)
  onBack: () => void;
}

// ─── Panorama backgrounds ────────────────────────────────────────────────────
const BG_PANORAMA = 'https://images.unsplash.com/photo-1767722412722-843d19a961aa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920';
const BG_WAR_OVERLAY = 'https://images.unsplash.com/photo-1764709180014-c426e1737181?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920';

// ─── Mock artifact (vừa quét: Mũ cối) ────────────────────────────────────────
const SCANNED_ARTIFACT = {
  name: 'Mũ cối vừa số hóa',
  thumbnail: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400',
};

// ─── Grid anchor suggestions ─────────────────────────────────────────────────
const ANCHOR_HINTS = [
  { label: 'Chân tường đổ nát', x: 28, y: 62 },
  { label: 'Bệ đá cổng Tiền', x: 58, y: 55 },
  { label: 'Hố bom ảo phía Đông', x: 75, y: 68 },
];

type Mode = 'move' | 'rotate';
type ConfirmPhase = 'idle' | 'anchoring' | 'done';

export default function SpatialPlacement({ selectedLocation, onConfirm, onBack }: SpatialPlacementProps) {
  const locationName = selectedLocation?.name ?? 'Thành Cổ Quảng Trị';

  // ── Artifact position (% of container) ──
  const [artX, setArtX] = useState(50);
  const [artY, setArtY] = useState(44);
  const [scale, setScale] = useState(1.0);
  const [rotation, setRotation] = useState(0);
  const [mode, setMode] = useState<Mode>('move');

  // ── Drag state ──
  const [isDragging, setIsDragging] = useState(false);
  const dragOrigin = useRef({ px: 0, py: 0, ax: 50, ay: 44 });

  // ── Panorama pan ──
  const [panOffset, setPanOffset] = useState(0); // -120 to 120 px
  const panOrigin = useRef({ px: 0, startOffset: 0 });
  const [isPanning, setIsPanning] = useState(false);

  // ── Confirm flow ──
  const [confirmPhase, setConfirmPhase] = useState<ConfirmPhase>('idle');

  // ── Hint & AI voice ──
  const [showHint, setShowHint] = useState(true);
  const [voicePlaying, setVoicePlaying] = useState(true);
  const [showAnchorHints, setShowAnchorHints] = useState(true);

  // Auto hide hint after first drag
  useEffect(() => {
    if (isDragging) setShowHint(false);
  }, [isDragging]);
  // Auto stop voice after 3s
  useEffect(() => {
    const t = setTimeout(() => setVoicePlaying(false), 3200);
    return () => clearTimeout(t);
  }, []);

  // ── Artifact pointer events ──────────────────────────────────────────────
  const handleArtPointerDown = useCallback((e: React.PointerEvent) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOrigin.current = { px: e.clientX, py: e.clientY, ax: artX, ay: artY };
    setIsDragging(true);
    setShowAnchorHints(false);
  }, [artX, artY]);

  const handleArtPointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging) return;
    const container = e.currentTarget.closest('[data-spatial-container]') as HTMLElement;
    if (!container) return;
    const rect = container.getBoundingClientRect();

    if (mode === 'move') {
      const dx = ((e.clientX - dragOrigin.current.px) / rect.width) * 100;
      const dy = ((e.clientY - dragOrigin.current.py) / rect.height) * 100;
      setArtX(Math.max(12, Math.min(88, dragOrigin.current.ax + dx)));
      setArtY(Math.max(18, Math.min(76, dragOrigin.current.ay + dy)));
    } else {
      // Rotate mode: horizontal drag rotates
      const dx = e.clientX - dragOrigin.current.px;
      setRotation(r => (r + dx * 0.8) % 360);
      dragOrigin.current.px = e.clientX;
    }
  }, [isDragging, mode]);

  const handleArtPointerUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // ── Background pan pointer events ────────────────────────────────────────
  const handleBgPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    panOrigin.current = { px: e.clientX, startOffset: panOffset };
    setIsPanning(true);
  };
  const handleBgPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPanning) return;
    const dx = e.clientX - panOrigin.current.px;
    setPanOffset(Math.max(-160, Math.min(160, panOrigin.current.startOffset + dx)));
  };
  const handleBgPointerUp = () => setIsPanning(false);

  // ── Confirm / Anchor ─────────────────────────────────────────────────────
  const handleConfirm = () => {
    setConfirmPhase('anchoring');
    setTimeout(() => {
      setConfirmPhase('done');
      setTimeout(() => onConfirm(), 1800);
    }, 900);
  };

  // ── Scale shortcuts ──────────────────────────────────────────────────────
  const scaleUp   = () => setScale(s => Math.min(2.5, +(s + 0.2).toFixed(1)));
  const scaleDown = () => setScale(s => Math.max(0.4, +(s - 0.2).toFixed(1)));

  // ── Anchor animation: artifact "drops" ──────────────────────────────────
  const anchorDrop = confirmPhase === 'anchoring' ? 'translateY(18px)' : 'none';

  return (
    <div className="fixed inset-0 w-full h-[100dvh] overflow-hidden bg-black z-50 select-none">

      {/* ════════════════════════════════════════════
          LAYER 1: 360° PANORAMA (pannable background)
      ════════════════════════════════════════════ */}
      <div
        data-spatial-container
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
        onPointerDown={handleBgPointerDown}
        onPointerMove={handleBgPointerMove}
        onPointerUp={handleBgPointerUp}
        onPointerCancel={handleBgPointerUp}
      >
        {/* Peaceful base layer */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${BG_PANORAMA})`,
            backgroundPositionX: `calc(50% + ${panOffset}px)`,
            filter: 'brightness(0.58)',
            transition: isPanning ? 'none' : 'background-position 0.3s ease',
          }}
        />
        {/* Subtle war overlay (1972 ambiance) */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage: `url(${BG_WAR_OVERLAY})`,
            backgroundPositionX: `calc(50% + ${panOffset * 0.6}px)`,
            filter: 'brightness(0.4) sepia(0.6)',
          }}
        />
        {/* Depth blur — edges soft, center sharp */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse 60% 55% at 50% 52%, transparent 0%, rgba(0,0,0,0.35) 100%)',
          }}
        />
        {/* SLAM ground grid */}
        <div
          className="absolute pointer-events-none"
          style={{ bottom: '10%', left: 0, right: 0, height: '180px', perspective: '500px' }}
        >
          <div
            className="w-full h-full opacity-20"
            style={{
              background: 'repeating-linear-gradient(90deg,#4ade80 0,#4ade80 1px,transparent 0,transparent 55px), repeating-linear-gradient(0deg,#4ade80 0,#4ade80 1px,transparent 0,transparent 55px)',
              transform: 'rotateX(68deg)',
              transformOrigin: 'bottom center',
            }}
          />
        </div>
      </div>

      {/* ════════════════════════════════════════════
          LAYER 2: ANCHOR HINT SPOTS (suggested positions)
      ════════════════════════════════════════════ */}
      {showAnchorHints && ANCHOR_HINTS.map((hint, i) => (
        <div
          key={hint.label}
          className="absolute z-10 pointer-events-none"
          style={{ left: `${hint.x}%`, top: `${hint.y}%`, transform: 'translate(-50%,-50%)', animation: `hint-pulse ${1.8 + i * 0.3}s ease-in-out infinite` }}
        >
          <div className="relative flex flex-col items-center gap-1.5">
            <div className="w-10 h-10 rounded-full border-2 border-[#8B9F5A]/60 bg-[#556B2F]/20 flex items-center justify-center backdrop-blur-sm">
              <MapPin size={18} className="text-[#8B9F5A]" />
            </div>
            <div className="bg-black/60 backdrop-blur-sm rounded-full px-2.5 py-0.5 whitespace-nowrap">
              <span className="text-[#8B9F5A] text-xs">{hint.label}</span>
            </div>
          </div>
        </div>
      ))}

      {/* ════════════════════════════════════════════
          LAYER 3: 3D ARTIFACT (draggable)
      ════════════════════════════════════════════ */}
      <div
        data-spatial-container
        className="absolute inset-0 z-20"
        onPointerMove={handleArtPointerMove}
        onPointerUp={handleArtPointerUp}
        onPointerCancel={handleArtPointerUp}
      >
        {/* Ground reticle glow */}
        <div
          className="absolute pointer-events-none"
          style={{
            left: `${artX}%`,
            top: `${artY + 13}%`,
            transform: 'translate(-50%, -50%)',
            transition: isDragging ? 'none' : 'left 0.25s, top 0.25s',
          }}
        >
          <div
            className="rounded-full"
            style={{
              width: `${90 * scale}px`,
              height: `${18 * scale}px`,
              background: confirmPhase === 'done'
                ? 'radial-gradient(ellipse, rgba(74,222,128,0.8) 0%, transparent 70%)'
                : 'radial-gradient(ellipse, rgba(139,159,90,0.7) 0%, transparent 70%)',
              filter: 'blur(6px)',
              animation: confirmPhase === 'anchoring' ? 'reticle-pulse 0.4s ease-in-out 2' : 'reticle-idle 3s ease-in-out infinite',
              transition: 'background 0.3s',
            }}
          />
          {/* Reticle ring */}
          <div
            className="absolute rounded-full border-2"
            style={{
              width: `${110 * scale}px`,
              height: `${26 * scale}px`,
              top: '50%', left: '50%',
              transform: 'translate(-50%,-50%)',
              borderColor: confirmPhase === 'done' ? 'rgba(74,222,128,0.6)' : 'rgba(139,159,90,0.4)',
              animation: 'reticle-ring 2s ease-in-out infinite',
            }}
          />
        </div>

        {/* The draggable artifact */}
        <div
          className="absolute"
          style={{
            left: `${artX}%`,
            top: `${artY}%`,
            transform: `translate(-50%, -50%)`,
            transition: isDragging ? 'none' : 'left 0.25s cubic-bezier(0.34,1.56,0.64,1), top 0.25s cubic-bezier(0.34,1.56,0.64,1)',
            cursor: isDragging ? 'grabbing' : 'grab',
            zIndex: 30,
          }}
          onPointerDown={handleArtPointerDown}
        >
          <div
            style={{
              transform: `scale(${scale}) rotate(${rotation}deg) ${confirmPhase === 'anchoring' ? anchorDrop : ''} ${isDragging ? 'scale(0.93)' : ''}`,
              transition: isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1)',
              opacity: isDragging ? 0.75 : 1,
              animation: !isDragging && confirmPhase === 'idle' ? 'art-float 3.5s ease-in-out infinite' : 'none',
            }}
          >
            {/* Bounding box — Big UI wireframe */}
            <div
              className="relative rounded-sm"
              style={{
                width: '160px',
                height: '112px',
                border: `2px solid ${confirmPhase === 'done' ? 'rgba(74,222,128,0.8)' : 'rgba(139,159,90,0.8)'}`,
                boxShadow: confirmPhase === 'done'
                  ? '0 0 28px rgba(74,222,128,0.4), inset 0 0 20px rgba(74,222,128,0.06)'
                  : '0 0 28px rgba(139,159,90,0.4), inset 0 0 20px rgba(139,159,90,0.06)',
              }}
            >
              {/* Corner accents */}
              {[['top-0 left-0','border-t-2 border-l-2'],['top-0 right-0','border-t-2 border-r-2'],['bottom-0 left-0','border-b-2 border-l-2'],['bottom-0 right-0','border-b-2 border-r-2']].map(([pos, cls], i) => (
                <div key={i}
                  className={`absolute ${pos} w-5 h-5 ${cls}`}
                  style={{ borderColor: confirmPhase === 'done' ? 'rgba(74,222,128,0.9)' : '#8B9F5A' }}
                />
              ))}

              {/* Artifact image */}
              <div className="absolute inset-1.5 rounded-sm overflow-hidden">
                <img
                  src={SCANNED_ARTIFACT.thumbnail}
                  alt={SCANNED_ARTIFACT.name}
                  className="w-full h-full object-cover"
                  style={{ filter: 'grayscale(0.3) brightness(0.85)' }}
                  draggable={false}
                />
                {/* Scan line */}
                <div
                  className="absolute left-0 right-0 h-0.5"
                  style={{
                    background: confirmPhase === 'done' ? 'rgba(74,222,128,0.7)' : 'rgba(139,159,90,0.7)',
                    animation: confirmPhase === 'idle' ? 'scan-sweep 2.5s linear infinite' : 'none',
                    display: confirmPhase === 'done' ? 'none' : 'block',
                  }}
                />
              </div>

              {/* Anchored badge */}
              {confirmPhase === 'done' && (
                <div
                  className="absolute -top-8 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1 rounded-full whitespace-nowrap"
                  style={{ background: 'rgba(74,222,128,0.2)', border: '1px solid rgba(74,222,128,0.5)' }}
                >
                  <Check size={14} className="text-green-400" />
                  <span className="text-green-400 text-sm">ĐÃ NEO CỐ ĐỊNH</span>
                </div>
              )}

              {/* Drag indicator (when idle) */}
              {confirmPhase === 'idle' && showHint && (
                <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap">
                  <span className="text-[#8B9F5A] text-sm bg-black/50 px-3 py-1 rounded-full">
                    {mode === 'move' ? '✋ Chạm & kéo' : '🔄 Kéo để xoay'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════
          LAYER 4: TOP HUD
      ════════════════════════════════════════════ */}
      <div className="absolute top-0 left-0 right-0 z-40 bg-gradient-to-b from-black/85 to-transparent px-5 pt-5 pb-12">
        <div className="flex items-center gap-3">
          <button onClick={onBack}
            className="bg-[#556B2F]/90 hover:bg-[#556B2F] text-white p-3.5 rounded-2xl border border-[#8B9F5A]/40 flex-shrink-0 transition-colors">
            <ArrowLeft size={32} strokeWidth={2.5} />
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <MapPin size={16} className="text-[#8B9F5A] flex-shrink-0" />
              <span className="text-white/70 text-lg truncate">{locationName}</span>
            </div>
            <p className="text-white text-2xl">Đặt Kỷ Vật Vào Không Gian</p>
          </div>

          {/* Phase indicator */}
          <div className={`flex-shrink-0 px-3 py-2 rounded-2xl border text-center ${
            confirmPhase === 'done'
              ? 'bg-green-500/20 border-green-500/40'
              : 'bg-[#556B2F]/40 border-[#8B9F5A]/30'
          }`}>
            <div className={`w-2 h-2 rounded-full mx-auto mb-1 ${confirmPhase === 'done' ? 'bg-green-400' : 'bg-[#8B9F5A] animate-pulse'}`} />
            <span className="text-white/60 text-xs">
              {confirmPhase === 'done' ? 'Đã neo' : 'Chờ đặt'}
            </span>
          </div>
        </div>

        {/* AI Voice instruction */}
        <div className="mt-4 flex items-center gap-3">
          <div className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl flex-1 ${
            voicePlaying ? 'bg-[#556B2F]/70 border border-[#8B9F5A]/50' : 'bg-black/50 border border-white/10'
          } backdrop-blur-sm`}>
            <Volume2
              size={24}
              className={voicePlaying ? 'text-[#8B9F5A] animate-pulse' : 'text-white/30'}
            />
            <p className={`text-2xl ${voicePlaying ? 'text-white' : 'text-white/50'}`}>
              Bác muốn đặt kỷ vật này ở đâu trong {locationName.split(' ').slice(0, 2).join(' ')}?
            </p>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════
          LAYER 5: BOTTOM CONTROLS
      ════════════════════════════════════════════ */}
      <div className="absolute bottom-0 left-0 right-0 z-40">

        {/* Mode + Scale controls */}
        <div className="bg-[#1A2210]/90 backdrop-blur-xl border-t border-[#556B2F]/40 px-5 pt-5 pb-3">

          {/* Mode toggle + Scale side-by-side */}
          <div className="flex items-center gap-4 mb-5">

            {/* Mode toggle */}
            <div className="flex bg-black/40 border border-[#556B2F]/30 rounded-2xl p-1.5 gap-1.5">
              {([['move', Move, 'Di chuyển'], ['rotate', RotateCw, 'Xoay']] as [Mode, React.FC<{size:number;className?:string}>, string][]).map(([m, Icon, label]) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all"
                  style={{
                    background: mode === m ? 'rgba(139,159,90,0.3)' : 'transparent',
                    border: mode === m ? '1px solid rgba(139,159,90,0.6)' : '1px solid transparent',
                  }}
                >
                  <Icon size={22} className={mode === m ? 'text-[#8B9F5A]' : 'text-white/40'} />
                  <span className="text-xl" style={{ color: mode === m ? '#8B9F5A' : 'rgba(255,255,255,0.35)' }}>{label}</span>
                </button>
              ))}
            </div>

            {/* Scale: − slider + */}
            <div className="flex-1 flex items-center gap-3">
              <button onClick={scaleDown}
                className="bg-white/8 border border-white/10 text-white p-3 rounded-xl hover:bg-white/15 transition-colors flex-shrink-0">
                <ZoomOut size={24} />
              </button>
              <div className="flex-1">
                <div className="flex justify-between text-xs mb-1" style={{ color: 'rgba(255,255,255,0.35)' }}>
                  <span>Thu nhỏ</span>
                  <span style={{ color: '#8B9F5A' }}>{scale.toFixed(1)}×</span>
                  <span>Phóng to</span>
                </div>
                <div className="relative w-full h-3 bg-white/8 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${((scale - 0.4) / (2.5 - 0.4)) * 100}%`,
                      background: 'linear-gradient(90deg, #556B2F, #8B9F5A)',
                    }}
                  />
                  <input
                    type="range" min={0.4} max={2.5} step={0.05}
                    value={scale}
                    onChange={e => setScale(Number(e.target.value))}
                    className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
                  />
                </div>
              </div>
              <button onClick={scaleUp}
                className="bg-white/8 border border-white/10 text-white p-3 rounded-xl hover:bg-white/15 transition-colors flex-shrink-0">
                <ZoomIn size={24} />
              </button>
            </div>
          </div>

          {/* Coordinates readout */}
          <div className="flex items-center gap-3 mb-4 bg-black/30 border border-white/6 rounded-xl px-4 py-2">
            <div className="w-1.5 h-1.5 bg-[#8B9F5A] rounded-full animate-pulse" />
            <span className="text-white/40 text-sm font-mono flex-1">
              X: {artX.toFixed(1)}% · Y: {artY.toFixed(1)}% · Scale: {scale.toFixed(2)}× · Rotate: {Math.round(rotation % 360)}°
            </span>
            <span className="text-[#8B9F5A] text-sm">GPS đang ghi</span>
          </div>

          {/* XÁC NHẬN VỊ TRÍ — Big olive button */}
          <button
            onClick={confirmPhase === 'idle' ? handleConfirm : undefined}
            disabled={confirmPhase !== 'idle'}
            className="w-full rounded-3xl transition-all active:scale-97 flex items-center justify-center gap-4"
            style={{
              height: '88px',
              background: confirmPhase === 'done'
                ? 'linear-gradient(135deg, #16a34a, #15803d)'
                : confirmPhase === 'anchoring'
                ? 'rgba(139,159,90,0.5)'
                : 'linear-gradient(135deg, #556B2F, #4a5e28)',
              boxShadow: confirmPhase === 'idle'
                ? '0 0 40px rgba(139,159,90,0.35), 0 8px 24px rgba(0,0,0,0.4)'
                : confirmPhase === 'done'
                ? '0 0 40px rgba(74,222,128,0.4)'
                : 'none',
              border: '2px solid rgba(139,159,90,0.4)',
              transition: 'all 0.4s',
            }}
          >
            {confirmPhase === 'idle' && (
              <>
                <MapPin size={36} className="text-white" strokeWidth={2} />
                <span className="text-white text-4xl">XÁC NHẬN VỊ TRÍ NÀY</span>
              </>
            )}
            {confirmPhase === 'anchoring' && (
              <>
                <div className="w-10 h-10 border-3 border-white/60 border-t-white rounded-full animate-spin" style={{ borderWidth: '3px' }} />
                <span className="text-white text-4xl">Đang neo cố định...</span>
              </>
            )}
            {confirmPhase === 'done' && (
              <>
                <Check size={36} className="text-white" strokeWidth={2.5} />
                <span className="text-white text-4xl">Đã đặt! Mở giao diện kể chuyện...</span>
              </>
            )}
          </button>

          {confirmPhase === 'idle' && (
            <p className="text-center text-[#8B9F5A]/50 text-lg mt-3">
              Kéo để chọn vị trí · Bác có thể thay đổi sau khi đặt
            </p>
          )}
        </div>
      </div>

      {/* ════════════════════════════════════════════
          LAYER 6: DONE SUCCESS OVERLAY
          (artifact anchored → navigate to artifact-recording)
      ════════════════════════════════════════════ */}
      {confirmPhase === 'done' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div
            className="rounded-3xl border-2 border-green-400/50 px-10 py-8 text-center mx-8"
            style={{
              background: 'rgba(15,25,10,0.85)',
              backdropFilter: 'blur(16px)',
              boxShadow: '0 0 60px rgba(74,222,128,0.25)',
              animation: 'success-in 0.5s cubic-bezier(0.34,1.56,0.64,1) both',
            }}
          >
            <div className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-5">
              <Check size={48} className="text-white" strokeWidth={2.5} />
            </div>
            <p className="text-green-400 text-3xl mb-2">Kỷ vật đã được đặt!</p>
            <p className="text-white text-2xl mb-1">{locationName}</p>
            <p className="text-white/50 text-lg mb-5">Đang mở giao diện kể chuyện...</p>
            <div className="flex items-center justify-center gap-2 bg-[#556B2F]/30 border border-[#8B9F5A]/30 rounded-2xl px-5 py-3">
              <Mic size={22} className="text-[#8B9F5A]" />
              <span className="text-[#8B9F5A] text-xl">Bác vừa nhìn vào kỷ vật, vừa kể chuyện</span>
            </div>
          </div>
        </div>
      )}

      {/* ── CSS animations ── */}
      <style>{`
        @keyframes art-float {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-10px); }
        }
        @keyframes scan-sweep {
          0%   { top: 0%;   opacity: 1; }
          48%  { top: 100%; opacity: 1; }
          50%  { top: 100%; opacity: 0; }
          51%  { top: 0%;   opacity: 0; }
          52%  { opacity: 1; }
          100% { top: 0%; }
        }
        @keyframes reticle-idle {
          0%, 100% { transform: scaleX(1) scaleY(1); opacity: 0.6; }
          50%       { transform: scaleX(1.06) scaleY(1.1); opacity: 1; }
        }
        @keyframes reticle-pulse {
          0%   { transform: scale(1);    opacity: 1; }
          50%  { transform: scale(1.4);  opacity: 0.4; }
          100% { transform: scale(1);    opacity: 1; }
        }
        @keyframes reticle-ring {
          0%, 100% { opacity: 0.3; }
          50%       { opacity: 0.7; }
        }
        @keyframes hint-pulse {
          0%, 100% { transform: translate(-50%,-50%) scale(1); opacity: 0.7; }
          50%       { transform: translate(-50%,-50%) scale(1.08); opacity: 1; }
        }
        @keyframes success-in {
          from { opacity: 0; transform: scale(0.85) translateY(16px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
}
