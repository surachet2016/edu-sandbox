import React, { useState } from 'react';
import type { School, StudentRiskProfile } from '../types';
import { 
  MapPin, 
  AlertTriangle, 
  TrendingDown, 
  Users, 
  ShieldAlert, 
  Sliders, 
  Send, 
  CheckCircle2, 
  Filter,
  BarChart3,
  Lock,
  Sparkles
} from 'lucide-react';

interface Props {
  schools: School[];
  studentRisks: StudentRiskProfile[];
  onInterveneStudent: (studentId: string) => void;
}

export const SpatialDashboardView: React.FC<Props> = ({
  schools,
  studentRisks,
  onInterveneStudent,
}) => {
  // Only Narathiwat is active as requested
  const [selectedProvince, setSelectedProvince] = useState<string>('นราธิวาส');
  const [selectedRiskFilter, setSelectedRiskFilter] = useState<string>('all');
  const [shuttleBudgetPercent, setShuttleBudgetPercent] = useState<number>(35);
  const [lunchSubsidyPercent, setLunchSubsidyPercent] = useState<number>(40);

  // Filtered Schools: only active schools in selected province (or show disabled badge)
  const filteredSchools = schools.filter(
    (s) => s.province === selectedProvince && s.status !== 'disabled'
  );

  // Filtered Student Risks
  const filteredRisks = studentRisks.filter((r) => {
    const provMatch = r.province === selectedProvince;
    const riskMatch = selectedRiskFilter === 'all' || r.riskLevel === selectedRiskFilter;
    return provMatch && riskMatch;
  });

  // What-If Simulation Calculation:
  const simulationReductionFactor = (shuttleBudgetPercent * 0.4 + lunchSubsidyPercent * 0.3) / 100;
  const simulatedAverageRisk = Math.max(1.8, (8.5 * (1 - simulationReductionFactor))).toFixed(1);
  const simulatedSavedStudents = Math.round(
    filteredSchools.reduce((acc, s) => acc + s.studentCount, 0) * (simulationReductionFactor * 0.08)
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-semibold mb-2">
              <BarChart3 className="w-3.5 h-3.5 text-blue-400" />
              ผลผลิตหลักที่ 2: ระบบฐานข้อมูลและ Dashboard เชิงพื้นที่ (System Diagnosis)
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Spatial Education Diagnosis: จังหวัดนราธิวาส (Pilot Province)
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              วิเคราะห์ข้อมูลการศึกษาเชิงพื้นที่และการประเมิน (GIS + Early Warning System) 
              เพื่อสนับสนุนการตัดสินใจเชิงนโยบายระดับจังหวัดนราธิวาส (Data-Driven Policy)
            </p>
          </div>

          {/* Province Switcher with Disabled States */}
          <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md p-1.5 rounded-xl border border-white/20 text-xs font-semibold">
            <Filter className="w-4 h-4 text-slate-300 ml-1 shrink-0" />
            <button
              onClick={() => setSelectedProvince('นราธิวาส')}
              className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                selectedProvince === 'นราธิวาส' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-200 hover:text-white'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>จ.นราธิวาส (Active)</span>
            </button>

            {/* Disabled Provinces: Pattani & Yala */}
            <button
              disabled
              title="จังหวัดปัตตานียังไม่เข้าร่วมระบบในระยะนี้ (Disabled)"
              className="px-2.5 py-1.5 rounded-lg text-slate-400 bg-white/5 border border-white/5 flex items-center gap-1 cursor-not-allowed opacity-60"
            >
              <Lock className="w-3 h-3 text-slate-400" />
              <span>ปัตตานี (รอเข้าร่วม)</span>
            </button>

            <button
              disabled
              title="จังหวัดยะลายังไม่เข้าร่วมระบบในระยะนี้ (Disabled)"
              className="px-2.5 py-1.5 rounded-lg text-slate-400 bg-white/5 border border-white/5 flex items-center gap-1 cursor-not-allowed opacity-60"
            >
              <Lock className="w-3 h-3 text-slate-400" />
              <span>ยะลา (รอเข้าร่วม)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Scope Alert Notice */}
      <div className="flex items-center justify-between p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
          <span>
            <strong>ขอบเขตพื้นที่ดำเนินงาน:</strong> ระบบเปิดรับข้อมูลและประมวลผลเฉพาะ <strong>จังหวัดนราธิวาส</strong> (มีโรงเรียนแกนนำและเครือข่ายนำร่อง 5 แห่ง) ส่วนจังหวัดปัตตานีและยะลาถูกตั้งค่าเป็น <strong>Disable</strong> ไว้เพื่อรองรับการขยายผลในอนาคต
          </span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold text-[10px] shrink-0 font-mono">
          PHASE 1: NARATHIWAT ONLY
        </span>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>สถานศึกษานำร่อง (จ.นราธิวาส)</span>
            <MapPin className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            {filteredSchools.length} <span className="text-xs font-normal text-slate-500">โรงเรียน</span>
          </div>
          <div className="text-xs text-blue-600 mt-1 font-medium">
            2 โรงเรียนแกนนำ (Core) + 3 เครือข่าย
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>ผู้เรียนในพื้นที่นราธิวาส</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            {filteredSchools.reduce((acc, s) => acc + s.studentCount, 0).toLocaleString()}{' '}
            <span className="text-xs font-normal text-slate-500">คน</span>
          </div>
          <div className="text-xs text-slate-500 mt-1">
            ครอบคลุม อ.เมือง, บาเจาะ, ตากใบ, รือเสาะ, สุไหงโก-ลก
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>อัตราเสี่ยงหลุดระบบเฉลี่ย</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-600 mt-2">
            8.6% <span className="text-xs font-normal text-slate-500">จ.นราธิวาส</span>
          </div>
          <div className="text-xs text-rose-700 mt-1 font-medium">
            ตรวจพบ 2 ราย ในสถานะวิกฤต (Critical)
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>คะแนนสมรรถนะเฉลี่ย (Mastery)</span>
            <TrendingDown className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600 mt-2">
            72.5% <span className="text-xs font-normal text-slate-500">ใน Sandbox</span>
          </div>
          <div className="text-xs text-emerald-700 mt-1 font-medium">
            +15.4% หลังใช้หลักสูตรยืดหยุ่น 30%
          </div>
        </div>
      </div>

      {/* Main Grid: GIS Spatial Distribution on Left + Early Warning on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: GIS Spatial Heatmap & School Table (6 Cols) */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-600" />
              <h2 className="font-bold text-slate-900">แผนที่สถานศึกษาเชิงพื้นที่ (GIS นราธิวาส)</h2>
            </div>
            <span className="text-xs font-bold text-slate-500 font-mono">PostGIS EPSG:4326</span>
          </div>

          {/* Interactive Mock Map View focused on Narathiwat */}
          <div className="relative h-64 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 flex items-center justify-center p-4">
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]"></div>
            
            <div className="absolute top-3 left-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
              Narathiwat Territory Map • พื้นที่ลุ่มน้ำบางนราและชายแดน
            </div>

            <div className="relative w-full h-full">
              {filteredSchools.map((school, i) => {
                const posX = 25 + (i * 15);
                const posY = 20 + ((i % 3) * 25);

                return (
                  <div
                    key={school.id}
                    style={{ left: `${Math.min(85, posX)}%`, top: `${Math.min(75, posY)}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-md transition-transform hover:scale-125 ${
                        school.isCoreSchool ? 'bg-blue-600 ring-4 ring-blue-200' : 'bg-amber-500 ring-2 ring-amber-200'
                      }`}
                    >
                      {school.isCoreSchool ? '★' : '•'}
                    </div>

                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-52 bg-slate-900 text-white text-[11px] p-2.5 rounded-lg shadow-xl z-20 pointer-events-none">
                      <div className="font-bold text-blue-300">{school.name}</div>
                      <div className="text-slate-300">อ.{school.district} จ.{school.province}</div>
                      <div className="mt-1 flex justify-between border-t border-slate-700 pt-1 text-[10px]">
                        <span>นักเรียน: {school.studentCount} คน</span>
                        <span className="text-rose-300">เสี่ยงหลุด: {school.dropoutRiskRate}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="absolute bottom-3 right-3 flex items-center gap-3 bg-white/90 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-slate-200 text-[11px] font-semibold">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-blue-600 inline-block"></span>
                <span>Core School แกนนำ</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-amber-500 inline-block"></span>
                <span>Satellite เครือข่าย</span>
              </div>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto flex-1">
            <table className="w-full text-xs text-left">
              <thead className="text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-3 py-2">สถานศึกษา (จ.นราธิวาส)</th>
                  <th className="px-2 py-2">อำเภอ</th>
                  <th className="px-2 py-2 text-right">นักเรียน</th>
                  <th className="px-2 py-2 text-right">ความเสี่ยงหลุด</th>
                  <th className="px-2 py-2 text-right">สมรรถนะ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSchools.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/80">
                    <td className="px-3 py-2 font-medium text-slate-800">
                      {s.name}
                    </td>
                    <td className="px-2 py-2 text-slate-500">อ.{s.district}</td>
                    <td className="px-2 py-2 text-right font-mono">{s.studentCount}</td>
                    <td className="px-2 py-2 text-right font-bold">
                      <span className={s.dropoutRiskRate > 10 ? 'text-rose-600' : 'text-emerald-600'}>
                        {s.dropoutRiskRate}%
                      </span>
                    </td>
                    <td className="px-2 py-2 text-right font-mono font-semibold text-blue-600">
                      {s.masteryAvg}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Early Warning System (EWS) Case Interventions (6 Cols) */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-600" />
              <h2 className="font-bold text-slate-900">
                ระบบเตือนภัยล่วงหน้า (EWS นราธิวาส)
              </h2>
            </div>
            
            <div className="flex items-center gap-1 text-xs">
              <select
                value={selectedRiskFilter}
                onChange={(e) => setSelectedRiskFilter(e.target.value)}
                className="bg-slate-100 text-slate-700 font-semibold px-2 py-1 rounded-lg border-0 cursor-pointer"
              >
                <option value="all">ทุกระดับความเสี่ยง</option>
                <option value="critical">🔴 วิกฤต (Critical)</option>
                <option value="high">🟠 สูง (High)</option>
                <option value="medium">🟡 ปานกลาง (Medium)</option>
              </select>
            </div>
          </div>

          <p className="text-xs text-slate-500 mb-3">
            รายชื่อผู้เรียนกลุ่มเปราะบางในพื้นที่ จ.นราธิวาส (PDPA Pseudonymized)
          </p>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[380px] pr-1">
            {filteredRisks.map((student) => (
              <div
                key={student.id}
                className={`p-3.5 rounded-xl border transition-all ${
                  student.riskLevel === 'critical'
                    ? 'border-rose-300 bg-rose-50/40'
                    : student.riskLevel === 'high'
                    ? 'border-amber-300 bg-amber-50/30'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        {student.studentNameMasked}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">
                        ({student.studentCode})
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase ${
                          student.riskLevel === 'critical'
                            ? 'bg-rose-100 text-rose-800'
                            : student.riskLevel === 'high'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {student.riskLevel}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {student.schoolName} • จ.{student.province}
                    </div>
                  </div>

                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      student.interventionStatus === 'resolved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : student.interventionStatus === 'in_action'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-rose-100 text-rose-800 animate-pulse'
                    }`}
                  >
                    {student.interventionStatus === 'resolved'
                      ? 'ช่วยเหลือแล้ว'
                      : student.interventionStatus === 'in_action'
                      ? 'กำลังเข้าช่วย'
                      : 'รอการประสาน'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-2">
                  <span className="text-[11px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                    เข้าเรียน: {student.attendanceRate}%
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                    ดัชนีความยากจน: {student.povertyScore}/100
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                    ระยะทาง: {student.distanceKm} กม.
                  </span>
                  {student.riskFactors.map((factor, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] px-2 py-0.5 rounded bg-rose-100/70 text-rose-800 font-medium"
                    >
                      {factor}
                    </span>
                  ))}
                </div>

                <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                  <span className="text-slate-500">
                    ภาคีผู้รับผิดชอบ: <strong>{student.assignedAgency}</strong>
                  </span>
                  {student.interventionStatus !== 'resolved' && (
                    <button
                      onClick={() => onInterveneStudent(student.id)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-900 bg-blue-100/80 hover:bg-blue-200 px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                    >
                      <Send className="w-3 h-3" />
                      <span>ส่งเคสให้อบจ.นราธิวาส/กสศ.</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Policy What-If Simulator (Executive DSS Component) */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md border border-slate-800">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
          <Sliders className="w-5 h-5 text-indigo-400" />
          <h2 className="text-lg font-bold">
            แบบจำลองการตัดสินใจเชิงนโยบาย (What-If Policy Simulator: จ.นราธิวาส)
          </h2>
        </div>

        <p className="text-xs text-slate-400 mb-6">
          จำลองผลกระทบของการจัดสรรงบประมาณสนับสนุนเชิงพื้นที่เพื่อลดอัตราการออกกลางคัน 
          สำหรับคณะกรรมการศึกษาธิการจังหวัดนราธิวาส (กศจ. นราธิวาส)
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="space-y-2 bg-slate-800/80 p-4 rounded-xl border border-slate-700">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-300">งบรถรับส่งนักเรียนพื้นที่ป่าเขา/แนวชายแดนตากใบ-บาเจาะ:</span>
              <span className="text-indigo-400 font-bold">{shuttleBudgetPercent}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={shuttleBudgetPercent}
              onChange={(e) => setShuttleBudgetPercent(Number(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <span className="text-[11px] text-slate-400 block">
              ช่วยลดอุปสรรคการเดินทางข้ามอำเภอในนราธิวาส
            </span>
          </div>

          <div className="space-y-2 bg-slate-800/80 p-4 rounded-xl border border-slate-700">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-300">งบอาหารกลางวัน & กองทุนช่วยเหลือครัวเรือนยางพารา:</span>
              <span className="text-indigo-400 font-bold">{lunchSubsidyPercent}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={lunchSubsidyPercent}
              onChange={(e) => setLunchSubsidyPercent(Number(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <span className="text-[11px] text-slate-400 block">
              บรรเทาภาระค่าใช้จ่ายครอบครัวเปราะบางฉับพลัน
            </span>
          </div>

          <div className="bg-gradient-to-tr from-indigo-900/90 to-blue-900/90 p-4 rounded-xl border border-indigo-500/30 text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
              คาดการณ์ผลลัพธ์ใน จ.นราธิวาส (Forecasted Impact)
            </span>
            <div className="text-3xl font-black text-white mt-1">
              {simulatedAverageRisk}%
            </div>
            <div className="text-xs text-indigo-200 mt-1">
              อัตราเสี่ยงลดลงเหลือ {simulatedAverageRisk}% (จากเดิม 8.6%)
            </div>
            <div className="mt-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>ช่วยนักเรียนนราธิวาสไม่ให้หลุดระบบได้ ~{simulatedSavedStudents} คน</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
