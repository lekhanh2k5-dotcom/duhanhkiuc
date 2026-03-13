import { useState, useEffect } from 'react';
import { ArrowLeft, RotateCw, Maximize2, Check } from 'lucide-react';
import mapNow from '../assets/map_now.jpg';

interface ARPlacementProps {
  onPlace: () => void;
  onBack: () => void;
}

type Phase = 'scanning' | 'detected' | 'placing' | 'placed';

// ─── SLAM grid dot data ────────────────────────────────────────────────────
const GRID_ROWS = 7;
const GRID_COLS = 11;
const DOTS = Array.from({ length: GRID_ROWS * GRID_COLS }, (_, i) => ({
  id: i,
  row: Math.floor(i / GRID_COLS),
  col: i % GRID_COLS,
  delay: Math.random() * 1.2,
  opacity: 0.3 + Math.random() * 0.7,
}));

// ─── Scan messages ────────────────────────────────────────────────────────
const SCAN_MESSAGES = [
  'SLAM đang phân tích mặt phẳng...',
  'Nhận diện bề mặt vật lý...',
  'Định vị tọa độ thực...',
  'Mặt phẳng đã được xác nhận ✓',
];

export default function ARPlacement({ onPlace, onBack }: ARPlacementProps) {
  const [phase, setPhase] = useState<Phase>('scanning');
  const [scanMsgIdx, setScanMsgIdx] = useState(0);
  const [scale, setScale] = useState(1.0);
  const [rotation, setRotation] = useState(0);
  const [dotsVisible, setDotsVisible] = useState(false);
  const [placeAnimation, setPlaceAnimation] = useState(false);

  // ── Auto-progress: scanning → detected ──
  useEffect(() => {
    // Rotate scan messages
    const msgInterval = setInterval(() => {
      setScanMsgIdx(i => {
        const next = i + 1;
        if (next >= SCAN_MESSAGES.length - 1) {
          clearInterval(msgInterval);
        }
        return Math.min(next, SCAN_MESSAGES.length - 1);
      });
    }, 700);
    // Transition to detected after 2.8s
    const phaseTimer = setTimeout(() => {
      setPhase('detected');
      setDotsVisible(true);
    }, 2800);
    return () => {
      clearInterval(msgInterval);
      clearTimeout(phaseTimer);
    };
  }, []);

  // ── Handle placement ──
  const handlePlace = () => {
    setPhase('placing');
    setPlaceAnimation(true);
    setTimeout(() => {
      setPhase('placed');
      setTimeout(() => {
        onPlace();
      }, 1200);
    }, 900);
  };

  return (
    <div className="h-full w-full relative overflow-hidden bg-black">

      {/* ── Camera View Background ── */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(${mapNow})`,
          filter: 'brightness(0.55)',
        }}
      />

      {/* ── Dark scanline overlay ── */}
      <div
        className="absolute inset-0 pointer-events-none opacity-10"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,255,136,0.15) 3px, rgba(0,255,136,0.15) 4px)',
        }}
      />

      {/* ── Top HUD ── */}
      <div className="absolute top-0 left-0 right-0 z-30 bg-gradient-to-b from-black/80 to-transparent px-6 pt-6 pb-8">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="bg-black/60 text-white p-3 rounded-full hover:bg-white/10 transition-colors">
            <ArrowLeft size={28} />
          </button>
          {/* Phase badge */}
          <div className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm border ${phase === 'scanning'
              ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400'
              : phase === 'placed'
                ? 'bg-green-500/20 border-green-500/50 text-green-400'
                : 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400'
            }`}>
            <div className={`w-2 h-2 rounded-full ${phase === 'scanning' ? 'bg-yellow-400 animate-ping' :
                phase === 'placed' ? 'bg-green-400' : 'bg-cyan-400 animate-pulse'
              }`} />
            <span>
              {phase === 'scanning' ? 'SLAM Scanning' :
                phase === 'detected' ? 'Mặt phẳng đã nhận diện' :
                  phase === 'placing' ? 'Đang đặt vật thể...' :
                    'Đã đặt thành công!'}
            </span>
          </div>
          {/* Coordinates */}
          <div className="ml-auto text-right">
            <p className="text-cyan-400/70 text-xs font-mono">16°44'47"N 107°11'08"E</p>
            <p className="text-white/40 text-xs">Thành Cổ Quảng Trị</p>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          SLAM PLANE GRID (appears after detection)
      ══════════════════════════════════════════ */}
      {dotsVisible && (
        <div className="absolute inset-0 pointer-events-none" style={{ perspective: '600px' }}>
          <div
            className="absolute w-full"
            style={{
              bottom: '22%',
              height: '300px',
              transform: 'rotateX(68deg) scaleX(1.3)',
              transformOrigin: 'bottom center',
            }}
          >
            <svg className="w-full h-full" viewBox="0 0 440 280" preserveAspectRatio="none">
              {/* Grid lines */}
              {Array.from({ length: GRID_COLS + 1 }, (_, c) => (
                <line
                  key={`vl${c}`}
                  x1={c * 40} y1={0} x2={c * 40} y2={280}
                  stroke="#00ff88" strokeWidth="0.5" opacity="0.15"
                />
              ))}
              {Array.from({ length: GRID_ROWS + 1 }, (_, r) => (
                <line
                  key={`hl${r}`}
                  x1={0} y1={r * 40} x2={440} y2={r * 40}
                  stroke="#00ff88" strokeWidth="0.5" opacity="0.15"
                />
              ))}
              {/* Neon dots at intersections */}
              {DOTS.map(dot => (
                <circle
                  key={dot.id}
                  cx={dot.col * 40}
                  cy={dot.row * 40}
                  r="2.5"
                  fill="#00ff88"
                  opacity={dot.opacity * 0.8}
                  style={{
                    animation: `dot-appear 0.4s ease ${dot.delay}s both`,
                  }}
                />
              ))}
            </svg>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          3D ARTIFACT MODEL (floating crosshair center)
      ══════════════════════════════════════════ */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {/* Crosshair */}
        <div className="absolute">
          <div className="w-12 h-12 border-2 border-cyan-400/60 rounded-sm">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-0.5 h-3 bg-cyan-400/60" />
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-0.5 h-3 bg-cyan-400/60" />
            <div className="absolute top-1/2 -left-4 -translate-y-1/2 h-0.5 w-3 bg-cyan-400/60" />
            <div className="absolute top-1/2 -right-4 -translate-y-1/2 h-0.5 w-3 bg-cyan-400/60" />
          </div>
        </div>

        {/* Floating 3D model */}
        {(phase === 'detected' || phase === 'placing' || phase === 'placed') && (
          <div
            className="relative flex flex-col items-center"
            style={{
              transform: `scale(${scale}) rotate(${rotation}deg) ${placeAnimation ? 'translateY(40px)' : 'translateY(-20px)'}`,
              transition: placeAnimation ? 'transform 0.9s cubic-bezier(0.34, 1.56, 0.64, 1)' : 'transform 0.3s ease',
              animation: !placeAnimation ? 'model-float 3s ease-in-out infinite' : 'none',
            }}
          >
            {/* Wireframe box */}
            <div className="relative w-56 h-40">
              {/* Main frame */}
              <div
                className="absolute inset-0 border-2 border-cyan-400/70 rounded-sm"
                style={{ boxShadow: '0 0 20px rgba(0,255,200,0.3), inset 0 0 20px rgba(0,255,200,0.05)' }}
              />
              {/* Inner frame */}
              <div className="absolute inset-4 border border-cyan-400/30 rounded-sm" />
              {/* Corner accents */}
              {[['top-0 left-0', 'border-t-2 border-l-2'], ['top-0 right-0', 'border-t-2 border-r-2'],
              ['bottom-0 left-0', 'border-b-2 border-l-2'], ['bottom-0 right-0', 'border-b-2 border-r-2']
              ].map(([pos, border], i) => (
                <div key={i} className={`absolute ${pos} w-5 h-5 border-cyan-400 ${border}`} />
              ))}
              {/* The artifact image */}
              <div className="absolute inset-2 rounded-sm overflow-hidden opacity-70">
                <img
                  src="https://images.unsplash.com/photo-1597264308533-3d2f234af6cd?w=400"
                  alt="3D model"
                  className="w-full h-full object-cover"
                  style={{ filter: 'grayscale(0.5) hue-rotate(150deg) saturate(0.4) brightness(1.2)' }}
                />
              </div>
              {/* Scan line */}
              <div
                className="absolute left-0 right-0 h-0.5 bg-cyan-400/80"
                style={{ animation: 'scan-line 2s linear infinite' }}
              />
            </div>

            {/* Shadow on plane */}
            <div
              className="w-40 h-6 rounded-full mt-1"
              style={{
                background: 'radial-gradient(ellipse, rgba(0,255,136,0.4) 0%, transparent 70%)',
                filter: 'blur(4px)',
              }}
            />

            {/* Placed success */}
            {phase === 'placed' && (
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-green-500 text-white px-6 py-2 rounded-full flex items-center gap-2 whitespace-nowrap">
                <Check size={18} />
                <span>Đã đặt thành công!</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════
          SCANNING PHASE UI
      ══════════════════════════════════════════ */}
      {phase === 'scanning' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {/* Scanning ring */}
          <div className="relative w-48 h-48 mb-8">
            <div className="absolute inset-0 border-4 border-yellow-400/30 rounded-full" />
            <div
              className="absolute inset-2 border-4 border-yellow-400/60 rounded-full"
              style={{ animation: 'spin-ring 2s linear infinite' }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-6 h-6 bg-yellow-400/60 rounded-full animate-pulse" />
            </div>
          </div>
          <div className="bg-black/70 backdrop-blur-sm rounded-2xl px-8 py-4 text-center">
            <p className="text-yellow-400 text-2xl">{SCAN_MESSAGES[scanMsgIdx]}</p>
            <div className="flex justify-center gap-1 mt-3">
              {SCAN_MESSAGES.map((_, i) => (
                <div key={i} className={`h-1 rounded-full transition-all duration-500 ${i <= scanMsgIdx ? 'w-8 bg-yellow-400' : 'w-2 bg-white/20'}`} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          DETECTED PHASE — Controls
      ══════════════════════════════════════════ */}
      {(phase === 'detected' || phase === 'placing') && (
        <div className="absolute bottom-0 left-0 right-0 z-30 bg-gradient-to-t from-black/95 to-transparent pt-8 px-6 pb-8">

          {/* Scale & Rotate sliders */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl px-6 py-5 mb-5">
            {/* Scale */}
            <div className="flex items-center gap-4 mb-4">
              <Maximize2 size={20} className="text-cyan-400 flex-shrink-0" />
              <div className="flex-1">
                <div className="flex justify-between text-xs text-white/50 mb-1">
                  <span>Thu nhỏ</span>
                  <span className="text-cyan-400">Tỷ lệ: {scale.toFixed(1)}×</span>
                  <span>Phóng to</span>
                </div>
                <input
                  type="range" min="0.3" max="2.5" step="0.1"
                  value={scale}
                  onChange={e => setScale(Number(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer"
                  style={{ background: `linear-gradient(to right, #22d3ee 0%, #22d3ee ${((scale - 0.3) / 2.2) * 100}%, rgba(255,255,255,0.1) ${((scale - 0.3) / 2.2) * 100}%, rgba(255,255,255,0.1) 100%)` }}
                />
              </div>
            </div>
            {/* Rotate */}
            <div className="flex items-center gap-4">
              <RotateCw size={20} className="text-cyan-400 flex-shrink-0" />
              <div className="flex-1">
                <div className="flex justify-between text-xs text-white/50 mb-1">
                  <span>0°</span>
                  <span className="text-cyan-400">Xoay: {rotation}°</span>
                  <span>360°</span>
                </div>
                <input
                  type="range" min="0" max="360" step="5"
                  value={rotation}
                  onChange={e => setRotation(Number(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer"
                  style={{ background: `linear-gradient(to right, #22d3ee 0%, #22d3ee ${(rotation / 360) * 100}%, rgba(255,255,255,0.1) ${(rotation / 360) * 100}%, rgba(255,255,255,0.1) 100%)` }}
                />
              </div>
            </div>
          </div>

          {/* PLACE HERE button */}
          <button
            onClick={handlePlace}
            disabled={phase === 'placing'}
            className="w-full bg-cyan-500 hover:bg-cyan-400 disabled:bg-cyan-800 text-white rounded-3xl py-7 transition-all active:scale-97 flex items-center justify-center gap-4 shadow-2xl"
            style={{ boxShadow: '0 0 40px rgba(34,211,238,0.4)' }}
          >
            <div className="w-5 h-5 bg-white/30 rounded-full" />
            <span className="text-3xl tracking-wide">
              {phase === 'placing' ? 'Đang đặt...' : 'ĐẶT VỊ TRÍ NÀY'}
            </span>
          </button>
          <p className="text-white/40 text-center text-sm mt-3">
            Điều chỉnh vị trí bằng tay · Chạm vào mặt phẳng để neo vật thể
          </p>
        </div>
      )}

      {/* ── CSS animations ── */}
      <style>{`
        @keyframes dot-appear {
          from { opacity: 0; transform: scale(0); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes model-float {
          0%, 100% { transform: translateY(-20px); }
          50% { transform: translateY(-36px); }
        }
        @keyframes scan-line {
          0% { top: 0%; }
          50% { top: 100%; }
          51% { top: 100%; opacity: 0; }
          52% { top: 0%; opacity: 0; }
          53% { opacity: 1; }
          100% { top: 0%; }
        }
        @keyframes spin-ring {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
