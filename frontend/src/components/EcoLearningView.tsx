import React, { useState } from 'react';
import type { EcoBadge, CommunityMentor } from '../types';
import { 
  Sparkles, 
  Palette, 
  Cpu, 
  HeartHandshake, 
  ShoppingBag, 
  CheckCircle2, 
  Award, 
  UserCheck, 
  FileCheck2
} from 'lucide-react';

interface Props {
  badges: EcoBadge[];
  mentors: CommunityMentor[];
  onClaimBadge: (badgeId: string) => void;
}

export const EcoLearningView: React.FC<Props> = ({
  badges,
  mentors,
  onClaimBadge,
}) => {
  const [selectedBadge, setSelectedBadge] = useState<EcoBadge | null>(null);
  const [showJsonCredential, setShowJsonCredential] = useState(false);

  const getBadgeIcon = (iconName: string) => {
    switch (iconName) {
      case 'Palette':
        return <Palette className="w-6 h-6 text-amber-500" />;
      case 'Cpu':
        return <Cpu className="w-6 h-6 text-emerald-500" />;
      case 'HeartHandshake':
        return <HeartHandshake className="w-6 h-6 text-sky-500" />;
      case 'ShoppingBag':
        return <ShoppingBag className="w-6 h-6 text-purple-500" />;
      default:
        return <Sparkles className="w-6 h-6 text-blue-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-emerald-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              ผลผลิตหลักที่ 3: โมเดลนวัตกรรมระบบนิเวศการเรียนรู้ (Eco-Learning Model)
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Southern Border Eco-Learning & Micro-Credentials
            </h1>
            <p className="text-teal-100 text-sm mt-1 max-w-2xl">
              ต้นแบบระบบนิเวศการเรียนรู้เพื่อเยาวชนชายแดนใต้ ผสานภูมิปัญญาท้องถิ่น ทักษะดิจิทัล และการอยู่ร่วมกันในสังคมพหุวัฒนธรรม 
              สะสมสมรรถนะในรูปแบบเหรียญดิจิทัล (Open Badges 3.0) และเชื่อมโยงปราชญ์ชุมชน
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/20 text-xs text-center">
            <span className="text-teal-200 block font-semibold">เหรียญสมรรถนะที่ออกแล้ว</span>
            <span className="text-2xl font-black text-white">236</span>
            <span className="text-[10px] text-teal-300 block">W3C Verifiable Credentials</span>
          </div>
        </div>
      </div>

      {/* 3 Pillars of Southern Border Eco-Learning */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 mb-3">
            <Palette className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">
            เสาหลักที่ 1: ภูมิปัญญาท้องถิ่น & วิถีวัฒนธรรม
          </h3>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            เชื่อมโยงอัตลักษณ์ศิลปะบาติก หัตถกรรมจักสาน ยางพารา และวิสาหกิจฮาลาล 
            แปลงเป็นฐานการเรียนรู้ที่มีมูลค่าทางเศรษฐกิจจริง
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700 mb-3">
            <Cpu className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">
            เสาหลักที่ 2: นวัตกรดิจิทัลเพื่อการเกษตร
          </h3>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            ยกระดับทักษะ Coding, IoT Sensors, และระบบ Smart Farming ในโรงเรียน 
            เพื่อแก้ปัญหาผลผลิตการเกษตรและสิ่งแวดล้อมในพื้นที่
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-sky-100 flex items-center justify-center text-sky-700 mb-3">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">
            เสาหลักที่ 3: ทักษะชีวิต & พหุวัฒนธรรมสันติภาพ
          </h3>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            ส่งเสริมการสื่อสารข้ามวัฒนธรรม การทำงานเป็นทีม จิตสาธารณะ 
            และทักษะการดำเนินชีวิตที่เท่าทันการเปลี่ยนแปลงของโลก
          </p>
        </div>
      </div>

      {/* Main Content: Badges Gallery & Mentors Directory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Open Badges 3.0 Gallery (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <h2 className="font-bold text-slate-900">
                คลังเหรียญสมรรถนะดิจิทัล (Open Badges Gallery)
              </h2>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              มาตรฐาน W3C
            </span>
          </div>

          <p className="text-xs text-slate-500 mb-4">
            เหรียญรับรองสมรรถนะการเรียนรู้ที่นักเรียนสามารถสะสมและนำไปเทียบโอนเป็นหน่วยกิต (Credit Bank) ได้
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {badges.map((badge) => (
              <div
                key={badge.id}
                onClick={() => {
                  setSelectedBadge(badge);
                  setShowJsonCredential(false);
                }}
                className="p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:shadow-sm transition-all bg-white flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 group-hover:scale-105 transition-transform">
                      {getBadgeIcon(badge.icon)}
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500 font-mono">
                      ได้รับแล้ว {badge.earnedCount} คน
                    </span>
                  </div>

                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                    {badge.category}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">
                    {badge.name}
                  </h4>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-2">
                    {badge.criteria}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500 truncate max-w-[150px]">
                    ออกโดย: {badge.issuer}
                  </span>
                  <span className="font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform">
                    ตรวจดูใบรับรอง →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Community Wisdom Mentors Hub (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-teal-600" />
              <h2 className="font-bold text-slate-900">
                เครือข่ายปราชญ์ชุมชน (Community Mentors)
              </h2>
            </div>
            <span className="text-xs font-medium text-slate-500">
              3 จชต.
            </span>
          </div>

          <p className="text-xs text-slate-500 mb-4">
            ผู้เชี่ยวชาญภูมิปัญญาและผู้ประกอบการท้องถิ่นที่ร่วมเป็นที่ปรึกษาโครงงาน (PBL) ของโรงเรียน
          </p>

          <div className="space-y-3 flex-1">
            {mentors.map((mentor) => (
              <div
                key={mentor.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      {mentor.name}
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {mentor.community} • จ.{mentor.province}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    พร้อมเป็นพี่เลี้ยง
                  </span>
                </div>

                <div className="mt-2 text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200/80">
                  <span className="font-semibold text-slate-900">ความเชี่ยวชาญ:</span> {mentor.expertise}
                </div>

                <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500">
                  <span>ดูแลแล้ว: <strong>{mentor.activeProjects} โครงงาน</strong></span>
                  <button className="text-teal-700 hover:text-teal-900 font-bold cursor-pointer">
                    ขอจับคู่พี่เลี้ยง (Match Mentor)
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Badge Credential Verification Modal */}
      {selectedBadge && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-blue-600" />
                <span className="font-bold text-slate-900">
                  ใบรับรองสมรรถนะดิจิทัล (Verifiable Credential)
                </span>
              </div>
              <button
                onClick={() => setSelectedBadge(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="text-center py-4 bg-slate-50 rounded-xl mb-4">
              <div className="inline-flex p-3 rounded-2xl bg-white shadow-xs border border-slate-200 mb-2">
                {getBadgeIcon(selectedBadge.icon)}
              </div>
              <h3 className="font-extrabold text-slate-900 text-lg">
                {selectedBadge.name}
              </h3>
              <p className="text-xs font-mono text-slate-500 mt-1">
                {selectedBadge.code}
              </p>
            </div>

            <div className="space-y-2 text-xs text-slate-700">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">หน่วยงานผู้ออกใบรับรอง:</span>
                <span className="font-semibold text-slate-900">{selectedBadge.issuer}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">มาตรฐาน:</span>
                <span className="font-mono text-blue-600 font-semibold">1EdTech Open Badges 3.0 / W3C VC</span>
              </div>
              <div className="py-1">
                <span className="text-slate-500 block mb-1">เกณฑ์การผ่านสมรรถนะ (Criteria):</span>
                <p className="p-2.5 bg-slate-50 rounded-lg text-slate-800 leading-relaxed">
                  {selectedBadge.criteria}
                </p>
              </div>
            </div>

            {/* Toggle JSON-LD Raw Data */}
            <div className="mt-3">
              <button
                onClick={() => setShowJsonCredential(!showJsonCredential)}
                className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>{showJsonCredential ? 'ซ่อนรหัส JSON-LD' : 'ดูข้อมูลโครงสร้างดิจิทัล (W3C JSON-LD)'}</span>
              </button>

              {showJsonCredential && (
                <pre className="mt-2 p-3 bg-slate-900 text-emerald-400 text-[10px] font-mono rounded-lg overflow-x-auto max-h-36">
{JSON.stringify({
  "@context": [
    "https://www.w3.org/2018/credentials/v1",
    "https://purl.imsglobal.org/spec/ob/v3p0/context.json"
  ],
  "id": `urn:uuid:${selectedBadge.id}`,
  "type": ["VerifiableCredential", "OpenBadgeCredential"],
  "issuer": {
    "name": selectedBadge.issuer,
    "url": "https://edusandbox.southern.th"
  },
  "achievement": {
    "id": selectedBadge.code,
    "name": selectedBadge.name,
    "criteria": { "narrative": selectedBadge.criteria }
  }
}, null, 2)}
                </pre>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => setSelectedBadge(null)}
                className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>
              <button
                onClick={() => {
                  onClaimBadge(selectedBadge.id);
                  setSelectedBadge(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>จำลองการเคลมเหรียญ (Issue Badge)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
