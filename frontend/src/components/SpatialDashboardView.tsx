import React, { useState, useEffect } from 'react';
import type { School, StudentRiskProfile, OfficerUser } from '../types';
import { 
  MapPin, 
  AlertTriangle, 
  TrendingDown, 
  Users, 
  ShieldAlert, 
  Sliders, 
  Send, 
  CheckCircle2, 
  BarChart3, 
  Sparkles, 
  ShieldCheck, 
  Building, 
  Lock, 
  ArrowRight, 
  Info 
} from 'lucide-react';
import { NarathiwatGISMap } from './NarathiwatGISMap';

interface Props {
  schools: School[];
  studentRisks: StudentRiskProfile[];
  onInterveneStudent: (studentId: string) => void;
  currentOfficer?: OfficerUser | null;
}

export const SpatialDashboardView: React.FC<Props> = ({
  schools,
  studentRisks,
  onInterveneStudent,
  currentOfficer,
}) => {
  // Only Narathiwat is active in Phase 1 as requested
  const selectedProvince = 'นราธิวาส';
  const [selectedAffiliation, setSelectedAffiliation] = useState<string>('all');
  const [selectedRiskFilter, setSelectedRiskFilter] = useState<string>('all');
  const [shuttleBudgetPercent, setShuttleBudgetPercent] = useState<number>(35);
  const [lunchSubsidyPercent, setLunchSubsidyPercent] = useState<number>(40);
  const [selectedMapSchool, setSelectedMapSchool] = useState<School | null>(null);

  // User Authentication & Scoping Context
  const isSchoolOfficer = Boolean(currentOfficer?.schoolName);
  const userSchoolName = currentOfficer?.schoolName;
  const userSchool = schools.find((s) => s.name === userSchoolName);
  const isAdmin = !isSchoolOfficer && (currentOfficer?.role === 'system_admin' || currentOfficer?.role === 'research_lead' || !currentOfficer);

  // View Scope Mode:
  // - 'school': Scoped strictly to user's school (PDPA Data Isolation)
  // - 'benchmark': Anonymized Provincial Benchmark (Aggregated stats only, no cross-school student files)
  // - 'macro': Macro governance for Admin (All 23 pilot schools)
  const [activeScopeMode, setActiveScopeMode] = useState<'school' | 'benchmark' | 'macro'>(
    isSchoolOfficer ? 'school' : 'macro'
  );

  // Admin filter to simulate/inspect any specific school
  const [adminSelectedSchoolName, setAdminSelectedSchoolName] = useState<string>('all');

  // Keep scope mode and map school synchronized when officer logs in/out
  useEffect(() => {
    if (currentOfficer?.schoolName) {
      setActiveScopeMode('school');
      const sch = schools.find((s) => s.name === currentOfficer.schoolName);
      if (sch) setSelectedMapSchool(sch);
    } else {
      setActiveScopeMode('macro');
      setAdminSelectedSchoolName('all');
    }
  }, [currentOfficer, schools]);

  // Target school for school-scoped views
  const targetSchool = isSchoolOfficer
    ? userSchool
    : adminSelectedSchoolName !== 'all'
    ? schools.find((s) => s.name === adminSelectedSchoolName)
    : null;

  // Filtered Schools: only active schools in Narathiwat
  const filteredSchools = schools.filter(
    (s) => s.province === selectedProvince && s.status === 'active'
  );

  // Affiliation filtered schools (for macro view)
  const displayedSchools = filteredSchools.filter((s) => {
    if (selectedAffiliation === 'all') return true;
    if (selectedAffiliation === 'spm') return s.affiliation?.includes('มัธยม');
    if (selectedAffiliation === 'spp') return s.affiliation?.includes('ประถม');
    if (selectedAffiliation === 'opec') return s.affiliation?.includes('เอกชน') || s.affiliation?.includes('สช');
    return true;
  });

  // Dynamic affiliation calculations (Provincial totals)
  const spmSchools = filteredSchools.filter(s => s.affiliation?.includes('สพม') || s.affiliation?.includes('มัธยม'));
  const sppSchools = filteredSchools.filter(s => s.affiliation?.includes('สพป') || s.affiliation?.includes('ประถม'));
  const schSchools = filteredSchools.filter(s => s.affiliation?.includes('สช') || s.affiliation?.includes('เอกชน'));

  const totalStudents = filteredSchools.reduce((acc, s) => acc + s.studentCount, 0);
  const spmStudents = spmSchools.reduce((acc, s) => acc + s.studentCount, 0);
  const sppStudents = sppSchools.reduce((acc, s) => acc + s.studentCount, 0);
  const schStudents = schSchools.reduce((acc, s) => acc + s.studentCount, 0);

  const avgDropoutRate = filteredSchools.length > 0 
    ? (filteredSchools.reduce((acc, s) => acc + s.dropoutRiskRate, 0) / filteredSchools.length).toFixed(1)
    : '0.0';
  const avgMasteryScore = filteredSchools.length > 0
    ? (filteredSchools.reduce((acc, s) => acc + s.masteryAvg, 0) / filteredSchools.length).toFixed(1)
    : '0.0';

  // Early Warning System (EWS) Scoping:
  // - School Mode: strictly filter student risks by user's schoolName
  // - Benchmark Mode: student risks hidden / zeroed to protect cross-school PDPA
  // - Admin Mode: filtered by admin's school filter or provincial all
  const displayedRisks = studentRisks.filter((r) => {
    const riskMatch = selectedRiskFilter === 'all' || r.riskLevel === selectedRiskFilter;

    if (isSchoolOfficer && activeScopeMode === 'school') {
      return r.schoolName === userSchoolName && riskMatch;
    }

    if (isSchoolOfficer && activeScopeMode === 'benchmark') {
      return false; // PDPA Protection: do not expose individual student records in benchmark mode
    }

    if (adminSelectedSchoolName !== 'all') {
      return r.schoolName === adminSelectedSchoolName && riskMatch;
    }

    return r.province === selectedProvince && riskMatch;
  });

  // All risks of target school (unfiltered by severity)
  const targetSchoolAllRisks = targetSchool
    ? studentRisks.filter((r) => r.schoolName === targetSchool.name)
    : [];

  // What-If Simulation Calculation:
  const simulationReductionFactor = (shuttleBudgetPercent * 0.4 + lunchSubsidyPercent * 0.3) / 100;
  const currentBaseRisk = targetSchool && activeScopeMode === 'school' 
    ? targetSchool.dropoutRiskRate 
    : 8.5;
  const simulatedAverageRisk = Math.max(1.5, (currentBaseRisk * (1 - simulationReductionFactor))).toFixed(1);
  
  const simulationStudentBase = targetSchool && activeScopeMode === 'school'
    ? targetSchool.studentCount
    : totalStudents;
  const simulatedSavedStudents = Math.round(
    simulationStudentBase * (simulationReductionFactor * 0.08)
  );

  return (
    <div className="space-y-6">
      {/* =================================================================== */}
      {/* 1. ROLE-BASED HEADER BANNER */}
      {/* =================================================================== */}
      {isSchoolOfficer ? (
        // SCHOOL OFFICER BANNER (PDPA Scoped)
        <div className="bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md border border-emerald-500/30">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-semibold mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                โหมดคุ้มครองข้อมูลสถานศึกษา (PDPA & Role-Based Scoped Mode)
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2">
                <span>ฐานข้อมูลและระบบวินิจฉัย: {userSchoolName}</span>
              </h1>
              <p className="text-emerald-100/80 text-sm mt-1 max-w-2xl">
                เข้าสู่ระบบโดย: <span className="font-semibold text-white">{currentOfficer?.name}</span> ({currentOfficer?.roleTitle}) 
                • สังกัด <span className="font-medium text-emerald-200">{currentOfficer?.organization}</span>
              </p>
              <div className="text-xs text-emerald-300/80 mt-2 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>
                  ระบบจำกัดการเข้าถึงเฉพาะข้อมูลและนักเรียนสังกัด <strong>{userSchoolName}</strong> เพื่อคุ้มครองข้อมูลส่วนบุคคลตาม พ.ร.บ. PDPA พ.ศ. 2562
                </span>
              </div>
            </div>

            {/* Scope Switcher: My School vs Anonymized Provincial Benchmark */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-slate-900/90 p-2 rounded-2xl border border-emerald-500/30 shrink-0">
              <button
                onClick={() => setActiveScopeMode('school')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeScopeMode === 'school'
                    ? 'bg-emerald-500 text-slate-950 shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Building className="w-4 h-4" />
                <span>ข้อมูลเฉพาะสถานศึกษาฉัน</span>
              </button>

              <button
                onClick={() => setActiveScopeMode('benchmark')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeScopeMode === 'benchmark'
                    ? 'bg-emerald-500 text-slate-950 shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>เปรียบเทียบเกณฑ์เฉลี่ยจังหวัด</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        // ADMIN / MACRO GOVERNANCE BANNER
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white rounded-2xl p-6 sm:p-8 shadow-md">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-semibold mb-2">
                <BarChart3 className="w-3.5 h-3.5 text-blue-400" />
                {isAdmin ? 'โหมดผู้ดูแลระบบ / หัวหน้าโครงการวิจัย (Admin Oversight)' : 'ผลผลิตหลักที่ 2: ระบบฐานข้อมูลและ Dashboard เชิงพื้นที่'}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Spatial Education Diagnosis: จังหวัดนราธิวาส ({filteredSchools.length} Pilot Schools)
              </h1>
              <p className="text-slate-300 text-sm mt-1 max-w-2xl">
                {currentOfficer 
                  ? `เข้าสู่ระบบโดย: ${currentOfficer.name} (${currentOfficer.roleTitle}) • กำกับดูแลข้อมูลภาพรวม ${filteredSchools.length} โรงเรียนนำร่อง`
                  : 'วิเคราะห์ข้อมูลการศึกษาเชิงพื้นที่และการประเมิน (GIS + Early Warning System) เพื่อสนับสนุนการตัดสินใจเชิงนโยบายระดับจังหวัด'}
              </p>
            </div>

            {/* Admin Filter: View All or Simulate Any Specific School */}
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md p-2 rounded-xl border border-white/20 text-xs">
              <span className="text-slate-300 font-medium">สลับดูรายโรง:</span>
              <select
                value={adminSelectedSchoolName}
                onChange={(e) => setAdminSelectedSchoolName(e.target.value)}
                className="bg-slate-900 text-white font-semibold px-2.5 py-1.5 rounded-lg border border-slate-700 cursor-pointer text-xs"
              >
                <option value="all">🏢 ดูภาพรวมทั้ง {filteredSchools.length} โรงเรียน</option>
                {filteredSchools.map((s) => (
                  <option key={s.id} value={s.name}>
                    🏫 {s.name} ({s.affiliation?.includes('มัธยม') ? 'สพม.' : s.affiliation?.includes('ประถม') ? 'สพป.' : 'สช.'})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 2. PDPA GOVERNANCE NOTICE BAR */}
      {/* =================================================================== */}
      {isSchoolOfficer && activeScopeMode === 'school' ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>สิทธิ์การเข้าถึงข้อมูล (Data Isolation Active):</strong> ท่านกำลังเข้าถึงข้อมูลของ <strong>{userSchoolName}</strong> ข้อมูลรายบุคคลของโรงเรียนอื่นถูกจำกัดการเข้าถึงอย่างเคร่งครัด
            </span>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] shrink-0 font-mono">
            PDPA COMPLIANT: SCHOOL-ISOLATED
          </span>
        </div>
      ) : isSchoolOfficer && activeScopeMode === 'benchmark' ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 gap-2">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              <strong>โหมดเปรียบเทียบเกณฑ์เฉลี่ย (Provincial Benchmark):</strong> แสดงเฉพาะข้อมูลสถิติภาพรวมเชิงเปรียบเทียบ โดยไม่มีการเปิดเผยข้อมูลหรือรายชื่อนักเรียนรายบุคคลของโรงเรียนอื่น
            </span>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold text-[10px] shrink-0 font-mono">
            ANONYMIZED BENCHMARK
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              <strong>ขอบเขตพื้นที่ดำเนินงาน:</strong> ระบบเปิดรับข้อมูลและประมวลผลครอบคลุม <strong>จังหวัดนราธิวาส</strong> (ครบทั้ง {filteredSchools.length} สถานศึกษานำร่อง สพม. {spmSchools.length} แห่ง, สพป. {sppSchools.length} แห่ง, สช. {schSchools.length} แห่ง ครอบคลุม 11 อำเภอ)
            </span>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold text-[10px] shrink-0 font-mono">
            PHASE 1: NARATHIWAT ONLY
          </span>
        </div>
      )}

      {/* =================================================================== */}
      {/* 3. DYNAMIC METRIC CARDS (SCOPED vs PROVINCIAL) */}
      {/* =================================================================== */}
      {isSchoolOfficer && activeScopeMode === 'school' && targetSchool ? (
        // SCHOOL-SPECIFIC METRIC CARDS
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>ผู้เรียนในสังกัดสถานศึกษา</span>
              <Users className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-slate-900 mt-2">
              {targetSchool.studentCount.toLocaleString()}{' '}
              <span className="text-xs font-normal text-slate-500">คน</span>
            </div>
            <div className="text-xs text-emerald-700 mt-1 font-medium">
              {targetSchool.affiliation || 'สพม. นราธิวาส'} • อ.{targetSchool.district}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>อัตราเสี่ยงหลุดระบบของโรงเรียน</span>
              <AlertTriangle className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-black text-amber-600 mt-2">
              {targetSchool.dropoutRiskRate}%{' '}
              <span className="text-xs font-normal text-slate-500">
                (เฉลี่ย จ.นราธิวาส {avgDropoutRate}%)
              </span>
            </div>
            <div className="text-xs text-slate-600 mt-1 font-medium">
              {targetSchool.dropoutRiskRate <= Number(avgDropoutRate) ? (
                <span className="text-emerald-600 font-bold">🟢 ต่ำกว่าเกณฑ์เฉลี่ยจังหวัด</span>
              ) : (
                <span className="text-amber-600 font-bold">🟠 อยู่ในกลุ่มต้องเฝ้าระวังเชิงรุก</span>
              )}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>คะแนนสมรรถนะเฉลี่ย (Mastery)</span>
              <TrendingDown className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-black text-blue-600 mt-2">
              {targetSchool.masteryAvg}%{' '}
              <span className="text-xs font-normal text-slate-500">ใน Sandbox</span>
            </div>
            <div className="text-xs text-blue-700 mt-1 font-medium">
              {targetSchool.masteryAvg >= 70 ? '✓ ผ่านเกณฑ์เป้าหมาย Sandbox (≥ 70%)' : 'เป้าหมาย Sandbox ≥ 70.0%'}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>นักเรียนกลุ่มเสี่ยง EWS ใน รร.</span>
              <ShieldAlert className="w-4 h-4 text-rose-600" />
            </div>
            <div className="text-2xl font-black text-rose-600 mt-2">
              {targetSchoolAllRisks.length}{' '}
              <span className="text-xs font-normal text-slate-500">ราย</span>
            </div>
            <div className="text-xs text-rose-700 mt-1 font-medium">
              วิกฤต: {targetSchoolAllRisks.filter(r => r.riskLevel === 'critical').length} ราย • ช่วยแล้ว: {targetSchoolAllRisks.filter(r => r.interventionStatus === 'resolved').length} ราย
            </div>
          </div>
        </div>
      ) : (
        // PROVINCIAL / MACRO METRIC CARDS
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>สถานศึกษานำร่อง (จ.นราธิวาส)</span>
              <MapPin className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-black text-slate-900 mt-2">
              {filteredSchools.length} <span className="text-xs font-normal text-slate-500">โรงเรียน</span>
            </div>
            <div className="text-xs text-slate-600 mt-1 font-medium flex items-center gap-1.5 flex-wrap">
              <span className="text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">สพม. {spmSchools.length}</span>
              <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">สพป. {sppSchools.length}</span>
              <span className="text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200 font-bold">สช. เอกชน {schSchools.length}</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>ผู้เรียนในพื้นที่นราธิวาส</span>
              <Users className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-black text-slate-900 mt-2">
              {totalStudents.toLocaleString()}{' '}
              <span className="text-xs font-normal text-slate-500">คน</span>
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1 flex-wrap">
              <span>สช.เอกชน {schStudents.toLocaleString()}</span>
              <span>•</span>
              <span>สพม. {spmStudents.toLocaleString()}</span>
              <span>•</span>
              <span>สพป. {sppStudents.toLocaleString()}</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>อัตราเสี่ยงหลุดระบบเฉลี่ย</span>
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            </div>
            <div className="text-2xl font-black text-rose-600 mt-2">
              {avgDropoutRate}% <span className="text-xs font-normal text-slate-500">จ.นราธิวาส</span>
            </div>
            <div className="text-xs text-rose-700 mt-1 font-medium">
              ตรวจพบ {studentRisks.filter(r => r.riskLevel === 'critical').length} ราย ในสถานะวิกฤต (Critical)
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>คะแนนสมรรถนะเฉลี่ย (Mastery)</span>
              <TrendingDown className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-emerald-600 mt-2">
              {avgMasteryScore}% <span className="text-xs font-normal text-slate-500">ใน Sandbox</span>
            </div>
            <div className="text-xs text-emerald-700 mt-1 font-medium">
              เกณฑ์เป้าหมาย Sandbox ≥ 70.0%
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 4. MAIN GRID: GIS SPATIAL DISTRIBUTION & SCHOOL PROFILE / EWS */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: GIS Spatial Map & School Table (6 Cols) */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-600" />
              <h2 className="font-bold text-slate-900">
                {isSchoolOfficer && activeScopeMode === 'school' && targetSchool
                  ? `พิกัดสถานศึกษา: ${targetSchool.name}`
                  : 'แผนที่สถานศึกษาเชิงพื้นที่ (GIS นราธิวาส)'}
              </h2>
            </div>
            <span className="text-xs font-bold text-slate-500 font-mono">PostGIS EPSG:4326</span>
          </div>

          {/* Affiliation Filter Pills (Visible when viewing province/macro) */}
          {(!isSchoolOfficer || activeScopeMode === 'benchmark') && (
            <div className="flex flex-wrap items-center gap-1.5 mb-3 p-1.5 bg-slate-100/90 rounded-xl text-xs">
              <button
                onClick={() => setSelectedAffiliation('all')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                  selectedAffiliation === 'all'
                    ? 'bg-white text-slate-900 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🏢 ทั้งหมด ({filteredSchools.length})
              </button>
              <button
                onClick={() => setSelectedAffiliation('spm')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                  selectedAffiliation === 'spm'
                    ? 'bg-blue-600 text-white shadow-xs font-bold'
                    : 'text-slate-600 hover:text-blue-700'
                }`}
              >
                🏛️ สพม. ({filteredSchools.filter(s => s.affiliation?.includes('มัธยม')).length})
              </button>
              <button
                onClick={() => setSelectedAffiliation('spp')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                  selectedAffiliation === 'spp'
                    ? 'bg-emerald-600 text-white shadow-xs font-bold'
                    : 'text-slate-600 hover:text-emerald-700'
                }`}
              >
                🏫 สพป. ({filteredSchools.filter(s => s.affiliation?.includes('ประถม')).length})
              </button>
              <button
                onClick={() => setSelectedAffiliation('opec')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                  selectedAffiliation === 'opec'
                    ? 'bg-purple-600 text-white shadow-xs font-bold'
                    : 'text-purple-700 hover:bg-purple-100 font-bold'
                }`}
              >
                🕌 สช. ({filteredSchools.filter(s => s.affiliation?.includes('เอกชน') || s.affiliation?.includes('สช')).length})
              </button>
            </div>
          )}

          {/* Interactive Leaflet GIS Map */}
          <div className="mb-4">
            <NarathiwatGISMap
              schools={isSchoolOfficer && activeScopeMode === 'school' && targetSchool ? [targetSchool] : displayedSchools}
              selectedSchool={selectedMapSchool || targetSchool}
              onSelectSchool={(s) => setSelectedMapSchool(s)}
              heightClass="h-[360px]"
            />
          </div>

          {/* School Details or School Table */}
          {isSchoolOfficer && activeScopeMode === 'school' && targetSchool ? (
            // School Detail Profile Card
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                    <Building className="w-4 h-4 text-emerald-600" />
                    <span>{targetSchool.name}</span>
                  </h3>
                  <span className="text-[11px] text-slate-500 font-mono">
                    รหัสสถานศึกษา: {targetSchool.code} • อ.{targetSchool.district} {targetSchool.subdistrict ? `ต.${targetSchool.subdistrict}` : ''}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {targetSchool.affiliation || 'สพม. นราธิวาส'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-400 block font-medium">ผู้อำนวยการสถานศึกษา</span>
                  <span className="font-semibold text-slate-800 text-xs">
                    {targetSchool.directorName || currentOfficer?.name || '-'}
                  </span>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-400 block font-medium">ครูผู้ประสานงาน / นวัตกร</span>
                  <span className="font-semibold text-slate-800 text-xs">
                    {targetSchool.coordinatorName || '-'}
                  </span>
                </div>
              </div>

              <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">รูปแบบหลักสูตร Sandbox:</span>
                  <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200 text-[11px]">
                    {targetSchool.curriculumModel || 'หลักสูตรสถานศึกษานำร่อง'}
                  </span>
                </div>
                {targetSchool.innovationFocus && (
                  <div className="text-[11px] text-slate-600 pt-1 border-t border-slate-100">
                    <strong className="text-slate-800">จุดเน้นนวัตกรรม:</strong> {targetSchool.innovationFocus}
                  </div>
                )}
              </div>
            </div>
          ) : (
            // Full 23 Schools Table (Admins or Benchmark Mode)
            <div className="overflow-x-auto flex-1 max-h-[300px]">
              <table className="w-full text-xs text-left">
                <thead className="text-slate-500 uppercase bg-slate-50 border-b border-slate-200 sticky top-0 bg-white">
                  <tr>
                    <th className="px-3 py-2">สถานศึกษา (จ.นราธิวาส)</th>
                    <th className="px-2 py-2">อำเภอ</th>
                    <th className="px-2 py-2 text-right">นักเรียน</th>
                    <th className="px-2 py-2 text-right">ความเสี่ยงหลุด</th>
                    <th className="px-2 py-2 text-right">สมรรถนะ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {displayedSchools.map((s) => (
                    <tr 
                      key={s.id} 
                      onClick={() => setSelectedMapSchool(s)}
                      className={`cursor-pointer transition-colors ${
                        (selectedMapSchool?.id === s.id || (isSchoolOfficer && s.name === userSchoolName))
                          ? 'bg-blue-50/90 font-semibold' 
                          : 'hover:bg-slate-50/80'
                      }`}
                      title="คลิกเพื่อดูตำแหน่งบนแผนที่"
                    >
                      <td className="px-3 py-2 text-slate-800">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-slate-900">{s.name}</span>
                          {isSchoolOfficer && s.name === userSchoolName && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">
                              (รร.ฉัน)
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1 flex-wrap">
                          {s.affiliation?.includes('เอกชน') || s.affiliation?.includes('สช') ? (
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-purple-100 text-purple-700 border border-purple-200">
                              สช. เอกชน
                            </span>
                          ) : s.affiliation?.includes('มัธยม') ? (
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-medium bg-blue-100 text-blue-700 border border-blue-200">
                              สพม. นราธิวาส
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-medium bg-emerald-100 text-emerald-700 border border-emerald-200">
                              สพป. นราธิวาส
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-2 py-2 text-slate-600">{s.district}</td>
                      <td className="px-2 py-2 text-right font-medium text-slate-900">
                        {s.studentCount.toLocaleString()}
                      </td>
                      <td className="px-2 py-2 text-right font-semibold text-rose-600">
                        {s.dropoutRiskRate}%
                      </td>
                      <td className="px-2 py-2 text-right font-semibold text-emerald-600">
                        {s.masteryAvg}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Early Warning System (EWS) (6 Cols) */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-600" />
              <h2 className="font-bold text-slate-900">
                {isSchoolOfficer && activeScopeMode === 'school'
                  ? `ระบบเตือนภัยล่วงหน้า (EWS): ${userSchoolName}`
                  : 'ระบบเตือนภัยล่วงหน้า (Early Warning System)'}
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

          {/* Subtitle / PDPA Notice */}
          {isSchoolOfficer && activeScopeMode === 'school' ? (
            <div className="mb-3 p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                แสดงรายชื่อนักเรียนกลุ่มเปราะบางเฉพาะสังกัด <strong>{userSchoolName}</strong> ({displayedRisks.length} คน) ตามสิทธิ์ PDPA
              </span>
            </div>
          ) : isSchoolOfficer && activeScopeMode === 'benchmark' ? (
            <div className="mb-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
              <Lock className="w-8 h-8 text-slate-400 mx-auto" />
              <h3 className="font-bold text-slate-800 text-xs">
                ข้อมูลนักเรียนรายบุคคลของโรงเรียนอื่นถูกจำกัดการเข้าถึง (PDPA Protection)
              </h3>
              <p className="text-[11px] text-slate-500 max-w-md mx-auto">
                ในมุมมองเปรียบเทียบเกณฑ์เฉลี่ยจังหวัด ระบบจะไม่อนุญาตให้เปิดดูรายชื่อหรือแฟ้มประวัตินักเรียนของโรงเรียนอื่น 
                กรุณาสลับไปยังแท็บ <strong>"ข้อมูลเฉพาะสถานศึกษาฉัน"</strong> ด้านบนเพื่อดูและช่วยเหลือผู้เรียนสังกัด {userSchoolName}
              </p>
              <button
                onClick={() => setActiveScopeMode('school')}
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-lg hover:bg-emerald-200 transition-colors cursor-pointer"
              >
                <span>กลับสู่มุมมองสถานศึกษาฉัน</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <p className="text-xs text-slate-500 mb-3">
              รายชื่อผู้เรียนกลุ่มเปราะบางในพื้นที่ จ.นราธิวาส (PDPA Pseudonymized) รวม {displayedRisks.length} คน
            </p>
          )}

          {/* Student Risk Cards List */}
          {activeScopeMode !== 'benchmark' && (
            <div className="space-y-3 flex-1 overflow-y-auto max-h-[400px] pr-1">
              {displayedRisks.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-xs">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
                  <p className="font-medium text-slate-600">
                    ไม่พบเคสความเสี่ยงในระดับที่เลือกสำหรับ {isSchoolOfficer ? userSchoolName : 'ตัวกรองนี้'}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    ท่านสามารถเพิ่มเคสนักเรียนกลุ่มเสี่ยงใหม่ได้ที่เมนู "บันทึกข้อมูล"
                  </p>
                </div>
              ) : (
                displayedRisks.map((student) => (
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
                ))
              )}
            </div>
          )}

          {/* Benchmark Overview when activeScopeMode === 'benchmark' */}
          {activeScopeMode === 'benchmark' && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <h4 className="font-bold text-xs text-slate-800">
                สถิติรวมกลุ่มเสี่ยงทั้งจังหวัดนราธิวาส ({filteredSchools.length} โรงเรียน)
              </h4>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 bg-rose-50 rounded-lg border border-rose-200">
                  <span className="text-[10px] text-rose-700 font-semibold block">วิกฤต (Critical)</span>
                  <span className="text-lg font-black text-rose-700">
                    {studentRisks.filter(r => r.riskLevel === 'critical').length}
                  </span>
                </div>
                <div className="p-2.5 bg-amber-50 rounded-lg border border-amber-200">
                  <span className="text-[10px] text-amber-700 font-semibold block">เสี่ยงสูง (High)</span>
                  <span className="text-lg font-black text-amber-700">
                    {studentRisks.filter(r => r.riskLevel === 'high').length}
                  </span>
                </div>
                <div className="p-2.5 bg-emerald-50 rounded-lg border border-emerald-200">
                  <span className="text-[10px] text-emerald-700 font-semibold block">ช่วยสำเร็จแล้ว</span>
                  <span className="text-lg font-black text-emerald-700">
                    {studentRisks.filter(r => r.interventionStatus === 'resolved').length}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* =================================================================== */}
      {/* 5. POLICY WHAT-IF SIMULATOR */}
      {/* =================================================================== */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md border border-slate-800">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
          <Sliders className="w-5 h-5 text-indigo-400" />
          <h2 className="text-lg font-bold">
            {isSchoolOfficer && activeScopeMode === 'school' && targetSchool
              ? `แบบจำลองผลลัพธ์มาตรการเชิงนโยบาย: ${targetSchool.name}`
              : 'แบบจำลองการตัดสินใจเชิงนโยบาย (What-If Policy Simulator: จ.นราธิวาส)'}
          </h2>
        </div>

        <p className="text-xs text-slate-400 mb-6">
          {isSchoolOfficer && activeScopeMode === 'school' && targetSchool
            ? `จำลองผลสัมฤทธิ์เมื่อสถานศึกษา ${targetSchool.name} ได้รับการสนับสนุนทรัพยากรร่วมและงบประมาณแก้ปัญหาความเหลื่อมล้ำ`
            : 'จำลองผลกระทบของการจัดสรรงบประมาณสนับสนุนเชิงพื้นที่เพื่อลดอัตราการออกกลางคัน สำหรับคณะกรรมการศึกษาธิการจังหวัดนราธิวาส (กศจ. นราธิวาส)'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="space-y-2 bg-slate-800/80 p-4 rounded-xl border border-slate-700">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-300">งบรถรับส่งนักเรียนพื้นที่ป่าเขา/แนวชายแดน:</span>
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
              {isSchoolOfficer && activeScopeMode === 'school' && targetSchool
                ? `คาดการณ์ผลลัพธ์ของ ${targetSchool.name}`
                : 'คาดการณ์ผลลัพธ์ใน จ.นราธิวาส'}
            </span>
            <div className="text-3xl font-black text-white mt-1">
              {simulatedAverageRisk}%
            </div>
            <div className="text-xs text-indigo-200 mt-1">
              อัตราเสี่ยงลดลงเหลือ {simulatedAverageRisk}% (จากเดิม {currentBaseRisk}%)
            </div>
            <div className="mt-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                {isSchoolOfficer && activeScopeMode === 'school' && targetSchool
                  ? `ช่วยผู้เรียนของ ${targetSchool.name} ได้ ~${simulatedSavedStudents} คน`
                  : `ช่วยนักเรียนนราธิวาสไม่ให้หลุดระบบได้ ~${simulatedSavedStudents} คน`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
