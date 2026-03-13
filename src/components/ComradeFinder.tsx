import { ArrowLeft, Phone, MessageCircle } from 'lucide-react';

interface ComradeFinderProps {
  onBack: () => void;
}

export default function ComradeFinder({ onBack }: ComradeFinderProps) {
  return (
    <div className="h-full w-full relative overflow-hidden bg-gradient-to-br from-gray-900 to-gray-700">
      {/* Knowledge Graph Background */}
      <div className="absolute inset-0 opacity-20">
        <svg className="w-full h-full" viewBox="0 0 800 600">
          {/* Nodes */}
          <circle cx="100" cy="100" r="8" fill="#fff" />
          <circle cx="300" cy="150" r="8" fill="#fff" />
          <circle cx="500" cy="120" r="8" fill="#fff" />
          <circle cx="200" cy="300" r="8" fill="#fff" />
          <circle cx="400" cy="350" r="8" fill="#fff" />
          <circle cx="600" cy="280" r="8" fill="#fff" />
          <circle cx="150" cy="450" r="8" fill="#fff" />
          <circle cx="450" cy="500" r="8" fill="#fff" />
          <circle cx="700" cy="400" r="8" fill="#fff" />
          
          {/* Connecting Lines */}
          <line x1="100" y1="100" x2="300" y2="150" stroke="#fff" strokeWidth="2" />
          <line x1="300" y1="150" x2="500" y2="120" stroke="#fff" strokeWidth="2" />
          <line x1="100" y1="100" x2="200" y2="300" stroke="#fff" strokeWidth="2" />
          <line x1="300" y1="150" x2="400" y2="350" stroke="#fff" strokeWidth="2" />
          <line x1="500" y1="120" x2="600" y2="280" stroke="#fff" strokeWidth="2" />
          <line x1="200" y1="300" x2="150" y2="450" stroke="#fff" strokeWidth="2" />
          <line x1="400" y1="350" x2="450" y2="500" stroke="#fff" strokeWidth="2" />
          <line x1="600" y1="280" x2="700" y2="400" stroke="#fff" strokeWidth="2" />
          <line x1="200" y1="300" x2="400" y2="350" stroke="#fff" strokeWidth="2" />
          <line x1="400" y1="350" x2="600" y2="280" stroke="#fff" strokeWidth="2" />
        </svg>
      </div>

      {/* Back Button */}
      <button 
        onClick={onBack}
        className="absolute top-8 left-8 z-20 text-white hover:bg-white/20 p-4 rounded-xl transition-colors"
      >
        <ArrowLeft size={48} strokeWidth={2.5} />
      </button>

      {/* Main Card */}
      <div className="relative z-10 h-full flex items-center justify-center px-8">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-2xl w-full">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-600 to-green-500 px-10 py-8">
            <h1 className="text-white text-5xl text-center">KẾT NỐI MỚI!</h1>
          </div>

          {/* Content */}
          <div className="px-10 py-12">
            {/* Profile Photos */}
            <div className="flex items-center justify-center gap-12 mb-8">
              {/* User's Photo */}
              <div className="text-center">
                <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-gray-300 shadow-lg mb-4">
                  <img 
                    src="https://images.unsplash.com/photo-1761580525127-392880387ca4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400"
                    alt="Your photo"
                    className="w-full h-full object-cover grayscale"
                  />
                </div>
                <p className="text-2xl text-gray-600">Bạn</p>
              </div>

              {/* Connection Icon */}
              <div className="flex flex-col items-center">
                <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mb-2">
                  <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div className="h-1 w-32 bg-green-500" />
              </div>

              {/* Comrade's Photo */}
              <div className="text-center">
                <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-gray-300 shadow-lg mb-4">
                  <img 
                    src="https://images.unsplash.com/photo-1573484558036-07304d175b57?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400"
                    alt="Comrade photo"
                    className="w-full h-full object-cover grayscale"
                  />
                </div>
                <p className="text-2xl text-gray-600">Đồng đội</p>
              </div>
            </div>

            {/* Details */}
            <div className="bg-gray-50 rounded-2xl p-8 mb-8">
              <h2 className="text-4xl mb-4">Nguyễn Văn A</h2>
              <p className="text-3xl text-gray-600 mb-2">Sư đoàn 304</p>
              <p className="text-3xl text-gray-600">Quảng Trị - 1972</p>
            </div>

            {/* Connection Details */}
            <div className="bg-blue-50 rounded-2xl p-8 mb-8">
              <p className="text-2xl text-gray-700 mb-4">
                <span className="font-semibold">Kết nối chung:</span> Cùng đơn vị tại Quảng Trị, cùng thời gian
              </p>
              <p className="text-2xl text-gray-700">
                <span className="font-semibold">Ký ức chung:</span> Trận đánh năm 1972, cầu Hiền Lương
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4">
              <button className="w-full bg-green-600 hover:bg-green-700 text-white py-8 rounded-2xl shadow-lg transition-colors">
                <span className="text-4xl">KẾT NỐI NGAY</span>
              </button>
              
              <div className="flex gap-4">
                <button className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-6 rounded-2xl shadow-lg transition-colors flex items-center justify-center gap-3">
                  <Phone size={36} />
                  <span className="text-3xl">Gọi điện</span>
                </button>
                <button className="flex-1 bg-purple-500 hover:bg-purple-600 text-white py-6 rounded-2xl shadow-lg transition-colors flex items-center justify-center gap-3">
                  <MessageCircle size={36} />
                  <span className="text-3xl">Nhắn tin</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
