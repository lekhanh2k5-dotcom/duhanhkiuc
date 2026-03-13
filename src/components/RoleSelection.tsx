import { Role } from '../App';

interface RoleSelectionProps {
  onRoleSelect: (role: Role) => void;
}

export default function RoleSelection({ onRoleSelect }: RoleSelectionProps) {
  return (
    <div className="h-full w-full flex flex-col">
      {/* Veteran Option - Top Half */}
      <div 
        className="h-1/2 relative cursor-pointer group overflow-hidden"
        onClick={() => onRoleSelect('veteran')}
      >
        {/* Sepia Background */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1573484558036-07304d175b57?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080)',
            filter: 'sepia(0.6) contrast(0.9)'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/60" />
        </div>

        {/* Content */}
        <div className="relative h-full flex flex-col items-center justify-center px-8">
          {/* Circular Photo Frame */}
          <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-white shadow-2xl mb-6 group-hover:scale-105 transition-transform">
            <img 
              src="https://images.unsplash.com/photo-1761580525127-392880387ca4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
              alt="Veteran"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Button */}
          <button className="bg-[#556B2F] hover:bg-[#6B8E23] text-white px-12 py-6 rounded-2xl shadow-xl transition-all group-hover:scale-105">
            <span className="text-3xl">TÔI LÀ CỰU CHIẾN BINH</span>
          </button>
        </div>
      </div>

      {/* Explorer Option - Bottom Half */}
      <div 
        className="h-1/2 relative cursor-pointer group overflow-hidden"
        onClick={() => onRoleSelect('explorer')}
      >
        {/* Modern Background */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1616565441366-34a5fe33fe42?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080)'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-blue-500/30 to-purple-600/50" />
        </div>

        {/* Content */}
        <div className="relative h-full flex flex-col items-center justify-center px-8">
          {/* Modern Icon */}
          <div className="w-40 h-40 bg-white/90 rounded-3xl flex items-center justify-center mb-6 shadow-2xl group-hover:scale-105 transition-transform">
            <svg 
              className="w-24 h-24 text-gray-800" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" 
              />
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" 
              />
            </svg>
          </div>

          {/* Button */}
          <button className="bg-white hover:bg-gray-50 text-gray-900 px-12 py-6 rounded-2xl shadow-xl transition-all group-hover:scale-105">
            <span className="text-3xl">TÔI LÀ KHÁCH THAM QUAN</span>
          </button>
        </div>
      </div>
    </div>
  );
}
