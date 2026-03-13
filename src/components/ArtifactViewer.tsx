import { useState } from 'react';
import { ArrowLeft, Mic, ChevronLeft, ChevronRight, Play, Info } from 'lucide-react';
import { Artifact, Story, Screen } from '../App';
import mapOld from '../assets/map_old.jpg';

interface ArtifactViewerProps {
  artifact: Artifact;
  onNavigate: (screen: Screen) => void;
  onStorySelect: (story: Story) => void;
  onBack: () => void;
  userRole: 'veteran' | 'explorer' | null;
}

// ─── Mock related stories per artifact ──────────────────────────────────────
const relatedStoriesByArtifact: Record<string, Story[]> = {
  a1: [
    {
      id: 'rs1',
      title: 'Chiếc mũ cối qua lửa đạn',
      location: 'Thành Cổ Quảng Trị',
      year: '1972',
      veteranName: 'Nguyễn Văn Tuấn',
      veteranPhoto: 'https://images.unsplash.com/photo-1761580525127-392880387ca4?w=400',
      audioTranscript: 'Mũ cối đó đã cứu đầu tôi khỏi một mảnh đạn pháo. Đồng đội bên cạnh không may mắn bằng...',
      thumbnailUrl: mapOld,
      lat: 16.7465,
      lng: 107.1857,
    },
    {
      id: 'rs2',
      title: '81 ngày đêm mang mũ sắt',
      location: 'Đồi A4',
      year: '1972',
      veteranName: 'Trần Văn Hòa',
      veteranPhoto: 'https://images.unsplash.com/photo-1573484558036-07304d175b57?w=400',
      audioTranscript: 'Chiếc mũ cối nặng lắm nhưng không ai dám bỏ. Nó là người bạn đường của mỗi chiến sĩ...',
      thumbnailUrl: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=800',
      lat: 16.7800,
      lng: 107.1200,
    },
  ],
  a2: [
    {
      id: 'rs3',
      title: 'Bi-đông nước — tài sản quý giá',
      location: 'Thành Cổ Quảng Trị',
      year: '1972',
      veteranName: 'Lê Văn Minh',
      veteranPhoto: 'https://images.unsplash.com/photo-1761580525127-392880387ca4?w=400',
      audioTranscript: 'Nước là quý hơn vàng trong những ngày bảo vệ Thành Cổ. Một bi-đông chia sẻ cho cả tiểu đội...',
      thumbnailUrl: mapOld,
      lat: 16.7465,
      lng: 107.1857,
    },
  ],
  a3: [
    {
      id: 'rs4',
      title: 'Bức thư không bao giờ đến',
      location: 'Cầu Hiền Lương',
      year: '1968',
      veteranName: 'Lê Quang Minh',
      veteranPhoto: 'https://images.unsplash.com/photo-1573484558036-07304d175b57?w=400',
      audioTranscript: 'Tôi viết thư về cho mẹ mỗi đêm. Những bức thư không bao giờ được gửi đi...',
      thumbnailUrl: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=800',
      lat: 16.9333,
      lng: 107.0500,
    },
  ],
  a4: [
    {
      id: 'rs5',
      title: 'Bức ảnh cuối trước khi xuất kích',
      location: 'Quảng Trị',
      year: '1972',
      veteranName: 'Phạm Văn Dũng',
      veteranPhoto: 'https://images.unsplash.com/photo-1761580525127-392880387ca4?w=400',
      audioTranscript: 'Chúng tôi chụp ảnh lúc sáng sớm trước khi xuất kích. Không ai biết đó là lần cuối...',
      thumbnailUrl: mapOld,
      lat: 16.7465,
      lng: 107.1857,
    },
  ],
};

// AI Prompts theo loại kỷ vật
const artifactPrompts: Record<string, string> = {
  helmet: 'Chiếc mũ cối này gợi nhớ cho Bác về đồng đội nào năm xưa?',
  canteen: 'Bi-đông nước này đã theo Bác trong những ngày gian khổ nào?',
  letter: 'Bức thư này gợi cho Bác nhớ đến ai ở quê nhà?',
  photo: 'Bác có nhận ra ai trong bức ảnh đơn vị này không?',
  vehicle: 'Chiếc xe tăng này đã đồng hành cùng Bác trong trận chiến nào?',
};

export default function ArtifactViewer({ artifact, onNavigate, onStorySelect, onBack, userRole }: ArtifactViewerProps) {
  const isVeteran = userRole === 'veteran';
  const [showSheet, setShowSheet] = useState(false);
  const [currentStoryIdx, setCurrentStoryIdx] = useState(0);
  const [dragAngle, setDragAngle] = useState(0);

  const relatedStories = relatedStoriesByArtifact[artifact.id] ?? [];

  const prevStory = () => setCurrentStoryIdx(i => Math.max(0, i - 1));
  const nextStory = () => setCurrentStoryIdx(i => Math.min(relatedStories.length - 1, i + 1));

  return (
    <div className="h-full w-full relative overflow-hidden bg-black flex flex-col">

      {/* ── Back Button ── */}
      <button
        onClick={onBack}
        className="absolute top-6 left-6 z-30 bg-black/60 backdrop-blur-sm text-white hover:bg-white/10 p-3 rounded-full transition-colors"
      >
        <ArrowLeft size={isVeteran ? 40 : 28} />
      </button>

      {/* ── Artifact Name Badge ── */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 bg-black/70 backdrop-blur-sm rounded-2xl px-6 py-3 text-center max-w-xs">
        <p className={`text-white ${isVeteran ? 'text-2xl' : 'text-lg'}`}>{artifact.name}</p>
        <p className="text-white/50 text-sm mt-1">{artifact.foundAt} · {artifact.year}</p>
      </div>

      {/* ══════════════════════════════════════════
          3D ARTIFACT DISPLAY AREA
      ══════════════════════════════════════════ */}
      <div className="flex-1 relative flex items-center justify-center">
        {/* Ambient glow */}
        <div className="absolute w-80 h-80 rounded-full bg-[#556B2F]/20 blur-3xl animate-pulse" />
        <div className="absolute w-60 h-60 rounded-full bg-amber-900/10 blur-2xl" />

        {/* Particle ring */}
        <div className="absolute w-96 h-96">
          {[...Array(16)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1.5 h-1.5 bg-[#8B9F5A] rounded-full opacity-60"
              style={{
                top: `${50 + 46 * Math.sin((i / 16) * Math.PI * 2)}%`,
                left: `${50 + 46 * Math.cos((i / 16) * Math.PI * 2)}%`,
                animationDelay: `${i * 0.15}s`,
                animation: 'pulse 2s ease-in-out infinite',
              }}
            />
          ))}
        </div>

        {/* ─── The rotating artifact ─── */}
        <div
          className="relative z-10 cursor-grab active:cursor-grabbing"
          style={{ animation: 'artifact-float 6s ease-in-out infinite' }}
        >
          {/* Outer glow ring */}
          <div
            className="absolute -inset-8 rounded-full opacity-30"
            style={{
              background: 'radial-gradient(circle, rgba(139,159,90,0.4) 0%, transparent 70%)',
              animation: 'artifact-glow 4s ease-in-out infinite',
            }}
          />

          {/* Main 3D artifact container */}
          <div
            className="w-64 h-64 rounded-3xl overflow-hidden relative shadow-2xl"
            style={{
              animation: 'artifact-rotate 12s linear infinite',
              transformStyle: 'preserve-3d',
            }}
          >
            <img
              src={artifact.thumbnailUrl}
              alt={artifact.name}
              className="w-full h-full object-cover"
              style={{ filter: 'contrast(1.1) saturate(0.8)' }}
            />
            {/* Sheen overlay */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 50%, rgba(0,0,0,0.2) 100%)',
                animation: 'sheen 4s ease-in-out infinite',
              }}
            />
            {/* Scan lines effect */}
            <div
              className="absolute inset-0 pointer-events-none opacity-5"
              style={{
                backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,1) 2px, rgba(255,255,255,1) 3px)',
              }}
            />
          </div>

          {/* Shadow below artifact */}
          <div
            className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-48 h-8 bg-black/50 blur-xl rounded-full"
          />
        </div>

        {/* ─── Hint text ─── */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/40 text-sm text-center">
          <div className="flex items-center gap-2 justify-center">
            <div className="w-4 h-4 border border-white/30 rounded-full flex items-center justify-center">
              <div className="w-1.5 h-1.5 bg-white/30 rounded-full" />
            </div>
            Kéo để xoay · Chụm để phóng to
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          BOTTOM SHEET — Chi tiết + Related Stories
      ══════════════════════════════════════════ */}
      <div className={`bg-gray-950/95 backdrop-blur-xl border-t border-white/10 transition-all duration-300 ${showSheet ? 'h-3/5' : 'h-auto'}`}>
        {/* Sheet handle + toggle */}
        <button
          onClick={() => setShowSheet(v => !v)}
          className="w-full flex flex-col items-center py-3 hover:bg-white/5 transition-colors"
        >
          <div className="w-12 h-1 bg-white/20 rounded-full mb-1" />
          <div className="flex items-center gap-2">
            <Info size={16} className="text-[#8B9F5A]" />
            <span className={`text-[#8B9F5A] ${isVeteran ? 'text-xl' : 'text-sm'}`}>
              {showSheet ? 'Thu gọn' : 'Xem chi tiết kỷ vật'}
            </span>
          </div>
        </button>

        {showSheet && (
          <div className="overflow-y-auto h-full px-6 pb-6 space-y-6">
            {/* Thông tin kỷ vật */}
            <div className="bg-white/5 rounded-2xl p-5">
              <h2 className={`text-white mb-3 ${isVeteran ? 'text-3xl' : 'text-xl'}`}>{artifact.name}</h2>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <span className={`text-white/50 w-32 flex-shrink-0 ${isVeteran ? 'text-lg' : 'text-sm'}`}>Nguồn gốc:</span>
                  <span className={`text-white/80 ${isVeteran ? 'text-lg' : 'text-sm'}`}>{artifact.foundAt}</span>
                </div>
                <div className="flex gap-2">
                  <span className={`text-white/50 w-32 flex-shrink-0 ${isVeteran ? 'text-lg' : 'text-sm'}`}>Chiến dịch:</span>
                  <span className={`text-white/80 ${isVeteran ? 'text-lg' : 'text-sm'}`}>{artifact.campaign}</span>
                </div>
                <div className="flex gap-2">
                  <span className={`text-white/50 w-32 flex-shrink-0 ${isVeteran ? 'text-lg' : 'text-sm'}`}>Năm:</span>
                  <span className={`text-white/80 ${isVeteran ? 'text-lg' : 'text-sm'}`}>{artifact.year}</span>
                </div>
                <div className="flex gap-2">
                  <span className={`text-white/50 w-32 flex-shrink-0 ${isVeteran ? 'text-lg' : 'text-sm'}`}>CCB:</span>
                  <span className={`text-white/80 ${isVeteran ? 'text-lg' : 'text-sm'}`}>{artifact.veteranName}</span>
                </div>
              </div>
              <p className={`text-white/60 mt-4 leading-relaxed ${isVeteran ? 'text-lg' : 'text-sm'}`}>
                {artifact.description}
              </p>
            </div>

            {/* Related Stories Carousel */}
            {relatedStories.length > 0 && (
              <div>
                <h3 className={`text-white/80 mb-3 ${isVeteran ? 'text-2xl' : 'text-base'}`}>
                  Ký ức về kỷ vật này ({relatedStories.length})
                </h3>
                <div className="relative">
                  <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                    <button
                      onClick={() => onStorySelect(relatedStories[currentStoryIdx])}
                      className="w-full text-left flex gap-4 p-4 hover:bg-white/5 transition-colors group"
                    >
                      <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                        <img
                          src={relatedStories[currentStoryIdx].thumbnailUrl}
                          alt=""
                          className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all"
                        />
                      </div>
                      <div className="flex-1">
                        <p className={`text-white mb-1 ${isVeteran ? 'text-xl' : 'text-base'}`}>
                          {relatedStories[currentStoryIdx].title}
                        </p>
                        <p className="text-white/50 text-sm">{relatedStories[currentStoryIdx].veteranName}</p>
                        <div className="flex items-center gap-2 mt-2 text-red-400 text-sm">
                          <Play size={14} fill="currentColor" />
                          <span>Nghe câu chuyện</span>
                        </div>
                      </div>
                    </button>
                  </div>
                  {/* Carousel controls */}
                  {relatedStories.length > 1 && (
                    <div className="flex items-center justify-center gap-4 mt-3">
                      <button
                        onClick={prevStory}
                        disabled={currentStoryIdx === 0}
                        className="p-2 rounded-full bg-white/10 disabled:opacity-30 hover:bg-white/20 transition-colors"
                      >
                        <ChevronLeft size={20} className="text-white" />
                      </button>
                      <span className="text-white/40 text-sm">{currentStoryIdx + 1} / {relatedStories.length}</span>
                      <button
                        onClick={nextStory}
                        disabled={currentStoryIdx === relatedStories.length - 1}
                        className="p-2 rounded-full bg-white/10 disabled:opacity-30 hover:bg-white/20 transition-colors"
                      >
                        <ChevronRight size={20} className="text-white" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════
          FAB: Nút kể chuyện (chỉ hiển thị rõ cho CCB, mờ hơn cho Explorer)
      ══════════════════════════════════════════ */}
      <button
        onClick={() => onNavigate('artifact-recording')}
        className={`absolute z-30 shadow-2xl transition-all hover:scale-105 active:scale-95 flex flex-col items-center justify-center gap-2 ${isVeteran
            ? 'right-6 bottom-72 bg-orange-500 hover:bg-orange-400 rounded-3xl w-36 h-36'
            : 'right-6 bottom-56 bg-orange-500/80 hover:bg-orange-500 rounded-2xl w-28 h-28'
          }`}
      >
        <Mic size={isVeteran ? 56 : 40} className="text-white" strokeWidth={2} />
        <p className={`text-white text-center leading-tight px-2 ${isVeteran ? 'text-xl' : 'text-xs'}`}>
          {isVeteran ? 'Bác có kỷ niệm?\nKể ngay' : 'Kể chuyện'}
        </p>
      </button>

      {/* ── CSS animations ── */}
      <style>{`
        @keyframes artifact-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-16px); }
        }
        @keyframes artifact-rotate {
          0% { transform: perspective(900px) rotateY(-18deg) rotateX(6deg); }
          25% { transform: perspective(900px) rotateY(6deg) rotateX(-4deg); }
          50% { transform: perspective(900px) rotateY(20deg) rotateX(6deg); }
          75% { transform: perspective(900px) rotateY(4deg) rotateX(-2deg); }
          100% { transform: perspective(900px) rotateY(-18deg) rotateX(6deg); }
        }
        @keyframes artifact-glow {
          0%, 100% { opacity: 0.25; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.1); }
        }
        @keyframes sheen {
          0%, 100% { opacity: 0.8; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  );
}