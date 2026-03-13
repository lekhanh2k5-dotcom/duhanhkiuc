import { useState } from 'react';
import { ArrowLeft, Send, CheckCircle, Sparkles } from 'lucide-react';

interface VirtualTributeProps {
  onBack: () => void;
}

// ─── Tribute items theo doc: Hoa sen trắng, Nến, Hương, Hạc giấy ─────────────
const TRIBUTE_ITEMS = [
  { id: '1', name: 'Hoa Sen Trắng', icon: '🪷', color: '#e8d5f5', glow: 'rgba(232,213,245,0.7)' },
  { id: '2', name: 'Nến', icon: '🕯️', color: '#FFA500', glow: 'rgba(255,165,0,0.7)' },
  { id: '3', name: 'Hương', icon: '🌿', color: '#8B4513', glow: 'rgba(139,69,19,0.5)' },
  { id: '4', name: 'Hạc Giấy', icon: '🕊️', color: '#87CEEB', glow: 'rgba(135,206,235,0.7)' },
];

interface PlacedItem {
  id: string;
  x: number;
  y: number;
  item: typeof TRIBUTE_ITEMS[0];
  scale: number;
}

interface SentMessage {
  id: string;
  text: string;
  time: string;
}

export default function VirtualTribute({ onBack }: VirtualTributeProps) {
  const [selectedItem, setSelectedItem] = useState(TRIBUTE_ITEMS[0]);
  const [placedItems, setPlacedItems] = useState<PlacedItem[]>([]);
  const [message, setMessage] = useState('');
  const [sentMessages, setSentMessages] = useState<SentMessage[]>([]);
  const [showGuide, setShowGuide] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [sparkPos, setSparkPos] = useState<{ x: number; y: number } | null>(null);

  // ── Tap on AR ground to place item ──
  const handlePlace = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only allow placement in the bottom 50% of screen (ground area)
    const rect = e.currentTarget.getBoundingClientRect();
    const yRel = (e.clientY - rect.top) / rect.height;
    if (yRel < 0.35) return; // above ground

    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = yRel * 100;

    const newItem: PlacedItem = {
      id: `${Date.now()}`,
      x,
      y,
      item: selectedItem,
      scale: 0.6 + Math.random() * 0.8,
    };
    setPlacedItems(prev => [...prev, newItem]);
    setShowGuide(false);
    setSparkPos({ x, y });
    setTimeout(() => setSparkPos(null), 800);
  };

  // ── Send message ──
  const handleSend = () => {
    if (!message.trim()) return;
    const now = new Date();
    setSentMessages(prev => [...prev, {
      id: Date.now().toString(),
      text: message.trim(),
      time: `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`,
    }]);
    setMessage('');
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2500);
  };

  const totalPlaced = placedItems.length;

  return (
    <div className="h-full w-full relative overflow-hidden bg-black select-none">

      {/* ══════════════════════════════════════
          CAMERA / AR BACKGROUND
      ══════════════════════════════════════ */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1528127269322-539801943592?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920)',
          filter: 'brightness(0.65)',
        }}
      />

      {/* SLAM ground plane hint */}
      <div className="absolute pointer-events-none" style={{ bottom: '8%', left: 0, right: 0, height: '200px', perspective: '500px' }}>
        <div
          className="w-full h-full opacity-15"
          style={{
            background: 'repeating-linear-gradient(90deg, #00ff88 0, #00ff88 1px, transparent 0, transparent 60px), repeating-linear-gradient(0deg, #00ff88 0, #00ff88 1px, transparent 0, transparent 60px)',
            transform: 'rotateX(70deg)',
            transformOrigin: 'bottom center',
          }}
        />
      </div>

      {/* ══════════════════════════════════════
          KỶ VẬT 3D — NEO CỨNG TRÊN MẶT ĐẤT
          (Đây là bi-đông đã được đặt xong từ ARPlacement)
      ══════════════════════════════════════ */}
      <div
        className="absolute z-10 flex flex-col items-center pointer-events-none"
        style={{ bottom: '22%', left: '50%', transform: 'translateX(-50%)' }}
      >
        {/* Anchor glow on ground */}
        <div
          className="w-36 h-8 rounded-full"
          style={{
            background: 'radial-gradient(ellipse, rgba(0,255,136,0.5) 0%, transparent 70%)',
            filter: 'blur(6px)',
            marginBottom: '-4px',
          }}
        />

        {/* Bounding box container */}
        <div
          className="relative"
          style={{
            animation: 'tribute-anchor 4s ease-in-out infinite',
          }}
        >
          {/* Outer bounding box */}
          <div
            className="relative w-36 h-24 rounded-sm border-2"
            style={{
              borderColor: 'rgba(0,255,200,0.6)',
              boxShadow: '0 0 24px rgba(0,255,200,0.3), inset 0 0 16px rgba(0,255,200,0.05)',
            }}
          >
            {/* Corner accent lines */}
            {[['top-0 left-0', 'border-t-2 border-l-2'], ['top-0 right-0', 'border-t-2 border-r-2'],
            ['bottom-0 left-0', 'border-b-2 border-l-2'], ['bottom-0 right-0', 'border-b-2 border-r-2'],
            ].map(([pos, border], i) => (
              <div key={i} className={`absolute ${pos} w-4 h-4 border-cyan-400 ${border}`} />
            ))}

            {/* Artifact image */}
            <div className="absolute inset-1.5 rounded-sm overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1597264308533-3d2f234af6cd?w=400"
                alt="Bi-đông kỷ vật"
                className="w-full h-full object-cover"
                style={{ filter: 'hue-rotate(150deg) saturate(0.4) brightness(1.3)' }}
              />
            </div>

            {/* ANCHORED badge */}
            <div
              className="absolute -top-7 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1 rounded-full whitespace-nowrap"
              style={{ background: 'rgba(0,255,136,0.2)', border: '1px solid rgba(0,255,136,0.5)' }}
            >
              <div className="w-1.5 h-1.5 bg-green-400 rounded-full" />
              <span className="text-green-400 text-xs">ĐÃ NEO · Bi-đông 1972</span>
            </div>

            {/* Scan line */}
            <div
              className="absolute left-0 right-0 h-0.5 bg-cyan-400/60"
              style={{ animation: 'scan-line 3s linear infinite' }}
            />
          </div>

          {/* Info label below */}
          <div className="mt-2 text-center">
            <p className="text-white/60 text-xs font-mono">Thành Cổ Quảng Trị · 16°44'N 107°11'E</p>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          CLICKABLE AR GROUND — Place tribute items
      ══════════════════════════════════════ */}
      <div
        className="absolute inset-0 z-20 cursor-crosshair"
        onClick={handlePlace}
      >
        {/* Placed items */}
        {placedItems.map(placed => (
          <div
            key={placed.id}
            className="absolute pointer-events-none"
            style={{
              left: `${placed.x}%`,
              top: `${placed.y}%`,
              transform: `translate(-50%, -50%) scale(${placed.scale})`,
              animation: 'item-appear 0.4s cubic-bezier(0.34,1.56,0.64,1) both, item-float 3s ease-in-out infinite 0.5s',
            }}
          >
            {/* Glow */}
            <div
              className="absolute rounded-full"
              style={{
                width: '80px', height: '80px',
                top: '50%', left: '50%',
                transform: 'translate(-50%,-50%)',
                background: placed.item.glow,
                filter: 'blur(14px)',
                opacity: 0.7,
              }}
            />
            {/* Icon */}
            <div
              className="relative text-5xl drop-shadow-2xl"
              style={{ filter: `drop-shadow(0 0 10px ${placed.item.glow})` }}
            >
              {placed.item.icon}
            </div>
          </div>
        ))}

        {/* Spark effect on tap */}
        {sparkPos && (
          <div
            className="absolute pointer-events-none"
            style={{ left: `${sparkPos.x}%`, top: `${sparkPos.y}%`, transform: 'translate(-50%,-50%)' }}
          >
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="absolute w-1.5 h-1.5 rounded-full"
                style={{
                  background: selectedItem.color,
                  animation: `spark-out 0.7s ease-out forwards`,
                  animationDelay: `${i * 0.04}s`,
                  transform: `rotate(${i * 45}deg)`,
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════
          TOP HUD
      ══════════════════════════════════════ */}
      <div className="absolute top-0 left-0 right-0 z-30 bg-gradient-to-b from-black/80 to-transparent px-5 pt-6 pb-10">
        <div className="flex items-center gap-3">
          <button onClick={onBack}
            className="bg-black/60 backdrop-blur-sm text-white p-3 rounded-full hover:bg-black/80 transition-colors">
            <ArrowLeft size={26} />
          </button>

          <div className="flex-1">
            <h2 className="text-white text-2xl">Tri Ân Kỷ Vật</h2>
            <p className="text-white/50 text-sm">Chạm vào mặt đất để đặt vật phẩm</p>
          </div>

          {/* Stats */}
          <div className="bg-black/60 backdrop-blur-sm border border-white/10 rounded-2xl px-4 py-2 text-center">
            <p className="text-white/40 text-xs">Đã đặt</p>
            <p className="text-white text-2xl">{totalPlaced}</p>
          </div>

          {/* Community count */}
          <div className="bg-pink-500/15 border border-pink-400/30 rounded-2xl px-4 py-2 text-center">
            <p className="text-pink-400/70 text-xs">Cộng đồng</p>
            <p className="text-pink-400 text-2xl">247</p>
          </div>
        </div>
      </div>

      {/* ── Guide prompt ── */}
      {showGuide && (
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 z-30 pointer-events-none text-center">
          <div className="text-6xl mb-3 animate-bounce">👆</div>
          <div className="bg-black/75 backdrop-blur-sm rounded-2xl px-6 py-3 border border-white/10">
            <p className="text-white text-xl">Chạm vào vùng xung quanh kỷ vật</p>
            <p className="text-white/50 text-base mt-1">để đặt {selectedItem.name}</p>
          </div>
        </div>
      )}

      {/* ── Send success toast ── */}
      {showSuccess && (
        <div className="absolute top-28 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
          <div className="flex items-center gap-3 bg-green-600/90 backdrop-blur-sm text-white px-6 py-3 rounded-2xl shadow-2xl"
            style={{ animation: 'toast-in 0.4s cubic-bezier(0.34,1.56,0.64,1) both' }}>
            <CheckCircle size={22} />
            <span className="text-lg">Lời nhắn đã gửi!</span>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════
          TRIBUTE ITEMS TRAY
      ══════════════════════════════════════ */}
      <div className="absolute z-30 left-0 right-0" style={{ bottom: '82px' }}>
        <div className="mx-4 bg-black/80 backdrop-blur-xl border border-white/10 rounded-3xl px-5 py-4">
          <p className="text-white/50 text-sm text-center mb-3">Chọn vật phẩm tri ân</p>
          <div className="flex gap-3 justify-center">
            {TRIBUTE_ITEMS.map(item => (
              <button
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className="flex flex-col items-center gap-2 px-5 py-4 rounded-2xl transition-all active:scale-95"
                style={{
                  background: selectedItem.id === item.id
                    ? `${item.glow.replace('0.7', '0.2')}`
                    : 'rgba(255,255,255,0.05)',
                  border: `2px solid ${selectedItem.id === item.id ? item.color + '99' : 'rgba(255,255,255,0.08)'}`,
                  boxShadow: selectedItem.id === item.id ? `0 0 16px ${item.glow}` : 'none',
                  transform: selectedItem.id === item.id ? 'scale(1.08)' : 'scale(1)',
                }}
              >
                <span className="text-4xl" style={{ filter: selectedItem.id === item.id ? `drop-shadow(0 0 8px ${item.glow})` : 'none' }}>
                  {item.icon}
                </span>
                <span className="text-xs whitespace-nowrap" style={{ color: selectedItem.id === item.id ? item.color : 'rgba(255,255,255,0.4)' }}>
                  {item.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          MESSAGE INPUT
      ══════════════════════════════════════ */}
      <div className="absolute bottom-0 left-0 right-0 z-30 bg-black/70 backdrop-blur-xl border-t border-white/8 px-4 py-3">
        <div className="flex items-center gap-3">
          {/* Recent sent messages preview */}
          {sentMessages.length > 0 && (
            <div className="flex-shrink-0 flex items-center gap-1 bg-white/5 rounded-full px-3 py-1.5">
              <Sparkles size={14} className="text-yellow-400" />
              <span className="text-white/60 text-xs max-w-28 truncate">
                {sentMessages[sentMessages.length - 1].text}
              </span>
            </div>
          )}

          <input
            type="text"
            value={message}
            onChange={e => setMessage(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Gửi lời nhắn tri ân..."
            className="flex-1 bg-white/8 border border-white/10 text-white placeholder:text-white/30 px-4 py-3 rounded-2xl outline-none text-base focus:border-white/30 transition-colors"
          />
          <button
            onClick={handleSend}
            disabled={!message.trim()}
            className="flex-shrink-0 p-3 rounded-2xl transition-all active:scale-95"
            style={{
              background: message.trim() ? 'linear-gradient(135deg, #ec4899, #8b5cf6)' : 'rgba(255,255,255,0.08)',
              boxShadow: message.trim() ? '0 0 20px rgba(236,72,153,0.4)' : 'none',
            }}
          >
            <Send size={22} className={message.trim() ? 'text-white' : 'text-white/30'} />
          </button>
        </div>
      </div>

      {/* ── CSS animations ── */}
      <style>{`
        @keyframes tribute-anchor {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes scan-line {
          0%   { top: 0%;   opacity: 1; }
          49%  { top: 100%; opacity: 1; }
          50%  { top: 100%; opacity: 0; }
          51%  { top: 0%;   opacity: 0; }
          52%  { opacity: 1; }
          100% { top: 0%; }
        }
        @keyframes item-appear {
          from { transform: translate(-50%,-50%) scale(0) rotate(-20deg); opacity: 0; }
          to   { transform: translate(-50%,-50%) scale(var(--s,1)) rotate(0deg); opacity: 1; }
        }
        @keyframes item-float {
          0%, 100% { transform: translate(-50%, -50%) translateY(0); }
          50%       { transform: translate(-50%, -50%) translateY(-10px); }
        }
        @keyframes spark-out {
          0%   { transform: rotate(var(--r)) translateY(0) scale(1); opacity: 1; }
          100% { transform: rotate(var(--r)) translateY(-40px) scale(0); opacity: 0; }
        }
        @keyframes toast-in {
          from { transform: translateX(-50%) translateY(-12px) scale(0.85); opacity: 0; }
          to   { transform: translateX(-50%) translateY(0) scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
