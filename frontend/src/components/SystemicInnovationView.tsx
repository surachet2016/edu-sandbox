import React, { useState } from 'react';
import type { SharedResource } from '../types';
import { 
  Network, 
  Share2, 
  Calendar, 
  School, 
  Truck, 
  FlaskConical, 
  GraduationCap, 
  CheckCircle2, 
  Plus, 
  Building2,
  Workflow
} from 'lucide-react';

interface Props {
  resources: SharedResource[];
  onBookResource: (resourceId: string) => void;
}

export const SystemicInnovationView: React.FC<Props> = ({
  resources,
  onBookResource,
}) => {
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  const handleBooking = (resId: string) => {
    onBookResource(resId);
    setBookingSuccess(resId);
    setTimeout(() => {
      setBookingSuccess(null);
    }, 2500);
  };

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'teacher':
        return <GraduationCap className="w-5 h-5 text-blue-600" />;
      case 'lab':
        return <FlaskConical className="w-5 h-5 text-indigo-600" />;
      case 'mobile_van':
        return <Truck className="w-5 h-5 text-amber-600" />;
      default:
        return <School className="w-5 h-5 text-teal-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-950 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-400/30 text-xs font-semibold mb-2">
              <Network className="w-3.5 h-3.5 text-purple-300" />
              ผลผลิตหลักที่ 4: นวัตกรรมเชิงระบบ (Systemic Innovation)
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Cross-School Resource Sharing & Multi-Sector Network
            </h1>
            <p className="text-purple-200 text-sm mt-1 max-w-2xl">
              นวัตกรรมการบริหารสถานศึกษาผ่านศูนย์แลกเปลี่ยนทรัพยากรทางการศึกษา (Resource Clearinghouse) 
              และการบูรณาการความร่วมมือกับ อปท./อบจ. ภาคเอกชน และประชาสังคม เพื่อลดความเหลื่อมล้ำของโรงเรียนขนาดเล็ก
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/20 text-xs text-center">
            <span className="text-purple-200 block font-semibold">เครือข่ายความร่วมมือ</span>
            <span className="text-2xl font-black text-white">12 องค์กร</span>
            <span className="text-[10px] text-purple-300 block">รัฐ • ท้องถิ่น • เอกชน</span>
          </div>
        </div>
      </div>

      {/* Systemic Architecture Diagram */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
          <Workflow className="w-5 h-5 text-purple-600" />
          <h2 className="font-bold text-slate-900">
            โครงสร้างการบริหารเชิงระบบ: โมเดล 4 ประสาน (Quad-Helix Governance)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
            <div className="flex items-center gap-2 font-bold text-blue-900 text-sm mb-1">
              <School className="w-4 h-4 text-blue-600" />
              <span>1. กลุ่มโรงเรียนแกนนำ (Core)</span>
            </div>
            <p className="text-xs text-slate-600 mt-2">
              ทำหน้าที่เป็น Node แม่ข่าย สนับสนุนครูชำนาญการ อุปกรณ์ทดลอง และถ่ายทอดนวัตกรรมการสอนสู่โรงเรียนบริวาร
            </p>
          </div>

          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
            <div className="flex items-center gap-2 font-bold text-amber-900 text-sm mb-1">
              <Building2 className="w-4 h-4 text-amber-600" />
              <span>2. องค์กรปกครองท้องถิ่น (อปท.)</span>
            </div>
            <p className="text-xs text-slate-600 mt-2">
              สนับสนุนงบอาหารกลางวัน รถรับส่งนักเรียนในพื้นที่เสี่ยง และจัดตั้งกองทุนการศึกษาเชิงพื้นที่ระดับตำบล/อำเภอ
            </p>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
            <div className="flex items-center gap-2 font-bold text-emerald-900 text-sm mb-1">
              <Share2 className="w-4 h-4 text-emerald-600" />
              <span>3. ภาคเอกชน & หอการค้า</span>
            </div>
            <p className="text-xs text-slate-600 mt-2">
              เปิดพื้นที่ฝึกงาน รับซื้อผลผลิตโครงงานเยาวชน สนับสนุนอุปกรณ์ดิจิทัล และให้ทุนการศึกษาแก่สายวิชาชีพ
            </p>
          </div>

          <div className="p-4 rounded-xl bg-purple-50 border border-purple-200">
            <div className="flex items-center gap-2 font-bold text-purple-900 text-sm mb-1">
              <Network className="w-4 h-4 text-purple-600" />
              <span>4. สถาบันอุดมศึกษา & กสศ.</span>
            </div>
            <p className="text-xs text-slate-600 mt-2">
              หนุนเสริมงานวิจัยเชิงลึก ออกแบบมาตรการ Sandbox จัดการระบบข้อมูล EWS และประเมินผลสัมฤทธิ์
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid: Resource Clearinghouse & Collaboration Pool */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              ระบบจับคู่แบ่งปันทรัพยากร (Shared Resource Pool)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              โรงเรียนขนาดเล็กและขยายโอกาสสามารถจองใช้ครูหมุนเวียน ห้องแล็บ และรถโมบายล์เพื่อลดความเหลื่อมล้ำ
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-xs cursor-pointer">
              <Plus className="w-4 h-4" />
              <span>ลงทะเบียนทรัพยากรเพื่อแบ่งปัน</span>
            </button>
          </div>
        </div>

        {/* Resources Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {resources.map((res) => (
            <div
              key={res.id}
              className="p-5 rounded-xl border border-slate-200 bg-white hover:border-purple-300 hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2.5 rounded-xl bg-purple-50 border border-purple-100">
                    {getResourceIcon(res.type)}
                  </div>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      res.status === 'available'
                        ? 'bg-emerald-100 text-emerald-800'
                        : res.status === 'booked'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {res.status === 'available' ? 'พร้อมให้บริการ' : 'มีการจองแล้ว'}
                  </span>
                </div>

                <h4 className="font-bold text-slate-900 text-sm">
                  {res.title}
                </h4>
                <div className="text-xs text-purple-700 font-medium mt-1">
                  สังกัด: {res.ownerSchool}
                </div>
                <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                  {res.description}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>วันให้บริการ: <strong>{res.availabilityDays.join(', ')}</strong></span>
                </div>
              </div>

              <div className="mt-5">
                {bookingSuccess === res.id ? (
                  <div className="w-full py-2 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-200 text-center flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>บันทึกคำขอจองเรียบร้อย!</span>
                  </div>
                ) : (
                  <button
                    onClick={() => handleBooking(res.id)}
                    disabled={res.status === 'booked'}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      res.status === 'booked'
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-slate-900 hover:bg-slate-800 text-white shadow-xs'
                    }`}
                  >
                    {res.status === 'booked' ? 'จองเต็มในรอบสัปดาห์นี้' : 'ขอนัดหมายจองใช้ทรัพยากร'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
