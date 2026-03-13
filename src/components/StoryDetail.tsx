import { useState } from 'react';
import { ArrowLeft, Play, Pause, Volume2, Flower2, Info, Maximize2 } from 'lucide-react';
import { Story, Screen } from '../App';

interface StoryDetailProps {
  story: Story;
  onNavigate: (screen: Screen) => void;
  onViewArtifact: () => void;
  onBack: () => void;
}

export default function StoryDetail({ story, onNavigate, onViewArtifact, onBack }: StoryDetailProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showArtifact, setShowArtifact] = useState(false);
  const [flowerCount, setFlowerCount] = useState(127);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleDropFlower = () => {
    onNavigate('virtual-tribute');
  };

  return (
    <div className="h-full w-full relative overflow-hidden bg-black">
      {/* Video Player */}
      <div className="relative h-full w-full">
        {/* Video Background - Simulated AI Cinema */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${story.thumbnailUrl})`,
            filter: 'brightness(0.7)'
          }}
        >
          {/* Cinematic overlay effect */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/50" />
          
          {/* Simulated camera movement effect */}
          {isPlaying && (
            <div 
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-pan"
            />
          )}
        </div>

        {/* Back Button */}
        <button 
          onClick={onBack}
          className="absolute top-6 left-6 z-30 bg-black/60 backdrop-blur-sm text-white hover:bg-black/80 p-3 rounded-full transition-colors"
        >
          <ArrowLeft size={28} />
        </button>

        {/* Video Info - Top */}
        <div className="absolute top-6 left-20 right-6 z-20">
          <div className="bg-black/60 backdrop-blur-sm rounded-2xl px-6 py-4">
            <h1 className="text-white text-3xl mb-1">{story.title}</h1>
            <p className="text-white/80 text-xl">{story.location} • {story.year}</p>
          </div>
        </div>

        {/* Veteran Info Badge */}
        <div className="absolute top-32 left-6 z-20">
          <div className="bg-black/70 backdrop-blur-sm rounded-2xl px-6 py-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white/50">
              <img 
                src={story.veteranPhoto}
                alt={story.veteranName}
                className="w-full h-full object-cover grayscale"
              />
            </div>
            <div>
              <p className="text-white/60 text-sm">Kể bởi</p>
              <p className="text-white text-xl">{story.veteranName}</p>
            </div>
          </div>
        </div>

        {/* Subtitles */}
        <div className="absolute bottom-40 left-0 right-0 z-20 px-12">
          <div className="bg-black/80 backdrop-blur-sm rounded-2xl px-8 py-6 mx-auto max-w-4xl">
            <p className="text-white text-2xl text-center leading-relaxed">
              {story.audioTranscript}
            </p>
          </div>
        </div>

        {/* Video Controls */}
        <div className="absolute bottom-6 left-6 right-6 z-30">
          <div className="bg-black/70 backdrop-blur-sm rounded-2xl px-8 py-6">
            {/* Progress Bar */}
            <div className="mb-4">
              <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-red-600 rounded-full transition-all"
                  style={{ width: isPlaying ? '45%' : '0%' }}
                />
              </div>
              <div className="flex justify-between mt-2 text-white/60 text-sm">
                <span>1:23</span>
                <span>3:04</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {/* Play/Pause */}
                <button 
                  onClick={handlePlayPause}
                  className="bg-red-600 hover:bg-red-700 text-white p-4 rounded-full transition-colors"
                >
                  {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" />}
                </button>

                {/* Volume */}
                <button className="text-white hover:text-white/80 p-3 transition-colors">
                  <Volume2 size={28} />
                </button>

                {/* Fullscreen */}
                <button className="text-white hover:text-white/80 p-3 transition-colors">
                  <Maximize2 size={28} />
                </button>
              </div>

              <div className="flex items-center gap-4">
                {/* Artifact Details */}
                <button 
                  onClick={() => setShowArtifact(!showArtifact)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full transition-colors flex items-center gap-2"
                >
                  <Info size={24} />
                  <span className="text-lg">Hiện vật 3D</span>
                </button>

                {/* Drop Flower */}
                <button 
                  onClick={handleDropFlower}
                  className="bg-pink-600 hover:bg-pink-700 text-white px-6 py-3 rounded-full transition-colors flex items-center gap-2"
                >
                  <Flower2 size={24} />
                  <span className="text-lg">Thả hoa ({flowerCount})</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 3D Artifact Card */}
        {showArtifact && (
          <div className="absolute top-1/2 right-6 -translate-y-1/2 z-30">
            <div className="bg-black/90 backdrop-blur-sm rounded-2xl p-6 w-80 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white text-xl">Hiện vật: Bình nước</h3>
                <button 
                  onClick={() => setShowArtifact(false)}
                  className="text-white/60 hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>
              
              {/* 3D Model Preview */}
              <div className="bg-gray-800 rounded-xl h-48 mb-4 flex items-center justify-center relative overflow-hidden">
                <div className="w-32 h-32 bg-gradient-to-br from-gray-600 to-gray-800 rounded-lg transform rotate-45 animate-spin-slow" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <p className="text-white/40 text-sm">Mô hình 3D</p>
                </div>
              </div>

              <div className="text-white/80 text-sm space-y-2">
                <p><span className="text-white/60">Loại:</span> Bình nước quân đội</p>
                <p><span className="text-white/60">Năm:</span> 1972</p>
                <p><span className="text-white/60">Vị trí tìm thấy:</span> Thành Cổ Quảng Trị</p>
                <p className="mt-4 text-xs leading-relaxed">
                  Bình nước này đã theo đồng đội suốt 81 ngày đêm bảo vệ thành cổ...
                </p>
              </div>

              <button className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg transition-colors"
                onClick={onViewArtifact}
              >
                Xem AR toàn màn hình
              </button>
            </div>
          </div>
        )}
      </div>

      {/* CSS for animations */}
      <style>{`
        @keyframes pan {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-pan {
          animation: pan 8s linear infinite;
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 4s linear infinite;
        }
      `}</style>
    </div>
  );
}