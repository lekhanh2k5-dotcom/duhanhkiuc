import { ArrowLeft, Award, Users, Mic, Calendar, MapPin } from 'lucide-react';

interface VeteranProfileProps {
  onBack: () => void;
}

const mockStories = [
  {
    id: '1',
    title: 'Trận chiến Quảng Trị 1972',
    date: '15/6/2024',
    location: 'Thành Cổ Quảng Trị',
    duration: '8:42',
    tags: ['#1972', '#XeTang', '#QuangTri']
  },
  {
    id: '2',
    title: 'Đêm qua cầu Hiền Lương',
    date: '12/6/2024',
    location: 'Cầu Hiền Lương',
    duration: '6:15',
    tags: ['#1972', '#DemTrang']
  },
  {
    id: '3',
    title: 'Đồng đội thân yêu',
    date: '10/6/2024',
    location: 'Đồi A4',
    duration: '12:30',
    tags: ['#DongDoi', '#KyUc']
  },
  {
    id: '4',
    title: 'Chiếc bình nước',
    date: '8/6/2024',
    location: 'Thành Cổ',
    duration: '4:22',
    tags: ['#HienVat', '#BinhNuoc']
  }
];

const mockComrades = [
  { name: 'Nguyễn Văn A', unit: 'Sư đoàn 304', photo: 'https://images.unsplash.com/photo-1573484558036-07304d175b57?w=200' },
  { name: 'Trần Văn B', unit: 'Sư đoàn 308', photo: 'https://images.unsplash.com/photo-1761580525127-392880387ca4?w=200' },
  { name: 'Lê Văn C', unit: 'Đại đoàn 12', photo: 'https://images.unsplash.com/photo-1573484558036-07304d175b57?w=200' }
];

export default function VeteranProfile({ onBack }: VeteranProfileProps) {
  return (
    <div className="h-full w-full relative overflow-auto bg-[#f5f1e8]">
      {/* Cover Photo - Old Unit Photo */}
      <div className="relative h-64">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1573484558036-07304d175b57?w=1920)',
            filter: 'grayscale(1) sepia(0.3)'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/60" />
        </div>

        {/* Back Button */}
        <button 
          onClick={onBack}
          className="absolute top-6 left-6 z-10 bg-black/60 backdrop-blur-sm text-white hover:bg-black/80 p-3 rounded-full transition-colors"
        >
          <ArrowLeft size={32} />
        </button>

        {/* Avatar */}
        <div className="absolute -bottom-20 left-8 z-10">
          <div className="w-40 h-40 rounded-full overflow-hidden border-8 border-[#f5f1e8] shadow-2xl">
            <img 
              src="https://images.unsplash.com/photo-1761580525127-392880387ca4?w=400"
              alt="Profile"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Profile Content */}
      <div className="pt-24 px-8 pb-8">
        {/* Name and Badge */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-5xl text-gray-800">Nguyễn Văn Tuấn</h1>
            <div className="bg-[#556B2F] text-white px-4 py-2 rounded-lg flex items-center gap-2">
              <Award size={20} />
              <span className="text-sm">Nhân chứng lịch sử</span>
            </div>
          </div>
          <p className="text-3xl text-gray-600">Sư đoàn 304 - Quảng Trị 1972</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-6 mb-10">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl px-8 py-6 border-2 border-[#556B2F]/20 shadow-lg">
            <div className="flex items-center gap-4 mb-2">
              <Mic size={32} className="text-[#556B2F]" />
              <span className="text-5xl text-gray-800">12</span>
            </div>
            <p className="text-2xl text-gray-600">Câu chuyện đã kể</p>
          </div>
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl px-8 py-6 border-2 border-[#556B2F]/20 shadow-lg">
            <div className="flex items-center gap-4 mb-2">
              <Users size={32} className="text-[#556B2F]" />
              <span className="text-5xl text-gray-800">5</span>
            </div>
            <p className="text-2xl text-gray-600">Đồng đội tìm thấy</p>
          </div>
        </div>

        {/* Memory Grid - Scrapbook Style */}
        <div className="mb-10">
          <h2 className="text-4xl text-gray-800 mb-6 flex items-center gap-3">
            <Calendar size={32} className="text-[#556B2F]" />
            Nhật ký chiến trường
          </h2>
          
          <div className="space-y-4">
            {mockStories.map((story) => (
              <div 
                key={story.id}
                className="bg-[#faf8f3] rounded-xl p-6 border-l-4 border-[#556B2F] shadow-md hover:shadow-xl transition-shadow cursor-pointer"
                style={{
                  backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 35px, rgba(139, 107, 85, 0.05) 35px, rgba(139, 107, 85, 0.05) 36px)'
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="text-3xl text-gray-800 mb-2">{story.title}</h3>
                    <div className="flex items-center gap-4 text-gray-500 text-xl mb-3">
                      <span className="flex items-center gap-2">
                        <Calendar size={18} />
                        {story.date}
                      </span>
                      <span className="flex items-center gap-2">
                        <MapPin size={18} />
                        {story.location}
                      </span>
                      <span className="flex items-center gap-2">
                        <Mic size={18} />
                        {story.duration}
                      </span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {story.tags.map((tag, index) => (
                        <span 
                          key={index}
                          className="bg-[#556B2F]/10 text-[#556B2F] px-3 py-1 rounded-full text-lg"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="w-24 h-24 bg-[#556B2F]/10 rounded-lg flex items-center justify-center">
                    <Mic size={40} className="text-[#556B2F]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Comrades Found */}
        <div>
          <h2 className="text-4xl text-gray-800 mb-6 flex items-center gap-3">
            <Users size={32} className="text-[#556B2F]" />
            Đồng đội đã kết nối
          </h2>
          
          <div className="grid grid-cols-1 gap-4">
            {mockComrades.map((comrade, index) => (
              <div 
                key={index}
                className="bg-white/60 rounded-2xl px-6 py-5 flex items-center gap-6 shadow-md hover:shadow-lg transition-shadow cursor-pointer border border-[#556B2F]/10"
              >
                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-[#556B2F]">
                  <img 
                    src={comrade.photo}
                    alt={comrade.name}
                    className="w-full h-full object-cover grayscale"
                  />
                </div>
                <div>
                  <p className="text-3xl text-gray-800">{comrade.name}</p>
                  <p className="text-2xl text-gray-600">{comrade.unit}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
