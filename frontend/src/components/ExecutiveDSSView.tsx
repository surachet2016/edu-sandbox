import React, { useState } from 'react';
import type { 
  EcosystemDimensionMetric, 
  LifePathwayStudent, 
  CommunityLearningSpace, 
  DSSPolicyScenario,
  School,
  StudentRiskProfile,
  OfficerUser
} from '../types';
import { 
  Compass, 
  Users, 
  MapPin, 
  AlertTriangle, 
  CheckCircle2, 
  BrainCircuit, 
  Sliders, 
  Printer, 
  ShieldCheck,
  Target
} from 'lucide-react';

interface Props {
  dimensions: EcosystemDimensionMetric[];
  cohortStudents: LifePathwayStudent[];
  learningSpaces: CommunityLearningSpace[];
  dssScenarios: DSSPolicyScenario[];
  schools: School[];
  studentRisks: StudentRiskProfile[];
  currentOfficer?: OfficerUser | null;
}

export const ExecutiveDSSView: React.FC<Props> = ({
  dimensions,
  cohortStudents,
  learningSpaces,
  dssScenarios,
  schools,
  studentRisks,
  currentOfficer,
}) => {
  const [activeTab, setActiveTab] = useState<'radar' | 'cohort' | 'spaces' | 'simulator'>('radar');
  const [dimensionFilter, setDimensionFilter] = useState<'all' | 'critical' | 'moderate' | 'healthy'>('all');
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(dssScenarios[0]?.id || '');
  const [budgetSlider, setBudgetSlider] = useState<number>(10.5); // Million THB
  const [cohortSchoolFilter, setCohortSchoolFilter] = useState<string>(
    currentOfficer?.schoolName || 'all'
  );

  React.useEffect(() => {
    if (currentOfficer?.schoolName) {
      setCohortSchoolFilter(currentOfficer.schoolName);
    } else {
      setCohortSchoolFilter('all');
    }
  }, [currentOfficer]);

  const displayedCohort = cohortStudents.filter((st) => {
    if (cohortSchoolFilter === 'all') return true;
    return st.schoolName === cohortSchoolFilter;
  });

  // Metrics calculations
  const totalStudents = schools.reduce((acc, s) => acc + s.studentCount, 0);
  const criticalDimensionsCount = dimensions.filter((d) => d.status === 'critical').length;
  const avgPreScore = (cohortStudents.reduce((acc, s) => acc + s.preScore, 0) / cohortStudents.length).toFixed(1);
  const avgPostScore = (cohortStudents.reduce((acc, s) => acc + s.postScore, 0) / cohortStudents.length).toFixed(1);
  const avgHopeScore = (cohortStudents.reduce((acc, s) => acc + s.hopeIndex, 0) / cohortStudents.length).toFixed(1);
  const totalVisitors = learningSpaces.reduce((acc, s) => acc + s.annualStudentVisitors, 0);

  const filteredDimensions = dimensions.filter((d) => {
    if (dimensionFilter === 'all') return true;
    return d.status === dimensionFilter;
  });

  const selectedScenario = dssScenarios.find((s) => s.id === selectedScenarioId) || dssScenarios[0];

  // Dynamic simulation calculations
  const simulatedDropoutReduction = (
    selectedScenario.expectedDropoutReductionPct * (budgetSlider / selectedScenario.budgetMln)
  ).toFixed(1);

  const simulatedCompetencyGain = (
    selectedScenario.expectedCompetencyGainPct * Math.sqrt(budgetSlider / selectedScenario.budgetMln)
  ).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Executive Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-slate-800">
        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 text-xs font-bold border border-blue-400/30">
              <BrainCircuit className="w-3.5 h-3.5 text-blue-300" />
              Executive DSS • Decision Support System (จ.นราธิวาส)
            </span>
            <span className="text-xs text-slate-300 font-medium">
              อ้างอิงกรอบวิจัย มนร. / บพท. (สัญญา A13F690201)
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mb-2">
            ระบบสนับสนุนการตัดสินใจเชิงนโยบายระดับจังหวัด
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
            ศูนย์วิเคราะห์สังเคราะห์ข้อมูลระบบนิเวศการเรียนรู้ 12 มิติ และผลการติดตามกลุ่มเป้าหมายผู้เรียน 800 คน
            สำหรับคณะกรรมการการศึกษาธิการจังหวัด (กศจ.นราธิวาส), ศอ.บต. และผู้บริหารสถานศึกษา เพื่อกำหนดนโยบายและจัดสรรงบประมาณอย่างแม่นยำ
          </p>

          {/* KPI Dashboard Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <span className="text-[11px] text-slate-300 block font-medium">สถานศึกษานำร่อง</span>
              <span className="text-2xl font-black text-white mt-1 block">
                {schools.length} <span className="text-xs font-normal text-blue-300">แห่ง (11 อำเภอ)</span>
              </span>
              <span className="text-[10px] text-emerald-400 font-semibold mt-1 block">
                นร. ในระบบ {totalStudents.toLocaleString()} คน
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <span className="text-[11px] text-slate-300 block font-medium">กลุ่มเป้าหมายเยาวชนวิจัย</span>
              <span className="text-2xl font-black text-amber-300 mt-1 block">
                800 <span className="text-xs font-normal text-amber-200">คน (ตามสัญญา)</span>
              </span>
              <span className="text-[10px] text-amber-300 font-semibold mt-1 block">
                คะแนนเฉลี่ยเพิ่ม +{Number(avgPostScore) - Number(avgPreScore)} คะแนน
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <span className="text-[11px] text-slate-300 block font-medium">ดัชนีความหวังผู้เรียน (Hope)</span>
              <span className="text-2xl font-black text-emerald-300 mt-1 block">
                {avgHopeScore} <span className="text-xs font-normal text-emerald-200">/ 100</span>
              </span>
              <span className="text-[10px] text-emerald-400 font-semibold mt-1 block">
                มีแผนเส้นทางชีวิต 100%
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <span className="text-[11px] text-slate-300 block font-medium">การใช้แหล่งเรียนรู้ 12 มิติ</span>
              <span className="text-2xl font-black text-cyan-300 mt-1 block">
                {totalVisitors.toLocaleString()} <span className="text-xs font-normal text-cyan-200">คน-ครั้ง/ปี</span>
              </span>
              <span className="text-[10px] text-rose-300 font-semibold mt-1 block">
                เฝ้าระวัง EWS {studentRisks.length} เคสเร่งด่วน
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setActiveTab('radar')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'radar'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>1. ดัชนีระบบนิเวศ 12 มิติ ({dimensions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('cohort')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'cohort'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>2. ผู้เรียนกลุ่มเป้าหมาย 800 คน & แผนชีวิต</span>
        </button>

        <button
          onClick={() => setActiveTab('spaces')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'spaces'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-200'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>3. ทุนชุมชนและแหล่งเรียนรู้ ({learningSpaces.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('simulator')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'simulator'
              ? 'bg-purple-600 text-white shadow-md shadow-purple-200'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>4. ตัวจำลองการตัดสินใจนโยบาย (What-If DSS)</span>
        </button>
      </div>

      {/* =================================================================== */}
      {/* TAB 1: 12-DIMENSION ECOSYSTEM HEALTH RADAR */}
      {/* =================================================================== */}
      {activeTab === 'radar' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div>
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <span>ดัชนีสุขภาพระบบนิเวศการเรียนรู้ 12 มิติ (จ.นราธิวาส)</span>
                {criticalDimensionsCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">
                    พบ {criticalDimensionsCount} มิติต้องเร่งแทรกแซง
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                วิเคราะห์สภาพแวดล้อมเพื่อสนับสนุนการวางแผนเชิงพื้นที่และการลดความเหลื่อมล้ำ
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs">
              <span className="text-slate-400 pl-2 font-medium">กรองสถานะ:</span>
              <button
                onClick={() => setDimensionFilter('all')}
                className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  dimensionFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                ทั้งหมด (12)
              </button>
              <button
                onClick={() => setDimensionFilter('critical')}
                className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  dimensionFilter === 'critical' ? 'bg-rose-500 text-white shadow-xs' : 'text-slate-600'
                }`}
              >
                วิกฤต (Critical)
              </button>
              <button
                onClick={() => setDimensionFilter('moderate')}
                className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  dimensionFilter === 'moderate' ? 'bg-amber-500 text-white shadow-xs' : 'text-slate-600'
                }`}
              >
                ปานกลาง
              </button>
              <button
                onClick={() => setDimensionFilter('healthy')}
                className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  dimensionFilter === 'healthy' ? 'bg-emerald-500 text-white shadow-xs' : 'text-slate-600'
                }`}
              >
                สุขภาวะดี
              </button>
            </div>
          </div>

          {/* Grid of 12 Dimensions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDimensions.map((dim) => (
              <div
                key={dim.dimensionNumber}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-blue-400 transition-all space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 block uppercase">
                      {dim.nameEn}
                    </span>
                    <h4 className="font-bold text-xs text-slate-900 mt-0.5">
                      {dim.name}
                    </h4>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      dim.status === 'critical'
                        ? 'bg-rose-100 text-rose-700 border border-rose-200'
                        : dim.status === 'moderate'
                        ? 'bg-amber-100 text-amber-700 border border-amber-200'
                        : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    {dim.score}/100 • {dim.status === 'critical' ? 'เร่งด่วน' : dim.status === 'moderate' ? 'เฝ้าระวัง' : 'พร้อม'}
                  </span>
                </div>

                {/* Score Progress Bar */}
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      dim.status === 'critical'
                        ? 'bg-rose-500'
                        : dim.status === 'moderate'
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${dim.score}%` }}
                  ></div>
                </div>

                {/* Key Issues */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-[11px] space-y-1">
                  <span className="font-bold text-slate-700 block">ประเด็นสำคัญในพื้นที่:</span>
                  <ul className="list-disc list-inside space-y-0.5 text-slate-600">
                    {dim.keyIssues.map((issue, i) => (
                      <li key={i} className="truncate" title={issue}>
                        {issue}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Policy Recommendation */}
                <div className="border-t border-slate-100 pt-2 text-[11px]">
                  <span className="font-bold text-blue-700 flex items-center gap-1">
                    <Target className="w-3 h-3 text-blue-600" />
                    ข้อเสนอแนะเชิงนโยบาย (กศจ.):
                  </span>
                  <p className="text-slate-600 mt-0.5 leading-snug">
                    {dim.policyActionNeeded}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: COHORT 800 & LIFE PATHWAY */}
      {/* =================================================================== */}
      {activeTab === 'cohort' && (
        <div className="space-y-6">
          {/* Cohort Overview Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-indigo-600" />
                  <span>ระบบติดตามกลุ่มเป้าหมายผู้เรียน 800 คน (Youth Cohort Tracker)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  ติดตามผลสัมฤทธิ์ก่อน-หลัง (Pre/Post Test), สมรรถนะ 4 มิติ และการจัดทำแผนเส้นทางชีวิต (Life Pathway Plan)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {currentOfficer?.schoolName && (
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
                    <button
                      onClick={() => setCohortSchoolFilter(currentOfficer.schoolName!)}
                      className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                        cohortSchoolFilter === currentOfficer.schoolName
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      🏫 เฉพาะ {currentOfficer.schoolName}
                    </button>
                    <button
                      onClick={() => setCohortSchoolFilter('all')}
                      className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                        cohortSchoolFilter === 'all'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      🏢 รวมทั้ง {schools.length} โรงเรียน
                    </button>
                  </div>
                )}
                <div className="text-right">
                  <span className="text-[11px] text-slate-400 block">ความก้าวหน้าผลสัมฤทธิ์</span>
                  <span className="font-black text-indigo-600 text-sm">
                    Pre {avgPreScore} ➔ Post {avgPostScore} (+{((Number(avgPostScore) - Number(avgPreScore)) / Number(avgPreScore) * 100).toFixed(1)}%)
                  </span>
                </div>
              </div>
            </div>

            {/* 4-Dimension Competencies Summary Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
              <div className="text-center p-2 rounded-lg bg-white shadow-2xs">
                <span className="text-[11px] font-semibold text-slate-600 block">1. ทักษะวิชาการ</span>
                <span className="text-lg font-black text-indigo-600 mt-1 block">75.3/100</span>
                <span className="text-[10px] text-slate-400">Academic Mastery</span>
              </div>
              <div className="text-center p-2 rounded-lg bg-white shadow-2xs">
                <span className="text-[11px] font-semibold text-slate-600 block">2. ทักษะปฏิบัติการอาชีพ</span>
                <span className="text-lg font-black text-emerald-600 mt-1 block">84.2/100</span>
                <span className="text-[10px] text-slate-400">Vocational Hands-on</span>
              </div>
              <div className="text-center p-2 rounded-lg bg-white shadow-2xs">
                <span className="text-[11px] font-semibold text-slate-600 block">3. ทักษะชีวิตและคุณค่าตนเอง</span>
                <span className="text-lg font-black text-amber-600 mt-1 block">84.8/100</span>
                <span className="text-[10px] text-slate-400">Life Skills & Resilience</span>
              </div>
              <div className="text-center p-2 rounded-lg bg-white shadow-2xs">
                <span className="text-[11px] font-semibold text-slate-600 block">4. การสื่อสารทวิภาษา</span>
                <span className="text-lg font-black text-purple-600 mt-1 block">81.2/100</span>
                <span className="text-[10px] text-slate-400">Bilingual Functional</span>
              </div>
            </div>

            {/* Student Records Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-700 font-bold border-y border-slate-200 uppercase">
                  <tr>
                    <th className="py-2.5 px-3">รหัส / ชื่อผู้เรียน (PDPA)</th>
                    <th className="py-2.5 px-3">โรงเรียน / ชั้น</th>
                    <th className="py-2.5 px-3 text-center">ก่อน ➔ หลัง</th>
                    <th className="py-2.5 px-3 text-center">ดัชนีความหวัง (Hope)</th>
                    <th className="py-2.5 px-3">เป้าหมายเส้นทางชีวิต (Career Goal)</th>
                    <th className="py-2.5 px-3">โครงงานชุมชนจริง</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {displayedCohort.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3">
                        <span className="font-bold text-slate-900 block">{st.nameMasked}</span>
                        <span className="text-[10px] font-mono text-slate-400">{st.studentCode}</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-medium text-slate-800">{st.schoolName}</span>
                        <span className="text-[10px] text-slate-400 block">{st.grade} • อ.{st.district}</span>
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold">
                        <span className="text-slate-400">{st.preScore}</span>
                        <span className="mx-1 text-slate-300">➔</span>
                        <span className="text-emerald-600">{st.postScore}</span>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="inline-flex items-center gap-1 font-bold text-amber-700 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[11px]">
                          ⭐ {st.hopeIndex}/100
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-semibold text-blue-700 block">{st.careerGoal}</span>
                        <span className="text-[10px] text-emerald-600">✓ มีแผนเส้นทางชีวิต</span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 truncate max-w-[200px]" title={st.communityProjectTitle}>
                        {st.communityProjectTitle}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: COMMUNITY LEARNING SPACES (12 DIMENSIONS) */}
      {/* =================================================================== */}
      {activeTab === 'spaces' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-600" />
                  <span>ทำเนียบทุนชุมชนและแหล่งเรียนรู้เชิงพื้นที่ 12 มิติ (Community Capital Spaces)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  ฐานข้อมูลปราชญ์ท้องถิ่น แหล่งประวัติศาสตร์ ป่าพรุ และศูนย์วิทยาศาสตร์ พร้อมสถิติการใช้งานจริงของโรงเรียน
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                พร้อมใช้งาน {learningSpaces.length} แห่ง
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {learningSpaces.map((space) => (
                <div
                  key={space.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-emerald-500 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold uppercase">
                        {space.code}
                      </span>
                      <h4 className="font-bold text-sm text-slate-900 mt-1.5">{space.title}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">📍 {space.locationDescription}</p>
                    </div>
                    <span className="text-xs font-bold text-slate-700 px-2 py-1 rounded-xl bg-white border border-slate-200 shrink-0">
                      👥 {space.annualStudentVisitors.toLocaleString()} คน-ครั้ง/ปี
                    </span>
                  </div>

                  {/* Artifacts and Mentor */}
                  <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs space-y-1.5">
                    <div className="flex items-center gap-1.5 text-blue-700 font-semibold">
                      <span>ปราชญ์ / ผู้ดูแล:</span>
                      <span className="text-slate-800 font-normal">{space.mentorName}</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {space.keyArtifacts.map((art, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                          • {art}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Curriculum Links */}
                  <div className="text-[11px] text-slate-600 flex items-center justify-between">
                    <span>เชื่อมโยงหลักสูตร: {space.curriculumLinks.join(', ')}</span>
                    <span className="font-bold text-emerald-700 text-xs shrink-0">
                      {space.schoolPartnerCount} โรงเรียนคู่พัฒนา
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: WHAT-IF POLICY DECISION SIMULATOR */}
      {/* =================================================================== */}
      {activeTab === 'simulator' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Sliders className="w-5 h-5 text-purple-600" />
                <span>ตัวจำลองการตัดสินใจเชิงนโยบาย (What-If Policy Decision Simulator)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                จำลองผลกระทบต่ออัตราการลดเด็กหลุดออกจากระบบและผลสัมฤทธิ์การเรียนรู้ จากการจัดสรรงบประมาณในมาตรการต่างๆ
              </p>
            </div>

            {/* Scenario Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                เลือกมาตรการเชิงนโยบายที่ต้องการจำลองผล:
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {dssScenarios.map((sc) => (
                  <button
                    key={sc.id}
                    onClick={() => setSelectedScenarioId(sc.id)}
                    className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      selectedScenarioId === sc.id
                        ? 'border-purple-600 bg-purple-50/50 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                        คะแนนแนะนำ {sc.recommendationScore}/100
                      </span>
                      <span className="text-xs font-bold text-slate-800">
                        {sc.budgetMln} ล้านบาท
                      </span>
                    </div>
                    <h4 className="font-bold text-xs text-slate-900 mt-1 leading-snug">
                      {sc.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                      {sc.targetPillar}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Budget Adjustment */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-xs text-slate-900">
                    ปรับเปลี่ยนขนาดงบประมาณสนับสนุนระดับจังหวัด (งบ บพท. + อบจ. + ศอ.บต.)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    เลื่อนแถบเพื่อดูผลกระทบแบบไดนามิกตามแบบจำลอง Social Return on Investment (SROI)
                  </p>
                </div>
                <span className="text-lg font-black text-purple-700 bg-white px-3 py-1 rounded-xl border border-purple-200 shadow-2xs">
                  {budgetSlider.toFixed(1)} ล้านบาท
                </span>
              </div>

              <input
                type="range"
                min={2.0}
                max={25.0}
                step={0.5}
                value={budgetSlider}
                onChange={(e) => setBudgetSlider(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
              />

              {/* Projected Outcomes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-center">
                  <span className="text-[11px] text-slate-500 block">คาดการณ์ลดเด็กหลุดออกจากระบบ</span>
                  <span className="text-xl font-black text-emerald-600 mt-1 block">
                    -{simulatedDropoutReduction}%
                  </span>
                  <span className="text-[10px] text-slate-400">จากสถิติฐานข้อมูล EWS</span>
                </div>

                <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-center">
                  <span className="text-[11px] text-slate-500 block">คาดการณ์คะแนนสมรรถนะเพิ่มขึ้น</span>
                  <span className="text-xl font-black text-indigo-600 mt-1 block">
                    +{simulatedCompetencyGain}%
                  </span>
                  <span className="text-[10px] text-slate-400">สมรรถนะ 4 มิติผู้เรียน</span>
                </div>

                <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-center">
                  <span className="text-[11px] text-slate-500 block">จำนวนนักเรียนที่ได้รับประโยชน์</span>
                  <span className="text-xl font-black text-blue-600 mt-1 block">
                    {Math.round(selectedScenario.affectedStudentsCount * Math.sqrt(budgetSlider / selectedScenario.budgetMln)).toLocaleString()} คน
                  </span>
                  <span className="text-[10px] text-slate-400">ใน {schools.length} โรงเรียนนำร่อง</span>
                </div>
              </div>
            </div>

            {/* Pros and Risks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 space-y-1.5">
                <h5 className="font-bold text-emerald-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  จุดแข็งและผลประโยชน์เชิงนโยบาย (Pros)
                </h5>
                <ul className="list-disc list-inside space-y-1 text-emerald-800">
                  {selectedScenario.pros.map((pro, i) => (
                    <li key={i}>{pro}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 space-y-1.5">
                <h5 className="font-bold text-amber-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  ความเสี่ยงและมาตรการควบคุม (Risk Management)
                </h5>
                <ul className="list-disc list-inside space-y-1 text-amber-800">
                  {selectedScenario.risks.map((risk, i) => (
                    <li key={i}>{risk}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>คำนวณตามสูตรการประเมินความคุ้มค่าโครงการวิจัย บพท. & ววน.</span>
              </div>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>พิมพ์รายงานสรุปผลการตัดสินใจ (DSS Executive Brief)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
