import { useState, useMemo } from 'react';
import { ArrowLeft, Search, Mic, BookOpen, Package, Filter, Play, Clock } from 'lucide-react';
import mapOld from '../assets/map_old.jpg';
import { Artifact, Story, Screen } from '../App';

interface DigitalLibraryProps {
  onArtifactSelect: (artifact: Artifact) => void;
  onStorySelect: (story: Story) => void;
  onBack: () => void;
  userRole: 'veteran' | 'explorer' | null;
}

// ─── Mock data ──────────────────────────────────────────────────────────────
const mockArtifacts: Artifact[] = [
  {
    id: 'a1',
    name: 'Mũ cối của Bác Hùng',
    description: 'Chiếc mũ cối đã theo Bác qua 81 ngày đêm bảo vệ Thành Cổ. Còn nguyên vết đạn ở vành phải.',
    foundAt: 'Đồi A1, Quảng Trị',
    campaign: 'Trị Thiên',
    year: '1972',
    thumbnailUrl: 'https://images.unsplash.com/photo-1722268383775-a1b199c40e25?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
    veteranName: 'Nguyễn Văn Hùng',
    type: 'helmet',
  },
  {
    id: 'a2',
    name: 'Bi-đông nước quân đội',
    description: 'Bi-đông nhôm loại M1, theo Bác suốt từ Hà Nội vào đến Thành Cổ Quảng Trị.',
    foundAt: 'Thành Cổ Quảng Trị',
    campaign: 'Trị Thiên',
    year: '1972',
    thumbnailUrl: 'https://images.unsplash.com/photo-1597264308533-3d2f234af6cd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
    veteranName: 'Trần Văn Hòa',
    type: 'canteen',
  },
  {
    id: 'a3',
    name: 'Thư tay gửi về nhà',
    description: 'Bức thư viết dở đêm 14/9/1968, không bao giờ được gửi đi. Tìm thấy trong túi áo.',
    foundAt: 'Cầu Hiền Lương',
    campaign: 'Tổng tiến công',
    year: '1968',
    thumbnailUrl: 'https://images.unsplash.com/photo-1769791367981-8ca8e0d400a8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
    veteranName: 'Lê Quang Minh',
    type: 'letter',
  },
  {
    id: 'a4',
    name: 'Ảnh Đại đội 5 — Sư đoàn 304',
    description: 'Bức ảnh chụp 47 chiến sĩ trước giờ xuất kích năm 1972. 23 người đã hi sinh.',
    foundAt: 'Quảng Trị',
    campaign: 'Trị Thiên',
    year: '1972',
    thumbnailUrl: 'https://images.unsplash.com/photo-1573484558036-07304d175b57?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
    veteranName: 'Phạm Văn Dũng',
    type: 'photo',
  },
];

const mockLibraryStories: Story[] = [
  {
    id: 'lib1',
    title: '81 ngày đêm bảo vệ Thành Cổ',
    location: 'Thành Cổ Quảng Trị',
    year: '1972',
    veteranName: 'Nguyễn Văn Tuấn',
    veteranPhoto: 'https://images.unsplash.com/photo-1761580525127-392880387ca4?w=400',
    audioTranscript: 'Tháng 6 năm 1972, chúng tôi bảo vệ thành cổ trong 81 ngày đêm không ngủ...',
    thumbnailUrl: mapOld,
    lat: 16.7465,
    lng: 107.1857,
  },
  {
    id: 'lib2',
    title: 'Đêm qua cầu Hiền Lương',
    location: 'Sông Bến Hải',
    year: '1968',
    veteranName: 'Lê Quang Minh',
    veteranPhoto: 'https://images.unsplash.com/photo-1573484558036-07304d175b57?w=400',
    audioTranscript: 'Cây cầu này chia đôi đất nước, nhưng không thể chia đôi trái tim...',
    thumbnailUrl: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=800',
    lat: 16.9333,
    lng: 107.0500,
  },
  {
    id: 'lib3',
    title: 'Trận địa pháo binh Đồi A4',
    location: 'Vùng Đồi A4',
    year: '1972',
    veteranName: 'Phạm Văn Dũng',
    veteranPhoto: 'https://images.unsplash.com/photo-1761580525127-392880387ca4?w=400',
    audioTranscript: 'Chúng tôi chôn khẩu pháo xuống đất để che giấu. Ban đêm mới khai hỏa...',
    thumbnailUrl: 'https://images.unsplash.com/photo-1573484558036-07304d175b57?w=800',
    lat: 16.7800,
    lng: 107.1200,
  },
];

const TYPE_LABELS: Record<string, string> = {
  helmet: 'Mũ cối',
  canteen: 'Bi-đông',
  letter: 'Thư tay',
  photo: 'Ảnh',
};

const YEARS = ['Tất cả', '1954', '1968', '1972', '1975'];
const CAMPAIGNS = ['Tất cả', 'Trị Thiên', 'Hồ Chí Minh', 'Tổng tiến công'];
const OBJECT_TYPES = ['Tất cả', 'Mũ cối', 'Bi-đông', 'Thư tay', 'Ảnh'];

export default function DigitalLibrary({ onArtifactSelect, onStorySelect, onBack, userRole }: DigitalLibraryProps) {
  const isVeteran = userRole === 'veteran';
  const [query, setQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [selectedYear, setSelectedYear] = useState('Tất cả');
  const [selectedCampaign, setSelectedCampaign] = useState('Tất cả');
  const [selectedType, setSelectedType] = useState('Tất cả');
  const [activeTab, setActiveTab] = useState<'artifacts' | 'stories'>('artifacts');

  // ── Filter logic ──
  const filteredArtifacts = useMemo(() => mockArtifacts.filter(a => {
    const yearMatch = selectedYear === 'Tất cả' || a.year === selectedYear;
    const campaignMatch = selectedCampaign === 'Tất cả' || a.campaign === selectedCampaign;
    const typeMatch = selectedType === 'Tất cả' || TYPE_LABELS[a.type] === selectedType;
    const searchMatch = !query || a.name.toLowerCase().includes(query.toLowerCase()) || a.foundAt.toLowerCase().includes(query.toLowerCase());
    return yearMatch && campaignMatch && typeMatch && searchMatch;
  }), [query, selectedYear, selectedCampaign, selectedType]);

  const filteredStories = useMemo(() => mockLibraryStories.filter(s => {
    const yearMatch = selectedYear === 'Tất cả' || s.year === selectedYear;
    const searchMatch = !query || s.title.toLowerCase().includes(query.toLowerCase()) || s.location.toLowerCase().includes(query.toLowerCase());
    return yearMatch && searchMatch;
  }), [query, selectedYear]);

  const handleMicToggle = () => {
    setIsListening(v => !v);
    // Giả lập voice search
    if (!isListening) {
      setTimeout(() => {
        setQuery('1972');
        setIsListening(false);
      }, 2000);
    }
  };

  const FilterChip = ({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) => (
    <button
      onClick={onClick}
      className={`flex-shrink-0 px-5 py-3 rounded-full transition-all ${active
          ? 'bg-[#556B2F] text-white shadow-lg shadow-[#556B2F]/40'
          : 'bg-white/10 text-white/70 hover:bg-white/20 border border-white/10'
        } ${isVeteran ? 'text-2xl px-6 py-4' : 'text-base'}`}
    >
      {label}
    </button>
  );

  return (
    <div className="h-full w-full flex flex-col bg-gradient-to-br from-gray-950 via-gray-900 to-[#1a2a1a] overflow-hidden">

      {/* ── Header ── */}
      <div className="bg-black/40 backdrop-blur-sm border-b border-white/10 px-6 pt-6 pb-4 flex-shrink-0">
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={onBack}
            className="bg-white/10 hover:bg-white/20 text-white p-3 rounded-xl transition-colors"
          >
            <ArrowLeft size={isVeteran ? 40 : 28} />
          </button>
          <div className="flex items-center gap-3">
            <BookOpen size={isVeteran ? 36 : 28} className="text-[#8B9F5A]" />
            <h1 className={`text-white ${isVeteran ? 'text-4xl' : 'text-2xl'}`}>
              Thư viện Di sản số
            </h1>
          </div>
        </div>

        {/* ── Search Bar ── */}
        <div className={`bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl flex items-center gap-3 ${isVeteran ? 'px-6 py-5' : 'px-4 py-3'}`}>
          <Search size={isVeteran ? 36 : 24} className="text-white/60 flex-shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm kiếm ký ức..."
            className={`flex-1 bg-transparent text-white outline-none placeholder:text-white/40 ${isVeteran ? 'text-3xl' : 'text-xl'}`}
          />
          {/* Mic cho người già */}
          <button
            onClick={handleMicToggle}
            className={`p-2 rounded-full transition-all ${isListening ? 'bg-red-500 animate-pulse' : 'bg-[#556B2F] hover:bg-[#6B8E23]'}`}
          >
            <Mic size={isVeteran ? 32 : 22} className="text-white" />
          </button>
        </div>
        {isListening && (
          <p className="text-red-400 text-center mt-2 text-xl animate-pulse">
            🎙️ Đang nghe giọng nói...
          </p>
        )}
      </div>

      {/* ── Filter Chips ── */}
      <div className="bg-black/20 border-b border-white/10 px-6 py-4 flex-shrink-0 space-y-3">
        {/* Năm */}
        <div className="flex items-center gap-3">
          <span className={`text-white/50 flex-shrink-0 ${isVeteran ? 'text-xl' : 'text-sm'}`}>Năm:</span>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {YEARS.map(y => (
              <FilterChip key={y} label={y} active={selectedYear === y} onClick={() => setSelectedYear(y)} />
            ))}
          </div>
        </div>
        {/* Chiến dịch */}
        <div className="flex items-center gap-3">
          <span className={`text-white/50 flex-shrink-0 ${isVeteran ? 'text-xl' : 'text-sm'}`}>Chiến dịch:</span>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {CAMPAIGNS.map(c => (
              <FilterChip key={c} label={c} active={selectedCampaign === c} onClick={() => setSelectedCampaign(c)} />
            ))}
          </div>
        </div>
        {/* Vật thể */}
        <div className="flex items-center gap-3">
          <span className={`text-white/50 flex-shrink-0 ${isVeteran ? 'text-xl' : 'text-sm'}`}>Vật thể:</span>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {OBJECT_TYPES.map(t => (
              <FilterChip key={t} label={t} active={selectedType === t} onClick={() => setSelectedType(t)} />
            ))}
          </div>
        </div>

        {/* AI Graph info */}
        {(selectedYear !== 'Tất cả' || selectedCampaign !== 'Tất cả' || selectedType !== 'Tất cả' || query) && (
          <div className="flex items-center gap-2 bg-[#556B2F]/20 border border-[#556B2F]/40 rounded-xl px-4 py-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-green-400 text-sm">AI Graph đang lọc {filteredArtifacts.length} kỷ vật · {filteredStories.length} câu chuyện</span>
          </div>
        )}
      </div>

      {/* ── Tabs ── */}
      <div className="flex border-b border-white/10 flex-shrink-0">
        {[
          { key: 'artifacts', label: 'Kỷ vật 3D', icon: <Package size={isVeteran ? 28 : 20} /> },
          { key: 'stories', label: 'Câu chuyện', icon: <BookOpen size={isVeteran ? 28 : 20} /> },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`flex-1 flex items-center justify-center gap-2 py-4 transition-colors ${activeTab === tab.key
                ? 'text-[#8B9F5A] border-b-2 border-[#556B2F] bg-[#556B2F]/10'
                : 'text-white/50 hover:text-white/80'
              } ${isVeteran ? 'text-2xl py-5' : 'text-base'}`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Body ── */}
      <div className="flex-1 overflow-y-auto">

        {/* TAB 1: KỶ VẬT 3D */}
        {activeTab === 'artifacts' && (
          <div className="p-6">
            {filteredArtifacts.length === 0 ? (
              <div className="text-center py-20">
                <Filter size={48} className="text-white/20 mx-auto mb-4" />
                <p className="text-white/40 text-xl">Không tìm thấy kỷ vật phù hợp</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {filteredArtifacts.map(artifact => (
                  <button
                    key={artifact.id}
                    onClick={() => onArtifactSelect(artifact)}
                    className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#556B2F]/50 rounded-2xl overflow-hidden transition-all group text-left"
                  >
                    {/* Thumbnail */}
                    <div className="relative aspect-square overflow-hidden">
                      <img
                        src={artifact.thumbnailUrl}
                        alt={artifact.name}
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      {/* 3D badge */}
                      <div className="absolute top-3 right-3 bg-[#556B2F] text-white text-xs px-2 py-1 rounded-full">
                        3D
                      </div>
                      {/* Type badge */}
                      <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm text-white/80 text-xs px-3 py-1 rounded-full">
                        {TYPE_LABELS[artifact.type]}
                      </div>
                    </div>
                    {/* Info */}
                    <div className="p-4">
                      <p className={`text-white mb-1 leading-snug ${isVeteran ? 'text-2xl' : 'text-base'}`}>
                        {artifact.name}
                      </p>
                      <p className={`text-white/50 ${isVeteran ? 'text-lg' : 'text-sm'}`}>
                        {artifact.foundAt}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="bg-[#556B2F]/30 text-[#8B9F5A] text-xs px-2 py-1 rounded-full">{artifact.year}</span>
                        <span className="bg-white/10 text-white/50 text-xs px-2 py-1 rounded-full">{artifact.campaign}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CÂU CHUYỆN */}
        {activeTab === 'stories' && (
          <div className="p-6 space-y-4">
            {filteredStories.length === 0 ? (
              <div className="text-center py-20">
                <BookOpen size={48} className="text-white/20 mx-auto mb-4" />
                <p className="text-white/40 text-xl">Không tìm thấy câu chuyện phù hợp</p>
              </div>
            ) : (
              filteredStories.map(story => (
                <button
                  key={story.id}
                  onClick={() => onStorySelect(story)}
                  className="w-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#556B2F]/50 rounded-2xl overflow-hidden transition-all group text-left flex"
                >
                  {/* Thumbnail */}
                  <div className="w-36 h-full flex-shrink-0 relative overflow-hidden" style={{ minHeight: '120px' }}>
                    <img
                      src={story.thumbnailUrl}
                      alt={story.title}
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="bg-red-600 rounded-full p-2">
                        <Play size={20} className="text-white ml-0.5" fill="currentColor" />
                      </div>
                    </div>
                  </div>
                  {/* Info */}
                  <div className="flex-1 p-5">
                    <p className={`text-white leading-snug mb-2 ${isVeteran ? 'text-2xl' : 'text-lg'}`}>
                      {story.title}
                    </p>
                    <p className={`text-white/60 mb-3 ${isVeteran ? 'text-lg' : 'text-sm'}`}>
                      Kể bởi: {story.veteranName}
                    </p>
                    <p className={`text-white/40 line-clamp-2 ${isVeteran ? 'text-base' : 'text-xs'}`}>
                      {story.audioTranscript}
                    </p>
                    <div className="flex items-center gap-3 mt-3">
                      <span className="bg-[#556B2F]/30 text-[#8B9F5A] text-xs px-2 py-1 rounded-full">{story.year}</span>
                      <span className="flex items-center gap-1 text-white/40 text-xs">
                        <Clock size={12} />
                        {story.location}
                      </span>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* ── Bottom stat bar ── */}
      <div className="bg-black/40 border-t border-white/10 px-6 py-3 flex justify-between items-center flex-shrink-0">
        <span className="text-white/40 text-sm">
          {filteredArtifacts.length} kỷ vật · {filteredStories.length} câu chuyện
        </span>
        <span className="text-[#556B2F] text-sm">🤖 AI Graph Neural Network</span>
      </div>

    </div>
  );
}
