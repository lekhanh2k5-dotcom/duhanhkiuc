/**
 * ObjectScanner — Scan-to-History (Luồng Explorer / Khách tham quan)
 * Mục tiêu: Dùng Computer Vision để "mở khóa" ký ức ảo từ vật thể thật.
 * Phase 1: Reticle quét nhận diện → Phase 2: AI đối soát → Phase 3: Spatial UI
 */
import { useState, useEffect, useMemo } from 'react';
import mapOld from '../assets/map_old.jpg';
import { ArrowLeft, ChevronRight, Zap, Volume2, VolumeX, ExternalLink } from 'lucide-react';
import { Story, Artifact } from '../App';

interface ObjectScannerProps {
  onStorySelect: (story: Story) => void;
  onArtifactSelect: (artifact: Artifact) => void;
  onBack: () => void;
}

// ─── Dữ liệu kỷ vật được nhận diện ─────────────────────────────────────────
const RECOGNIZED_ARTIFACT: Artifact = {
  id: 'ar_t54',
  name: 'Xe tăng T-54 số hiệu 843',
  description: 'Xe tăng chủ lực trong Chiến dịch Trị-Thiên 1972. Tham gia 81 ngày đêm bảo vệ Thành Cổ Quảng Trị.',
  foundAt: 'Thành Cổ Quảng Trị',
  campaign: 'Mùa hè đỏ lửa 1972',
  year: '1972',
  thumbnailUrl: 'https://images.unsplash.com/photo-1745248826143-66234c5b3f02?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
  veteranName: 'Nhiều cựu chiến binh',
  type: 'vehicle',
};

// ─── Câu chuyện liên kết ──────────────────────────────────────────────────
const VETERAN_STORIES: (Story & { photo: string; shortQuote: string })[] = [
  {
    id: 'sc1',
    title: 'Tôi lái chiếc T-54 qua cổng Thành Cổ',
    location: 'Thành Cổ Quảng Trị',
    year: '1972',
    veteranName: 'Nguyễn Văn Tuấn',
    veteranPhoto: 'https://images.unsplash.com/photo-1761580525127-392880387ca4?w=400',
    photo: 'https://images.unsplash.com/photo-1761580525127-392880387ca4?w=200',
    audioTranscript: 'Tôi lái chiếc xe này qua cổng Thành Cổ trong đêm 30 tháng 3 năm 1972. Tiếng động cơ vang lên trong màn đêm, trái tim chúng tôi cũng rung lên cùng tiếng sắt thép...',
    shortQuote: '"Tiếng động cơ vang lên trong đêm tối..."',
    thumbnailUrl: mapOld,
    lat: 16.7465, lng: 107.1857,
  },
  {
    id: 'sc2',
    title: 'Đêm xe chúng tôi bị trúng đạn',
    location: 'Thành Cổ Quảng Trị',
    year: '1972',
    veteranName: 'Trần Văn Hòa',
    veteranPhoto: 'https://images.unsplash.com/photo-1573484558036-07304d175b57?w=400',
    photo: 'https://images.unsplash.com/photo-1573484558036-07304d175b57?w=200',
    audioTranscript: 'Đêm 15 tháng 9, xe chúng tôi bị trúng đạn từ phía tây. Lửa bùng lên, tôi cố kéo đồng đội ra khỏi tháp pháo trong khói lửa...',
    shortQuote: '"Lửa bùng lên, tôi cố kéo đồng đội..."',
    thumbnailUrl: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=800',
    lat: 16.7465, lng: 107.1857,
  },
  {
    id: 'sc3',
    title: 'Tinh thần người lính xe tăng',
    location: 'Quảng Trị',
    year: '1972',
    veteranName: 'Phạm Văn Dũng',
    veteranPhoto: 'https://images.unsplash.com/photo-1651827103313-7a40e2a7dc34?w=400',
    photo: 'https://images.unsplash.com/photo-1651827103313-7a40e2a7dc34?w=200',
    audioTranscript: 'Chúng tôi không sợ chết. Chúng tôi chỉ sợ đồng đội ngã xuống mà không có ai kể lại câu chuyện của họ cho thế hệ sau...',
    shortQuote: '"Không sợ chết, chỉ sợ bị lãng quên..."',
    thumbnailUrl: mapOld,
    lat: 16.7465, lng: 107.1857,
  },
];

// ─── "Data cloud" tags lơ lửng trong không gian AR ───────────────────────
const DATA_TAGS = [
  { label: '100mm Pháo', x: 8, y: 22, delay: 0.10 },
  { label: 'Số hiệu 843', x: 68, y: 16, delay: 0.20 },
  { label: '36 tấn', x: 82, y: 44, delay: 0.30 },
  { label: 'Thành Cổ', x: 5, y: 58, delay: 0.15 },
  { label: '54 km/h', x: 72, y: 65, delay: 0.25 },
  { label: 'Liên Xô 1948', x: 28, y: 75, delay: 0.35 },
  { label: '1972', x: 58, y: 78, delay: 0.18 },
];

// ─── Vị trí các bubble ký ức trong không gian AR ────────────────────────
const BUBBLE_POS = [
  { x: 12, y: 56 },
  { x: 42, y: 70 },
  { x: 73, y: 53 },
];

// Waveform bar heights (stable)
const WAVE_BARS = Array.from({ length: 32 }, (_, i) => ({
  id: i,
  base: 25 + Math.random() * 55,
  spd: 0.2 + Math.random() * 0.5,
}));

type Phase = 'scanning' | 'recognizing' | 'identified';

export default function ObjectScanner({ onStorySelect, onArtifactSelect, onBack }: ObjectScannerProps) {
  const [phase, setPhase] = useState<Phase>('scanning');
  const [scanProgress, setScanProgress] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [showCard, setShowCard] = useState(false);
  const [recogDots, setRecogDots] = useState(0);

  // ── Auto scan progress ──
  useEffect(() => {
    if (phase !== 'scanning') return;
    if (scanProgress >= 100) {
      setPhase('recognizing');
      return;
    }
    const t = setTimeout(() => setScanProgress(p => Math.min(p + 2, 100)), 70);
    return () => clearTimeout(t);
  }, [phase, scanProgress]);

  // ── Recognizing phase: dots animation + auto-resolve ──
  useEffect(() => {
    if (phase !== 'recognizing') return;
    const dotsInterval = setInterval(() => setRecogDots(d => (d + 1) % 4), 400);
    const resolve = setTimeout(() => {
      setPhase('identified');
      setTimeout(() => setShowCard(true), 300);
    }, 2000);
    return () => { clearInterval(dotsInterval); clearTimeout(resolve); };
  }, [phase]);

  const handleBubbleTap = (idx: number) => {
    setSelectedIdx(idx);
    setAudioPlaying(true);
  };

  const handleGoStory = () => {
    if (selectedIdx !== null) onStorySelect(VETERAN_STORIES[selectedIdx]);
  };

  const fireOpacity = audioPlaying ? 0.55 : phase === 'identified' ? 0.2 : 0;

  return (
    <div className="fixed inset-0 w-full h-[100dvh] overflow-hidden bg-black z-50">

      {/* ── Camera / AR background ── */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1597264308533-3d2f234af6cd?w=1920&q=80)',
          filter: `brightness(${phase === 'scanning' ? 0.5 : 0.45})`,
          transition: 'filter 0.8s',
        }}
      />

      {/* ── Fire / smoke AR overlay (identified + playing) ── */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-700"
        style={{
          opacity: fireOpacity,
          background: 'radial-gradient(ellipse at 40% 60%, rgba(255,80,0,0.5) 0%, transparent 55%), radial-gradient(ellipse at 70% 35%, rgba(180,40,0,0.35) 0%, transparent 45%)',
        }}
      />
      {/* Ember particles */}
      {audioPlaying && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="absolute w-1 h-1 bg-orange-400 rounded-full"
              style={{
                left: `${8 + i * 9}%`, bottom: `${20 + (i % 4) * 12}%`,
                animation: `ember ${1.8 + i * 0.2}s ease-out infinite`,
                animationDelay: `${i * 0.3}s`,
                opacity: 0.9,
              }}
            />
          ))}
        </div>
      )}

      {/* ── Scanline overlay ── */}
      <div className="absolute inset-0 pointer-events-none opacity-8"
        style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,255,100,0.06) 3px, rgba(0,255,100,0.06) 4px)' }}
      />

      {/* ══════════════════════════════════════
          TOP HUD
      ══════════════════════════════════════ */}
      <div className="absolute top-0 left-0 right-0 z-30 bg-gradient-to-b from-black/80 to-transparent px-5 pt-6 pb-10">
        <div className="flex items-center gap-3">
          <button onClick={onBack}
            className="bg-black/60 backdrop-blur-sm text-white p-3 rounded-full hover:bg-black/80 transition-colors">
            <ArrowLeft size={28} />
          </button>

          {/* Mode badge */}
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full border backdrop-blur-sm ${phase === 'identified'
              ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400'
              : 'bg-cyan-500/15 border-cyan-500/40 text-cyan-400'
            }`}>
            <div className={`w-2 h-2 rounded-full ${phase === 'identified' ? 'bg-yellow-400' : 'bg-cyan-400 animate-pulse'
              }`} />
            <span className="text-base">
              {phase === 'scanning' ? 'Đang quét nhận diện...'
                : phase === 'recognizing' ? 'AI đang đối soát thư viện số'
                  : 'Nhận diện thành công ✓'}
            </span>
          </div>

          <div className="ml-auto text-right">
            <p className="text-white/40 text-xs font-mono">CV · ObjectID</p>
            {phase === 'identified' && (
              <p className="text-yellow-400/80 text-xs">T-54 · 94.7%</p>
            )}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          PHASE 1: SCANNING — Reticle + progress
      ══════════════════════════════════════ */}
      {phase === 'scanning' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20">

          {/* Guide text */}
          <div className="mb-8 bg-black/70 backdrop-blur-sm rounded-2xl px-6 py-3 border border-white/10">
            <p className="text-white text-2xl text-center">Hướng camera vào hiện vật</p>
            <p className="text-white/50 text-base text-center mt-1">Giữ ổn định để AI nhận diện</p>
          </div>

          {/* Reticle */}
          <div className="relative w-64 h-64 flex items-center justify-center">
            {/* Outer spinning ring */}
            <svg className="absolute inset-0 w-full h-full" style={{ animation: 'spin-slow 3s linear infinite' }}>
              <circle cx="128" cy="128" r="120" fill="none" stroke="rgba(0,255,255,0.2)" strokeWidth="1.5" />
              <circle cx="128" cy="128" r="120" fill="none" stroke="#00ffff" strokeWidth="2.5"
                strokeDasharray="40 720"
                strokeLinecap="round" />
              <circle cx="128" cy="128" r="120" fill="none" stroke="#00ffff" strokeWidth="2.5"
                strokeDasharray="20 740"
                strokeLinecap="round"
                strokeDashoffset="-200" />
            </svg>

            {/* Progress arc */}
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle cx="128" cy="128" r="100" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
              <circle cx="128" cy="128" r="100" fill="none" stroke="#facc15" strokeWidth="3"
                strokeDasharray={`${2 * Math.PI * 100}`}
                strokeDashoffset={`${2 * Math.PI * 100 * (1 - scanProgress / 100)}`}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 0.07s linear' }} />
            </svg>

            {/* Inner crosshair */}
            <div className="absolute w-48 h-48">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-6 bg-cyan-400/60" />
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0.5 h-6 bg-cyan-400/60" />
              <div className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 w-6 bg-cyan-400/60" />
              <div className="absolute right-0 top-1/2 -translate-y-1/2 h-0.5 w-6 bg-cyan-400/60" />
            </div>

            {/* Centre percentage */}
            <div className="relative z-10 text-center">
              <p className="text-4xl text-yellow-400">{scanProgress}%</p>
              <p className="text-white/40 text-sm mt-1">đối soát</p>
            </div>

            {/* Corner marks */}
            {[['top-0 left-0', 'border-t-2 border-l-2'], ['top-0 right-0', 'border-t-2 border-r-2'], ['bottom-0 left-0', 'border-b-2 border-l-2'], ['bottom-0 right-0', 'border-b-2 border-r-2']].map(([pos, cls], i) => (
              <div key={i} className={`absolute ${pos} w-8 h-8 border-cyan-400 ${cls}`} />
            ))}

            {/* Sweep indicator */}
            <div
              className="absolute left-0 right-0 h-0.5 bg-cyan-400/50"
              style={{
                top: `${scanProgress}%`,
                background: 'linear-gradient(90deg, transparent, rgba(0,255,255,0.8), transparent)',
                transition: 'top 0.07s linear',
              }}
            />
          </div>

          <p className="mt-8 text-white/40 text-base">Giữ camera hướng về hiện vật</p>
        </div>
      )}

      {/* ══════════════════════════════════════
          PHASE 2: RECOGNIZING
      ══════════════════════════════════════ */}
      {phase === 'recognizing' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 gap-6">
          <div className="relative w-28 h-28">
            <div className="absolute inset-0 rounded-full border-4 border-yellow-400/20" />
            <div className="absolute inset-0 rounded-full border-4 border-t-yellow-400 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Zap size={40} className="text-yellow-400" />
            </div>
          </div>
          <div className="bg-black/75 backdrop-blur-sm rounded-2xl px-8 py-5 border border-yellow-400/20 text-center">
            <p className="text-yellow-400 text-2xl">AI đang đối soát thư viện số</p>
            <p className="text-white/50 text-lg mt-2">
              {'Phân tích'.split('').map((c, i) => c)}{'.'.repeat(recogDots)}
            </p>
            <div className="flex justify-center gap-1.5 mt-4">
              {['Hình dạng', 'Vật liệu', 'Thời kỳ', 'Mã số'].map((label, i) => (
                <div key={label} className={`px-2 py-1 rounded-full text-xs border transition-all duration-300 ${i < recogDots ? 'bg-yellow-400/20 border-yellow-400/50 text-yellow-400' : 'bg-white/5 border-white/10 text-white/30'
                  }`}>{label}</div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════
          PHASE 3: IDENTIFIED — Spatial UI
      ══════════════════════════════════════ */}
      {phase === 'identified' && (
        <>
          {/* ─── Data cloud tags (AR floating labels) ─── */}
          {showCard && DATA_TAGS.map((tag, i) => (
            <div
              key={tag.label}
              className="absolute z-20 pointer-events-none"
              style={{
                left: `${tag.x}%`,
                top: `${tag.y}%`,
                animation: `tag-in 0.5s cubic-bezier(0.34,1.56,0.64,1) ${tag.delay}s both, tag-float ${2 + i * 0.3}s ease-in-out ${tag.delay + 0.5}s infinite alternate`,
              }}
            >
              <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-sm border border-yellow-400/30 rounded-full px-2.5 py-1">
                <div className="w-1 h-1 bg-yellow-400 rounded-full" />
                <span className="text-yellow-400/90 text-xs whitespace-nowrap">{tag.label}</span>
              </div>
              {/* Connecting line to center */}
              <div
                className="absolute w-px bg-gradient-to-b from-yellow-400/30 to-transparent"
                style={{ height: '20px', left: '50%', top: '100%' }}
              />
            </div>
          ))}

          {/* ─── Locked reticle (center-left) ─── */}
          <div className="absolute z-20 pointer-events-none"
            style={{ top: '42%', left: '38%', transform: 'translate(-50%,-50%)' }}>
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 rounded-full border-2 border-yellow-400/70"
                style={{ animation: 'pulse-ring 2s ease-in-out infinite' }} />
              <div className="absolute inset-2 rounded-full border border-yellow-400/40" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-yellow-400/80" />
              </div>
              {/* Crosshairs */}
              <div className="absolute top-1/2 -translate-y-1/2 -left-4 w-3 h-0.5 bg-yellow-400/60" />
              <div className="absolute top-1/2 -translate-y-1/2 -right-4 w-3 h-0.5 bg-yellow-400/60" />
              <div className="absolute left-1/2 -translate-x-1/2 -top-4 w-0.5 h-3 bg-yellow-400/60" />
              <div className="absolute left-1/2 -translate-x-1/2 -bottom-4 w-0.5 h-3 bg-yellow-400/60" />
            </div>
            <p className="text-yellow-400/60 text-xs text-center mt-1 whitespace-nowrap">KỶ VẬT ĐƯỢC NEO</p>
          </div>

          {/* ─── Glassmorphism Artifact Info Card ─── */}
          <div
            className="absolute z-30 left-4 right-4 top-20"
            style={{
              animation: showCard ? 'card-in 0.5s cubic-bezier(0.34,1.56,0.64,1) both' : 'none',
            }}
          >
            <div
              className="rounded-3xl border border-white/15 overflow-hidden"
              style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(20px)' }}
            >
              <div className="px-5 pt-5 pb-3">
                {/* Header */}
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-14 h-14 rounded-2xl overflow-hidden flex-shrink-0 border border-yellow-400/30">
                    <img src={RECOGNIZED_ARTIFACT.thumbnailUrl} alt="T-54" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-pulse" />
                      <span className="text-yellow-400 text-xs tracking-wider">NHẬN DIỆN · 94.7%</span>
                    </div>
                    <h3 className="text-white text-xl leading-tight">{RECOGNIZED_ARTIFACT.name}</h3>
                    <p className="text-white/50 text-sm">{RECOGNIZED_ARTIFACT.foundAt} · {RECOGNIZED_ARTIFACT.year}</p>
                  </div>
                </div>

                {/* Stats pills */}
                <div className="flex gap-2 flex-wrap mb-3">
                  {[['100mm Pháo', '🔫'], ['36 tấn', '⚖️'], ['Trị-Thiên 1972', '📍'], ['Liên Xô', '🏭']].map(([label, icon]) => (
                    <div key={label} className="flex items-center gap-1.5 bg-white/8 border border-white/10 rounded-full px-3 py-1">
                      <span className="text-sm">{icon}</span>
                      <span className="text-white/70 text-sm">{label}</span>
                    </div>
                  ))}
                </div>

                <p className="text-white/60 text-sm leading-relaxed mb-4">{RECOGNIZED_ARTIFACT.description}</p>

                {/* CTA */}
                <button
                  onClick={() => onArtifactSelect(RECOGNIZED_ARTIFACT)}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-2xl transition-all active:scale-97"
                  style={{ background: 'rgba(250,204,21,0.15)', border: '1px solid rgba(250,204,21,0.35)' }}
                >
                  <span className="text-yellow-400 text-base">Xem kỷ vật 3D đầy đủ</span>
                  <div className="flex items-center gap-1.5">
                    <ExternalLink size={16} className="text-yellow-400/60" />
                    <ChevronRight size={20} className="text-yellow-400" />
                  </div>
                </button>
              </div>

              {/* Divider */}
              <div className="h-px bg-white/8 mx-5" />

              {/* Story bubbles section */}
              <div className="px-5 py-4">
                <p className="text-white/40 text-sm mb-3">
                  {selectedIdx === null
                    ? '👆 Chạm vào ảnh bác CCB để nghe ký ức'
                    : `🎙 Đang phát: ${VETERAN_STORIES[selectedIdx].veteranName}`}
                </p>

                <div className="flex items-center gap-3">
                  {VETERAN_STORIES.map((story, idx) => (
                    <button
                      key={story.id}
                      onClick={() => handleBubbleTap(idx)}
                      className="flex flex-col items-center gap-1.5 transition-all active:scale-95"
                      style={{ transform: selectedIdx === idx ? 'scale(1.1)' : 'scale(1)' }}
                    >
                      {/* Portrait bubble */}
                      <div
                        className="relative rounded-full overflow-hidden"
                        style={{
                          width: '56px', height: '56px',
                          border: `2px solid ${selectedIdx === idx ? '#facc15' : 'rgba(255,255,255,0.2)'}`,
                          boxShadow: selectedIdx === idx ? '0 0 20px rgba(250,204,21,0.5)' : 'none',
                        }}
                      >
                        <img src={story.photo} alt={story.veteranName} className="w-full h-full object-cover" />
                        {selectedIdx === idx && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                            <Volume2 size={18} className="text-yellow-400" />
                          </div>
                        )}
                      </div>
                      <span className="text-xs text-center leading-tight"
                        style={{ color: selectedIdx === idx ? '#facc15' : 'rgba(255,255,255,0.4)', maxWidth: '60px' }}>
                        {story.veteranName.split(' ').slice(-2).join(' ')}
                      </span>
                    </button>
                  ))}

                  {/* Waveform + quote (when playing) */}
                  {selectedIdx !== null && audioPlaying && (
                    <div className="flex-1 min-w-0 ml-2">
                      {/* Waveform */}
                      <div className="flex items-end gap-0.5 h-8 mb-1">
                        {WAVE_BARS.slice(0, 20).map(bar => (
                          <div
                            key={bar.id}
                            className="flex-1 rounded-full bg-yellow-400"
                            style={{
                              animation: `wave-bar ${bar.spd}s ease-in-out infinite alternate`,
                              height: `${bar.base * 0.4}%`,
                              opacity: 0.8,
                            }}
                          />
                        ))}
                      </div>
                      <p className="text-yellow-400/70 text-xs italic leading-snug truncate">
                        {VETERAN_STORIES[selectedIdx].shortQuote}
                      </p>
                    </div>
                  )}
                </div>

                {/* Go to story detail */}
                {selectedIdx !== null && (
                  <button
                    onClick={handleGoStory}
                    className="w-full mt-3 flex items-center justify-center gap-2 py-3 rounded-2xl transition-all active:scale-97"
                    style={{
                      background: 'linear-gradient(135deg, rgba(250,204,21,0.2), rgba(249,115,22,0.15))',
                      border: '1px solid rgba(250,204,21,0.4)',
                    }}
                  >
                    <span className="text-yellow-400 text-base">Xem câu chuyện đầy đủ</span>
                    <ChevronRight size={20} className="text-yellow-400" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* ─── Spatial story bubbles floating in AR space (outside card) ─── */}
          {showCard && BUBBLE_POS.map((pos, idx) => (
            <div
              key={idx}
              className="absolute z-20 pointer-events-none"
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                animation: `bubble-in 0.6s cubic-bezier(0.34,1.56,0.64,1) ${0.2 + idx * 0.1}s both`,
                display: idx < VETERAN_STORIES.length ? 'block' : 'none',
              }}
            >
              {/* Glow ring */}
              <div
                className="relative rounded-full"
                style={{
                  width: '44px', height: '44px',
                  border: `2px solid ${selectedIdx === idx ? 'rgba(250,204,21,0.8)' : 'rgba(255,255,255,0.3)'}`,
                  boxShadow: selectedIdx === idx ? '0 0 16px rgba(250,204,21,0.6)' : '0 0 10px rgba(0,200,255,0.3)',
                  animation: 'bubble-pulse 2.5s ease-in-out infinite',
                }}
              >
                <img
                  src={VETERAN_STORIES[idx].photo}
                  className="w-full h-full rounded-full object-cover opacity-70"
                />
              </div>
              {/* Connector dot line to reticle */}
              <div className="absolute" style={{
                width: '1px',
                height: '30px',
                background: 'linear-gradient(rgba(0,200,255,0.4), transparent)',
                left: '50%',
                bottom: '100%',
              }} />
            </div>
          ))}
        </>
      )}

      {/* ── CSS animations ── */}
      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes ember {
          0%   { transform: translateY(0) scale(1); opacity: 0.9; }
          100% { transform: translateY(-100px) scale(0.3); opacity: 0; }
        }
        @keyframes tag-in {
          from { opacity: 0; transform: scale(0.5); }
          to   { opacity: 1; transform: scale(1); }
        }
        @keyframes tag-float {
          from { transform: translateY(0); }
          to   { transform: translateY(-8px); }
        }
        @keyframes card-in {
          from { opacity: 0; transform: translateY(-16px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes bubble-in {
          from { opacity: 0; transform: scale(0) translateY(20px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes bubble-pulse {
          0%, 100% { transform: scale(1); }
          50%       { transform: scale(1.08); }
        }
        @keyframes pulse-ring {
          0%, 100% { opacity: 0.7; transform: scale(1); }
          50%       { opacity: 1;   transform: scale(1.06); }
        }
        @keyframes wave-bar {
          from { transform: scaleY(0.3); }
          to   { transform: scaleY(1.0); }
        }
      `}</style>
    </div>
  );
}
