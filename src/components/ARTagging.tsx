import { useState, useEffect } from 'react';
import { ArrowLeft, Tag, Plus, X, Cpu, CheckCircle2, Database } from 'lucide-react';

interface ARTaggingProps {
  onSave: () => void;
  onBack: () => void;
}

// ─── AI YOLO auto-suggested tags ───────────────────────────────────────────
const AI_SUGGESTED_TAGS = [
  { id: 't1', label: '#VatDungQuanDoi', confidence: 0.97 },
  { id: 't2', label: '#1972', confidence: 0.94 },
  { id: 't3', label: '#QuangTri', confidence: 0.91 },
  { id: 't4', label: '#XeTang', confidence: 0.88 },
  { id: 't5', label: '#T-54', confidence: 0.83 },
  { id: 't6', label: '#ChienDichTriThien', confidence: 0.79 },
];

// ─── AI analysis phases ─────────────────────────────────────────────────────
const AI_PHASES = [
  { label: 'YOLO v8 đang quét cấu trúc 3D...', progress: 22, color: '#f59e0b' },
  { label: 'Phân tích điểm cloud 3D mesh...', progress: 45, color: '#f59e0b' },
  { label: 'Graph Transformer tìm kiếm tags liên quan...', progress: 68, color: '#22d3ee' },
  { label: 'Khớp lịch sử với cơ sở dữ liệu...', progress: 85, color: '#22d3ee' },
  { label: 'Kết quả hoàn tất — 6 tags đề xuất', progress: 100, color: '#4ade80' },
];

export default function ARTagging({ onSave, onBack }: ARTaggingProps) {
  const [aiPhase, setAiPhase] = useState(0);
  const [aiDone, setAiDone] = useState(false);
  const [visibleTags, setVisibleTags] = useState<string[]>([]);
  const [confirmedTags, setConfirmedTags] = useState<string[]>([]);
  const [rejectedTags, setRejectedTags] = useState<string[]>([]);
  const [customTagInput, setCustomTagInput] = useState('');
  const [customTags, setCustomTags] = useState<string[]>([]);
  const [artifactName, setArtifactName] = useState('');
  const [description, setDescription] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // ── AI analysis animation ──
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    AI_PHASES.forEach((_, i) => {
      timers.push(setTimeout(() => setAiPhase(i), i * 600));
    });
    // After all phases, mark done and start showing tags
    timers.push(setTimeout(() => {
      setAiDone(true);
    }, AI_PHASES.length * 600 + 200));
    return () => timers.forEach(clearTimeout);
  }, []);

  // ── Tags appear one by one after AI done ──
  useEffect(() => {
    if (!aiDone) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    AI_SUGGESTED_TAGS.forEach((tag, i) => {
      timers.push(setTimeout(() => {
        setVisibleTags(prev => [...prev, tag.id]);
      }, i * 180));
    });
    return () => timers.forEach(clearTimeout);
  }, [aiDone]);

  const toggleTag = (id: string) => {
    if (rejectedTags.includes(id)) {
      // Re-confirm
      setRejectedTags(r => r.filter(t => t !== id));
      setConfirmedTags(c => [...c, id]);
    } else if (confirmedTags.includes(id)) {
      // Reject
      setConfirmedTags(c => c.filter(t => t !== id));
      setRejectedTags(r => [...r, id]);
    } else {
      // Default confirm
      setConfirmedTags(c => [...c, id]);
    }
  };

  const addCustomTag = () => {
    const raw = customTagInput.trim();
    if (!raw) return;
    const tag = raw.startsWith('#') ? raw : `#${raw}`;
    if (!customTags.includes(tag)) {
      setCustomTags(c => [...c, tag]);
    }
    setCustomTagInput('');
  };

  const removeCustomTag = (tag: string) => {
    setCustomTags(c => c.filter(t => t !== tag));
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setSaved(true);
      setTimeout(() => {
        onSave();
      }, 1800);
    }, 1200);
  };

  const finalTags = [
    ...AI_SUGGESTED_TAGS.filter(t => !rejectedTags.includes(t.id)).map(t => t.label),
    ...customTags,
  ];

  if (saved) {
    return (
      <div className="h-full w-full bg-gradient-to-br from-gray-950 to-[#0a1a0a] flex flex-col items-center justify-center gap-8 px-8">
        <div className="w-24 h-24 bg-green-500/20 border-2 border-green-500 rounded-full flex items-center justify-center animate-pulse">
          <Database size={48} className="text-green-400" />
        </div>
        <div className="text-center">
          <h2 className="text-white text-4xl mb-3">Đã lưu vào Thư viện!</h2>
          <p className="text-white/60 text-xl">Graph Transformer đang kết nối kỷ vật với {finalTags.length} tags...</p>
        </div>
        <div className="w-full max-w-sm">
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-green-500 to-cyan-500 rounded-full" style={{ animation: 'save-progress 1.8s ease forwards' }} />
          </div>
          <p className="text-white/40 text-center text-sm mt-2">Đang đẩy vào cơ sở dữ liệu lịch sử...</p>
        </div>
        <style>{`@keyframes save-progress { from { width: 0%; } to { width: 100%; } }`}</style>
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col bg-gradient-to-br from-gray-950 via-gray-900 to-[#0f1a0f] overflow-hidden">

      {/* ── Header ── */}
      <div className="bg-black/50 border-b border-white/10 px-6 py-5 flex items-center gap-4 flex-shrink-0">
        <button onClick={onBack} className="bg-white/10 text-white p-3 rounded-full hover:bg-white/20 transition-colors">
          <ArrowLeft size={24} />
        </button>
        <div>
          <h1 className="text-white text-2xl">Đóng gói & Gắn thẻ AI</h1>
          <p className="text-white/50 text-sm">Screen 17 · Metadata tagging</p>
        </div>
        <div className="ml-auto flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/30 rounded-full px-4 py-2">
          <Cpu size={16} className="text-cyan-400" />
          <span className="text-cyan-400 text-sm">YOLO v8</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* ── Thumbnail of placed moment ── */}
        <div className="relative h-52 overflow-hidden flex-shrink-0">
          <img
            src="https://images.unsplash.com/photo-1660103756312-6c7d4d9a73fb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920"
            alt="Snapshot AR"
            className="w-full h-full object-cover"
            style={{ filter: 'brightness(0.6) hue-rotate(160deg) saturate(0.7)' }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-gray-950" />
          {/* AR overlay elements */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="border-2 border-cyan-400/60 rounded-sm w-48 h-32 flex items-center justify-center"
              style={{ boxShadow: '0 0 20px rgba(34,211,238,0.3)' }}>
              <p className="text-cyan-400/70 text-xs">Kỷ vật đã đặt</p>
            </div>
          </div>
          {/* Snapshot badge */}
          <div className="absolute top-4 right-4 bg-black/70 text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5">
            <div className="w-2 h-2 bg-red-500 rounded-full" />
            AR Snapshot
          </div>
        </div>

        <div className="px-6 py-6 space-y-6">

          {/* ── AI Analysis panel ── */}
          <div className="bg-black/40 border border-white/10 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/10 flex items-center gap-3">
              <div className={`w-2.5 h-2.5 rounded-full ${aiDone ? 'bg-green-400' : 'bg-yellow-400 animate-ping'}`} />
              <span className="text-white text-base">Phân tích AI</span>
              {aiDone && (
                <div className="ml-auto flex items-center gap-2 text-green-400 text-sm">
                  <CheckCircle2 size={16} />
                  Hoàn tất
                </div>
              )}
            </div>
            {/* Progress phases */}
            <div className="px-5 py-4 space-y-3">
              {AI_PHASES.map((phase, i) => (
                <div
                  key={i}
                  className={`transition-all duration-300 ${i > aiPhase ? 'opacity-20' : 'opacity-100'}`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className="text-sm"
                      style={{ color: i <= aiPhase ? phase.color : 'rgba(255,255,255,0.3)' }}
                    >
                      {phase.label}
                    </span>
                    <span className="text-xs text-white/40">{i <= aiPhase ? `${phase.progress}%` : ''}</span>
                  </div>
                  {i <= aiPhase && (
                    <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${phase.progress}%`,
                          backgroundColor: phase.color,
                          boxShadow: `0 0 8px ${phase.color}80`,
                        }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ── AI Suggested Tags ── */}
          {aiDone && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Tag size={20} className="text-cyan-400" />
                <h2 className="text-white text-xl">Tags được đề xuất</h2>
                <span className="text-white/40 text-sm ml-auto">Chạm để xác nhận / loại bỏ</span>
              </div>
              <div className="flex flex-wrap gap-3">
                {AI_SUGGESTED_TAGS.map(tag => {
                  const isVisible = visibleTags.includes(tag.id);
                  const isRejected = rejectedTags.includes(tag.id);
                  const isConfirmed = !isRejected;
                  return (
                    <button
                      key={tag.id}
                      onClick={() => toggleTag(tag.id)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm border transition-all ${
                        isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                      } ${
                        isRejected
                          ? 'bg-white/5 border-white/10 text-white/30 line-through'
                          : 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                      }`}
                      style={{ transitionDelay: isVisible ? '0ms' : '0ms' }}
                    >
                      <span>{tag.label}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${isRejected ? 'bg-white/5 text-white/20' : 'bg-cyan-500/20 text-cyan-400'}`}>
                        {Math.round(tag.confidence * 100)}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Custom Tags ── */}
          {aiDone && (
            <div>
              <h3 className="text-white/70 text-base mb-3">Thêm thẻ thủ công</h3>
              <div className="flex gap-3 mb-3">
                <input
                  type="text"
                  value={customTagInput}
                  onChange={e => setCustomTagInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addCustomTag()}
                  placeholder="#TenThe..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-base outline-none placeholder:text-white/30 focus:border-cyan-500/50"
                />
                <button
                  onClick={addCustomTag}
                  className="bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-400 p-3 rounded-xl transition-colors"
                >
                  <Plus size={20} />
                </button>
              </div>
              {customTags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {customTags.map(tag => (
                    <div key={tag} className="flex items-center gap-2 bg-purple-500/20 border border-purple-500/40 text-purple-300 px-3 py-1.5 rounded-lg text-sm">
                      <span>{tag}</span>
                      <button onClick={() => removeCustomTag(tag)} className="text-purple-400 hover:text-white">
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Metadata Form ── */}
          {aiDone && (
            <div className="space-y-4">
              <h3 className="text-white/70 text-base">Thông tin kỷ vật</h3>
              <div>
                <label className="block text-white/50 text-sm mb-2">Tên kỷ vật *</label>
                <input
                  type="text"
                  value={artifactName}
                  onChange={e => setArtifactName(e.target.value)}
                  placeholder="VD: Mũ cối của Bác Hùng..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-base outline-none placeholder:text-white/30 focus:border-blue-500/60 transition-colors"
                />
              </div>
              <div>
                <label className="block text-white/50 text-sm mb-2">Nguồn gốc / Mô tả ngắn</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Nơi tìm thấy, câu chuyện liên quan..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-base outline-none placeholder:text-white/30 focus:border-blue-500/60 transition-colors resize-none"
                />
              </div>
            </div>
          )}

          {/* ── Final tag summary ── */}
          {aiDone && finalTags.length > 0 && (
            <div className="bg-white/5 border border-white/10 rounded-xl px-5 py-4">
              <p className="text-white/50 text-sm mb-2">Tổng cộng {finalTags.length} tags sẽ được lưu:</p>
              <p className="text-white/80 text-sm leading-relaxed">{finalTags.join(' ')}</p>
            </div>
          )}

          {/* ── Graph Transformer notice ── */}
          {aiDone && (
            <div className="flex items-start gap-3 bg-purple-500/10 border border-purple-500/20 rounded-xl px-5 py-4">
              <Cpu size={20} className="text-purple-400 flex-shrink-0 mt-0.5" />
              <p className="text-purple-300/80 text-sm leading-relaxed">
                <span className="text-purple-300">Graph Transformer</span> sẽ tự động kết nối kỷ vật này với các câu chuyện CCB có cùng tag <span className="text-purple-300">#XeTang, #1972</span> trong cơ sở dữ liệu.
              </p>
            </div>
          )}

          {/* Spacer for button */}
          <div className="h-4" />
        </div>
      </div>

      {/* ── Save Button ── */}
      {aiDone && (
        <div className="bg-black/60 border-t border-white/10 px-6 py-5 flex-shrink-0">
          <button
            onClick={handleSave}
            disabled={!artifactName.trim() || isSaving}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-900/40 disabled:text-white/30 text-white rounded-2xl py-6 text-2xl transition-all active:scale-98 shadow-2xl flex items-center justify-center gap-3"
            style={{ boxShadow: artifactName ? '0 0 30px rgba(59,130,246,0.4)' : 'none' }}
          >
            {isSaving ? (
              <>
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Đang lưu...
              </>
            ) : (
              <>
                <Database size={28} />
                Lưu vào Thư Viện Ký Ức
              </>
            )}
          </button>
          {!artifactName.trim() && (
            <p className="text-white/30 text-center text-sm mt-2">Vui lòng nhập tên kỷ vật trước khi lưu</p>
          )}
        </div>
      )}
    </div>
  );
}
