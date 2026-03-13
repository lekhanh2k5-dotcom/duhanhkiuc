import { useState, useEffect } from 'react';
import { Square, X } from 'lucide-react';
import mapOld from '../assets/map_old.jpg';

interface ActiveRecordingProps {
  onComplete: (audioData: string) => void;
  onBack: () => void;
}

const aiPrompts = [
  "Bác ơi, trận đánh này có ai bị thương không?",
  "Bác còn nhớ ngày đầu tiên đến đơn vị?",
  "Chiếc xe tăng đó đã giúp bác như thế nào?",
  "Bác có nhớ tên các đồng đội không?"
];

const autoTags = [
  { id: '1', label: '#XeTang', selected: true },
  { id: '2', label: '#1972', selected: true },
  { id: '3', label: '#MuaHe', selected: true },
  { id: '4', label: '#QuangTri', selected: true },
  { id: '5', label: '#SuDoan304', selected: false },
  { id: '6', label: '#ChienDich', selected: true }
];

export default function ActiveRecording({ onComplete, onBack }: ActiveRecordingProps) {
  const [isRecording, setIsRecording] = useState(true);
  const [recordingTime, setRecordingTime] = useState(0);
  const [showTags, setShowTags] = useState(false);
  const [waveAmplitude, setWaveAmplitude] = useState(0);
  const [currentPrompt] = useState(aiPrompts[0]);
  const [tags, setTags] = useState(autoTags);

  useEffect(() => {
    if (isRecording) {
      const interval = setInterval(() => {
        setRecordingTime(prev => prev + 1);
        // Simulate voice amplitude
        setWaveAmplitude(Math.random() * 80 + 20);
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isRecording]);

  const handleStop = () => {
    setIsRecording(false);
    setShowTags(true);
  };

  const handleConfirm = () => {
    onComplete('mock-audio-data');
  };

  const toggleTag = (id: string) => {
    setTags(tags.map(tag =>
      tag.id === id ? { ...tag, selected: !tag.selected } : tag
    ));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 10 / 60);
    const secs = Math.floor(seconds / 10) % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full w-full relative overflow-hidden">
      {/* Dimmed Background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(${mapOld})`,
          filter: 'brightness(0.3) blur(4px)'
        }}
      />

      {/* Close Button */}
      <button
        onClick={onBack}
        className="absolute top-8 right-8 z-30 bg-black/60 backdrop-blur-sm text-white hover:bg-black/80 p-4 rounded-full transition-colors"
      >
        <X size={40} />
      </button>

      {/* Main Content */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center px-8">
        {isRecording ? (
          <>
            {/* AI Prompt Card */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl px-12 py-10 mb-16 shadow-2xl max-w-3xl">
              <p className="text-4xl text-gray-800 text-center leading-relaxed">
                {currentPrompt}
              </p>
            </div>

            {/* Golden Thread Waveform */}
            <div className="mb-16 w-full max-w-4xl">
              <svg className="w-full h-48" viewBox="0 0 800 200">
                <defs>
                  <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FFA500" />
                    <stop offset="50%" stopColor="#FFD700" />
                    <stop offset="100%" stopColor="#FFA500" />
                  </linearGradient>
                </defs>

                {/* Animated waveform */}
                <path
                  d={`M 0,100 
                      Q 100,${100 - waveAmplitude * 0.3} 200,100 
                      T 400,100 
                      T 600,100 
                      T 800,100`}
                  fill="none"
                  stroke="url(#goldGradient)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  className="animate-pulse"
                />
                <path
                  d={`M 0,100 
                      Q 100,${100 + waveAmplitude * 0.5} 200,100 
                      T 400,100 
                      T 600,100 
                      T 800,100`}
                  fill="none"
                  stroke="url(#goldGradient)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  opacity="0.6"
                />
              </svg>
            </div>

            {/* Recording Time */}
            <div className="bg-red-600 text-white px-10 py-4 rounded-full mb-16 text-4xl shadow-lg animate-pulse">
              ⏺ {formatTime(recordingTime)}
            </div>

            {/* Stop Button */}
            <button
              onClick={handleStop}
              className="bg-red-600 hover:bg-red-700 text-white rounded-3xl shadow-2xl transition-all hover:scale-105 active:scale-95"
              style={{ width: '200px', height: '200px' }}
            >
              <Square size={100} className="mx-auto" fill="currentColor" />
              <p className="text-3xl mt-4">DỪNG & LƯU</p>
            </button>
          </>
        ) : (
          <>
            {/* Post-Recording - Auto Tags */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl px-12 py-10 mb-12 shadow-2xl max-w-3xl">
              <h2 className="text-4xl text-gray-800 mb-8 text-center">
                AI đã gắn thẻ tự động
              </h2>

              <div className="flex flex-wrap gap-4 justify-center mb-8">
                {tags.map(tag => (
                  <button
                    key={tag.id}
                    onClick={() => toggleTag(tag.id)}
                    className={`px-8 py-4 rounded-full text-2xl transition-all ${tag.selected
                        ? 'bg-[#556B2F] text-white shadow-lg'
                        : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                      }`}
                  >
                    {tag.label}
                  </button>
                ))}
              </div>

              <p className="text-2xl text-gray-500 text-center mb-8">
                Chạm để bỏ chọn hoặc thêm thẻ
              </p>

              <div className="flex gap-4">
                <button
                  onClick={onBack}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-6 rounded-2xl text-3xl transition-colors"
                >
                  Ghi lại
                </button>
                <button
                  onClick={handleConfirm}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-6 rounded-2xl text-3xl transition-colors shadow-lg"
                >
                  Xác nhận
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Recording Indicator */}
      {isRecording && (
        <div className="absolute top-8 left-8 z-20 bg-red-600 text-white px-8 py-4 rounded-full flex items-center gap-4 shadow-lg">
          <div className="w-6 h-6 bg-white rounded-full animate-pulse" />
          <span className="text-3xl">Đang ghi âm...</span>
        </div>
      )}
    </div>
  );
}
