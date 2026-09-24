import React, { useState } from 'react';
import type { OfficerUser } from '../types';
import { mockOfficers } from '../mock/officers';
import { X, Lock, User, KeyRound, ShieldCheck, Sparkles } from 'lucide-react';

interface OfficerLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (officer: OfficerUser) => void;
}

export const OfficerLoginModal: React.FC<OfficerLoginModalProps> = ({
  isOpen,
  onClose,
  onLogin,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setErrorMsg('กรุณากรอกชื่อผู้ใช้งาน หรือเลือกบัญชีด่วนด้านล่าง');
      return;
    }

    const matched = mockOfficers.find(
      (o) => o.username.toLowerCase() === username.trim().toLowerCase()
    );

    if (matched) {
      onLogin(matched);
      onClose();
    } else {
      // Default to research officer with entered username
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden animate-in zoom-in-95">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
              <Lock className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-white">เข้าสู่ระบบเจ้าหน้าที่ (Officer Login)</h3>
              <p className="text-xs text-blue-200">
                ระบบบันทึกและจัดการข้อมูลนวัตกรรมการศึกษา จ.นราธิวาส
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

        <div className="p-6 space-y-6">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <Lock className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Quick 1-Click Login List */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                คลิกเลือกบัญชีเพื่อเข้าสู่ระบบทันที (Quick Login)
              </span>
              <span className="text-[11px] text-slate-400">อ้างอิงข้อมูลจริงจากโครงการวิจัย</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {mockOfficers.map((officer) => (
                <button
                  key={officer.id}
                  onClick={() => handleQuickLogin(officer)}
                  className="text-left p-3 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 transition-all cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className="font-bold text-xs text-slate-800 group-hover:text-blue-700">
                      {officer.name}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold group-hover:bg-blue-100 group-hover:text-blue-700 shrink-0">
                      เข้าสู่ระบบ
                    </span>
                  </div>
                  <p className="text-[11px] text-blue-600 font-medium mt-0.5">
                    {officer.roleTitle}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate mt-0.5">
                    {officer.schoolName ? officer.schoolName : officer.organization}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-slate-400 font-medium">หรือกรอกชื่อผู้ใช้งาน</span>
            </div>
          </div>

          {/* Manual Username / Password Form */}
          <form onSubmit={handleManualSubmit} className="space-y-3.5">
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
                  placeholder="เช่น sumalee.k หรือ sanya.s"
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
                  placeholder="•••••••• (กรอกเพื่อจำลองการเข้ารหัสปลอดภัย)"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>ยืนยันตัวตนระดับราชการ (SSO)</span>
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
