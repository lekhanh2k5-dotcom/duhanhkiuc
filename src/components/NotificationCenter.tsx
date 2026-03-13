import { useState } from 'react';
import { ArrowLeft, Volume2, VolumeX, Flower, Users, BookOpen, Radio, Bell, Heart, Award } from 'lucide-react';
import { Screen } from '../App';

interface NotificationCenterProps {
  role: 'veteran' | 'explorer';
  onNavigate: (screen: Screen) => void;
  onBack: () => void;
}

type NotifType = 'tribute' | 'comrade' | 'story' | 'live' | 'memorial' | 'artifact';

interface Notification {
  id: string;
  type: NotifType;
  avatar: string;
  title: string;
  body: string;
  time: string;
  isLive?: boolean;
  isNew?: boolean;
  action: Screen;
  ttsText: string;
}

const NOTIFICATIONS: Notification[] = [
  {
    id: 'n1', type: 'tribute',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
    title: 'Minh Anh đã thả hoa sen tri ân',
    body: '"Cháu cảm ơn bác đã hy sinh cho hòa bình của chúng cháu hôm nay"',
    time: '2 phút trước',
    isNew: true,
    action: 'story-detail',
    ttsText: 'Cháu Minh Anh vừa để lại lời tri ân: Cháu cảm ơn bác đã hy sinh cho hòa bình',
  },
  {
    id: 'n2', type: 'comrade',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
    title: 'Tìm thấy đồng đội tiềm năng',
    body: 'Nguyễn Văn Hùng, E-20, Quảng Trị 1972 — cùng đơn vị với Bác',
    time: '15 phút trước',
    isNew: true,
    action: 'comrade-finder',
    ttsText: 'Hệ thống vừa tìm thấy đồng đội tiềm năng: Nguyễn Văn Hùng, cùng đơn vị E-20 tại Quảng Trị năm 1972',
  },
  {
    id: 'n3', type: 'live',
    avatar: 'https://images.unsplash.com/photo-1573484558036-07304d175b57?w=100',
    title: 'Trần Văn Minh đang phát trực tiếp',
    body: 'Kể về trận Cầu Hiền Lương — 127 người đang xem',
    time: 'Đang live',
    isLive: true,
    isNew: true,
    action: 'livestream-room',
    ttsText: 'Đồng đội Trần Văn Minh đang phát trực tiếp kể về trận Cầu Hiền Lương, có 127 người đang xem',
  },
  {
    id: 'n4', type: 'story',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100',
    title: 'Câu chuyện của Bác được 234 lượt xem',
    body: '"81 ngày đêm bảo vệ Thành Cổ" — lan truyền trên khắp cả nước',
    time: '2 giờ trước',
    action: 'story-detail',
    ttsText: 'Câu chuyện của Bác về 81 ngày đêm bảo vệ Thành Cổ đã được 234 lượt xem và đang lan truyền khắp cả nước',
  },
  {
    id: 'n5', type: 'artifact',
    avatar: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=100',
    title: 'Kỷ vật mới được số hóa',
    body: 'Bi-đông nước — Phạm Văn Tùng đóng góp từ Hà Nội',
    time: '4 giờ trước',
    action: 'digital-library',
    ttsText: 'Có một kỷ vật mới vừa được số hóa: Chiếc bi-đông nước do cháu Phạm Văn Tùng đóng góp từ Hà Nội',
  },
  {
    id: 'n6', type: 'memorial',
    avatar: 'https://images.unsplash.com/photo-1569426489641-4be2f5dc073f?w=100',
    title: 'Kỷ niệm 52 năm Giải phóng Quảng Trị',
    body: 'Ngày 01/05 — Hãy chia sẻ câu chuyện của Bác để thế hệ trẻ ghi nhớ',
    time: '1 ngày trước',
    action: 'story-detail',
    ttsText: 'Ngày 1 tháng 5 là kỷ niệm 52 năm Giải phóng Quảng Trị. Hãy chia sẻ câu chuyện của Bác để thế hệ trẻ ghi nhớ',
  },
];

const TYPE_CONFIG: Record<NotifType, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  tribute:  { icon: Flower,   color: '#f472b6', bg: 'rgba(244,114,182,0.15)', label: 'Tri ân' },
  comrade:  { icon: Users,    color: '#22d3ee', bg: 'rgba(34,211,238,0.15)',  label: 'Đồng đội' },
  story:    { icon: BookOpen, color: '#a78bfa', bg: 'rgba(167,139,250,0.15)', label: 'Câu chuyện' },
  live:     { icon: Radio,    color: '#ef4444', bg: 'rgba(239,68,68,0.15)',   label: 'Trực tiếp' },
  memorial: { icon: Heart,    color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', label: 'Kỷ niệm' },
  artifact: { icon: Award,    color: '#34d399', bg: 'rgba(52,211,153,0.15)', label: 'Kỷ vật' },
};

export default function NotificationCenter({ role, onNavigate, onBack }: NotificationCenterProps) {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  const handleTTS = (notif: Notification, e: React.MouseEvent) => {
    e.stopPropagation();
    if (speakingId === notif.id) {
      setSpeakingId(null);
      return;
    }
    setSpeakingId(notif.id);
    // Simulate TTS duration
    const duration = notif.ttsText.length * 60;
    setTimeout(() => setSpeakingId(null), Math.min(duration, 6000));
  };

  const handleTap = (notif: Notification) => {
    setReadIds(prev => new Set([...prev, notif.id]));
    onNavigate(notif.action);
  };

  const unreadCount = NOTIFICATIONS.filter(n => n.isNew && !readIds.has(n.id)).length;

  // ══════════════════════════════════════
  // VETERAN MODE — Big UI, large cards + TTS
  // ══════════════════════════════════════
  if (role === 'veteran') {
    return (
      <div className="h-full w-full flex flex-col overflow-hidden"
        style={{ background: 'linear-gradient(160deg, #0f1f0f 0%, #1a2e1a 100%)' }}>

        {/* Header */}
        <div className="flex-shrink-0 bg-black/40 border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-4">
            <button onClick={onBack}
              className="bg-white/10 hover:bg-white/20 text-white p-4 rounded-2xl transition-colors">
              <ArrowLeft size={28} />
            </button>
            <div>
              <h1 className="text-white text-4xl">Thông Báo</h1>
              {unreadCount > 0 && (
                <p className="text-green-400 text-xl">{unreadCount} thông báo mới</p>
              )}
            </div>
            <div className="ml-auto bg-green-500/20 border border-green-500/40 rounded-2xl px-5 py-3 flex items-center gap-2">
              <Bell size={24} className="text-green-400" />
              {unreadCount > 0 && (
                <span className="bg-red-500 text-white text-base px-2.5 py-0.5 rounded-full">{unreadCount}</span>
              )}
            </div>
          </div>
        </div>

        {/* Notification cards — Big UI */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
          {NOTIFICATIONS.map(notif => {
            const cfg = TYPE_CONFIG[notif.type];
            const Icon = cfg.icon;
            const isRead = readIds.has(notif.id);
            const isSpeaking = speakingId === notif.id;

            return (
              <button
                key={notif.id}
                onClick={() => handleTap(notif)}
                className="w-full text-left rounded-3xl p-6 transition-all active:scale-98 border"
                style={{
                  background: isRead ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.08)',
                  borderColor: notif.isNew && !isRead ? cfg.color + '60' : 'rgba(255,255,255,0.08)',
                }}
              >
                <div className="flex gap-5">
                  {/* Type icon */}
                  <div className="flex-shrink-0 w-16 h-16 rounded-2xl flex items-center justify-center"
                    style={{ background: cfg.bg }}>
                    {notif.isLive ? (
                      <div className="relative">
                        <div className="w-4 h-4 bg-red-500 rounded-full animate-ping absolute inset-0 m-auto" />
                        <div className="w-4 h-4 bg-red-500 rounded-full" />
                      </div>
                    ) : (
                      <Icon size={32} style={{ color: cfg.color }} />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        {notif.isNew && !isRead && (
                          <span className="text-xs px-2 py-0.5 rounded-full text-white"
                            style={{ background: cfg.color }}>MỚI</span>
                        )}
                        {notif.isLive && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-red-500 text-white animate-pulse">
                            ● LIVE
                          </span>
                        )}
                        <span className="text-white/40 text-base">{notif.time}</span>
                      </div>
                    </div>
                    <p className="text-white text-2xl mb-2 leading-tight">{notif.title}</p>
                    <p className="text-white/60 text-lg leading-relaxed line-clamp-2">{notif.body}</p>
                  </div>

                  {/* Avatar */}
                  <div className="flex-shrink-0 w-14 h-14 rounded-2xl overflow-hidden border-2"
                    style={{ borderColor: cfg.color + '60' }}>
                    <img src={notif.avatar} alt="" className="w-full h-full object-cover" />
                  </div>
                </div>

                {/* TTS button — cực kỳ quan trọng cho CCB */}
                <div className="mt-4 pt-4 border-t border-white/10 flex items-center gap-4">
                  <button
                    onClick={e => handleTTS(notif, e)}
                    className="flex items-center gap-3 px-5 py-3 rounded-2xl transition-all"
                    style={{
                      background: isSpeaking ? cfg.bg : 'rgba(255,255,255,0.06)',
                      border: `2px solid ${isSpeaking ? cfg.color : 'rgba(255,255,255,0.1)'}`,
                    }}
                  >
                    {isSpeaking
                      ? <VolumeX size={26} style={{ color: cfg.color }} />
                      : <Volume2 size={26} className="text-white/60" />}
                    <span className="text-xl" style={{ color: isSpeaking ? cfg.color : 'rgba(255,255,255,0.5)' }}>
                      {isSpeaking ? 'Đang đọc...' : 'Đọc thông báo'}
                    </span>
                    {isSpeaking && (
                      <div className="flex gap-0.5">
                        {[...Array(4)].map((_, i) => (
                          <div key={i} className="w-1 rounded-full"
                            style={{
                              height: '16px',
                              backgroundColor: cfg.color,
                              animation: `tts-wave 0.6s ease ${i * 0.12}s infinite alternate`,
                            }} />
                        ))}
                      </div>
                    )}
                  </button>

                  <div className="ml-auto text-white/30 text-base">{cfg.label} →</div>
                </div>
              </button>
            );
          })}
        </div>

        <style>{`
          @keyframes tts-wave {
            from { transform: scaleY(0.3); }
            to { transform: scaleY(1); }
          }
        `}</style>
      </div>
    );
  }

  // ══════════════════════════════════════
  // EXPLORER MODE — TikTok/Instagram dark inbox
  // ══════════════════════════════════════
  return (
    <div className="h-full w-full flex flex-col overflow-hidden bg-black">

      {/* Header */}
      <div className="flex-shrink-0 bg-black border-b border-white/8 px-5 py-4">
        <div className="flex items-center gap-3">
          <button onClick={onBack}
            className="bg-white/10 text-white p-2.5 rounded-full hover:bg-white/20 transition-colors">
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-white text-2xl flex-1">Thông báo</h1>
          {unreadCount > 0 && (
            <div className="bg-red-500 text-white text-sm px-3 py-1 rounded-full">
              {unreadCount} mới
            </div>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
          {['Tất cả', 'Tri ân', 'Đồng đội', 'Live', 'Kỷ vật'].map((tab, i) => (
            <button key={tab}
              className="flex-shrink-0 px-4 py-1.5 rounded-full text-sm transition-colors"
              style={{
                background: i === 0 ? 'white' : 'rgba(255,255,255,0.08)',
                color: i === 0 ? 'black' : 'rgba(255,255,255,0.6)',
              }}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Notification list — compact TikTok style */}
      <div className="flex-1 overflow-y-auto divide-y divide-white/5">
        {NOTIFICATIONS.map(notif => {
          const cfg = TYPE_CONFIG[notif.type];
          const Icon = cfg.icon;
          const isRead = readIds.has(notif.id);

          return (
            <button
              key={notif.id}
              onClick={() => handleTap(notif)}
              className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-white/5 transition-colors active:bg-white/10"
            >
              {/* Avatar with type badge */}
              <div className="relative flex-shrink-0">
                <div className="w-14 h-14 rounded-full overflow-hidden border-2"
                  style={{ borderColor: notif.isNew && !isRead ? cfg.color : 'transparent' }}>
                  <img src={notif.avatar} alt="" className="w-full h-full object-cover" />
                </div>
                {/* Type icon badge */}
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center"
                  style={{ background: cfg.bg, border: `1.5px solid ${cfg.color}` }}>
                  <Icon size={12} style={{ color: cfg.color }} />
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="text-white text-base truncate">{notif.title}</p>
                  {notif.isLive && (
                    <span className="flex-shrink-0 text-xs px-1.5 py-0.5 bg-red-500 text-white rounded animate-pulse">
                      LIVE
                    </span>
                  )}
                </div>
                <p className="text-white/45 text-sm line-clamp-1">{notif.body}</p>
                <p className="text-white/30 text-xs mt-1">{notif.time}</p>
              </div>

              {/* Unread dot */}
              {notif.isNew && !isRead && (
                <div className="flex-shrink-0 w-2.5 h-2.5 rounded-full"
                  style={{ background: cfg.color }} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
