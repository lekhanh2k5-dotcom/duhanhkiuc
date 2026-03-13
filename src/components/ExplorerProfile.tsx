import { ArrowLeft, Trophy, Bookmark, TrendingUp, Award } from 'lucide-react';
import mapOld from '../assets/map_old.jpg';

interface ExplorerProfileProps {
  onBack: () => void;
}

const achievements = [
  {
    id: '1',
    name: 'Người Giữ Lửa',
    description: 'Xem 50+ câu chuyện',
    tier: 'gold',
    unlocked: true,
    progress: 100
  },
  {
    id: '2',
    name: 'Trinh Sát Thành Cổ',
    description: 'Khám phá 10 địa điểm',
    tier: 'silver',
    unlocked: true,
    progress: 100
  },
  {
    id: '3',
    name: 'Tri Ân Sâu Sắc',
    description: 'Thả 100 bông hoa',
    tier: 'bronze',
    unlocked: true,
    progress: 100
  },
  {
    id: '4',
    name: 'Nhà Sử Học Trẻ',
    description: 'Hoàn thành 3 chuyến đi',
    tier: 'silver',
    unlocked: false,
    progress: 67
  }
];

const savedStories = [
  {
    id: '1',
    title: 'Trận chiến Quảng Trị 1972',
    thumbnail: mapOld,
    views: 1234
  },
  {
    id: '2',
    title: 'Cầu Hiền Lương',
    thumbnail: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=400',
    views: 892
  },
  {
    id: '3',
    title: 'Đồi A4 - Ký ức',
    thumbnail: mapOld,
    views: 645
  }
];

const stats = [
  { label: 'Câu chuyện đã xem', value: 52, icon: '📖' },
  { label: 'Hoa đã thả', value: 127, icon: '🌸' },
  { label: 'Vật phẩm quét', value: 8, icon: '📦' },
  { label: 'Ngày hoạt động', value: 15, icon: '📅' }
];

export default function ExplorerProfile({ onBack }: ExplorerProfileProps) {
  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'gold': return 'from-yellow-400 to-yellow-600';
      case 'silver': return 'from-gray-300 to-gray-500';
      case 'bronze': return 'from-orange-400 to-orange-600';
      default: return 'from-gray-600 to-gray-800';
    }
  };

  const getTierGlow = (tier: string) => {
    switch (tier) {
      case 'gold': return 'shadow-yellow-500/50';
      case 'silver': return 'shadow-gray-400/50';
      case 'bronze': return 'shadow-orange-500/50';
      default: return 'shadow-gray-500/50';
    }
  };

  return (
    <div className="h-full w-full relative overflow-auto bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <div className="relative bg-gradient-to-r from-purple-900/40 to-blue-900/40 px-8 py-8 border-b border-white/10">
        <button
          onClick={onBack}
          className="absolute top-8 left-8 bg-black/60 backdrop-blur-sm text-white hover:bg-black/80 p-3 rounded-full transition-colors"
        >
          <ArrowLeft size={28} />
        </button>

        <div className="flex items-center gap-6 pt-12">
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-6xl border-4 border-white/20 shadow-xl">
            👤
          </div>
          <div>
            <h1 className="text-5xl text-white mb-2">Người Khám Phá</h1>
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-5 py-2 rounded-full flex items-center gap-2">
                <Trophy size={20} />
                <span className="text-lg">Cấp 5</span>
              </div>
              <div className="text-white/60 text-xl">Nhà Sử Học Trẻ</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="px-8 py-8">
        <div className="grid grid-cols-4 gap-4 mb-10">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl px-6 py-6 text-center hover:bg-white/10 transition-colors"
            >
              <div className="text-4xl mb-2">{stat.icon}</div>
              <div className="text-4xl text-white mb-1">{stat.value}</div>
              <div className="text-sm text-white/60">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl px-8 py-6 mb-10">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <TrendingUp size={28} className="text-yellow-400" />
              <span className="text-2xl text-white">Tiến độ lên cấp 6</span>
            </div>
            <span className="text-xl text-white/60">850 / 1000 XP</span>
          </div>
          <div className="h-4 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full transition-all"
              style={{ width: '85%' }}
            />
          </div>
        </div>

        {/* Achievement Badges */}
        <div className="mb-10">
          <h2 className="text-3xl text-white mb-6 flex items-center gap-3">
            <Award size={32} className="text-yellow-400" />
            Tủ huy hiệu
          </h2>

          <div className="grid grid-cols-2 gap-6">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className={`relative bg-gradient-to-br ${getTierColor(achievement.tier)} rounded-3xl p-8 shadow-2xl ${getTierGlow(achievement.tier)} ${!achievement.unlocked ? 'grayscale opacity-50' : ''
                  }`}
              >
                {/* 3D Medal Effect */}
                <div className="flex items-center gap-6 mb-4">
                  <div className="relative">
                    <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${getTierColor(achievement.tier)} flex items-center justify-center shadow-xl border-4 border-white/30`}>
                      <Trophy size={48} className="text-white" />
                    </div>
                    {achievement.unlocked && (
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-xl">
                        ✓
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl text-white mb-1">{achievement.name}</h3>
                    <p className="text-sm text-white/80">{achievement.description}</p>
                  </div>
                </div>

                {!achievement.unlocked && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-white/80 text-sm">
                      <span>Tiến độ</span>
                      <span>{achievement.progress}%</span>
                    </div>
                    <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-white rounded-full"
                        style={{ width: `${achievement.progress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Saved Collection */}
        <div>
          <h2 className="text-3xl text-white mb-6 flex items-center gap-3">
            <Bookmark size={32} className="text-blue-400" />
            Bộ sưu tập đã lưu
          </h2>

          <div className="grid grid-cols-3 gap-6">
            {savedStories.map((story) => (
              <div
                key={story.id}
                className="group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden hover:border-white/30 transition-all cursor-pointer"
              >
                <div className="aspect-video relative overflow-hidden">
                  <img
                    src={story.thumbnail}
                    alt={story.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="text-white text-lg mb-1">{story.title}</h3>
                    <p className="text-white/60 text-sm">{story.views.toLocaleString()} lượt xem</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
