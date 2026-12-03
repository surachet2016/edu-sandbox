import React, { useState } from 'react';
import type { UserRole } from '../types';
import { 
  X, 
  BookOpen, 
  Search, 
  GraduationCap, 
  Users, 
  School, 
  Landmark, 
  ShieldCheck, 
  WifiOff, 
  Sparkles, 
  CheckCircle2, 
  Layers, 
  ArrowRight,
  FileText
} from 'lucide-react';

interface UserManualModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTab: (tabId: string) => void;
  onSwitchRole: (role: UserRole) => void;
}

type ManualSection = 'overview' | 'student' | 'teacher' | 'director' | 'policy' | 'admin' | 'offline_faq';

export const UserManualModal: React.FC<UserManualModalProps> = ({
  isOpen,
  onClose,
  onSelectTab,
  onSwitchRole,
}) => {
  const [activeSection, setActiveSection] = useState<ManualSection>('overview');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const sections: { id: ManualSection; label: string; icon: React.ElementType; badge: string; role?: UserRole }[] = [
    { id: 'overview', label: '1. ภาพรวมระบบ (Overview)', icon: Layers, badge: '5 ผลผลิตหลัก' },
    { id: 'student', label: '2. คู่มือ: นักเรียน (Student)', icon: GraduationCap, badge: 'ผู้เรียน', role: 'student' },
    { id: 'teacher', label: '3. คู่มือ: ครูผู้สอน (Teacher)', icon: Users, badge: 'ครู/ประสานงาน', role: 'teacher' },
    { id: 'director', label: '4. คู่มือ: ผู้บริหารโรงเรียน (Director)', icon: School, badge: 'สถานศึกษา', role: 'school_admin' },
    { id: 'policy', label: '5. คู่มือ: ผู้กำหนดนโยบาย (Policy Maker)', icon: Landmark, badge: 'ผู้ว่าฯ/ศธจ./กสศ.', role: 'policy_maker' },
    { id: 'admin', label: '6. คู่มือ: ผู้ดูแลระบบ (Admin)', icon: ShieldCheck, badge: 'System Admin' },
    { id: 'offline_faq', label: '7. โหมดออฟไลน์ & คำถามพบบ่อย (FAQ)', icon: WifiOff, badge: 'PWA & แก้ปัญหา' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-blue-700 via-indigo-700 to-teal-700 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center backdrop-blur-md border border-white/20">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">
                  คู่มือการใช้งานระบบ EDU-Sandbox
                </h2>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/20 text-white">
                  v2.1 (30 โรงเรียน จ.นราธิวาส)
                </span>
              </div>
              <p className="text-xs text-blue-100">
                คู่มือแนะนำขั้นตอนการใช้งานตามบทบาท (Role-based User Guide) และการจัดการเรียนรู้เชิงพื้นที่
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="ปิดหน้าต่าง"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search Bar Subheader */}
        <div className="px-6 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="ค้นหาฟังก์ชัน เช่น EWS, ออฟไลน์, เหรียญ Badges, 30%, Excel..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="text-xs text-slate-500 hidden sm:flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
            <span>สถานะระบบ: ใช้งานได้ทั้งออนไลน์และออฟไลน์ (Offline-First)</span>
          </div>
        </div>

        {/* Modal Body: Sidebar + Main Content */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* Left Navigation Menu */}
          <aside className="w-full md:w-72 bg-slate-50 border-r border-slate-200 p-3 overflow-y-auto shrink-0 flex md:flex-col gap-1.5 scrollbar-thin">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1 hidden md:block">
              เลือกบทบาทผู้ใช้งาน (User Roles)
            </div>
            {sections.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => setActiveSection(sec.id)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left whitespace-nowrap md:whitespace-normal ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-200/70 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                    <span className="truncate">{sec.label}</span>
                  </div>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-md hidden lg:inline font-normal ${
                    isActive ? 'bg-blue-500 text-white' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {sec.badge}
                  </span>
                </button>
              );
            })}

            <div className="mt-auto pt-4 border-t border-slate-200 hidden md:block">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-900 text-[11px] leading-relaxed">
                <p className="font-bold flex items-center gap-1 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  สิทธิ์ข้อมูล PDPA
                </p>
                ข้อมูลเยาวชนในระบบมีการ Masking นามสกุล และเข้ารหัสตามระเบียบ พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล
              </div>
            </div>
          </aside>

          {/* Right Content Area */}
          <main className="flex-1 p-4 sm:p-6 overflow-y-auto bg-white text-slate-800 leading-relaxed scrollbar-thin">

            {/* SECTION 1: ภาพรวมระบบ */}
            {activeSection === 'overview' && (
              <div className="space-y-6 animate-in fade-in">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <Layers className="w-6 h-6 text-blue-600" />
                    ภาพรวมระบบ EDU-Sandbox (Southern Border Provinces)
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    ระบบนิเวศนวัตกรรม แพลตฟอร์ม และเทคโนโลยีเพื่อลดความเหลื่อมล้ำทางการศึกษา (พื้นที่นวัตกรรมการศึกษา จังหวัดนราธิวาส)
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/50">
                    <div className="font-bold text-blue-900 text-sm mb-1">1. Adaptive Learning</div>
                    <p className="text-xs text-slate-600">แพลตฟอร์มการเรียนรู้รายบุคคล 4 มิติ สองภาษา (ไทย-มลายูถิ่น) พร้อมกิ่งสอนเสริมอัตโนมัติ</p>
                    <button 
                      onClick={() => { onSelectTab('adaptive'); onClose(); }}
                      className="mt-2 text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1 cursor-pointer"
                    >
                      เปิดแท็บนี้ <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/50">
                    <div className="font-bold text-indigo-900 text-sm mb-1">2. Spatial GIS & EWS</div>
                    <p className="text-xs text-slate-600">แผนที่ดาวเทียม 30 โรงเรียน 11 อำเภอ พร้อมระบบเตือนภัยเด็กเสี่ยงหลุดจากระบบล่วงหน้า</p>
                    <button 
                      onClick={() => { onSelectTab('dashboard'); onClose(); }}
                      className="mt-2 text-xs font-bold text-indigo-700 hover:text-indigo-900 flex items-center gap-1 cursor-pointer"
                    >
                      เปิดแท็บนี้ <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/50">
                    <div className="font-bold text-emerald-900 text-sm mb-1">3. Eco-Learning Badges</div>
                    <p className="text-xs text-slate-600">คลังเหรียญรับรองสมรรถนะดิจิทัลมาตรฐาน W3C Open Badges 3.0 และเครือข่ายปราชญ์ชุมชน</p>
                    <button 
                      onClick={() => { onSelectTab('eco'); onClose(); }}
                      className="mt-2 text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 cursor-pointer"
                    >
                      เปิดแท็บนี้ <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/50">
                    <div className="font-bold text-amber-900 text-sm mb-1">4. Clearinghouse Network</div>
                    <p className="text-xs text-slate-600">ศูนย์แลกเปลี่ยนทรัพยากร: ครูหมุนเวียน Coding/AI, ห้องแล็บวิทยาศาสตร์, และรถโมบายล์แล็บดิจิทัล</p>
                    <button 
                      onClick={() => { onSelectTab('systemic'); onClose(); }}
                      className="mt-2 text-xs font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1 cursor-pointer"
                    >
                      เปิดแท็บนี้ <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="p-3.5 rounded-xl border border-purple-200 bg-purple-50/50">
                    <div className="font-bold text-purple-900 text-sm mb-1">5. Policy Sandbox Waiver</div>
                    <p className="text-xs text-slate-600">กลไกผ่อนปรนเวลาเรียน 30% เทียบโอนทักษะวิถีชุมชน และระบบสร้างรายงานสรุปนโยบายอัตโนมัติ</p>
                    <button 
                      onClick={() => { onSelectTab('sandbox'); onClose(); }}
                      className="mt-2 text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1 cursor-pointer"
                    >
                      เปิดแท็บนี้ <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50/50">
                    <div className="font-bold text-rose-900 text-sm mb-1">🏛️ DSS ผู้บริหารระดับสูง</div>
                    <p className="text-xs text-slate-600">ดัชนีนิเวศ 12 มิติ, ติดตามเยาวชน 800 คนระยะยาว (Hope Index), และจำลองงบประมาณนโยบาย</p>
                    <button 
                      onClick={() => { onSelectTab('dss'); onClose(); }}
                      className="mt-2 text-xs font-bold text-rose-700 hover:text-rose-900 flex items-center gap-1 cursor-pointer"
                    >
                      เปิดแท็บนี้ <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h4 className="font-bold text-sm text-slate-800 mb-2 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ข้อมูลสถานศึกษาในระบบปัจจุบัน: 30 โรงเรียน (Active 100%)
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    ระบบประกอบด้วยสถานศึกษา 30 แห่งใน จ.นราธิวาส (สช. เอกชน 13 แห่ง, สพม. มัธยม 6 แห่ง, สพป. ประถม เขต 1-3 รวม 11 แห่ง) ครอบคลุม 11 อำเภอ โดยมีการอัปเดตสถานศึกษาเข้าร่วมโครงการเพิ่มเติมและนำโรงเรียนที่ขอถอนตัวออกจากระบบแล้วเพื่อความแม่นยำทางสถิติ
                  </p>
                </div>
              </div>
            )}

            {/* SECTION 2: นักเรียน (Student) */}
            {activeSection === 'student' && (
              <div className="space-y-6 animate-in fade-in">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <GraduationCap className="w-6 h-6 text-blue-600" />
                      คู่มือการใช้งานสำหรับ: นักเรียน (Student)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      เรียนรู้ตามจังหวะตนเอง (Self-Paced) ด้วยบทเรียนสองภาษา และสะสมเหรียญดิจิทัลสร้างพอร์ตโฟลิโอ
                    </p>
                  </div>
                  <button
                    onClick={() => onSwitchRole('student')}
                    className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs border border-blue-200 cursor-pointer"
                  >
                    สลับบทบาทเป็นนักเรียน
                  </button>
                </div>

                <div className="space-y-4 text-xs text-slate-700">
                  <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-200">
                    <div className="font-bold text-blue-900 text-sm mb-1">ขั้นตอนที่ 1: เข้าสู่ผังการเรียนรู้ (Adaptive Learning)</div>
                    <p>1. ไปที่แท็บ <strong>"1. Adaptive Learning"</strong></p>
                    <p>2. หน้าจอจะแสดงผังโหนดความรู้ 4 มิติ: วิชาการ (ฟ้า), นวัตกรรมอาชีพ (เขียว), ทักษะชีวิต (ส้ม), วิถีวัฒนธรรม (ม่วง)</p>
                    <p>3. คลิกเลือกโหนดที่มีสถานะ <em>"พร้อมเรียน"</em> หรือ <em>"กำลังเรียน"</em></p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-bold text-slate-900 text-sm mb-1">ขั้นตอนที่ 2: การสลับภาษา (ไทย / Bahasa Melayu) และเสียงบรรยาย</div>
                    <p>• ในแต่ละบทเรียน สามารถกดปุ่มสลับภาษา <strong>"ไทย"</strong> หรือ <strong>"Bahasa Melayu (มลายูถิ่น)"</strong> ได้ทันที</p>
                    <p>• คลิกปุ่มรูปลำโพง 🔊 เพื่อเปิดฟังเสียงอ่านประกอบคำอธิบาย เหมาะสำหรับการฝึกทักษะการฟังและการอ่าน</p>
                    <p>• ศึกษาเนื้อหาผ่านสื่อมัลติมีเดีย: Micro-unit (อ่านสั้น), วิดีโอคลิปการทดลอง, หรือ E-Book ภาพประกอบ</p>
                  </div>

                  <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200">
                    <div className="font-bold text-amber-900 text-sm mb-1">ขั้นตอนที่ 3: ระบบสอนเสริมอัตโนมัติ (Remedial Clinic)</div>
                    <p>• หากทำแบบทดสอบไม่ผ่านเกณฑ์ ระบบ<strong>จะไม่ปรับตกซ้ำชั้น</strong> แต่จะแตกกิ่ง <em>"คลินิกสอนเสริม (Remedial Branch)"</em> ขึ้นมาให้โดยอัตโนมัติ</p>
                    <p>• มีการปรับลดระดับความซับซ้อนและเพิ่มภาพจำลอง เพื่อให้เข้าใจพื้นฐานก่อนกลับไปทำโจทย์หลัก</p>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200">
                    <div className="font-bold text-emerald-900 text-sm mb-1">ขั้นตอนที่ 4: การขอรับเหรียญดิจิทัล (Open Badges 3.0)</div>
                    <p>1. ไปที่แท็บ <strong>"3. Eco-Learning"</strong></p>
                    <p>2. เลือกดูเหรียญสมรรถนะ เช่น <em>เหรียญช่างศิลป์ผ้าบาติกตากใบ</em> หรือ <em>นวัตกร Smart Farm</em></p>
                    <p>3. เมื่อสร้างชิ้นงานสิ่งประดิษฐ์เสร็จสิ้น กดส่งผลงานเพื่อขอรับการประเมินจากครูและปราชญ์ชุมชน</p>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 3: ครูผู้สอน (Teacher) */}
            {activeSection === 'teacher' && (
              <div className="space-y-6 animate-in fade-in">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <Users className="w-6 h-6 text-blue-600" />
                      คู่มือการใช้งานสำหรับ: ครูผู้สอนและผู้ประสานงาน (Teacher)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      คัดกรองเด็กกลุ่มเสี่ยง (EWS), อนุมัติเหรียญสมรรถนะ, และจองทรัพยากรหมุนเวียนข้ามโรงเรียน
                    </p>
                  </div>
                  <button
                    onClick={() => onSwitchRole('teacher')}
                    className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs border border-blue-200 cursor-pointer"
                  >
                    สลับบทบาทเป็นครู
                  </button>
                </div>

                <div className="space-y-4 text-xs text-slate-700">
                  <div className="p-4 rounded-xl bg-rose-50/50 border border-rose-200">
                    <div className="font-bold text-rose-900 text-sm mb-1">1. เฝ้าระวังเด็กเสี่ยงหลุดจากระบบ (Early Warning System - EWS)</div>
                    <p>• ตรวจสอบแถบ <strong>"2. Spatial Dashboard"</strong> หรือ <strong>"🏛️ DSS ผู้บริหาร"</strong></p>
                    <p>• ดูกล่องความเสี่ยง: 🔴 <strong>ความเสี่ยงสูง (High)</strong> คือกลุ่มที่ขาดเรียนบ่อย หรือมีปัญหาทางเศรษฐกิจ/การเดินทาง</p>
                    <p>• กดปุ่ม <em>"ส่งต่อความช่วยเหลือ (Intervene)"</em> เพื่อส่งข้อมูลประสานขอทุน กสศ. หรือรถรับส่งนักเรียน</p>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200">
                    <div className="font-bold text-emerald-900 text-sm mb-1">2. ตรวจสอบชิ้นงานและอนุมัติเหรียญ Open Badges</div>
                    <p>• ไปที่แท็บ <strong>"3. Eco-Learning"</strong> แล้วเลื่อนไปที่คลังเหรียญ</p>
                    <p>• ตรวจหลักฐานภาพถ่ายชิ้นงานหรือรหัสผลงานของผู้เรียน</p>
                    <p>• กด <em>"อนุมัติเหรียญ (Issue Badge)"</em> เพื่อบันทึกประวัติสมรรถนะลง Digital Wallet ของนักเรียน</p>
                  </div>

                  <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200">
                    <div className="font-bold text-amber-900 text-sm mb-1">3. จองใช้ทรัพยากรหมุนเวียน (Shared Clearinghouse)</div>
                    <p>• ไปที่แท็บ <strong>"4. Systemic Network"</strong></p>
                    <p>• เลือกดูรายการทรัพยากรที่เปิดให้ยืมใช้ เช่น ครูหมุนเวียน Coding, แล็บวิทยาศาสตร์, หรือรถโมบายล์แล็บ มนร.</p>
                    <p>• คลิกปุ่ม <em>"ขอรับการสนับสนุน (Book Resource)"</em> ระบุวันที่และจำนวนนักเรียน</p>
                  </div>

                  <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-200">
                    <div className="font-bold text-blue-900 text-sm mb-1">4. การป้อนข้อมูลและนำเข้าไฟล์ชุดใหญ่ (Data Exchange Dropzone)</div>
                    <p>• คลิกปุ่ม <strong>"เข้าสู่ระบบเจ้าหน้าที่ (Officer Login)"</strong> มุมขวาบน เพื่อปลดล็อกแท็บ <strong>"📝 ป้อนข้อมูล"</strong></p>
                    <p>• ลากไฟล์ Excel (`.xlsx`) หรือ `.csv` ลงในกล่อง <strong>Data Exchange Dropzone</strong></p>
                    <p>• ระบบจะตรวจสอบหัวคอลัมน์ให้อัตโนมัติและแสดงตัวอย่างก่อนกดบันทึกจริง</p>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 4: ผู้บริหารสถานศึกษา (School Director) */}
            {activeSection === 'director' && (
              <div className="space-y-6 animate-in fade-in">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <School className="w-6 h-6 text-blue-600" />
                      คู่มือการใช้งานสำหรับ: ผู้บริหารสถานศึกษา (School Director)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      กำกับมาตรการพื้นที่นวัตกรรม, บริหารหลักสูตรยืดหยุ่น 30%, และสร้างเครือข่ายแบ่งปันทรัพยากร
                    </p>
                  </div>
                  <button
                    onClick={() => onSwitchRole('school_admin')}
                    className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs border border-blue-200 cursor-pointer"
                  >
                    สลับบทบาทเป็นผู้บริหาร
                  </button>
                </div>

                <div className="space-y-4 text-xs text-slate-700">
                  <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-200">
                    <div className="font-bold text-indigo-900 text-sm mb-1">1. ติดตามสถานะโรงเรียนบนแดชบอร์ดเชิงพื้นที่</div>
                    <p>• ไปที่แท็บ <strong>"2. Spatial Dashboard"</strong> คลิกเลือกชื่อโรงเรียนของท่านจาก 30 สถานศึกษา</p>
                    <p>• ตรวจสอบค่าชี้วัดสำคัญ: อัตราเสี่ยงหลุดจากระบบ (Dropout Risk Rate) และคะแนนสมรรถนะเฉลี่ย (Mastery Avg)</p>
                    <p>• เปรียบเทียบผลสัมฤทธิ์กับค่าเฉลี่ยของอำเภอและจังหวัด</p>
                  </div>

                  <div className="p-4 rounded-xl bg-purple-50/50 border border-purple-200">
                    <div className="font-bold text-purple-900 text-sm mb-1">2. กำกับมาตรการผ่อนปรนเวลาเรียน 30% (Policy Sandbox Waiver)</div>
                    <p>• ไปที่แท็บ <strong>"5. Policy Sandbox"</strong></p>
                    <p>• ตรวจสอบความก้าวหน้าของมาตรการ <em>Block Course และเทียบโอนหน่วยกิต 30%</em> จากโครงงานชุมชน</p>
                    <p>• ดูสถิติเปรียบเทียบผลลัพธ์ระหว่างกลุ่มทดลอง (Treatment) และกลุ่มควบคุม (Control)</p>
                  </div>

                  <div className="p-4 rounded-xl bg-teal-50/50 border border-teal-200">
                    <div className="font-bold text-teal-900 text-sm mb-1">3. เปิดแบ่งปันทรัพยากรของโรงเรียนสู่ชุมชน (Clearinghouse)</div>
                    <p>• ไปที่แท็บ <strong>"4. Systemic Network"</strong></p>
                    <p>• ลงทะเบียนสิ่งอำนวยความสะดวกหรือบุคลากรที่โรงเรียนพร้อมสนับสนุน เช่น ห้องปฏิบัติการดิจิทัล, ครูวิทยากร เพื่อสร้างความร่วมมือแบบ Hub & Spoke</p>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 5: ผู้กำหนดนโยบาย (Policy Maker) */}
            {activeSection === 'policy' && (
              <div className="space-y-6 animate-in fade-in">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <Landmark className="w-6 h-6 text-blue-600" />
                      คู่มือการใช้งานสำหรับ: ผู้กำหนดนโยบายและผู้บริหารระดับจังหวัด (Policy Maker)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      ขับเคลื่อนนโยบายบนฐานข้อมูลเชิงประจักษ์ (Evidence-based Policy) สรุปภาพรวม 11 อำเภอ และจำลองงบประมาณ
                    </p>
                  </div>
                  <button
                    onClick={() => onSwitchRole('policy_maker')}
                    className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs border border-blue-200 cursor-pointer"
                  >
                    สลับบทบาทเป็นผู้กำหนดนโยบาย
                  </button>
                </div>

                <div className="space-y-4 text-xs text-slate-700">
                  <div className="p-4 rounded-xl bg-rose-50/50 border border-rose-200">
                    <div className="font-bold text-rose-900 text-sm mb-1">1. ระบบนิเวศการเรียนรู้ 12 มิติ (12 Dimensions Spider Radar)</div>
                    <p>• ไปที่แท็บ <strong>"🏛️ DSS ผู้บริหาร"</strong></p>
                    <p>• วิเคราะห์ดัชนีชี้วัด 12 ด้านสำคัญของ จ.นราธิวาส เช่น มิติภูมิศาสตร์และภัยพิบัติ, มิติประวัติศาสตร์เมือง, มิติศาสนาพหุวัฒนธรรม</p>
                    <p>• ตรวจจับมิติที่อยู่ในระดับวิกฤติเพื่อจัดสรรงบประมาณเยียวยาได้ตรงจุด</p>
                  </div>

                  <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-200">
                    <div className="font-bold text-indigo-900 text-sm mb-1">2. การติดตามกลุ่มเยาวชน 800 คนระยะยาว (Longitudinal Cohort Tracker)</div>
                    <p>• ตรวจสอบระดับดัชนีความหวัง (Hope Index) ก่อนและหลังเข้าร่วมโครงการ</p>
                    <p>• ติดตามเส้นทางชีวิต (Life Pathway) การเข้าสู่สายอาชีพ วิสาหกิจชุมชน หรืออุดมศึกษา</p>
                  </div>

                  <div className="p-4 rounded-xl bg-purple-50/50 border border-purple-200">
                    <div className="font-bold text-purple-900 text-sm mb-1">3. แบบจำลองสถานการณ์นโยบายและงบประมาณ (What-If Policy Simulator)</div>
                    <p>• ทดลองปรับเลื่อนสไลเดอร์งบประมาณสนับสนุน (เช่น งบทุนอาหารกลางวัน, รถรับส่ง, สื่อสองภาษา)</p>
                    <p>• ระบบจะประมวลผลคาดการณ์เปอร์เซ็นต์การลดลงของเด็กหลุดจากระบบ (Projected Dropout Reduction) ทันที</p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-bold text-slate-900 text-sm mb-1">4. สร้างสมุดข้อเสนอแนะเชิงนโยบายอัตโนมัติ (Automated Policy Brief)</div>
                    <p>• ไปที่แท็บ <strong>"5. Policy Sandbox"</strong></p>
                    <p>• คลิกดาวน์โหลดรายงานสรุปข้อเสนอแนะเชิงนโยบายเพื่อนำเข้าประชุม กศจ., ศอ.บต., หรือ กสศ.</p>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 6: ผู้ดูแลระบบ (Admin) */}
            {activeSection === 'admin' && (
              <div className="space-y-6 animate-in fade-in">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <ShieldCheck className="w-6 h-6 text-blue-600" />
                      คู่มือการใช้งานสำหรับ: ผู้ดูแลระบบ (System Administrator)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      บริหารจัดการฐานข้อมูลสถานศึกษา 30 แห่ง, โหนดสมรรถนะ, สิทธิ์การใช้งาน (RBAC) และความปลอดภัย
                    </p>
                  </div>
                  <button
                    onClick={() => { onSelectTab('admin'); onClose(); }}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-semibold text-xs shadow-xs cursor-pointer"
                  >
                    ไปที่ Admin Console ทันที
                  </button>
                </div>

                <div className="space-y-4 text-xs text-slate-700">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-bold text-slate-900 text-sm mb-1">ฟังก์ชันใน Admin Console (7 โมดูลควบคุม)</div>
                    <ul className="list-disc pl-5 space-y-1.5 mt-2">
                      <li><strong>1. จัดการโรงเรียน:</strong> เพิ่ม/แก้ไขพิกัด ละติจูด-ลองจิจูด, สังกัด, และข้อมูลผู้บริหาร (ปัจจุบันมี 30 โรงเรียน Active)</li>
                      <li><strong>2. จัดการโหนดสมรรถนะ:</strong> เพิ่มข้อความสองภาษา, ตั้งค่าเงื่อนไข Prerequisite ของ Knowledge Graph</li>
                      <li><strong>3. จัดการทรัพยากร:</strong> อนุมัติรายการในศูนย์แลกเปลี่ยน Clearinghouse</li>
                      <li><strong>4. จัดการเหรียญ Badges:</strong> กำหนดหลักเกณฑ์การประเมินตามมาตรฐาน W3C Open Badges</li>
                      <li><strong>5. มาตรการ Sandbox:</strong> บันทึกประวัติการผ่อนปรนระเบียบราชการ</li>
                      <li><strong>6. ฐานข้อมูลความเสี่ยง EWS:</strong> ตรวจสอบประวัติการส่งต่อความช่วยเหลือรายบุคคล</li>
                      <li><strong>7. สิทธิ์ผู้ใช้งาน (RBAC):</strong> กำหนดบทบาทและสิทธิ์การเข้าถึงเมนูต่างๆ</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 7: ออฟไลน์ & FAQ */}
            {activeSection === 'offline_faq' && (
              <div className="space-y-6 animate-in fade-in">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <WifiOff className="w-6 h-6 text-blue-600" />
                    การใช้งานแบบออฟไลน์ (Offline-First PWA) & คำถามที่พบบ่อย (FAQ)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    สถาปัตยกรรมรองรับพื้นที่ห่างไกลและอินเทอร์เน็ตไม่เสถียรใน 3 จังหวัดชายแดนใต้
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-200">
                  <h4 className="font-bold text-sm text-blue-900 mb-2 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    ระบบออฟไลน์ทำงานอย่างไร?
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed mb-3">
                    เมื่ออุปกรณ์ของผู้ใช้งานไม่มีสัญญาณอินเทอร์เน็ต ระบบ Progressive Web App (PWA) จะบันทึกบทเรียน การทำแบบฝึกหัด และการส่งผลงานไว้ในหน่วยความจำเครื่อง (IndexedDB) ทันที โดยผู้เรียนยังคงเรียนและทำกิจกรรมได้ตามปกติ เมื่อเชื่อมต่อสัญญาณอินเทอร์เน็ตได้อีกครั้ง ระบบจะส่งคิวข้อมูลขึ้นคลาวด์ให้อัตโนมัติ (Background Auto-Sync)
                  </p>
                  <div className="p-2.5 rounded-lg bg-white border border-blue-200 text-xs text-blue-800">
                    💡 <strong>ทดลองใช้งาน:</strong> สามารถคลิกปุ่ม <em>Online / Offline</em> ที่แถบขวาบนของระบบเพื่อทดสอบพฤติกรรมขณะเน็ตหลุดได้ทันที
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-bold text-sm text-slate-800">คำถามที่พบบ่อย (Frequently Asked Questions)</h4>

                  <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                    <div className="font-bold text-xs text-slate-900 mb-1">Q: ทำไมโรงเรียนศิริธรรมวิทยา และโรงเรียนดารุลฟุรกอน ถึงไม่แสดงในระบบ?</div>
                    <div className="text-xs text-slate-600">
                      <strong>ตอบ:</strong> ทั้งสองโรงเรียนได้ทำเรื่องขอถอนตัวออกจากโครงการวิจัย และมีการเพิ่มโรงเรียนเครือข่ายใหม่ใน สพม. และ สพป. เขต 2-3 ระบบจึงได้ปรับปรุงฐานข้อมูลให้แสดงผลเฉพาะ <strong>30 สถานศึกษาที่กำลังดำเนินโครงการจริง (Active 100%)</strong> เพื่อความถูกต้องแม่นยำในการคำนวณสถิติและการวิเคราะห์เชิงพื้นที่ 11 อำเภอ
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                    <div className="font-bold text-xs text-slate-900 mb-1">Q: หากเน็ตหลุดระหว่างทำแบบทดสอบ ข้อมูลจะหายหรือไม่?</div>
                    <div className="text-xs text-slate-600">
                      <strong>ตอบ:</strong> ไม่หายครับ ระบบมีกลไก Local Caching คอยบันทึกสถานะไว้ตลอดเวลา และจะขึ้นปุ่มแจ้งเตือน <em>"Sync (จำนวนรายการค้าง)"</em> เมื่อออนไลน์อีกครั้ง
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                    <div className="font-bold text-xs text-slate-900 mb-1">Q: สามารถใช้งานบนมือถือหรือแท็บเล็ตได้หรือไม่?</div>
                    <div className="text-xs text-slate-600">
                      <strong>ตอบ:</strong> ใช้งานได้เต็มรูปแบบ และสามารถกดปุ่ม "Add to Home Screen" ในเบราว์เซอร์เพื่อติดตั้งเป็นแอปพลิเคชันบนหน้าจอมือถือได้โดยตรง
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                    <div className="font-bold text-xs text-slate-900 mb-1">Q: ไฟล์นำเข้า Excel หรือ CSV ต้องเป็นฟอร์แมตใด?</div>
                    <div className="text-xs text-slate-600">
                      <strong>ตอบ:</strong> สามารถดาวน์โหลดแม่แบบไฟล์ (Template) ได้ที่แท็บ <em>"📝 ป้อนข้อมูล"</em> ในส่วน Data Exchange Dropzone โดยระบบรองรับทั้งภาษาไทยและอังกฤษ
                    </div>
                  </div>
                </div>
              </div>
            )}

          </main>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <div className="flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span>เอกสารอ้างอิง: docs/USER_MANUAL.md</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
            >
              พิมพ์คู่มือ (Print)
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
            >
              ปิดคู่มือ
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
