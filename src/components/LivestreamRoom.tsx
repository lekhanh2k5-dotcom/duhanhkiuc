import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Mic, MicOff, Video, VideoOff, X, Heart, Flower, Volume2, VolumeX, Users, Send, BookMarked } from 'lucide-react';

interface LivestreamRoomProps {
  role: 'veteran' | 'explorer';
  onEnd: () => void;
  onBack: () => void;
}

// ─── Mock comment stream ──────────────────────────────────────────────────────
const COMMENT_POOL = [
  { user: 'Minh Anh', text: 'Cháu nghe bác kể mà rơi nước mắt ạ 😢', color: '#f472b6' },
  { user: 'TuanDev98', text: 'Lịch sử hào hùng quá! Cháu tự hào lắm', color: '#22d3ee' },
  { user: 'HoaHong2003', text: '🌸🌸🌸 Tri ân các bác chiến sĩ', color: '#a78bfa' },
  { user: 'NguyenHung', text: 'Bác ơi đơn vị bác có đi qua Cầu Hiền Lương không ạ?', color: '#34d399' },
  { user: 'LinhLinhVN', text: 'Cho cháu hỏi bác năm 1972 bác bao nhiêu tuổi ạ?', color: '#fb923c' },
  { user: 'TramAnh', text: 'Cảm ơn bác đã kể chuyện ạ! 🙏', color: '#facc15' },
  { user: 'VietHistory', text: 'Bác có thể kể về trận đêm 29/6 không ạ?', color: '#60a5fa' },
  { user: 'ChauMinh99', text: '❤️❤️❤️ yêu bác lắm', color: '#f87171' },
  { user: 'MinhTuong', text: 'Cháu đang học lịch sử lớp 12, câu chuyện của bác thật sự ý nghĩa', color: '#4ade80' },
  { user: 'PhuongVy', text: '🕊️ hoà bình mãi mãi', color: '#c4b5fd' },
  { user: 'DucAnh', text: 'Huyền thoại 81 ngày đêm! Thế hệ tụi cháu sẽ không quên', color: '#7dd3fc' },
  { user: 'HoaBinh', text: '🌺 Kính chào Bác!', color: '#fda4af' },
];

// ─── AI pinned comments (for veteran mode TTS) ───────────────────────────────
const AI_PINNED = [
  { id: 'p1', user: 'Minh Anh', text: 'Cháu nghe bác kể mà rơi nước mắt ạ', priority: 'high' },
  { id: 'p2', user: 'NguyenHung', text: 'Bác ơi đơn vị bác có đi qua Cầu Hiền Lương không ạ?', priority: 'question' },
  { id: 'p3', user: 'MinhTuong', text: 'Câu chuyện của bác thật sự ý nghĩa với thế hệ cháu', priority: 'high' },
];

interface Comment { id: string; user: string; text: string; color: string; }

// ─── Particle: floating heart/flower ─────────────────────────────────────────
interface Particle { id: string; type: '❤️' | '🌸' | '🌺' | '🕊️'; x: number; }

export default function LivestreamRoom({ role, onEnd, onBack }: LivestreamRoomProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [viewerCount, setViewerCount] = useState(127);
  const [duration, setDuration] = useState(0);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [isSpeakingPinned, setIsSpeakingPinned] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [pinnedComment, setPinnedComment] = useState(AI_PINNED[0]);
  const commentsEndRef = useRef<HTMLDivElement>(null);
  const particleId = useRef(0);

  // ── Auto-add comments ──
  useEffect(() => {
    const interval = setInterval(() => {
      const pool = COMMENT_POOL[Math.floor(Math.random() * COMMENT_POOL.length)];
      const newComment: Comment = {
        id: `c${Date.now()}`,
        user: pool.user,
        text: pool.text,
        color: pool.color,
      };
      setComments(prev => [...prev.slice(-30), newComment]);
      setViewerCount(v => v + Math.floor(Math.random() * 3 - 1));
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  // ── Auto-scroll comments ──
  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);

  // ── Duration timer ──
  useEffect(() => {
    const t = setInterval(() => setDuration(d => d + 1), 1000);
    return () => clearInterval(t);
  }, []);

  // ── Rotate AI pinned comment (veteran mode) ──
  useEffect(() => {
    if (role !== 'veteran') return;
    const t = setInterval(() => {
      setPinnedComment(AI_PINNED[Math.floor(Math.random() * AI_PINNED.length)]);
    }, 8000);
    return () => clearInterval(t);
  }, [role]);

  const formatDuration = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  // ── Throw particle ──
  const throwParticle = (type: Particle['type']) => {
    const id = `p${particleId.current++}`;
    setParticles(prev => [...prev, { id, type, x: 20 + Math.random() * 60 }]);
    setTimeout(() => setParticles(prev => prev.filter(p => p.id !== id)), 3000);
  };

  const handleSendComment = () => {
    if (!inputText.trim()) return;
    const c: Comment = { id: `user${Date.now()}`, user: 'Bạn', text: inputText.trim(), color: '#22d3ee' };
    setComments(prev => [...prev.slice(-30), c]);
    setInputText('');
  };

  return (
    <div className="h-full w-full flex flex-col bg-black relative overflow-hidden">

      {/* ══════════════════════════════════════
          NỬA TRÊN: Video khuôn mặt CCB
      ══════════════════════════════════════ */}
      <div className="relative flex-shrink-0" style={{ height: '45%' }}>
        {/* Live video background */}
        {camOn ? (
          <img
            src="https://images.unsplash.com/photo-1659355751071-5fb89b642a8d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
            alt="Live video"
            className="w-full h-full object-cover"
            style={{ filter: 'brightness(0.8)' }}
          />
        ) : (
          /* Audio-only: sound wave visualization */
          <div className="w-full h-full bg-gray-950 flex flex-col items-center justify-center gap-6">
            <div className="w-24 h-24 bg-green-500/20 border-2 border-green-500/50 rounded-full flex items-center justify-center">
              <Mic size={44} className="text-green-400" />
            </div>
            <div className="flex items-end gap-1.5 h-16">
              {[...Array(20)].map((_, i) => (
                <div key={i} className="w-2 bg-green-400 rounded-full"
                  style={{
                    height: `${20 + Math.random() * 44}px`,
                    animation: `sound-wave 0.8s ease ${i * 0.05}s infinite alternate`,
                    opacity: 0.6 + Math.random() * 0.4,
                  }} />
              ))}
            </div>
            <p className="text-white/60 text-xl">Đang phát âm thanh trực tiếp</p>
          </div>
        )}

        {/* Gradient overlay bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black to-transparent" />

        {/* ── LIVE badge + viewer count ── */}
        <div className="absolute top-5 left-5 flex items-center gap-3">
          <div className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-full">
            <div className="w-2.5 h-2.5 bg-white rounded-full animate-ping" />
            <span className="text-base">LIVE</span>
          </div>
          <div className="flex items-center gap-2 bg-black/60 backdrop-blur-sm text-white px-4 py-2 rounded-full">
            <Users size={16} className="text-white/70" />
            <span className="text-base">{viewerCount.toLocaleString()}</span>
          </div>
          <div className="bg-black/60 backdrop-blur-sm text-white/70 px-4 py-2 rounded-full text-base">
            {formatDuration(duration)}
          </div>
        </div>

        {/* ── Back / Controls ── */}
        <div className="absolute top-5 right-5 flex gap-3">
          <button onClick={onBack}
            className="bg-black/60 backdrop-blur-sm text-white p-3 rounded-full hover:bg-black/80 transition-colors">
            <ArrowLeft size={22} />
          </button>
        </div>

        {/* ── Veteran: AI Pinned Comment (TTS) ── */}
        {role === 'veteran' && (
          <div className="absolute bottom-6 left-4 right-4">
            <div className="bg-black/80 backdrop-blur-sm border border-yellow-400/40 rounded-2xl p-4 flex items-start gap-3">
              <div className="w-8 h-8 bg-yellow-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs text-yellow-400">AI</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-yellow-400 text-sm">Bình luận nổi bật</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    pinnedComment.priority === 'question' ? 'bg-blue-500/20 text-blue-400' : 'bg-pink-500/20 text-pink-400'
                  }`}>
                    {pinnedComment.priority === 'question' ? '❓ Câu hỏi' : '💬 Hay nhất'}
                  </span>
                </div>
                <p className="text-white text-xl leading-snug line-clamp-2">
                  <span style={{ color: '#22d3ee' }}>{pinnedComment.user}:</span> {pinnedComment.text}
                </p>
              </div>
              {/* TTS read button */}
              <button
                onClick={() => setIsSpeakingPinned(isSpeakingPinned ? null : pinnedComment.id)}
                className="flex-shrink-0 bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-400/40 p-3 rounded-xl transition-colors"
              >
                {isSpeakingPinned ? <VolumeX size={22} className="text-yellow-400" /> : <Volume2 size={22} className="text-yellow-400" />}
              </button>
            </div>
          </div>
        )}

        {/* ── Floating particles (hearts/flowers) ── */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {particles.map(p => (
            <div key={p.id} className="absolute text-3xl"
              style={{
                left: `${p.x}%`,
                bottom: 0,
                animation: 'particle-float 3s ease-out forwards',
              }}>
              {p.type}
            </div>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════
          NỬA DƯỚI: Comment stream
      ══════════════════════════════════════ */}
      <div className="flex-1 flex flex-col min-h-0 bg-gray-950">

        {/* Comment list */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
          {comments.map(c => (
            <div key={c.id} className="flex items-start gap-2 animate-in">
              <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-xs text-white"
                style={{ background: c.color + '33' }}>
                {c.user[0]}
              </div>
              <div className="flex-1">
                <span className="text-sm mr-2" style={{ color: c.color }}>{c.user}</span>
                <span className="text-white/80 text-sm">{c.text}</span>
              </div>
            </div>
          ))}
          <div ref={commentsEndRef} />
        </div>

        {/* ── Bottom action bar ── */}
        <div className="flex-shrink-0 border-t border-white/10 px-4 py-3 bg-black/80">
          <div className="flex gap-3 mb-3">
            {/* Reaction buttons — throw particles */}
            {(['❤️', '🌸', '🌺', '🕊️'] as Particle['type'][]).map(type => (
              <button key={type} onClick={() => throwParticle(type)}
                className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full text-2xl flex items-center justify-center transition-colors active:scale-90">
                {type}
              </button>
            ))}

            {/* Mic + Cam (veteran controls) */}
            {role === 'veteran' && (
              <>
                <button onClick={() => setMicOn(m => !m)}
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${micOn ? 'bg-green-500/20 border border-green-500/40' : 'bg-red-500/20 border border-red-500/40'}`}>
                  {micOn ? <Mic size={20} className="text-green-400" /> : <MicOff size={20} className="text-red-400" />}
                </button>
                <button onClick={() => setCamOn(c => !c)}
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${camOn ? 'bg-green-500/20 border border-green-500/40' : 'bg-red-500/20 border border-red-500/40'}`}>
                  {camOn ? <Video size={20} className="text-green-400" /> : <VideoOff size={20} className="text-red-400" />}
                </button>
              </>
            )}

            {/* End button */}
            <button onClick={() => setShowEndConfirm(true)}
              className="ml-auto w-12 h-12 bg-red-500/20 border border-red-500/40 rounded-full flex items-center justify-center hover:bg-red-500/40 transition-colors">
              <X size={20} className="text-red-400" />
            </button>
          </div>

          {/* Comment input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSendComment()}
              placeholder="Nhập bình luận..."
              className="flex-1 bg-white/8 border border-white/10 rounded-xl px-4 py-3 text-white text-base outline-none placeholder:text-white/30 focus:border-white/30"
            />
            <button onClick={handleSendComment}
              className="bg-cyan-500 hover:bg-cyan-400 text-white p-3 rounded-xl transition-colors flex-shrink-0">
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* ── End confirm modal ── */}
      {showEndConfirm && (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center px-8">
          <div className="bg-gray-900 border border-white/20 rounded-3xl p-8 w-full max-w-sm">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <X size={36} className="text-red-400" />
              </div>
              <h3 className="text-white text-3xl mb-2">Kết thúc buổi kể?</h3>
              <p className="text-white/60 text-lg">Video sẽ được lưu vào Thư Viện Số để mọi người xem lại</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowEndConfirm(false)}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white py-4 rounded-2xl text-xl transition-colors">
                Tiếp tục
              </button>
              <button
                onClick={() => { setShowEndConfirm(false); onEnd(); }}
                className="flex-1 bg-red-600 hover:bg-red-500 text-white py-4 rounded-2xl text-xl flex items-center justify-center gap-2 transition-colors"
              >
                <BookMarked size={20} />
                Lưu & Thoát
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes particle-float {
          0% { transform: translateY(0) scale(1); opacity: 1; }
          100% { transform: translateY(-400px) scale(0.5); opacity: 0; }
        }
        @keyframes sound-wave {
          from { transform: scaleY(0.3); }
          to { transform: scaleY(1); }
        }
      `}</style>
    </div>
  );
}
