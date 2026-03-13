import { useState } from 'react';
import RoleSelection from './components/RoleSelection';
import VeteranHome from './components/VeteranHome';
import ComradeFinder from './components/ComradeFinder';
import ExplorerHome from './components/ExplorerHome';
import StoryDetail from './components/StoryDetail';
import ActiveRecording from './components/ActiveRecording';
import BattleMapOverview from './components/BattleMapOverview';
import VirtualTribute from './components/VirtualTribute';
import VeteranProfile from './components/VeteranProfile';
import ExplorerProfile from './components/ExplorerProfile';
import VeteranTacticalMap from './components/VeteranTacticalMap';
import ObjectScanner from './components/ObjectScanner';
import DigitalLibrary from './components/DigitalLibrary';
import ArtifactViewer from './components/ArtifactViewer';
import ArtifactRecording from './components/ArtifactRecording';
import ARPlacement from './components/ARPlacement';
import ARTagging from './components/ARTagging';
import ArtifactMapPlacement from './components/ArtifactMapPlacement';
import VeteranKYC from './components/VeteranKYC';
import NotificationCenter from './components/NotificationCenter';
import LivestreamRoom from './components/LivestreamRoom';
import SpatialPlacement from './components/SpatialPlacement';

export type Screen =
  | 'role'
  | 'veteran-tactical-map'
  | 'veteran-home'
  | 'active-recording'
  | 'comrade-finder'
  | 'veteran-profile'
  | 'battle-map-overview'
  | 'explorer-home'
  | 'object-scanner'
  | 'story-detail'
  | 'virtual-tribute'
  | 'explorer-profile'
  | 'digital-library'
  | 'artifact-viewer'
  | 'artifact-recording'
  | 'ar-placement'
  | 'ar-tagging'
  | 'artifact-map-placement'
  | 'veteran-kyc'
  | 'notification-center'
  | 'livestream-room'
  | 'spatial-placement';    // Screen 21: Thả kỷ vật vào không gian 3D

export type Role = 'veteran' | 'explorer' | null;

export interface Story {
  id: string;
  title: string;
  location: string;
  year: string;
  veteranName: string;
  veteranPhoto: string;
  audioTranscript: string;
  thumbnailUrl: string;
  lat: number;
  lng: number;
}

export interface Location {
  id: string;
  name: string;
  description: string;
  lat: number;
  lng: number;
  type: 'major' | 'battle' | 'memorial';
}

export interface Artifact {
  id: string;
  name: string;
  description: string;
  foundAt: string;
  campaign: string;
  year: string;
  thumbnailUrl: string;
  veteranName: string;
  type: 'helmet' | 'canteen' | 'letter' | 'photo' | 'vehicle';
}

// ─── T-54 tank artifact (AR interactive object) ─────────────────────────────
const T54_ARTIFACT: Artifact = {
  id: 'ar_t54',
  name: 'Xe tăng T-54',
  description: 'Xe tăng chủ lực của Quân đội Nhân dân Việt Nam trong Chiến dịch Trị-Thiên 1972. Tham gia bảo vệ Thành Cổ Quảng Trị 81 ngày đêm.',
  foundAt: 'Thành Cổ Quảng Trị',
  campaign: 'Trị Thiên',
  year: '1972',
  thumbnailUrl: 'https://images.unsplash.com/photo-1745248826143-66234c5b3f02?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
  veteranName: 'Nhiều cựu chiến binh',
  type: 'vehicle',
};

// ─── Soldiers story (AR interactive object) ─────────────────────────────────
const SOLDIERS_STORY: Story = {
  id: 'ar_soldiers',
  title: 'Đại đội Bộ binh hành quân đêm',
  location: 'Thành Cổ Quảng Trị',
  year: '1972',
  veteranName: 'Trần Văn Hòa',
  veteranPhoto: 'https://images.unsplash.com/photo-1573484558036-07304d175b57?w=400',
  audioTranscript: 'Chúng tôi hành quân trong đêm tối, không đèn, không tiếng nói. Chỉ nghe tiếng bước chân và tiếng tim đập. Mỗi bước là một lời thề với Tổ quốc...',
  thumbnailUrl: 'https://images.unsplash.com/photo-1762247789746-8652e68184bb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
  lat: 16.7465,
  lng: 107.1857,
};

// ─── Default artifact dùng cho Story Detail → Artifact Viewer ───────────────
const DEFAULT_STORY_ARTIFACT: Artifact = {
  id: 'a2',
  name: 'Bi-đông nước quân đội',
  description: 'Bi-đông nhôm loại M1, theo chiến sĩ suốt từ Hà Nội vào đến Thành Cổ Quảng Trị.',
  foundAt: 'Thành Cổ Quảng Trị',
  campaign: 'Trị Thiên',
  year: '1972',
  thumbnailUrl: 'https://images.unsplash.com/photo-1597264308533-3d2f234af6cd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
  veteranName: 'Trần Văn Hòa',
  type: 'canteen',
};

// ─── Kỷ vật vừa số hóa từ VeteranHome inline scanner → SpatialPlacement ─────
const SCANNED_HELMET: Artifact = {
  id: 'scanned_helmet',
  name: 'Mũ cối vừa số hóa',
  description: 'Chiếc mũ cối được bác số hóa ngay tại không gian ký ức. Gắn với địa điểm và năm tháng bác vừa chứng kiến.',
  foundAt: 'Thành Cổ Quảng Trị',
  campaign: 'Mùa hè đỏ lửa 1972',
  year: '1972',
  thumbnailUrl: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=800',
  veteranName: 'Cựu chiến binh',
  type: 'helmet',
};

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('role');
  // History stack — mỗi navigate() đẩy màn hình hiện tại vào stack
  const [screenHistory, setScreenHistory] = useState<Screen[]>([]);
  const [userRole, setUserRole] = useState<Role>(null);
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [selectedArtifact, setSelectedArtifact] = useState<Artifact | null>(null);
  const [recordedAudio, setRecordedAudio] = useState<string | null>(null);

  // ─── Core navigate: lưu màn hình cũ vào history rồi chuyển màn mới ───
  const navigate = (screen: Screen) => {
    setScreenHistory(prev => [...prev, currentScreen]);
    setCurrentScreen(screen);
  };

  // ─── goBack: pop từ history stack. Nếu stack rỗng → về 'role' ───
  const goBack = () => {
    if (screenHistory.length === 0) {
      setCurrentScreen('role');
      setUserRole(null);
      return;
    }
    const prev = screenHistory[screenHistory.length - 1];
    setScreenHistory(h => h.slice(0, -1));
    setCurrentScreen(prev);
    if (prev === 'role') setUserRole(null);
  };

  // ─── Handlers ───────────────────────────────────────────────────────────────

  const handleRoleSelect = (role: Role) => {
    setUserRole(role);
    setScreenHistory(['role']);
    if (role === 'veteran') {
      setCurrentScreen('veteran-kyc');   // → Screen 18 KYC trước
    } else {
      setCurrentScreen('battle-map-overview');
    }
  };

  // CCB chọn địa điểm trên bản đồ chiến thuật → vào VeteranHome
  const handleLocationSelect = (location: Location) => {
    setSelectedLocation(location);
    navigate('veteran-home');
  };

  // Cả hai luồng có thể chọn story → vào StoryDetail
  const handleStorySelect = (story: Story) => {
    setSelectedStory(story);
    navigate('story-detail');
  };

  // Chọn kỷ vật → vào ArtifactViewer
  const handleArtifactSelect = (artifact: Artifact) => {
    setSelectedArtifact(artifact);
    navigate('artifact-viewer');
  };

  // Từ StoryDetail bấm "Xem kỷ vật 3D" → vào ArtifactViewer với artifact mặc định
  const handleViewStoryArtifact = () => {
    setSelectedArtifact(DEFAULT_STORY_ARTIFACT);
    navigate('artifact-viewer');
  };

  // Ghi âm thường (veteran-home) xong → goBack
  const handleRecordingComplete = (audioData: string) => {
    setRecordedAudio(audioData);
    goBack();
  };

  // Ghi âm kỷ vật (artifact-recording) xong → quay về artifact-viewer
  const handleArtifactRecordingComplete = (audioData: string) => {
    setRecordedAudio(audioData);
    goBack(); // về artifact-viewer
  };

  // Từ ExplorerHome AR: tap T-54 tank → ArtifactViewer
  const handleT54Select = () => {
    setSelectedArtifact(T54_ARTIFACT);
    navigate('artifact-viewer');
  };

  // Từ ExplorerHome AR: tap soldiers → StoryDetail
  const handleSoldiersSelect = () => {
    setSelectedStory(SOLDIERS_STORY);
    navigate('story-detail');
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-gray-50">

      {/* ── Màn hình chọn vai ── */}
      {currentScreen === 'role' && (
        <RoleSelection onRoleSelect={handleRoleSelect} />
      )}

      {/* ══════════ LUỒNG CỰU CHIẾN BINH ══════════ */}

      {/* 18. Xác minh danh tính CCB (trước khi vào bản đồ chiến thuật) */}
      {currentScreen === 'veteran-kyc' && (
        <VeteranKYC
          onComplete={() => navigate('veteran-tactical-map')}  // → veteran-tactical-map
        />
      )}

      {/* 1. Bản đồ chiến thuật 3D */}
      {currentScreen === 'veteran-tactical-map' && (
        <VeteranTacticalMap
          onLocationSelect={handleLocationSelect}   // → veteran-home (với location)
          onNavigate={navigate}                     // → veteran-profile
          onBack={goBack}                           // → role
        />
      )}

      {/* 2. Toàn cảnh 360° tại địa điểm — "Buồng lái Ký ức" (Memory Cockpit) */}
      {currentScreen === 'veteran-home' && (
        <VeteranHome
          selectedLocation={selectedLocation}
          onNavigate={navigate}                     // → comrade-finder / veteran-profile / digital-library
          onBack={goBack}                           // → veteran-tactical-map
          onStorySelect={handleStorySelect}         // → story-detail
          onNotifications={() => navigate('notification-center')}
          onLivestream={() => navigate('livestream-room')}
        />
      )}

      {/* 3. Ghi âm ký ức — vẫn giữ screen riêng cho các luồng khác gọi vào */}
      {currentScreen === 'active-recording' && (
        <ActiveRecording
          onComplete={handleRecordingComplete}      // → veteran-home (goBack)
          onBack={goBack}
        />
      )}

      {/* 4. Tìm đồng đội */}
      {currentScreen === 'comrade-finder' && (
        <ComradeFinder onBack={goBack} />
      )}

      {/* 5. Hồ sơ CCB */}
      {currentScreen === 'veteran-profile' && (
        <VeteranProfile onBack={goBack} />
      )}

      {/* ══════════ LUỒNG EXPLORER / KHÁCH THAM QUAN ══════════ */}

      {/* 6. Bản đồ tổng quan chiến trường */}
      {currentScreen === 'battle-map-overview' && (
        <BattleMapOverview
          onLocationSelect={() => navigate('explorer-home')}
          onBack={goBack}
        />
      )}

      {/* 7. AR Camera View (màn chính Explorer) */}
      {currentScreen === 'explorer-home' && (
        <ExplorerHome
          onStorySelect={handleStorySelect}         // → story-detail
          onNavigate={navigate}                     // → battle-map-overview / object-scanner / explorer-profile / digital-library
          onArtifactSelect={handleT54Select}        // → artifact-viewer (T-54 tank)
          onSoldiersSelect={handleSoldiersSelect}   // → story-detail (soldiers)
          onBack={goBack}                           // → battle-map-overview
          onNotifications={() => navigate('notification-center')}   // → bell icon
        />
      )}

      {/* 8. Quét nhận diện AR (Scan-to-History) — dành cho Explorer */}
      {currentScreen === 'object-scanner' && (
        <ObjectScanner
          onStorySelect={handleStorySelect}       // → story-detail (bong bóng ký ức)
          onArtifactSelect={handleArtifactSelect} // → artifact-viewer (thẻ kỷ vật 3D)
          onBack={goBack}
        />
      )}

      {/* ══════════ DÙNG CHUNG ══════════ */}

      {/* 9. Chi tiết câu chuyện */}
      {currentScreen === 'story-detail' && selectedStory && (
        <StoryDetail
          story={selectedStory}
          onNavigate={navigate}                     // → virtual-tribute
          onViewArtifact={handleViewStoryArtifact}  // → artifact-viewer (từ nút "Xem kỷ vật 3D")
          onBack={goBack}
        />
      )}

      {/* 10. Dâng hương / Tri ân ảo */}
      {currentScreen === 'virtual-tribute' && (
        <VirtualTribute onBack={goBack} />
      )}

      {/* 11. Hồ sơ Explorer */}
      {currentScreen === 'explorer-profile' && (
        <ExplorerProfile onBack={goBack} />
      )}

      {/* ══════════ MỚI: SCREEN 13, 14, 15, 16, 17 ══════════ */}

      {/* 13. Thư viện Di sản số — dùng chung cho cả CCB & Explorer */}
      {currentScreen === 'digital-library' && (
        <DigitalLibrary
          onArtifactSelect={handleArtifactSelect}   // → artifact-viewer
          onStorySelect={handleStorySelect}          // → story-detail
          onBack={goBack}
          userRole={userRole}
        />
      )}

      {/* 14. Phòng trưng bày Kỷ vật 3D */}
      {currentScreen === 'artifact-viewer' && selectedArtifact && (
        <ArtifactViewer
          artifact={selectedArtifact}
          onNavigate={navigate}                     // → artifact-recording
          onStorySelect={handleStorySelect}         // → story-detail (related stories)
          onBack={goBack}
          userRole={userRole}
        />
      )}

      {/* 15. Ghi âm kỷ niệm gắn với kỷ vật */}
      {currentScreen === 'artifact-recording' && selectedArtifact && (
        <ArtifactRecording
          artifact={selectedArtifact}
          onComplete={handleArtifactRecordingComplete}  // → artifact-viewer (goBack)
          onBack={goBack}                               // → artifact-viewer
        />
      )}

      {/* 16-new. Artifact Map Placement — Ghim kỷ vật lên bản đồ địa lý */}
      {currentScreen === 'artifact-map-placement' && (
        <ArtifactMapPlacement
          onSave={() => navigate('ar-placement')}     // → ar-placement (bước tiếp theo trong flow)
          onBack={goBack}                              // → object-scanner
        />
      )}

      {/* 16. AR Placement – SLAM: Thả kỷ vật vào không gian thực */}
      {currentScreen === 'ar-placement' && (
        <ARPlacement
          onPlace={() => navigate('digital-library')}  // → digital-library (lưu vào thư viện)
          onBack={goBack}                              // → artifact-map-placement
        />
      )}

      {/* 17. Metadata & AI Auto-tagging – Đóng gói trước khi lưu */}
      {currentScreen === 'ar-tagging' && (
        <ARTagging
          onSave={() => navigate('digital-library')} // → digital-library (xem kết quả)
          onBack={goBack}                            // → ar-placement
        />
      )}

      {/* 19. Notification Center — dual mode CCB / Explorer */}
      {currentScreen === 'notification-center' && (
        <NotificationCenter
          role={userRole === 'veteran' ? 'veteran' : 'explorer'}
          onNavigate={navigate}
          onBack={goBack}
        />
      )}

      {/* 20. Livestream Room — phòng kể chuyện trực tiếp */}
      {currentScreen === 'livestream-room' && (
        <LivestreamRoom
          role={userRole === 'veteran' ? 'veteran' : 'explorer'}
          onEnd={() => navigate('digital-library')}   // → lưu video vào digital-library
          onBack={goBack}
        />
      )}

      {/* 21. Spatial Placement — Thả kỷ vật vào không gian 3D (Screen 21) */}
      {currentScreen === 'spatial-placement' && (
        <SpatialPlacement
          selectedLocation={selectedLocation}
          onConfirm={() => {                           // → artifact-recording (kỷ vật đã đặt, bắt đầu kể)
            setSelectedArtifact(SCANNED_HELMET);
            navigate('artifact-recording');
          }}
          onBack={goBack}                              // → veteran-home
        />
      )}

    </div>
  );
}

export default App;