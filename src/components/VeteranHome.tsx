import { useState, useEffect, useRef, useCallback } from 'react';
import {
  ChevronLeft, ChevronRight, ChevronUp, Users, User,
  BookOpen, Play, Library, Bell, Radio, Mic, MicOff,
  Camera, Save, Square, Check, X, MapPin,
} from 'lucide-react';
import { Screen, Story, Location } from '../App';
import mapOld from '../assets/map_old.jpg';
import mapNow from '../assets/map_now.jpg';

interface VeteranHomeProps {
  selectedLocation: Location | null;
  onNavigate: (screen: Screen) => void;
  onBack: () => void;
  onStorySelect: (story: Story) => void;
  onNotifications: () => void;
  onLivestream: () => void;
}

// ─── Stories ────────────────────────────────────────────────────────────────
const storiesByLocation: Record<string, Story[]> = {
  '1': [
    { id: 'v1', title: '81 ngày đêm bảo vệ Thành Cổ', location: 'Thành Cổ Quảng Trị', year: '1972', veteranName: 'Nguyễn Văn Tuấn', veteranPhoto: 'https://images.unsplash.com/photo-1761580525127-392880387ca4?w=400', audioTranscript: 'Tháng 6 năm 1972, chúng tôi bảo vệ thành cổ trong 81 ngày đêm không ngủ. Mỗi viên đạn, mỗi tấc đất đều thấm máu đồng đội...', thumbnailUrl: mapOld, lat: 16.7465, lng: 107.1857 },
    { id: 'v2', title: 'Đêm cuối trước khi rút quân', location: 'Thành Cổ Quảng Trị', year: '1972', veteranName: 'Trần Văn Hòa', veteranPhoto: 'https://images.unsplash.com/photo-1573484558036-07304d175b57?w=400', audioTranscript: 'Đêm 15 tháng 9, lệnh rút về phía nam sông Thạch Hãn. Chúng tôi bơi qua dưới mưa bom...', thumbnailUrl: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=800', lat: 16.7465, lng: 107.1857 },
  ],
  '2': [
    { id: 'v3', title: 'Đêm qua cầu Hiền Lương', location: 'Cầu Hiền Lương', year: '1968', veteranName: 'Lê Quang Minh', veteranPhoto: 'https://images.unsplash.com/photo-1761580525127-392880387ca4?w=400', audioTranscript: 'Cây cầu này chia đôi đất nước, nhưng không thể chia đôi trái tim người Việt Nam...', thumbnailUrl: mapOld, lat: 16.9333, lng: 107.0500 },
  ],
};
const defaultStories: Story[] = [
  { id: 'd1', title: 'Ký ức mùa hè đỏ lửa 1972', location: 'Quảng Trị', year: '1972', veteranName: 'Nguyễn Văn Tuấn', veteranPhoto: 'https://images.unsplash.com/photo-1761580525127-392880387ca4?w=400', audioTranscript: 'Mùa hè năm 1972, lửa đỏ rực trên bầu trời Quảng Trị...', thumbnailUrl: mapOld, lat: 16.7465, lng: 107.1857 },
];

// ─── Scene configs per era ───────────────────────────────────────────────────
// warIntensity: 1.0 = full war (1972), 0.0 = peaceful (2026)
function getWarIntensity(year: number) {
  if (year <= 1972) return 1.0;
  if (year >= 1985) return 0.0;
  return 1.0 - (year - 1972) / 13;
}

const BG_PEACE = mapNow;
const BG_WAR = mapOld;

// ─── Waveform bar heights (randomised, stable) ──────────────────────────────
const WAVE_BARS = Array.from({ length: 48 }, (_, i) => ({
  id: i,
  base: 20 + Math.random() * 60,
  delay: Math.random() * 0.8,
}));

// ─── Point-cloud dots for scanner ───────────────────────────────────────────
const SCAN_DOTS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  x: 15 + Math.random() * 70,
  y: 15 + Math.random() * 70,
}));

export default function VeteranHome({
  selectedLocation, onNavigate, onBack, onStorySelect, onNotifications, onLivestream,
}: VeteranHomeProps) {

  // ── 360° pan state ──
  const [rotation, setRotation] = useState(0);

  // ── Timeline ──
  const [timelineYear, setTimelineYear] = useState(1972);
  const warIntensity = getWarIntensity(timelineYear);

  // ── Inline Scanner (popup overlay) ──
  type ScanState = 'idle' | 'open' | 'scanning' | 'complete';
  const [scanState, setScanState] = useState<ScanState>('idle');
  const [scanProgress, setScanProgress] = useState(0);
  const [hasArtifact, setHasArtifact] = useState(false);

  // ── Inline Recording ──
  type RecordState = 'idle' | 'recording' | 'paused' | 'done';
  const [recordState, setRecordState] = useState<RecordState>('idle');
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [waveActive, setWaveActive] = useState(false);
  const recordTimerRef = useRef<NodeJS.Timeout | null>(null);

  // ── Save ──
  type SaveState = 'idle' | 'saving' | 'saved';
  const [saveState, setSaveState] = useState<SaveState>('idle');

  // ── Stories tray ──
  const [showStories, setShowStories] = useState(false);

  const stories = selectedLocation
    ? (storiesByLocation[selectedLocation.id] ?? defaultStories)
    : defaultStories;

  const locationLabel = selectedLocation?.name ?? 'Thành Cổ Quảng Trị';

  // ── Scan auto-progress ──
  useEffect(() => {
    if (scanState !== 'scanning') return;
    if (scanProgress >= 100) {
      setScanState('complete');
      // Sau khi hoàn tất → tự động chuyển sang Screen 21 (Spatial Placement)
      setTimeout(() => {
        setScanState('idle');
        setScanProgress(0);
        onNavigate('spatial-placement');   // → Screen 21: Thả kỷ vật vào không gian 3D
      }, 1400);
      return;
    }
    const t = setTimeout(() => setScanProgress(p => Math.min(p + 2, 100)), 90);
    return () => clearTimeout(t);
  }, [scanState, scanProgress, onNavigate]);

  // ── Recording timer ──
  useEffect(() => {
    if (recordState === 'recording') {
      setWaveActive(true);
      recordTimerRef.current = setInterval(() => setRecordSeconds(s => s + 1), 1000);
    } else {
      setWaveActive(false);
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    }
    return () => { if (recordTimerRef.current) clearInterval(recordTimerRef.current); };
  }, [recordState]);

  const handleStartRecording = () => {
    setRecordState('recording');
    setRecordSeconds(0);
  };
  const handlePauseRecording = () => setRecordState('paused');
  const handleResumeRecording = () => setRecordState('recording');
  const handleStopRecording = () => { setRecordState('done'); };
  const handleDiscardRecording = () => { setRecordState('idle'); setRecordSeconds(0); };

  const handleSave = useCallback(() => {
    setSaveState('saving');
    setTimeout(() => {
      setSaveState('saved');
      setTimeout(() => onNavigate('veteran-profile'), 1600);
    }, 1800);
  }, [onNavigate]);

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  // ── Can save if has recording OR has artifact ──
  const canSave = (recordState === 'done' || hasArtifact) && saveState === 'idle';

  return (
    <div className="h-full w-full relative overflow-hidden bg-black select-none">

      {/* ══════════════════════════════════════════
          LAYER 1: BACKGROUND SCENE (map_old ↔ map_now)
      ══════════════════════════════════════════ */}
      {/* map_now — hiện tại (2026), hiện khi kéo sang phải */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-700"
        style={{
          backgroundImage: `url(${BG_PEACE})`,
          transform: `translateX(${rotation * 0.12}px) scale(1.2)`,
          opacity: 1 - warIntensity,
        }}
      />
      {/* map_old — quá khứ (1972), hiện khi kéo sang trái */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-700"
        style={{
          backgroundImage: `url(${BG_WAR})`,
          transform: `translateX(${rotation * 0.12}px) scale(1.2)`,
          opacity: warIntensity,
        }}
      />
      {/* Dark vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80 pointer-events-none" />

      {/* ══════════════════════════════════════════
          LAYER 2: 3D FLOATING ARTIFACT (after scan)
      ══════════════════════════════════════════ */}
      {hasArtifact && (
        <div
          className="absolute z-10 flex flex-col items-center pointer-events-none"
          style={{ bottom: '38%', left: '52%', transform: 'translateX(-50%)' }}
        >
          {/* Glow ring on ground */}
          <div
            className="w-32 h-6 rounded-full"
            style={{ background: 'radial-gradient(ellipse, rgba(0,255,200,0.5) 0%, transparent 70%)', filter: 'blur(6px)', marginBottom: '-3px' }}
          />
          {/* Bounding box */}
          <div
            className="relative w-28 h-20 border-2 rounded-sm"
            style={{
              borderColor: 'rgba(0,255,200,0.7)',
              boxShadow: '0 0 20px rgba(0,255,200,0.3)',
              animation: 'artifact-hover 3s ease-in-out infinite',
            }}
          >
            {[['top-0 left-0', 'border-t-2 border-l-2'], ['top-0 right-0', 'border-t-2 border-r-2'], ['bottom-0 left-0', 'border-b-2 border-l-2'], ['bottom-0 right-0', 'border-b-2 border-r-2']].map(([pos, cls], i) => (
              <div key={i} className={`absolute ${pos} w-3.5 h-3.5 border-cyan-400 ${cls}`} />
            ))}
            <div className="absolute inset-1.5 rounded-sm overflow-hidden opacity-75">
              <img src="https://images.unsplash.com/photo-1597264308533-3d2f234af6cd?w=400" alt="Bi-đông" className="w-full h-full object-cover" style={{ filter: 'hue-rotate(150deg) saturate(0.4) brightness(1.2)' }} />
            </div>
          </div>
          <div className="mt-1.5 bg-black/60 border border-cyan-400/30 rounded-full px-3 py-0.5">
            <span className="text-cyan-400 text-xs">⬡ Bi-đông 1972 — đã số hóa</span>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          LAYER 3: TOP HUD
      ══════════════════════════════════════════ */}
      <div className="absolute top-0 left-0 right-0 z-30 bg-gradient-to-b from-black/85 to-transparent px-5 pt-5 pb-10">
        <div className="flex items-center gap-3">
          <button onClick={onBack}
            className="bg-[#556B2F]/90 hover:bg-[#556B2F] text-white p-3.5 rounded-2xl transition-colors border border-[#8B9F5A]/40 flex-shrink-0">
            <ChevronLeft size={36} strokeWidth={2.5} />
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-[#8B9F5A] flex-shrink-0" />
              <p className="text-white text-2xl leading-tight truncate">{locationLabel}</p>
            </div>
            {/* Year badge */}
            <div className="inline-flex items-center gap-2 mt-1">
              <div className={`w-2 h-2 rounded-full ${warIntensity > 0.5 ? 'bg-red-500 animate-pulse' : 'bg-green-400'}`} />
              <span className={`text-xl ${warIntensity > 0.5 ? 'text-red-400' : 'text-green-400'}`}>
                {timelineYear} — {warIntensity > 0.5 ? 'Chiến tranh' : 'Hòa bình'}
              </span>
            </div>
          </div>

          {/* Action icons */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {[
              { icon: Library, label: 'Thư viện', action: () => onNavigate('digital-library') },
              { icon: Users, label: 'Đồng đội', action: () => onNavigate('comrade-finder') },
              { icon: User, label: 'Hồ sơ', action: () => onNavigate('veteran-profile') },
              { icon: Bell, label: 'Thông báo', action: onNotifications },
              { icon: Radio, label: 'Live', action: onLivestream },
            ].map(({ icon: Icon, label, action }) => (
              <button key={label} onClick={action}
                className="bg-[#556B2F]/80 hover:bg-[#556B2F] text-white p-3 rounded-xl transition-colors border border-[#8B9F5A]/30">
                <Icon size={28} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          LAYER 4: 360° NAV ARROWS (L/R)
      ══════════════════════════════════════════ */}
      <button
        onClick={() => setRotation(r => r - 30)}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white active:scale-95 rounded-3xl shadow-2xl flex items-center justify-center transition-all"
        style={{ width: '100px', height: '100px' }}
      >
        <ChevronLeft size={72} className="text-gray-900" strokeWidth={3} />
      </button>
      <button
        onClick={() => setRotation(r => r + 30)}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white active:scale-95 rounded-3xl shadow-2xl flex items-center justify-center transition-all"
        style={{ width: '100px', height: '100px' }}
      >
        <ChevronRight size={72} className="text-gray-900" strokeWidth={3} />
      </button>
      {/* Forward arrow */}
      <button
        className="absolute z-20 bg-white/90 hover:bg-white active:scale-95 rounded-3xl shadow-2xl flex items-center justify-center transition-all"
        style={{ bottom: '310px', left: '50%', transform: 'translateX(-50%)', width: '100px', height: '100px' }}
      >
        <ChevronUp size={72} className="text-gray-900" strokeWidth={3} />
      </button>

      {/* ══════════════════════════════════════════
          LAYER 5: WAVEFORM (inline recording)
      ══════════════════════════════════════════ */}
      {(recordState === 'recording' || recordState === 'paused' || recordState === 'done') && (
        <div
          className="absolute left-0 right-0 z-25 flex items-end justify-center gap-0.5 pointer-events-none"
          style={{ bottom: '310px', height: '60px', padding: '0 16px' }}
        >
          {WAVE_BARS.map(bar => (
            <div
              key={bar.id}
              className="flex-1 rounded-full"
              style={{
                background: recordState === 'done'
                  ? 'rgba(139,159,90,0.7)'
                  : recordState === 'paused'
                    ? 'rgba(255,165,0,0.6)'
                    : 'rgba(255,100,100,0.8)',
                height: waveActive
                  ? `${bar.base * (0.4 + Math.random() * 0.6)}%`
                  : `${bar.base * 0.3}%`,
                transition: waveActive ? `height ${0.1 + bar.delay * 0.2}s ease` : 'height 0.3s ease',
                animation: waveActive ? `wave-bar ${0.4 + bar.delay * 0.6}s ease-in-out infinite alternate` : 'none',
              }}
            />
          ))}
        </div>
      )}

      {/* ══════════════════════════════════════════
          LAYER 6: BOTTOM CONTROLS AREA
      ══════════════════════════════════════════ */}
      <div className="absolute bottom-0 left-0 right-0 z-30">

        {/* ── Timeline Slider (Big UI) ── */}
        <div className="bg-[#2A3520]/90 backdrop-blur-md border-t border-[#556B2F]/50 px-6 py-4">
          <div className="flex items-center gap-4 mb-2">
            <span className="text-[#8B9F5A] text-xl w-14 text-right flex-shrink-0">1972</span>
            <div className="flex-1 relative">
              {/* Track */}
              <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${((timelineYear - 1972) / (2026 - 1972)) * 100}%`,
                    background: warIntensity > 0.5
                      ? 'linear-gradient(90deg, #ef4444, #f97316)'
                      : 'linear-gradient(90deg, #f97316, #4ade80)',
                  }}
                />
              </div>
              <input
                type="range"
                min={1972}
                max={2026}
                step={1}
                value={timelineYear}
                onChange={e => setTimelineYear(Number(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              {/* Year tick marks */}
              <div className="absolute -bottom-5 left-0 right-0 flex justify-between pointer-events-none">
                {[1972, 1975, 1985, 2000, 2026].map(y => (
                  <div key={y} className="flex flex-col items-center">
                    <div className="w-0.5 h-2 bg-white/20 mb-0.5" />
                    <span className="text-white/30 text-xs">{y}</span>
                  </div>
                ))}
              </div>
            </div>
            <span className="text-white text-xl w-14 flex-shrink-0">2026</span>
          </div>
          <div className="text-center mt-6">
            <span
              className="text-5xl transition-colors duration-500"
              style={{ color: warIntensity > 0.5 ? '#ef4444' : '#4ade80' }}
            >
              {timelineYear}
            </span>
          </div>
        </div>

        {/* ── Action buttons row ── */}
        <div className="bg-[#1A2210]/95 backdrop-blur-xl border-t border-[#556B2F]/30 px-5 py-4">

          {/* Recording mini-player (shown when recording active) */}
          {recordState !== 'idle' && (
            <div className={`mb-4 rounded-2xl px-5 py-3 flex items-center gap-4 border ${recordState === 'recording'
              ? 'bg-red-500/15 border-red-500/40'
              : recordState === 'paused'
                ? 'bg-orange-500/15 border-orange-400/40'
                : 'bg-[#556B2F]/30 border-[#8B9F5A]/40'
              }`}>
              <div className={`w-3 h-3 rounded-full flex-shrink-0 ${recordState === 'recording' ? 'bg-red-500 animate-pulse' : recordState === 'paused' ? 'bg-orange-400' : 'bg-[#8B9F5A]'}`} />
              <div className="flex-1 min-w-0">
                <p className={`text-xl ${recordState === 'done' ? 'text-[#8B9F5A]' : 'text-white'}`}>
                  {recordState === 'recording' ? '● Đang ghi âm...' : recordState === 'paused' ? '⏸ Tạm dừng' : '✓ Đã ghi xong'}
                </p>
                <p className="text-white/50 text-base font-mono">{formatTime(recordSeconds)}</p>
              </div>
              <div className="flex items-center gap-2">
                {recordState === 'recording' && (
                  <button onClick={handlePauseRecording}
                    className="bg-orange-500/20 border border-orange-400/40 text-orange-400 p-2.5 rounded-xl transition-colors hover:bg-orange-500/30">
                    <Square size={20} />
                  </button>
                )}
                {recordState === 'paused' && (
                  <button onClick={handleResumeRecording}
                    className="bg-white/10 border border-white/20 text-white p-2.5 rounded-xl transition-colors hover:bg-white/20">
                    <Mic size={20} />
                  </button>
                )}
                {(recordState === 'paused' || recordState === 'recording') && (
                  <button onClick={handleStopRecording}
                    className="bg-[#556B2F]/60 border border-[#8B9F5A]/40 text-[#8B9F5A] p-2.5 rounded-xl transition-colors hover:bg-[#556B2F]">
                    <Check size={20} />
                  </button>
                )}
                {recordState === 'done' && (
                  <button onClick={handleDiscardRecording}
                    className="bg-red-500/15 border border-red-500/30 text-red-400 p-2.5 rounded-xl transition-colors hover:bg-red-500/25">
                    <X size={20} />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Main 3 buttons */}
          <div className="flex items-center gap-4">

            {/* 📷 Quét kỷ vật — Scanner trigger */}
            <button
              onClick={() => { setScanState('open'); setScanProgress(0); }}
              className="flex flex-col items-center justify-center gap-2 rounded-3xl transition-all active:scale-95 border-2 flex-shrink-0"
              style={{
                width: '120px', height: '120px',
                background: hasArtifact ? 'rgba(0,255,200,0.12)' : 'rgba(0,200,255,0.15)',
                borderColor: hasArtifact ? 'rgba(0,255,200,0.6)' : 'rgba(0,200,255,0.5)',
                boxShadow: hasArtifact ? '0 0 20px rgba(0,255,200,0.25)' : '0 0 16px rgba(0,200,255,0.2)',
              }}
            >
              <Camera size={44} style={{ color: hasArtifact ? '#00ffc8' : '#00c8ff' }} strokeWidth={2} />
              <span className="text-xl" style={{ color: hasArtifact ? '#00ffc8' : '#00c8ff' }}>
                {hasArtifact ? 'Đã quét' : 'Quét KV'}
              </span>
            </button>

            {/* 🎙 Mic — Inline recording FAB (center, biggest) */}
            <button
              onClick={recordState === 'idle' ? handleStartRecording : recordState === 'recording' ? handlePauseRecording : undefined}
              className="flex flex-col items-center justify-center gap-2 rounded-full transition-all active:scale-95 flex-1 mx-2"
              style={{
                height: '140px',
                background: recordState === 'recording'
                  ? 'linear-gradient(135deg, #dc2626, #991b1b)'
                  : recordState === 'paused'
                    ? 'linear-gradient(135deg, #f97316, #c2410c)'
                    : recordState === 'done'
                      ? 'linear-gradient(135deg, #556B2F, #3a4d20)'
                      : 'linear-gradient(135deg, #e85d0a, #c44d0a)',
                boxShadow: recordState === 'recording'
                  ? '0 0 40px rgba(220,38,38,0.5)'
                  : '0 0 24px rgba(232,93,10,0.4)',
              }}
            >
              {recordState === 'idle' && <Mic size={60} className="text-white" strokeWidth={2} />}
              {recordState === 'recording' && <MicOff size={56} className="text-white" strokeWidth={2} />}
              {recordState === 'paused' && <Mic size={56} className="text-white" strokeWidth={2} />}
              {recordState === 'done' && <Check size={56} className="text-white" strokeWidth={2.5} />}
              <span className="text-white text-2xl">
                {recordState === 'idle' ? 'Kể chuyện'
                  : recordState === 'recording' ? 'Tạm dừng'
                    : recordState === 'paused' ? 'Tiếp tục'
                      : 'Đã ghi'}
              </span>
            </button>

            {/* 💾 Lưu — save + navigate to veteran-profile */}
            <button
              onClick={canSave ? handleSave : undefined}
              disabled={!canSave && saveState !== 'saving'}
              className="flex flex-col items-center justify-center gap-2 rounded-3xl transition-all active:scale-95 border-2 flex-shrink-0"
              style={{
                width: '120px', height: '120px',
                background: canSave
                  ? 'rgba(139,159,90,0.25)'
                  : saveState === 'saving'
                    ? 'rgba(139,159,90,0.15)'
                    : saveState === 'saved'
                      ? 'rgba(74,222,128,0.2)'
                      : 'rgba(255,255,255,0.06)',
                borderColor: canSave
                  ? 'rgba(139,159,90,0.7)'
                  : saveState === 'saved'
                    ? 'rgba(74,222,128,0.6)'
                    : 'rgba(255,255,255,0.1)',
                boxShadow: canSave ? '0 0 20px rgba(139,159,90,0.3)' : 'none',
              }}
            >
              {saveState === 'saving'
                ? <div className="w-11 h-11 border-3 border-[#8B9F5A] border-t-transparent rounded-full animate-spin" style={{ borderWidth: '3px' }} />
                : saveState === 'saved'
                  ? <Check size={44} className="text-green-400" strokeWidth={2.5} />
                  : <Save size={44} style={{ color: canSave ? '#8B9F5A' : 'rgba(255,255,255,0.2)' }} strokeWidth={2} />}
              <span className="text-xl" style={{ color: canSave ? '#8B9F5A' : 'rgba(255,255,255,0.25)' }}>
                {saveState === 'saving' ? 'Đang lưu...' : saveState === 'saved' ? 'Đã lưu!' : 'Lưu'}
              </span>
            </button>
          </div>

          {/* Save hint */}
          {canSave && saveState === 'idle' && (
            <p className="text-center text-[#8B9F5A]/70 text-base mt-3">
              Lưu → {hasArtifact && '📦 Kỷ vật'}{hasArtifact && recordState === 'done' && ' + '}{recordState === 'done' && '🎙 Giọng kể'} + 📍 {locationLabel} ({timelineYear}) → Thư viện
            </p>
          )}
        </div>

        {/* ── Stories tray ── */}
        {!showStories ? (
          <button
            onClick={() => setShowStories(true)}
            className="w-full bg-[#556B2F]/90 hover:bg-[#556B2F] border-t border-[#8B9F5A]/40 px-8 py-4 flex items-center justify-center gap-4 transition-colors"
          >
            <BookOpen size={32} className="text-white" />
            <span className="text-white text-2xl">{stories.length} câu chuyện tại đây</span>
            <ChevronUp size={32} className="text-white/70" />
          </button>
        ) : (
          <div className="bg-white/97 backdrop-blur-sm rounded-t-3xl shadow-2xl px-6 pt-5 pb-3 max-h-72 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <p className="text-3xl text-gray-800">Câu chuyện tại đây</p>
              <button onClick={() => setShowStories(false)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-5 py-2 rounded-xl text-xl transition-colors">
                Thu gọn
              </button>
            </div>
            <div className="space-y-3">
              {stories.map(story => (
                <button key={story.id} onClick={() => onStorySelect(story)}
                  className="w-full bg-[#f5f1e8] hover:bg-[#ede8dc] rounded-2xl px-5 py-4 flex items-center gap-5 border-l-4 border-[#556B2F] shadow-md active:scale-98 transition-all text-left">
                  <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border-2 border-[#556B2F]/20">
                    <img src={story.thumbnailUrl} alt={story.title} className="w-full h-full object-cover grayscale" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-2xl text-gray-800 leading-snug mb-1">{story.title}</p>
                    <p className="text-xl text-gray-500">{story.veteranName} • {story.year}</p>
                  </div>
                  <div className="w-14 h-14 bg-[#556B2F] rounded-full flex items-center justify-center flex-shrink-0">
                    <Play size={28} className="text-white ml-1" fill="currentColor" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════
          LAYER 7: OBJECT SCANNER POPUP OVERLAY
      ══════════════════════════════════════════ */}
      {scanState !== 'idle' && (
        <div className="absolute inset-0 z-50">
          {/* Dimmed scene behind */}
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

          {/* AR Camera feed simulation (semi-transparent to keep 360° visible) */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-40"
            style={{ backgroundImage: `url(${BG_WAR})` }}
          />

          {/* Close button */}
          {scanState === 'open' && (
            <button onClick={() => setScanState('idle')}
              className="absolute top-6 right-6 z-10 bg-black/60 text-white p-3 rounded-full hover:bg-black/80">
              <X size={28} />
            </button>
          )}

          {/* Top label */}
          <div className="absolute top-6 left-6 right-16 z-10">
            <div className="bg-black/70 backdrop-blur-sm rounded-2xl px-6 py-3 inline-block">
              <p className="text-cyan-400 text-2xl">
                {scanState === 'open'
                  ? '📦 Bác hãy xoay chậm kỷ vật trước camera'
                  : scanState === 'scanning'
                    ? `⬡ Đang số hóa... ${scanProgress}%`
                    : '✓ Số hóa thành công! Kỷ vật đã vào không gian 3D'}
              </p>
              {scanState === 'open' && (
                <p className="text-white/50 text-base mt-1">Hệ thống sẽ tạo mô hình 3D ngay trong không gian ký ức</p>
              )}
            </div>
          </div>

          {/* Central scanning frame */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative w-72 h-72">
              {/* Corner guides */}
              {[['top-0 left-0', 'border-t-4 border-l-4'], ['top-0 right-0', 'border-t-4 border-r-4'], ['bottom-0 left-0', 'border-b-4 border-l-4'], ['bottom-0 right-0', 'border-b-4 border-r-4']].map(([pos, cls], i) => (
                <div key={i} className={`absolute ${pos} w-12 h-12 border-cyan-400 ${cls}`} />
              ))}

              {/* ── Wireframe mesh build-up (scanning phase) ── */}
              {(scanState === 'scanning' || scanState === 'complete') && (
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 288 288" fill="none">
                  {/* Horizontal ellipse rings — simulate cylindrical object */}
                  {[0, 1, 2, 3, 4, 5, 6].map(i => {
                    const cy = 60 + i * 28;
                    const distFromMid = Math.abs(i - 3);
                    const rx = 72 - distFromMid * 10;
                    const opacity = scanProgress > i * 14 ? (scanProgress - i * 14) / 30 : 0;
                    return (
                      <ellipse key={`h${i}`} cx="144" cy={cy} rx={rx} ry="8"
                        stroke="#00ffff" strokeWidth="1"
                        opacity={Math.min(opacity, 0.65)}
                        style={{ transition: 'opacity 0.2s' }} />
                    );
                  })}
                  {/* Vertical meridian arcs */}
                  {[0, 1, 2, 3, 4].map(i => {
                    const angle = (i / 4) * Math.PI;
                    const xOff = Math.round(72 * Math.cos(angle));
                    const opacity = scanProgress > 20 + i * 15 ? (scanProgress - 20 - i * 15) / 25 : 0;
                    return (
                      <path key={`v${i}`}
                        d={`M ${144 + xOff} 60 Q ${144 + xOff * 1.4} 144 ${144 + xOff} 228`}
                        stroke="#00ffff" strokeWidth="1"
                        opacity={Math.min(opacity, 0.55)}
                        style={{ transition: 'opacity 0.2s' }} />
                    );
                  })}
                  {/* Scan sweep plane */}
                  {scanState === 'scanning' && scanProgress < 100 && (
                    <rect x="50" y={55 + (scanProgress / 100) * 170} width="188" height="1.5"
                      fill="rgba(0,255,255,0.7)"
                      style={{ filter: 'drop-shadow(0 0 4px rgba(0,255,255,0.9))' }} />
                  )}
                </svg>
              )}

              {/* Point cloud dots */}
              {(scanState === 'scanning' || scanState === 'complete') && SCAN_DOTS.map(dot => (
                <div
                  key={dot.id}
                  className="absolute w-1.5 h-1.5 bg-cyan-400 rounded-full"
                  style={{
                    left: `${dot.x}%`,
                    top: `${dot.y}%`,
                    opacity: scanProgress > dot.id * 3 ? 1 : 0,
                    transition: 'opacity 0.2s',
                    boxShadow: '0 0 4px rgba(0,255,255,0.8)',
                  }}
                />
              ))}

              {/* Progress circle ring */}
              {scanState === 'scanning' && (
                <svg className="absolute inset-0 w-full h-full -rotate-90">
                  <circle cx="144" cy="144" r="136" fill="none" stroke="rgba(0,255,255,0.12)" strokeWidth="4" />
                  <circle cx="144" cy="144" r="136" fill="none" stroke="#00ffff" strokeWidth="4"
                    strokeDasharray={`${2 * Math.PI * 136}`}
                    strokeDashoffset={`${2 * Math.PI * 136 * (1 - scanProgress / 100)}`}
                    strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.1s' }} />
                </svg>
              )}

              {/* Complete check */}
              {scanState === 'complete' && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-black/50 border-2 border-cyan-400 rounded-full p-6 shadow-[0_0_30px_rgba(34,211,238,0.5)]">
                    <Check size={64} className="text-cyan-400" strokeWidth={3} />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Progress bar */}
          {scanState === 'scanning' && (
            <div className="absolute bottom-48 left-8 right-8">
              <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-cyan-400 rounded-full transition-all" style={{ width: `${scanProgress}%` }} />
              </div>
              <p className="text-cyan-400 text-center text-xl mt-2">{scanProgress}%</p>
            </div>
          )}

          {/* Start scan button */}
          {scanState === 'open' && (
            <div className="absolute bottom-24 left-8 right-8">
              <button
                onClick={() => setScanState('scanning')}
                className="w-full bg-cyan-500 hover:bg-cyan-400 text-white rounded-3xl py-7 text-3xl transition-all active:scale-97 shadow-2xl"
                style={{ boxShadow: '0 0 40px rgba(34,211,238,0.4)' }}
              >
                Bắt đầu quét 3D
              </button>
              <p className="text-white/40 text-center text-base mt-3">Đang hiện ngay trên nền ký ức 360°</p>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════
          SAVE SUCCESS OVERLAY
      ══════════════════════════════════════════ */}
      {saveState === 'saved' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative bg-[#1A2210] border-2 border-[#8B9F5A] rounded-3xl px-10 py-10 mx-8 text-center shadow-2xl"
            style={{ boxShadow: '0 0 60px rgba(139,159,90,0.3)' }}>
            <div className="w-24 h-24 bg-[#556B2F] rounded-full flex items-center justify-center mx-auto mb-6">
              <Check size={56} className="text-white" strokeWidth={2.5} />
            </div>
            <p className="text-white text-4xl mb-3">Đã lưu vào thư viện!</p>
            <p className="text-[#8B9F5A] text-xl mb-2">📍 {locationLabel} · {timelineYear}</p>
            {hasArtifact && <p className="text-cyan-400 text-lg">⬡ Kỷ vật đã số hóa đính kèm</p>}
            {recordState === 'done' && <p className="text-orange-400 text-lg mt-1">🎙 {formatTime(recordSeconds)} giọng kể đính kèm</p>}
            <p className="text-white/40 text-base mt-4">Đang chuyển về Hồ sơ cá nhân...</p>
          </div>
        </div>
      )}

      {/* ── CSS animations ── */}
      <style>{`
        @keyframes artifact-hover {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes ember-rise {
          0%   { transform: translateY(0) scale(1); opacity: 0.8; }
          100% { transform: translateY(-120px) scale(0.2); opacity: 0; }
        }
        @keyframes wave-bar {
          from { transform: scaleY(0.4); }
          to   { transform: scaleY(1.0); }
        }
      `}</style>
    </div>
  );
}