import React, { useState, useEffect } from 'react';
import type { UserRole, OfficerUser, SupportedLanguage } from '../types';
import { 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  GraduationCap, 
  LayoutDashboard, 
  Sparkles, 
  Network, 
  FileSliders, 
  Settings, 
  FileEdit,
  LogIn,
  LogOut,
  BrainCircuit,
  BookOpen,
  Calendar,
  Clock,
  MapPin,
  Bot
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  isOnline: boolean;
  setIsOnline: (online: boolean) => void;
  offlineQueueCount: number;
  syncOfflineData: () => void;
  currentOfficer: OfficerUser | null;
  onOpenLoginModal: () => void;
  onLogout: () => void;
  onOpenManualModal: () => void;
  currentLang?: SupportedLanguage;
  onLanguageChange?: (lang: SupportedLanguage) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  role,
  setRole,
  isOnline,
  setIsOnline,
  offlineQueueCount,
  syncOfflineData,
  currentOfficer,
  onOpenLoginModal,
  onLogout,
  onOpenManualModal,
  currentLang = 'th',
  onLanguageChange,
}) => {
  // Live Date and Time State
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getFormattedDate = (date: Date) => {
    if (currentLang === 'en') {
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    }
    if (currentLang === 'msa') {
      return date.toLocaleDateString('ms-MY', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    }
    if (currentLang === 'jawi') {
      return date.toLocaleDateString('ar-SA', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    }
    // Thai (พ.ศ.)
    return date.toLocaleDateString('th-TH', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getFormattedTime = (date: Date) => {
    const timeStr = date.toLocaleTimeString('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    if (currentLang === 'en') return `${timeStr} (GMT+7)`;
    if (currentLang === 'jawi') return `${timeStr} وکتو`;
    return `${timeStr} น.`;
  };

  const navItems = [
    { 
      id: 'adaptive', 
      label: currentLang === 'jawi' ? '١. ڤمبلاجرن اداڤتيف' : currentLang === 'en' ? '1. Adaptive Learning' : currentLang === 'msa' ? '1. Pembelajaran Adaptif' : '1. Adaptive Learning', 
      icon: GraduationCap, 
      badge: 'Core School' 
    },
    { 
      id: 'dashboard', 
      label: currentLang === 'jawi' ? '٢. ڤاڤن چکه GIS' : currentLang === 'en' ? '2. Spatial GIS Dashboard' : currentLang === 'msa' ? '2. Papan Pemuka Spasial' : '2. Spatial Dashboard', 
      icon: LayoutDashboard, 
      badge: 'GIS' 
    },
    { 
      id: 'eco', 
      label: currentLang === 'jawi' ? '٣. ايکو-ليرنيڠ' : currentLang === 'en' ? '3. Eco-Learning' : currentLang === 'msa' ? '3. Ekosistem Pembelajaran' : '3. Eco-Learning', 
      icon: Sparkles, 
      badge: 'Badges' 
    },
    { 
      id: 'systemic', 
      label: currentLang === 'jawi' ? '٤. جايلوڠن سيستميق' : currentLang === 'en' ? '4. Systemic Network' : currentLang === 'msa' ? '4. Rangkaian Sistemik' : '4. Systemic Network', 
      icon: Network, 
      badge: 'Clearinghouse' 
    },
    { 
      id: 'sandbox', 
      label: currentLang === 'jawi' ? '٥. ڤوليسي سيندبوک' : currentLang === 'en' ? '5. Policy Sandbox' : currentLang === 'msa' ? '5. Kotak Pasir Dasar' : '5. Policy Sandbox', 
      icon: FileSliders, 
      badge: 'Sandbox' 
    },
    { 
      id: 'dss', 
      label: currentLang === 'jawi' ? '🏛️ ڤميکيرن DSS' : currentLang === 'en' ? '🏛️ Executive DSS' : currentLang === 'msa' ? '🏛️ DSS Eksekutif' : '🏛️ DSS ผู้บริหาร', 
      icon: BrainCircuit, 
      badge: 'Executive' 
    },
    { 
      id: 'rag', 
      label: currentLang === 'jawi' ? '🤖 AI سکوله (RAG)' : currentLang === 'en' ? '🤖 School RAG AI' : currentLang === 'msa' ? '🤖 AI Sekolah (RAG)' : '🤖 AI ประจำโรงเรียน (RAG)', 
      icon: Bot, 
      badge: 'RAG AI' 
    },
    { 
      id: 'entry',  
      label: currentLang === 'jawi' ? '📝 مماسوڤکن داتا' : currentLang === 'en' ? '📝 Data Entry' : currentLang === 'msa' ? '📝 Kemasukan Data' : '📝 ป้อนข้อมูล (Data Entry)', 
      icon: FileEdit, 
      badge: 'Officer' 
    },
    { 
      id: 'admin', 
      label: currentLang === 'jawi' ? '🛠️ ڤڠوروسن سيستم' : currentLang === 'en' ? '🛠️ Admin Console' : currentLang === 'msa' ? '🛠️ Pentadbir Sistem' : '🛠️ Admin Console', 
      icon: Settings, 
      badge: 'CRUD' 
    },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-xs">
      {/* Topmost Utility Bar: Live Date & Time + Location + System Health */}
      <div className="bg-slate-900 text-slate-300 text-[11px] py-1 border-b border-slate-800 font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          {/* Left: Live Date & Time */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="flex items-center gap-1.5 text-slate-200 font-medium">
              <Calendar className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span>{getFormattedDate(currentTime)}</span>
            </div>
            <span className="text-slate-600 hidden sm:inline">•</span>
            <div className="flex items-center gap-1.5 text-amber-300 font-mono font-bold tracking-wide">
              <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{getFormattedTime(currentTime)}</span>
            </div>
          </div>

          {/* Right: Area Context & System Status */}
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-1.5 text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                {currentLang === 'en'
                  ? 'Area: Narathiwat (30 Pilot Schools)'
                  : currentLang === 'jawi'
                  ? 'کواسن: نราธิวาส (٣٠ سکوله رينتيس)'
                  : currentLang === 'msa'
                  ? 'Kawasan: Narathiwat (30 Sekolah Rintis)'
                  : 'พื้นที่เป้าหมาย: จ.นราธิวาส (30 โรงเรียนนำร่อง)'}
              </span>
            </div>
            <span className="text-slate-700 hidden md:inline">•</span>
            <div className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-semibold text-[10px]">
                {currentLang === 'en' ? 'Live System Active' : 'ระบบออนไลน์พร้อมใช้งาน'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 via-indigo-600 to-teal-500 flex items-center justify-center text-white font-black text-xl shadow-md">
              ES
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-slate-900">
                  EDU-Sandbox
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  {currentLang === 'jawi' ? 'ولايت نราธิวาส (سيندبوک)' : currentLang === 'en' ? 'Narathiwat Sandbox' : 'จ.นราธิวาส (Sandbox)'}
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                {currentLang === 'jawi'
                  ? 'ايدو-سيندبوک نราธิวาส • سيستم ايکوسيستم اينوۏاسي ڤنديديقن باݢي کمودهن انق بواه'
                  : currentLang === 'en'
                  ? 'EDU-Sandbox Narathiwat • Area-Based Educational Innovation Ecosystem to Reduce Inequality'
                  : currentLang === 'msa'
                  ? 'Ekosistem Inovasi Pendidikan untuk Merapatkan Jurang Pembelajaran (Narathiwat)'
                  : 'ระบบนิเวศนวัตกรรมการศึกษาเพื่อลดความเหลื่อมล้ำเชิงพื้นที่ (30 โรงเรียนนำร่อง จ.นราธิวาส)'}
              </p>
            </div>
          </div>

          {/* Right Controls: Language Switcher + Offline Sim + Officer Login + Manual */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher (Thai / English / Melayu Rumi / Tulisan Jawi) */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs shadow-xs">
              <button
                onClick={() => onLanguageChange?.('th')}
                className={`px-2 py-1 rounded-lg font-bold transition-all cursor-pointer text-[11px] ${
                  currentLang === 'th' ? 'bg-white text-blue-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
                title="ภาษาไทย (Thai)"
              >
                🇹🇭 ไทย
              </button>
              <button
                onClick={() => onLanguageChange?.('en')}
                className={`px-2 py-1 rounded-lg font-bold transition-all cursor-pointer text-[11px] ${
                  currentLang === 'en' ? 'bg-white text-blue-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
                title="English"
              >
                🇬🇧 EN
              </button>
              <button
                onClick={() => onLanguageChange?.('msa')}
                className={`px-2 py-1 rounded-lg font-bold transition-all cursor-pointer text-[11px] ${
                  currentLang === 'msa' ? 'bg-white text-blue-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Bahasa Melayu (Rumi)"
              >
                🇲🇾 Rumi
              </button>
              <button
                onClick={() => onLanguageChange?.('jawi')}
                className={`px-2 py-1 rounded-lg font-bold transition-all cursor-pointer text-[11px] font-serif ${
                  currentLang === 'jawi' ? 'bg-emerald-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
                title="توليسن جاوي (Tulisan Jawi)"
              >
                ✍️ جاوي
              </button>
            </div>
            {/* Offline-First PWA Simulator */}
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium transition-all">
              <button
                onClick={() => setIsOnline(!isOnline)}
                className={`flex items-center gap-1.5 cursor-pointer px-2 py-1 rounded-md transition-colors ${
                  isOnline
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                    : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                }`}
                title="คลิกเพื่อจำลองสถานะเน็ตหลุด / ออนไลน์ (Offline PWA Simulation)"
              >
                {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                <span>{isOnline ? 'Online' : 'Offline'}</span>
              </button>

              {offlineQueueCount > 0 && (
                <button
                  onClick={syncOfflineData}
                  className="flex items-center gap-1 bg-amber-500 hover:bg-amber-600 text-white px-2 py-1 rounded-md shadow-xs animate-pulse cursor-pointer"
                  title="มีข้อมูลรอซิงค์จากเครื่องออฟไลน์"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Sync ({offlineQueueCount})</span>
                </button>
              )}
            </div>

            {/* Officer Login / Profile Badge */}
            {currentOfficer ? (
              <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-blue-50 border border-blue-200 text-xs">
                <div className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                  {currentOfficer.name[0]}
                </div>
                <div className="hidden lg:block text-left">
                  <div className="font-bold text-slate-800 text-xs leading-none flex items-center gap-1">
                    <span>{currentOfficer.name}</span>
                    {currentOfficer.schoolName && (
                      <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100/90 px-1.5 py-0.2 rounded border border-emerald-200">
                        🏫 {currentOfficer.schoolName}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-blue-700 font-medium leading-tight mt-0.5">
                    {currentOfficer.roleTitle}
                  </div>
                </div>
                <button
                  onClick={onLogout}
                  title="ออกจากระบบเจ้าหน้าที่"
                  className="p-1 rounded-md hover:bg-rose-100 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenLoginModal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>เข้าสู่ระบบเจ้าหน้าที่</span>
              </button>
            )}

            {/* User Manual Button */}
            <button
              onClick={onOpenManualModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer border border-slate-200"
              title="เปิดคู่มือการใช้งานระบบ EDU-Sandbox แต่ละบทบาท"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-600" />
              <span className="hidden sm:inline">คู่มือการใช้งาน</span>
            </button>

            {/* Role Switcher */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
              <span className="text-slate-400 pl-2 font-medium">สิทธิ์:</span>
              <select
                value={role}
                onChange={(e) => {
                  const newRole = e.target.value as UserRole;
                  setRole(newRole);
                }}
                className="bg-white text-slate-800 font-semibold px-2 py-1 rounded-lg border border-slate-200 shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 text-[11px]"
              >
                <option value="student">🎓 นักเรียน</option>
                <option value="teacher">🏫 ครู/ผู้บริหาร</option>
                <option value="policy_maker">🏛️ กศจ./นโยบาย</option>
                <option value="school_admin">⚙️ ผู้ดูแลระบบ</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="flex space-x-1 sm:space-x-4 overflow-x-auto py-2 border-t border-slate-100 scrollbar-none">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
