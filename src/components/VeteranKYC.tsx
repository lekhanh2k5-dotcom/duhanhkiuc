import { useState, useRef } from 'react';
import { Mic, MicOff, Camera, CheckCircle, Shield, ChevronRight } from 'lucide-react';

interface VeteranKYCProps {
  onComplete: () => void;
}

export default function VeteranKYC({ onComplete }: VeteranKYCProps) {
  const [fullName, setFullName] = useState('');
  const [unit, setUnit] = useState('');
  const [year, setYear] = useState('');
  const [photoUploaded, setPhotoUploaded] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  // ── Mic: simulate voice input ──
  const handleMic = () => {
    if (isRecording) {
      setIsRecording(false);
      return;
    }
    setIsRecording(true);
    setTimeout(() => {
      setFullName('Nguyễn Văn Hùng');
      setIsRecording(false);
    }, 2200);
  };

  // ── Photo upload: simulate ──
  const handlePhotoTap = () => {
    setTimeout(() => setPhotoUploaded(true), 600);
  };

  const handleSubmit = () => {
    if (!fullName.trim()) {
      nameInputRef.current?.focus();
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setDone(true);
      setTimeout(() => onComplete(), 1800);
    }, 1200);
  };

  const isValid = fullName.trim().length > 0 && photoUploaded;

  // ── Done screen ──
  if (done) {
    return (
      <div
        className="h-full w-full flex flex-col items-center justify-center gap-10 px-10"
        style={{ background: 'linear-gradient(160deg, #1a2e1a 0%, #2d4a2d 50%, #1a3a1a 100%)' }}
      >
        <div className="w-28 h-28 rounded-full flex items-center justify-center border-4 border-green-400"
          style={{ background: 'rgba(74,222,128,0.15)' }}>
          <CheckCircle size={64} className="text-green-400" />
        </div>
        <div className="text-center">
          <h2 className="text-white text-5xl mb-3">Xác minh thành công!</h2>
          <p className="text-white/60 text-2xl">Chào mừng Bác {fullName}</p>
          <p className="text-white/40 text-xl mt-2">Đang vào bản đồ chiến thuật...</p>
        </div>
        <div className="w-full max-w-sm">
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-green-600 to-green-400 rounded-full"
              style={{ animation: 'kyc-prog 1.8s ease forwards' }} />
          </div>
        </div>
        <style>{`@keyframes kyc-prog { from { width:0 } to { width:100% } }`}</style>
      </div>
    );
  }

  return (
    <div
      className="h-full w-full flex flex-col overflow-hidden"
      style={{ background: 'linear-gradient(160deg, #0f1f0f 0%, #1a2e1a 50%, #0f2010 100%)' }}
    >
      {/* ── Header ── */}
      <div className="flex-shrink-0 px-8 pt-10 pb-6 border-b border-white/10">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 bg-yellow-500/20 border-2 border-yellow-500/50 rounded-2xl flex items-center justify-center">
            <Shield size={30} className="text-yellow-400" />
          </div>
          <div>
            <p className="text-yellow-400 text-base">Bước xác thực danh tính</p>
            <p className="text-white/40 text-sm">Dành riêng cho Cựu chiến binh</p>
          </div>
        </div>
        {/* Tiêu đề lớn Big UI */}
        <h1
          className="text-white leading-none"
          style={{ fontSize: 'clamp(2.4rem, 8vw, 3.5rem)', fontWeight: 800, letterSpacing: '-0.02em' }}
        >
          XÁC MINH<br />
          <span className="text-green-400">DANH TÍNH</span>
        </h1>
        <p className="text-white/50 text-xl mt-3">
          Thông tin của Bác sẽ được bảo mật tuyệt đối
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-8 space-y-8">

        {/* ── Họ tên + Mic ── */}
        <div>
          <label className="block text-white/60 text-xl mb-3">
            Họ và tên đầy đủ
            <span className="text-red-400 ml-1">*</span>
          </label>
          <div className="relative flex gap-3">
            <input
              ref={nameInputRef}
              type="text"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              placeholder="Nhập hoặc đọc tên..."
              className="flex-1 rounded-2xl px-6 py-5 text-2xl text-white outline-none placeholder:text-white/25 border-2 transition-colors"
              style={{
                background: 'rgba(255,255,255,0.06)',
                borderColor: fullName ? 'rgba(74,222,128,0.6)' : 'rgba(255,255,255,0.12)',
              }}
            />
            {/* Mic button */}
            <button
              onClick={handleMic}
              className="flex-shrink-0 w-20 h-20 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all"
              style={{
                background: isRecording ? 'rgba(239,68,68,0.2)' : 'rgba(255,255,255,0.08)',
                border: `2px solid ${isRecording ? 'rgba(239,68,68,0.6)' : 'rgba(255,255,255,0.15)'}`,
                animation: isRecording ? 'mic-pulse 0.8s ease-in-out infinite' : 'none',
              }}
            >
              {isRecording
                ? <MicOff size={30} className="text-red-400" />
                : <Mic size={30} className="text-green-400" />}
              <span className="text-xs" style={{ color: isRecording ? '#f87171' : '#86efac' }}>
                {isRecording ? 'Đang nghe' : 'Đọc tên'}
              </span>
            </button>
          </div>
          {isRecording && (
            <div className="flex items-center gap-3 mt-3">
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="w-1.5 bg-red-400 rounded-full"
                    style={{ height: `${8 + Math.random() * 20}px`, animation: `wave-bar 0.5s ease ${i * 0.1}s infinite alternate` }} />
                ))}
              </div>
              <span className="text-red-400 text-base">AI đang nhận diện giọng nói...</span>
            </div>
          )}
        </div>

        {/* ── Đơn vị + Năm ── */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-white/60 text-xl mb-3">Đơn vị</label>
            <input
              type="text"
              value={unit}
              onChange={e => setUnit(e.target.value)}
              placeholder="VD: E-20, F-304..."
              className="w-full rounded-2xl px-5 py-4 text-xl text-white outline-none placeholder:text-white/20 border-2 transition-colors"
              style={{
                background: 'rgba(255,255,255,0.06)',
                borderColor: unit ? 'rgba(74,222,128,0.5)' : 'rgba(255,255,255,0.1)',
              }}
            />
          </div>
          <div>
            <label className="block text-white/60 text-xl mb-3">Năm nhập ngũ</label>
            <input
              type="text"
              value={year}
              onChange={e => setYear(e.target.value)}
              placeholder="VD: 1970..."
              className="w-full rounded-2xl px-5 py-4 text-xl text-white outline-none placeholder:text-white/20 border-2 transition-colors"
              style={{
                background: 'rgba(255,255,255,0.06)',
                borderColor: year ? 'rgba(74,222,128,0.5)' : 'rgba(255,255,255,0.1)',
              }}
            />
          </div>
        </div>

        {/* ── Khu vực chụp ảnh thẻ ── */}
        <div>
          <label className="block text-white/60 text-xl mb-3">
            Ảnh thẻ xác minh
            <span className="text-white/40 text-base ml-2">(khuyến khích)</span>
          </label>
          <button
            onClick={handlePhotoTap}
            className="w-full rounded-3xl overflow-hidden transition-all active:scale-98"
            style={{
              border: `3px dashed ${photoUploaded ? 'rgba(74,222,128,0.7)' : 'rgba(255,255,255,0.2)'}`,
              background: photoUploaded ? 'rgba(74,222,128,0.08)' : 'rgba(255,255,255,0.03)',
            }}
          >
            {photoUploaded ? (
              /* Simulated uploaded photo */
              <div className="relative h-52">
                <img
                  src="https://images.unsplash.com/photo-1665391909720-b1e6d6d96c90?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600"
                  alt="Ảnh thẻ"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-black/30" />
                <div className="absolute top-4 right-4 bg-green-500 rounded-full p-2">
                  <CheckCircle size={24} className="text-white" />
                </div>
                <div className="absolute bottom-4 left-4 bg-black/70 rounded-xl px-4 py-2">
                  <p className="text-green-400 text-base">✓ Ảnh thẻ đã tải lên</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 gap-4">
                <div className="w-20 h-20 rounded-2xl bg-white/10 flex items-center justify-center">
                  <Camera size={44} className="text-white/40" />
                </div>
                <div className="text-center">
                  <p className="text-white/70 text-2xl">CHỤP ẢNH THẺ</p>
                  <p className="text-white/40 text-xl">THƯƠNG BINH / CỰU CHIẾN BINH</p>
                  <p className="text-white/30 text-base mt-2">Chạm để chụp hoặc chọn ảnh</p>
                </div>
              </div>
            )}
          </button>
        </div>

        {/* Privacy note */}
        <div className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-2xl px-5 py-4">
          <Shield size={22} className="text-green-400 flex-shrink-0 mt-0.5" />
          <p className="text-white/50 text-base leading-relaxed">
            Thông tin và hình ảnh chỉ dùng để xác minh tư cách Cựu chiến binh.
            Không chia sẻ với bên thứ ba.
          </p>
        </div>

        {/* Spacer */}
        <div className="h-6" />
      </div>

      {/* ══════════════════════════════════════
          FOOTER — Nút Hoàn Tất cố định dưới đáy
      ══════════════════════════════════════ */}
      <div
        className="flex-shrink-0 px-8 py-6 border-t border-white/10"
        style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(20px)' }}
      >
        <button
          onClick={handleSubmit}
          disabled={!fullName.trim() || isSubmitting}
          className="w-full rounded-3xl py-8 text-3xl flex items-center justify-center gap-4 transition-all active:scale-98 shadow-2xl"
          style={{
            background: fullName.trim()
              ? 'linear-gradient(135deg, #4a7c3f 0%, #2d5a27 100%)'
              : 'rgba(255,255,255,0.05)',
            border: `2px solid ${fullName.trim() ? 'rgba(74,222,128,0.4)' : 'rgba(255,255,255,0.08)'}`,
            color: fullName.trim() ? 'white' : 'rgba(255,255,255,0.2)',
            boxShadow: fullName.trim() ? '0 0 30px rgba(74,122,63,0.5)' : 'none',
          }}
        >
          {isSubmitting ? (
            <>
              <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Đang xác minh...
            </>
          ) : (
            <>
              <CheckCircle size={32} />
              HOÀN TẤT
              <ChevronRight size={28} />
            </>
          )}
        </button>
        {!fullName.trim() && (
          <p className="text-white/30 text-center text-base mt-3">Bác vui lòng nhập họ tên để tiếp tục</p>
        )}
      </div>

      <style>{`
        @keyframes mic-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes wave-bar {
          from { transform: scaleY(0.4); }
          to { transform: scaleY(1); }
        }
      `}</style>
    </div>
  );
}
