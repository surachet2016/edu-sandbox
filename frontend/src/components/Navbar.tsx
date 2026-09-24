import React from 'react';
import type { UserRole, OfficerUser } from '../types';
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
  BrainCircuit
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
}) => {
  const navItems = [
    { id: 'adaptive', label: '1. Adaptive Learning', icon: GraduationCap, badge: 'Core School' },
    { id: 'dashboard', label: '2. Spatial Dashboard', icon: LayoutDashboard, badge: 'GIS' },
    { id: 'eco', label: '3. Eco-Learning', icon: Sparkles, badge: 'Badges' },
    { id: 'systemic', label: '4. Systemic Network', icon: Network, badge: 'Clearinghouse' },
    { id: 'sandbox', label: '5. Policy Sandbox', icon: FileSliders, badge: 'Sandbox' },
    { id: 'dss', label: '🏛️ DSS ผู้บริหาร', icon: BrainCircuit, badge: 'Executive' },
    { id: 'entry', label: '📝 ป้อนข้อมูล (Data Entry)', icon: FileEdit, badge: 'Officer' },
    { id: 'admin', label: '🛠️ Admin Console', icon: Settings, badge: 'CRUD' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-xs">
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
                  จ.นราธิวาส (Sandbox)
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                ระบบนิเวศนวัตกรรมการศึกษาเพื่อลดความเหลื่อมล้ำเชิงพื้นที่ (ปัตตานี/ยะลารอการเข้าร่วม)
              </p>
            </div>
          </div>

          {/* Right Controls: Offline Sim + Role Switcher + Officer Login */}
          <div className="flex items-center gap-2 sm:gap-3">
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
                  <div className="font-bold text-slate-800 text-xs leading-none">
                    {currentOfficer.name}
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
