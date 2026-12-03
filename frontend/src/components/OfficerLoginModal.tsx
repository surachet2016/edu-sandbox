import React, { useState, useMemo } from 'react';
import type { OfficerUser } from '../types';
import { mockOfficers } from '../mock/officers';
import { 
  X, 
  Lock, 
  User, 
  KeyRound, 
  ShieldCheck, 
  Sparkles, 
  Search
} from 'lucide-react';

interface OfficerLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (officer: OfficerUser) => void;
}

type FilterType = 'all' | 'spm' | 'spp' | 'opec' | 'research';

export const OfficerLoginModal: React.FC<OfficerLoginModalProps> = ({
  isOpen,
  onClose,
  onLogin,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('all');

  // Filtered officers list based on tab and search keyword
  const filteredOfficers = useMemo(() => {
    return mockOfficers.filter((officer) => {
      // 1. Affiliation Filter
      if (selectedFilter !== 'all') {
        if (officer.affiliationGroup !== selectedFilter) return false;
      }

      // 2. Search Keyword Filter
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchName = officer.name.toLowerCase().includes(q);
        const matchSchool = (officer.schoolName || '').toLowerCase().includes(q);
        const matchOrg = officer.organization.toLowerCase().includes(q);
        const matchRole = officer.roleTitle.toLowerCase().includes(q);
        const matchUser = officer.username.toLowerCase().includes(q);
        return matchName || matchSchool || matchOrg || matchRole || matchUser;
      }

      return true;
    });
  }, [selectedFilter, searchQuery]);

  // Counts for filter pills
  const counts = useMemo(() => {
    return {
      all: mockOfficers.length,
      spm: mockOfficers.filter((o) => o.affiliationGroup === 'spm' && o.schoolName).length,
      spp: mockOfficers.filter((o) => o.affiliationGroup === 'spp' && o.schoolName).length,
      opec: mockOfficers.filter((o) => o.affiliationGroup === 'opec' && o.schoolName).length,
      research: mockOfficers.filter((o) => o.affiliationGroup === 'research' || !o.schoolName).length,
    };
  }, []);

  if (!isOpen) return null;

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setErrorMsg('กรุณากรอกชื่อผู้ใช้งาน หรือคลิกเลือกบัญชีด่วนด้านบน');
      return;
    }

    const matched = mockOfficers.find(
      (o) => o.username.toLowerCase() === username.trim().toLowerCase()
    );

    if (matched) {
      onLogin(matched);
      onClose();
    } else {
      // Default to custom research officer with entered username
      const customOfficer: OfficerUser = {
        id: `off-${Date.now()}`,
        username: username.trim(),
        name: `เจ้าหน้าที่ (${username.trim()})`,
        role: 'research_lead',
        roleTitle: 'เจ้าหน้าที่บันทึกข้อมูลวิจัย',
        organization: 'เครือข่ายวิจัย มหาวิทยาลัยนราธิวาสราชนครินทร์',
        email: `${username.trim()}@sandbox.in.th`,
      };
      onLogin(customOfficer);
      onClose();
    }
  };

  const handleQuickLogin = (officer: OfficerUser) => {
    onLogin(officer);
    onClose();
  };

  const getBadgeStyle = (affiliation?: string) => {
    switch (affiliation) {
      case 'spm':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'spp':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'opec':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'research':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getAffiliationLabel = (affiliation?: string) => {
    switch (affiliation) {
      case 'spm':
        return 'สพม. มัธยมศึกษา';
      case 'spp':
        return 'สพป. ประถมศึกษา';
      case 'opec':
        return 'สช. เอกชนสอนศาสนา';
      case 'research':
        return 'มนร. / เขตพื้นที่';
      default:
        return 'หน่วยงานราชการ';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 px-6 py-4 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
              <Lock className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-white">เข้าสู่ระบบเจ้าหน้าที่ (Officer Login)</h3>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                  ครอบคลุมครบ 30 โรงเรียน
                </span>
              </div>
              <p className="text-xs text-blue-200">
                เลือกล็อกอินด้วยบัญชีโรงเรียนหรือกรอก Username เพื่อเข้าใช้งานระบบ EDU-Sandbox จ.นราธิวาส
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <Lock className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Quick Login Section with Search & Tabs */}
          <div className="bg-slate-50/70 rounded-2xl border border-slate-200 p-4 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="text-xs font-bold text-slate-800 uppercase tracking-tight">
                  คลิกเลือกบัญชีโรงเรียนเพื่อเข้าสู่ระบบทันที (Quick Login)
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                  {filteredOfficers.length} รายการ
                </span>
              </div>

              {/* Search Box */}
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาชื่อโรงเรียน หรือชื่อผู้บริหาร..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Affiliation Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <button
                onClick={() => setSelectedFilter('all')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                  selectedFilter === 'all'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                🏫 ทั้งหมด ({counts.all})
              </button>
              <button
                onClick={() => setSelectedFilter('spm')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                  selectedFilter === 'spm'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                🏢 สพม. มัธยม ({counts.spm} โรง)
              </button>
              <button
                onClick={() => setSelectedFilter('spp')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                  selectedFilter === 'spp'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                🎒 สพป. ประถม ({counts.spp} โรง)
              </button>
              <button
                onClick={() => setSelectedFilter('opec')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                  selectedFilter === 'opec'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                🕌 สช. เอกชน ({counts.opec} โรง)
              </button>
              <button
                onClick={() => setSelectedFilter('research')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                  selectedFilter === 'research'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                🎓 วิจัย & นโยบาย ({counts.research})
              </button>
            </div>

            {/* 2-Column Responsive Card Grid (Scrollable) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[330px] overflow-y-auto pr-1">
              {filteredOfficers.length > 0 ? (
                filteredOfficers.map((officer) => (
                  <button
                    key={officer.id}
                    onClick={() => handleQuickLogin(officer)}
                    className="text-left p-3 rounded-xl border border-slate-200 bg-white hover:border-blue-500 hover:bg-blue-50/40 hover:shadow-sm transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1 mb-1">
                        <span className="font-bold text-xs text-slate-900 group-hover:text-blue-700 leading-snug">
                          {officer.name}
                        </span>
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md border shrink-0 ${getBadgeStyle(officer.affiliationGroup)}`}>
                          {getAffiliationLabel(officer.affiliationGroup)}
                        </span>
                      </div>
                      <p className="text-[11px] text-blue-600 font-medium">
                        {officer.roleTitle}
                      </p>
                    </div>

                    <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 font-semibold truncate max-w-[200px]" title={officer.schoolName || officer.organization}>
                        {officer.schoolName ? `🏫 ${officer.schoolName}` : `🏢 ${officer.organization}`}
                      </span>
                      <span className="text-[10px] font-bold text-blue-600 group-hover:underline shrink-0">
                        คลิกเพื่อล็อกอิน →
                      </span>
                    </div>
                  </button>
                ))
              ) : (
                <div className="col-span-2 py-8 text-center text-xs text-slate-500 bg-white rounded-xl border border-dashed border-slate-200">
                  ไม่พบโรงเรียนหรือบัญชีที่ตรงกับคำค้นหา "{searchQuery}"
                </div>
              )}
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-slate-400 font-medium">หรือกรอก Username / Password ด้วยตนเอง</span>
            </div>
          </div>

          {/* Manual Username / Password Form */}
          <form onSubmit={handleManualSubmit} className="space-y-3 bg-white p-4 rounded-xl border border-slate-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ชื่อผู้ใช้งาน (Username / Email)
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="เช่น sanya.s, apiwan.y หรือ opec.nara"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  รหัสผ่าน (Password)
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="•••••••• (จำลองการยืนยันรหัสผ่าน)"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>ยืนยันตัวตนระดับราชการ (Government SSO Authenticated)</span>
              </div>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-200 transition-all cursor-pointer"
              >
                เข้าสู่ระบบ
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
