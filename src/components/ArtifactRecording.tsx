import { useState, useEffect } from 'react';
import { X, Square, CheckCircle2 } from 'lucide-react';
import { Artifact } from '../App';

interface ArtifactRecordingProps {
  artifact: Artifact;
  onComplete: (audioData: string) => void;
  onBack: () => void;
}

// AI prompt theo loại kỷ vật
const aiPromptsByType: Record<string, string[]> = {
  helmet: [
    'Chiếc mũ cối này gợi nhớ cho Bác về đồng đội nào năm xưa?',
    'Bác đã đội mũ cối trong những trận đánh nào khốc liệt nhất?',
    'Nhìn chiếc mũ này, Bác nhớ đến ngày nào nhất?',
  ],
  canteen: [
    'Bi-đông nước này đã cứu Bác trong hoàn cảnh nào?',
    'Bác còn nhớ cảm giác chia sẻ nước với đồng đội không?',
    'Nước là quý như thế nào trong những ngày chiến đấu?',
  ],
  letter: [
    'Bức thư này gợi cho Bác nhớ đến ai ở quê nhà?',
    'Bác đã viết thư về nhà như thế nào trong những năm chiến đấu?',
    'Kỷ niệm nào về những bức thư làm Bác xúc động nhất?',
  ],
  photo: [
    'Bác có nhận ra ai trong bức ảnh đơn vị này không?',
    'Bác nhớ gì về ngày chụp bức ảnh này?',
    'Những người trong ảnh, giờ đây Bác biết họ ở đâu không?',
  ],
  vehicle: [
    'Chiếc xe tăng T-54 này đã đồng hành với Bác trong trận nào?',
    'Bác còn nhớ tiếng động cơ của xe tăng trong đêm tối không?',
    'Những chiến sĩ lái xe tăng đó giờ Bác có còn liên lạc không?',
  ],
};

const autoTags: Record<string, string[]> = {
  helmet: ['#MuCoi', '#ChienSi', '#BaoVe', '#KyUc'],
  canteen: ['#BiDong', '#TienTuyen', '#DongDoi', '#1972'],
  letter: ['#ThuTay', '#NhoNha', '#TinhCam', '#1968'],
  photo: ['#DonVi', '#SuDoan304', '#ChienHuu', '#KyNiem'],
};

export default function ArtifactRecording({ artifact, onComplete, onBack }: ArtifactRecordingProps) {
  const [isRecording, setIsRecording] = useState(true);
  const [recordingTime, setRecordingTime] = useState(0);
  const [waveAmplitude, setWaveAmplitude] = useState(40);
  const [showConfirm, setShowConfirm] = useState(false);
  const [promptIdx, setPromptIdx] = useState(0);
  const [tags, setTags] = useState(
    (autoTags[artifact.type] ?? ['#KyUc', '#1972']).map((t, i) => ({ id: String(i), label: t, selected: true }))
  );

  const prompts = aiPromptsByType[artifact.type] ?? aiPromptsByType.helmet;

  // Timer + waveform animation
  useEffect(() => {
    if (!isRecording) return;
    const interval = setInterval(() => {
      setRecordingTime(prev => prev + 1);
      setWaveAmplitude(30 + Math.random() * 70);
    }, 100);
    return () => clearInterval(interval);
  }, [isRecording]);

  // Rotate AI prompts every 10 seconds
  useEffect(() => {
    if (!isRecording) return;
    const t = setInterval(() => {
      setPromptIdx(i => (i + 1) % prompts.length);
    }, 8000);
    return () => clearInterval(t);
  }, [isRecording, prompts.length]);

  const formatTime = (ticks: number) => {
    const totalSeconds = Math.floor(ticks / 10);
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleStop = () => {
    setIsRecording(false);
    setShowConfirm(true);
  };

  const handleConfirm = () => {
    onComplete(`artifact-recording-${artifact.id}-${Date.now()}`);
  };

  const toggleTag = (id: string) => {
    setTags(ts => ts.map(t => t.id === id ? { ...t, selected: !t.selected } : t));
  };

  // Wave points
  const buildWavePath = (amp: number, phase: number) => {
    const pts = [];
    for (let x = 0; x <= 800; x += 10) {
      const y = 100 + amp * Math.sin((x / 80) + phase) * Math.cos((x / 160) + phase * 0.5);
      pts.push(`${x},${y}`);
    }
    return 'M ' + pts.join(' L ');
  };

  return (
    <div className="h-full w-full flex flex-col overflow-hidden bg-black">

      {/* Recording indicator */}
      {isRecording && (
        <div className="absolute top-6 left-6 z-30 bg-red-600 text-white px-6 py-3 rounded-full flex items-center gap-3 shadow-lg">
          <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
          <span className="text-2xl">Đang ghi âm...</span>
        </div>
      )}

      {/* Close button */}
      <button
        onClick={onBack}
        className="absolute top-6 right-6 z-30 bg-white/10 hover:bg-white/20 text-white p-3 rounded-full transition-colors"
      >
        <X size={32} />
      </button>

      {/* ══════════════════════════════
          NỬA TRÊN — Visual Trigger (Kỷ vật)
      ══════════════════════════════ */}
      <div className="flex-1 relative flex flex-col items-center justify-center bg-black overflow-hidden">

        {/* Ambient glow */}
        <div
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(85,107,47,0.15) 0%, transparent 70%)',
          }}
        />

        {/* Artifact slowly rotating */}
        <div
          className="relative z-10 w-48 h-48 rounded-2xl overflow-hidden mb-8 shadow-2xl"
          style={{ animation: 'slow-rotate 16s ease-in-out infinite' }}
        >
          <img
            src={artifact.thumbnailUrl}
            alt={artifact.name}
            className="w-full h-full object-cover"
            style={{ filter: 'grayscale(0.3) contrast(1.1)' }}
          />
          {/* Sheen */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 50%, rgba(0,0,0,0.15) 100%)',
            }}
          />
        </div>

        {/* AI Prompt card */}
        <div
          className="relative z-10 bg-white/95 backdrop-blur-sm rounded-3xl px-10 py-8 max-w-md shadow-2xl mx-6"
          key={promptIdx}
          style={{ animation: 'fade-in 0.5s ease' }}
        >
          <p className="text-gray-800 text-3xl text-center leading-relaxed">
            {prompts[promptIdx]}
          </p>
          {/* Prompt dots */}
          <div className="flex justify-center gap-2 mt-4">
            {prompts.map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-all ${i === promptIdx ? 'bg-[#556B2F] w-6' : 'bg-gray-300'}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════
          NỬA DƯỚI — Recording Area
      ══════════════════════════════ */}
      <div className="bg-[#0a0a0a] border-t border-white/10 flex flex-col items-center justify-center px-8 pt-6 pb-8 flex-shrink-0" style={{ minHeight: '45%' }}>

        {!showConfirm ? (
          <>
            {/* ── Golden Thread Waveform ── */}
            <div className="w-full mb-6" style={{ height: '100px' }}>
              <svg className="w-full h-full" viewBox="0 0 800 200" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="goldGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#8B7355" />
                    <stop offset="30%" stopColor="#FFD700" />
                    <stop offset="50%" stopColor="#FFA500" />
                    <stop offset="70%" stopColor="#FFD700" />
                    <stop offset="100%" stopColor="#8B7355" />
                  </linearGradient>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                  </filter>
                </defs>
                {isRecording ? (
                  <>
                    <path
                      d={buildWavePath(waveAmplitude * 0.4, recordingTime * 0.05)}
                      fill="none"
                      stroke="url(#goldGrad2)"
                      strokeWidth="4"
                      strokeLinecap="round"
                      filter="url(#glow)"
                    />
                    <path
                      d={buildWavePath(waveAmplitude * 0.25, recordingTime * 0.08 + 1)}
                      fill="none"
                      stroke="url(#goldGrad2)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      opacity="0.5"
                    />
                  </>
                ) : (
                  <line x1="0" y1="100" x2="800" y2="100" stroke="#FFD700" strokeWidth="2" opacity="0.4" />
                )}
              </svg>
            </div>

            {/* Timer */}
            <div className="bg-red-600 text-white px-8 py-3 rounded-full mb-8 shadow-lg animate-pulse">
              <span className="text-4xl">⏺ {formatTime(recordingTime)}</span>
            </div>

            {/* STOP button — khổng lồ */}
            <button
              onClick={handleStop}
              className="bg-red-600 hover:bg-red-700 text-white rounded-3xl shadow-2xl active:scale-95 transition-all flex flex-col items-center justify-center gap-3"
              style={{ width: '200px', height: '200px' }}
            >
              <Square size={80} fill="currentColor" className="text-white" />
              <span className="text-3xl">DỪNG & LƯU</span>
            </button>
          </>
        ) : (
          /* ── Post-recording: Auto tags + confirm ── */
          <div className="w-full max-w-lg">
            <div className="flex items-center gap-3 mb-6 justify-center">
              <CheckCircle2 size={32} className="text-green-500" />
              <h2 className="text-white text-3xl">Ghi âm hoàn tất!</h2>
            </div>

            {/* Link to artifact */}
            <div className="bg-[#556B2F]/20 border border-[#556B2F]/40 rounded-2xl px-6 py-4 mb-6 flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0">
                <img src={artifact.thumbnailUrl} alt="" className="w-full h-full object-cover grayscale" />
              </div>
              <div>
                <p className="text-[#8B9F5A] text-sm mb-1">Đã gắn vào kỷ vật</p>
                <p className="text-white text-xl">{artifact.name}</p>
              </div>
            </div>

            {/* AI auto tags */}
            <p className="text-white/60 text-center text-xl mb-4">AI tự gắn thẻ tự động</p>
            <div className="flex flex-wrap gap-3 justify-center mb-6">
              {tags.map(tag => (
                <button
                  key={tag.id}
                  onClick={() => toggleTag(tag.id)}
                  className={`px-6 py-3 rounded-full text-2xl transition-all ${
                    tag.selected
                      ? 'bg-[#556B2F] text-white shadow-lg'
                      : 'bg-white/10 text-white/50'
                  }`}
                >
                  {tag.label}
                </button>
              ))}
            </div>

            {/* Action buttons */}
            <div className="flex gap-4">
              <button
                onClick={onBack}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white py-5 rounded-2xl text-2xl transition-colors"
              >
                Ghi lại
              </button>
              <button
                onClick={handleConfirm}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-5 rounded-2xl text-2xl transition-colors shadow-lg"
              >
                Lưu vào Thư viện
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── CSS animations ── */}
      <style>{`
        @keyframes slow-rotate {
          0%, 100% { transform: perspective(700px) rotateY(-12deg) rotateX(4deg); }
          33% { transform: perspective(700px) rotateY(8deg) rotateX(-3deg); }
          66% { transform: perspective(700px) rotateY(14deg) rotateX(5deg); }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}