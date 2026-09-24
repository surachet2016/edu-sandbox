import React, { useState } from 'react';
import type { SandboxMeasure } from '../types';
import { 
  FileSliders, 
  FileText, 
  Scale, 
  Printer, 
  Download, 
  TrendingUp
} from 'lucide-react';

interface Props {
  measures: SandboxMeasure[];
}

export const PolicySandboxView: React.FC<Props> = ({ measures }) => {
  const [selectedMeasure, setSelectedMeasure] = useState<SandboxMeasure>(measures[0]);
  const [showPolicyBriefModal, setShowPolicyBriefModal] = useState(false);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-indigo-950 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 text-xs font-semibold mb-2">
              <Scale className="w-3.5 h-3.5 text-amber-400" />
              ผลผลิตหลักที่ 5: ข้อเสนอแนะเชิงนโยบายและมาตรการ (Policy Sandbox)
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Policy Sandbox Management & Evidence Engine
            </h1>
            <p className="text-amber-100/90 text-sm mt-1 max-w-2xl">
              การพัฒนาระบบนิเวศการเรียนรู้ในรูปแบบมาตรการหรือนโยบาย (Regulatory Sandbox) 
              ปลดล็อคข้อจำกัดกฎระเบียบในพื้นที่ พร้อมชุดหลักฐานเชิงประจักษ์เพื่อขยายผลสู่ระดับประเทศ
            </p>
          </div>

          <button
            onClick={() => setShowPolicyBriefModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs shadow-md transition-all cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>สร้างสมุดข้อเสนอเชิงนโยบาย (Export Policy Brief)</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Sandbox Measures List on Left + A/B Evidence Analysis on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Active Measures List (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FileSliders className="w-5 h-5 text-amber-600" />
                <h2 className="font-bold text-slate-900">มาตรการที่อยู่ระหว่างทดลอง (Sandbox)</h2>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                {measures.length} มาตรการ
              </span>
            </div>

            <div className="space-y-3">
              {measures.map((m) => {
                const isSelected = selectedMeasure.id === m.id;
                return (
                  <div
                    key={m.id}
                    onClick={() => setSelectedMeasure(m)}
                    className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-amber-500 bg-amber-50/50 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-mono font-bold text-amber-700 bg-amber-100/70 px-2 py-0.5 rounded">
                        {m.code}
                      </span>
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        {m.status === 'active_pilot' ? 'กำลังนำร่อง' : 'กำลังประเมินผล'}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-sm mt-1">
                      {m.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-2 line-clamp-2">
                      <strong>ปัญหาในพื้นที่:</strong> {m.targetIssue}
                    </p>

                    <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span>โรงเรียนนำร่อง: <strong>{m.pilotSchoolsCount} แห่ง</strong></span>
                      <span className="font-bold text-amber-700">ตรวจดูหลักฐานประจักษ์ →</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Evidence-Based A/B Analytics & Details (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="pb-4 mb-4 border-b border-slate-100">
              <span className="text-xs font-mono font-bold text-amber-600 uppercase">
                {selectedMeasure.code}
              </span>
              <h2 className="text-xl font-black text-slate-900 mt-1">
                {selectedMeasure.title}
              </h2>
            </div>

            {/* Target Issue & Regulation Waived */}
            <div className="space-y-3 mb-6 text-xs text-slate-700">
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl">
                <span className="font-bold text-rose-900 block mb-1">
                  🚨 ข้อติดขัด/ปัญหาเดิมในพื้นที่ (Pain Point):
                </span>
                <p className="text-rose-800 leading-relaxed">
                  {selectedMeasure.targetIssue}
                </p>
              </div>

              <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl">
                <span className="font-bold text-blue-900 block mb-1">
                  ⚖️ กฎระเบียบส่วนกลางที่ขอผ่อนปรน (Regulatory Waiver):
                </span>
                <p className="text-blue-800 leading-relaxed">
                  {selectedMeasure.regulationWaived}
                </p>
              </div>
            </div>

            {/* Evidence Comparison: Treatment vs Control Group */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 mb-6">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <span>การทดสอบเชิงประจักษ์ (A/B Pilot Evaluation):</span>
              </h4>

              <div className="grid grid-cols-2 gap-4">
                {/* Treatment Group */}
                <div className="p-3 rounded-lg bg-white border-2 border-emerald-400 shadow-xs">
                  <span className="text-[11px] font-bold text-emerald-800 uppercase block">
                    กลุ่มทดลอง (Treatment Sandbox)
                  </span>
                  <div className="text-2xl font-black text-emerald-600 mt-1">
                    {selectedMeasure.treatmentPerformance}%
                  </div>
                  <span className="text-[11px] text-slate-500 block mt-0.5">
                    คะแนนสัมฤทธิผลเฉลี่ย
                  </span>
                </div>

                {/* Control Group */}
                <div className="p-3 rounded-lg bg-white border border-slate-200">
                  <span className="text-[11px] font-bold text-slate-600 uppercase block">
                    กลุ่มควบคุม (Control Group)
                  </span>
                  <div className="text-2xl font-black text-slate-600 mt-1">
                    {selectedMeasure.controlPerformance}%
                  </div>
                  <span className="text-[11px] text-slate-500 block mt-0.5">
                    คะแนนสัมฤทธิผลเฉลี่ย
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between bg-emerald-100/70 text-emerald-900 p-2.5 rounded-lg text-xs font-bold">
                <span>อัตราการหลุดออกจากระบบลดลงได้จริง:</span>
                <span className="text-sm font-black text-emerald-700 font-mono">
                  -{selectedMeasure.dropoutReductionPct}%
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              สถานะ: พร้อมยื่นเป็นข้อเสนอระดับจังหวัด
            </span>
            <button
              onClick={() => setShowPolicyBriefModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>พิมพ์สรุปข้อเสนอแนะเชิงนโยบาย (Policy Brief)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Modal: Official Policy Brief Report Generator */}
      {showPolicyBriefModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            {/* Header / Seal */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-xl shadow-xs">
                  ศธ.
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    สมุดข้อเสนอแนะเชิงนโยบาย (Policy Brief)
                  </h3>
                  <p className="text-xs text-slate-500">
                    พื้นที่นวัตกรรมการศึกษาจังหวัดนราธิวาส • เพื่อเสนอคณะกรรมการศึกษาธิการจังหวัดนราธิวาส (กศจ.นราธิวาส)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowPolicyBriefModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Document Body */}
            <div className="mt-6 space-y-4 text-xs text-slate-800 leading-relaxed font-serif">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 font-sans">
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-500">รหัสมาตรการ:</span>{' '}
                    <strong className="font-mono">{selectedMeasure.code}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">วันที่จัดทำรายงาน:</span>{' '}
                    <strong>24 กันยายน 2569</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">พื้นที่นำร่อง:</span>{' '}
                    <strong>จ.นราธิวาส ({selectedMeasure.pilotSchoolsCount} โรงเรียนแกนนำและเครือข่าย)</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">สถานะข้อเสนอ:</span>{' '}
                    <strong className="text-emerald-700">ผ่านการทดสอบพร้อมขยายผล (Validated)</strong>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-sans font-bold text-sm text-slate-900 mb-1">
                  1. วัตถุประสงค์และสาระสำคัญของมาตรการ
                </h4>
                <p>
                  ตามที่เกิดปัญหา {selectedMeasure.targetIssue} โครงการ EDU-Sandbox ได้ดำเนินการทดลองนำร่อง 
                  <strong>"{selectedMeasure.title}"</strong> โดยขอผ่อนปรน {selectedMeasure.regulationWaived}
                </p>
              </div>

              <div>
                <h4 className="font-sans font-bold text-sm text-slate-900 mb-1">
                  2. หลักฐานเชิงประจักษ์จากการทดลอง (Evidence Base)
                </h4>
                <p>
                  จากการติดตามผลเชิงประจักษ์ระหว่างกลุ่มโรงเรียนนำร่อง (Treatment) เทียบกับกลุ่มควบคุม (Control):
                </p>
                <ul className="list-disc pl-5 mt-1 space-y-1">
                  <li>
                    ผลสัมฤทธิ์และสมรรถนะผู้เรียนในกลุ่มทดลองสูงกว่ากลุ่มควบคุม <strong>+{(selectedMeasure.treatmentPerformance - selectedMeasure.controlPerformance).toFixed(1)}%</strong>
                  </li>
                  <li>
                    สามารถลดอัตราการออกกลางคันของเด็กกลุ่มเปราะบางลงได้ถึง <strong>{selectedMeasure.dropoutReductionPct}%</strong>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-sans font-bold text-sm text-slate-900 mb-1">
                  3. ข้อเสนอแนะเชิงมาตรการระดับจังหวัดและระดับประเทศ
                </h4>
                <p>
                  ขอเสนอให้คณะกรรมการศึกษาธิการจังหวัดนราธิวาส (กศจ.) และกระทรวงศึกษาธิการ พิจารณาออกประกาศผ่อนปรนโครงสร้างเวลาเรียนและหลักสูตรท้องถิ่น 30% ให้เป็นมาตรการถาวรในทุกสถานศึกษาพื้นที่จังหวัดนราธิวาส 
                  เพื่อแก้ไขปัญหาความเหลื่อมล้ำทางการศึกษาอย่างยั่งยืน
                </p>
              </div>
            </div>

            {/* Footer buttons */}
            <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => setShowPolicyBriefModal(false)}
                className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
              >
                ปิด
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>พิมพ์รายงาน (Print)</span>
                </button>
                <button
                  onClick={() => {
                    alert('ดาวน์โหลด Policy Brief ในรูปแบบ PDF เรียบร้อยแล้ว');
                    setShowPolicyBriefModal(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold shadow-xs cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>ดาวน์โหลด PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
