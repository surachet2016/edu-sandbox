import React, { useState } from 'react';
import type { School, CompetencyNode, EcoBadge, SharedResource, SandboxMeasure, StudentRiskProfile } from '../types';
import { 
  Settings, 
  School as SchoolIcon, 
  Layers, 
  Award, 
  Share2, 
  Scale, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  ShieldAlert, 
  UserCheck 
} from 'lucide-react';

interface Props {
  schools: School[];
  setSchools: React.Dispatch<React.SetStateAction<School[]>>;
  competencies: CompetencyNode[];
  setCompetencies: React.Dispatch<React.SetStateAction<CompetencyNode[]>>;
  badges: EcoBadge[];
  setBadges: React.Dispatch<React.SetStateAction<EcoBadge[]>>;
  resources: SharedResource[];
  setResources: React.Dispatch<React.SetStateAction<SharedResource[]>>;
  measures: SandboxMeasure[];
  setMeasures: React.Dispatch<React.SetStateAction<SandboxMeasure[]>>;
  studentRisks: StudentRiskProfile[];
  setStudentRisks: React.Dispatch<React.SetStateAction<StudentRiskProfile[]>>;
}

export const AdminManagementView: React.FC<Props> = ({
  schools,
  setSchools,
  competencies,
  setCompetencies,
  badges,
  setBadges,
  resources,
  setResources,
  measures,
  setMeasures,
  studentRisks,
  setStudentRisks,
}) => {
  const [activeAdminTab, setActiveAdminTab] = useState<'schools' | 'competencies' | 'resources' | 'badges' | 'measures' | 'risks' | 'rbac'>('schools');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Forms states for creation modals
  const [showAddSchoolModal, setShowAddSchoolModal] = useState(false);
  const [newSchoolName, setNewSchoolName] = useState('');
  const [newSchoolProvince, setNewSchoolProvince] = useState('นราธิวาส');
  const [newSchoolDistrict, setNewSchoolDistrict] = useState('');
  const [newSchoolIsCore, setNewSchoolIsCore] = useState(false);
  const [newSchoolStudents, setNewSchoolStudents] = useState(300);

  const [showAddCompetencyModal, setShowAddCompetencyModal] = useState(false);
  const [newCompCode, setNewCompCode] = useState('');
  const [newCompTitle, setNewCompTitle] = useState('');
  const [newCompCategory, setNewCompCategory] = useState<'academic' | 'vocational' | 'life_skill' | 'local_culture'>('academic');
  const [newCompDesc, setNewCompDesc] = useState('');

  const [showAddResourceModal, setShowAddResourceModal] = useState(false);
  const [newResTitle, setNewResTitle] = useState('');
  const [newResType, setNewResType] = useState<'teacher' | 'lab' | 'mobile_van' | 'kit'>('teacher');
  const [newResOwner, setNewResOwner] = useState(schools[0]?.name || '');
  const [newResDesc, setNewResDesc] = useState('');

  const notify = (msg: string) => {
    setFeedbackMessage(msg);
    setTimeout(() => setFeedbackMessage(null), 3000);
  };

  // 1. Delete Handlers
  const handleDeleteSchool = (id: string, name: string) => {
    if (confirm(`ยืนยันการลบสถานศึกษา: "${name}" ออกจากระบบ?`)) {
      setSchools((prev) => prev.filter((s) => s.id !== id));
      notify(`ลบโรงเรียน ${name} เรียบร้อยแล้ว`);
    }
  };

  const handleDeleteCompetency = (id: string, code: string) => {
    if (confirm(`ยืนยันการลบโหนดสมรรถนะ: ${code}?`)) {
      setCompetencies((prev) => prev.filter((c) => c.id !== id));
      notify(`ลบโหนดสมรรถนะ ${code} เรียบร้อยแล้ว`);
    }
  };

  const handleDeleteResource = (id: string, title: string) => {
    if (confirm(`ยืนยันการลบทรัพยากร: "${title}"?`)) {
      setResources((prev) => prev.filter((r) => r.id !== id));
      notify(`ลบทรัพยากรแบ่งปันเรียบร้อยแล้ว`);
    }
  };

  const handleDeleteBadge = (id: string, name: string) => {
    if (confirm(`ยืนยันการลบเหรียญสมรรถนะ: "${name}"?`)) {
      setBadges((prev) => prev.filter((b) => b.id !== id));
      notify(`ลบเหรียญ ${name} เรียบร้อยแล้ว`);
    }
  };

  const handleDeleteMeasure = (id: string, title: string) => {
    if (confirm(`ยืนยันการลบมาตรการ Sandbox: "${title}"?`)) {
      setMeasures((prev) => prev.filter((m) => m.id !== id));
      notify(`ลบมาตรการ Sandbox เรียบร้อยแล้ว`);
    }
  };

  // 2. Add Handlers
  const handleAddSchool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchoolName.trim() || !newSchoolDistrict.trim()) return;

    const newSchool: School = {
      id: `sch-${Date.now()}`,
      code: `SCH-${newSchoolProvince.substring(0, 4).toUpperCase()}-${Math.floor(10 + Math.random() * 90)}`,
      name: newSchoolName,
      province: newSchoolProvince,
      district: newSchoolDistrict,
      isCoreSchool: newSchoolIsCore,
      studentCount: Number(newSchoolStudents),
      dropoutRiskRate: 5.5,
      masteryAvg: 70.0,
      lat: 6.4 + Math.random() * 0.4,
      lng: 101.2 + Math.random() * 0.6,
    };

    setSchools((prev) => [newSchool, ...prev]);
    setShowAddSchoolModal(false);
    setNewSchoolName('');
    setNewSchoolDistrict('');
    notify(`เพิ่มโรงเรียน "${newSchool.name}" เข้าสู่ระบบเรียบร้อย!`);
  };

  const handleAddCompetency = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompCode.trim() || !newCompTitle.trim()) return;

    const newComp: CompetencyNode = {
      id: `node-${Date.now()}`,
      code: newCompCode.toUpperCase(),
      title: newCompTitle,
      category: newCompCategory,
      gradeLevel: 7,
      description: newCompDesc || 'สมรรถนะที่กำหนดขึ้นใหม่โดยผู้ดูแลระบบ',
      prerequisites: [],
      status: 'available',
    };

    setCompetencies((prev) => [...prev, newComp]);
    setShowAddCompetencyModal(false);
    setNewCompCode('');
    setNewCompTitle('');
    setNewCompDesc('');
    notify(`เพิ่มโหนดสมรรถนะ "${newComp.code}" เรียบร้อย!`);
  };

  const handleAddResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResTitle.trim()) return;

    const newRes: SharedResource = {
      id: `res-${Date.now()}`,
      title: newResTitle,
      type: newResType,
      ownerSchool: newResOwner,
      description: newResDesc || 'ทรัพยากรส่วนกลางสำหรับแบ่งปันข้ามสถานศึกษา',
      availabilityDays: ['จันทร์', 'พุธ', 'ศุกร์'],
      status: 'available',
    };

    setResources((prev) => [newRes, ...prev]);
    setShowAddResourceModal(false);
    setNewResTitle('');
    setNewResDesc('');
    notify(`ลงทะเบียนทรัพยากรแบ่งปันใหม่เรียบร้อย!`);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {feedbackMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-xs font-semibold animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-zinc-900 to-stone-900 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/30 text-xs font-semibold mb-2">
              <Settings className="w-3.5 h-3.5 text-rose-400" />
              ศูนย์ควบคุมและบริหารจัดการระบบ (Admin Management Console)
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              ศูนย์จัดการข้อมูล (Back-Office CRUD) & ขอบเขตสิทธิ์ผู้ใช้
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              จัดการฐานข้อมูลสถานศึกษา, ผังสมรรถนะ DAG, คลังเหรียญ Open Badges, ทรัพยากรแบ่งปัน, มาตรการ Sandbox 
              และตรวจสอบตารางกำหนดสิทธิ์ผู้ใช้งาน (RBAC Matrix) ตามมาตรฐาน PDPA
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/20 text-xs text-center">
            <span className="text-slate-300 block font-semibold">ระดับสิทธิ์ปัจจุบัน</span>
            <span className="text-lg font-black text-white">System / School Admin</span>
            <span className="text-[10px] text-emerald-400 block font-mono">Full CRUD Granted</span>
          </div>
        </div>
      </div>

      {/* Admin Sub-tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveAdminTab('schools')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeAdminTab === 'schools'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <SchoolIcon className="w-4 h-4" />
          <span>1. จัดการโรงเรียน ({schools.length})</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('competencies')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeAdminTab === 'competencies'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>2. ผังสมรรถนะ DAG ({competencies.length})</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('resources')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeAdminTab === 'resources'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Share2 className="w-4 h-4" />
          <span>3. ทรัพยากรแบ่งปัน ({resources.length})</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('badges')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeAdminTab === 'badges'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>4. คลังเหรียญ Badges ({badges.length})</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('measures')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeAdminTab === 'measures'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Scale className="w-4 h-4" />
          <span>5. มาตรการ Sandbox ({measures.length})</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('risks')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeAdminTab === 'risks'
              ? 'bg-rose-600 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-rose-500" />
          <span>6. เด็กกลุ่มเปราะบาง EWS ({studentRisks.length})</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('rbac')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeAdminTab === 'rbac'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <UserCheck className="w-4 h-4 text-emerald-500" />
          <span>7. ขอบเขตสิทธิ์ User (RBAC Scope Matrix)</span>
        </button>
      </div>

      {/* TAB 1: SCHOOLS MANAGEMENT */}
      {activeAdminTab === 'schools' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-bold text-slate-900 text-lg">
                ระบบจัดการสถานศึกษา (School Registry CRUD)
              </h2>
              <p className="text-xs text-slate-500">
                เพิ่มโรงเรียนแกนนำ (Core School) โรงเรียนเครือข่าย ปรับปรุงพิกัด หรือลบสถานศึกษาออกจากระบบ Sandbox
              </p>
            </div>
            <button
              onClick={() => setShowAddSchoolModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>เพิ่มโรงเรียนใหม่</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-3 py-3">รหัสสถานศึกษา</th>
                  <th className="px-3 py-3">ชื่อสถานศึกษา</th>
                  <th className="px-3 py-3">จังหวัด / อำเภอ</th>
                  <th className="px-3 py-3">ประเภท</th>
                  <th className="px-3 py-3 text-right">จำนวนนักเรียน</th>
                  <th className="px-3 py-3 text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {schools.map((school) => (
                  <tr key={school.id} className="hover:bg-slate-50">
                    <td className="px-3 py-3 font-mono font-bold text-slate-600">
                      <div>{school.code}</div>
                      {school.pilotYear && (
                        <div className="text-[10px] text-slate-400 font-normal">ปีเริ่ม {school.pilotYear}</div>
                      )}
                    </td>
                    <td className="px-3 py-3 font-semibold text-slate-900">
                      <div>{school.name}</div>
                      <div className="text-[10px] text-slate-500 font-normal mt-0.5 space-y-0.5">
                        {school.directorName && <div><span className="font-medium text-slate-600">ผู้บริหาร:</span> {school.directorName}</div>}
                        {school.coordinatorName && <div className="text-slate-400"><span className="font-medium text-slate-500">ประสานงาน:</span> {school.coordinatorName}</div>}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-slate-600">
                      <div>จ.{school.province} (อ.{school.district})</div>
                      {school.subdistrict && school.subdistrict !== '-' && (
                        <div className="text-[10px] text-slate-400">ต.{school.subdistrict}</div>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-col gap-1 items-start">
                        {school.curriculumModel && school.curriculumModel !== '-' && (
                          <span className="px-2 py-0.5 rounded text-[10px] bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200">
                            {school.curriculumModel}
                          </span>
                        )}
                        {school.isCoreSchool ? (
                          <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold text-[10px]">
                            ★ Core School (แกนนำ)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px]">
                            Satellite (เครือข่าย)
                          </span>
                        )}
                        {school.status === 'disabled' && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] bg-slate-200 text-slate-600 font-semibold">
                            รอเข้าร่วม (Disabled)
                          </span>
                        )}
                        {school.status === 'withdrawn' && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] bg-rose-100 text-rose-700 font-bold border border-rose-200">
                            ✕ ถอนตัวออกจากโครงการ (Withdrawn)
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right font-mono font-semibold">
                      {school.studentCount} คน
                    </td>
                    <td className="px-3 py-3 text-center">
                      <button
                        onClick={() => handleDeleteSchool(school.id, school.name)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="ลบสถานศึกษา"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: COMPETENCIES MANAGEMENT */}
      {activeAdminTab === 'competencies' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-bold text-slate-900 text-lg">
                ระบบจัดการผังสมรรถนะ (Competency DAG Knowledge Graph CRUD)
              </h2>
              <p className="text-xs text-slate-500">
                เพิ่ม/แก้ไข/ลบ โหนดสมรรถนะหลัก กิ่งสอนเสริม (Remedial Branch) และวิชาพหุภาษา
              </p>
            </div>
            <button
              onClick={() => setShowAddCompetencyModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>สร้างโหนดสมรรถนะใหม่</span>
            </button>
          </div>

          <div className="space-y-3">
            {competencies.map((comp) => (
              <div
                key={comp.id}
                className="p-4 rounded-xl border border-slate-200 bg-white hover:border-blue-300 flex items-start justify-between gap-4 transition-all"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                      {comp.code}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      {comp.category}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mt-1.5">
                    {comp.title}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1">
                    {comp.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleDeleteCompetency(comp.id, comp.code)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    title="ลบโหนดนี้"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SHARED RESOURCES MANAGEMENT */}
      {activeAdminTab === 'resources' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-bold text-slate-900 text-lg">
                ระบบจัดการทรัพยากรส่วนกลาง (Shared Resource Clearinghouse CRUD)
              </h2>
              <p className="text-xs text-slate-500">
                เพิ่มครูหมุนเวียน ห้องแล็บวิทยาศาสตร์ รถโมบายล์ หรือรีเซ็ตสถานะการจอง
              </p>
            </div>
            <button
              onClick={() => setShowAddResourceModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>ลงทะเบียนทรัพยากรใหม่</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {resources.map((res) => (
              <div
                key={res.id}
                className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {res.type}
                    </span>
                    <button
                      onClick={() => handleDeleteResource(res.id, res.title)}
                      className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                      title="ลบรายการ"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    {res.title}
                  </h4>
                  <div className="text-xs text-blue-700 mt-1">
                    {res.ownerSchool}
                  </div>
                  <p className="text-xs text-slate-600 mt-2">
                    {res.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                    res.status === 'available' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {res.status === 'available' ? 'พร้อมให้บริการ' : 'จองแล้ว'}
                  </span>
                  {res.status === 'booked' && (
                    <button
                      onClick={() => {
                        setResources((prev) =>
                          prev.map((r) => (r.id === res.id ? { ...r, status: 'available' } : r))
                        );
                        notify(`ปลดสถานะการจองของ "${res.title}" สำเร็จ`);
                      }}
                      className="text-blue-600 font-bold hover:underline cursor-pointer"
                    >
                      รีเซ็ตเป็นว่าง
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: BADGES MANAGEMENT */}
      {activeAdminTab === 'badges' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-bold text-slate-900 text-lg">
                ระบบจัดการเหรียญสมรรถนะ (Open Badges 3.0 CRUD)
              </h2>
              <p className="text-xs text-slate-500">
                เพิ่มเหรียญทักษะอาชีพ ภูมิปัญญาท้องถิ่น หรือกำหนดเกณฑ์การประเมิน
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className="p-4 rounded-xl border border-slate-200 bg-white flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-slate-500">
                      {badge.code}
                    </span>
                    <span className="text-[10px] font-bold uppercase text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                      {badge.category}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    {badge.name}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1">
                    {badge.criteria}
                  </p>
                  <div className="text-[11px] text-slate-400 mt-2">
                    ผู้ออก: {badge.issuer}
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteBadge(badge.id, badge.name)}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors shrink-0 cursor-pointer"
                  title="ลบเหรียญ"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: MEASURES MANAGEMENT */}
      {activeAdminTab === 'measures' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-bold text-slate-900 text-lg">
                ระบบจัดการมาตรการ Sandbox (Regulatory Measures CRUD)
              </h2>
              <p className="text-xs text-slate-500">
                จัดการรายการมาตรการผ่อนปรนกฎระเบียบ และการประเมินผล A/B
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {measures.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-xl border border-slate-200 bg-white flex items-start justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded">
                      {m.code}
                    </span>
                    <span className="text-xs font-bold text-emerald-700">
                      {m.status}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mt-1.5">
                    {m.title}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1">
                    <strong>ระเบียบที่ผ่อนปรน:</strong> {m.regulationWaived}
                  </p>
                </div>

                <button
                  onClick={() => handleDeleteMeasure(m.id, m.title)}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors shrink-0 cursor-pointer"
                  title="ลบมาตรการ"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: STUDENT RISKS MANAGEMENT (EWS) */}
      {activeAdminTab === 'risks' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-bold text-slate-900 text-lg">
                ระบบจัดการเด็กกลุ่มเปราะบาง (Early Warning Cases CRUD)
              </h2>
              <p className="text-xs text-slate-500">
                ข้อมูลการคัดกรองความเสี่ยงนักเรียนหลุดออกจากระบบตามมาตรฐาน PDPA
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {studentRisks.map((student) => (
              <div
                key={student.id}
                className="p-4 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{student.studentNameMasked}</span>
                    <span className="font-mono text-xs text-slate-500">({student.studentCode})</span>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                      {student.riskLevel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    {student.schoolName} • อัตราเข้าเรียน {student.attendanceRate}% • ดัชนีความยากจน {student.povertyScore}/100
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={student.interventionStatus}
                    onChange={(e) => {
                      const newStatus = e.target.value as any;
                      setStudentRisks((prev) =>
                        prev.map((s) => (s.id === student.id ? { ...s, interventionStatus: newStatus } : s))
                      );
                      notify(`อัปเดตสถานะของ ${student.studentNameMasked} เป็น "${newStatus}" เรียบร้อย`);
                    }}
                    className="text-xs font-semibold px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer"
                  >
                    <option value="pending">รอการประสาน (Pending)</option>
                    <option value="in_action">กำลังช่วยเหลือ (In Action)</option>
                    <option value="resolved">ช่วยเหลือสำเร็จ (Resolved)</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: RBAC USER SCOPE MATRIX */}
      {activeAdminTab === 'rbac' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div>
            <h2 className="font-bold text-slate-900 text-lg">
              ตารางกำหนดสิทธิ์และขอบเขตผู้ใช้งาน (RBAC Scope Matrix)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              กำหนดสิทธิ์การเข้าถึงข้อมูล (Create, Read, Update, Delete) ให้สอดคล้องกับ พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA) สำหรับสถานศึกษา
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border border-slate-200 rounded-xl overflow-hidden">
              <thead className="bg-slate-900 text-white uppercase text-[11px]">
                <tr>
                  <th className="px-4 py-3">บทบาท (Role)</th>
                  <th className="px-3 py-3">ใส่ข้อมูลได้ (Create)</th>
                  <th className="px-3 py-3">ดูข้อมูลได้ (Read)</th>
                  <th className="px-3 py-3">แก้ไขข้อมูลได้ (Update)</th>
                  <th className="px-3 py-3">ลบข้อมูลได้ (Delete)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr className="bg-rose-50/40">
                  <td className="px-4 py-3 font-bold text-rose-900">
                    🏛️ ผู้ดูแลระบบส่วนกลาง / ศธจ. / กศจ.<br/>
                    <span className="text-[10px] font-normal text-slate-500 font-mono">(Super Admin / Sandbox Admin)</span>
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    • เพิ่มสถานศึกษาใน Sandbox<br/>
                    • ร่างมาตรการผ่อนปรนกฎเกณฑ์<br/>
                    • เพิ่มงบประมาณสนับสนุน (DSS)
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    • สถิติการศึกษาเชิงพื้นที่ 3 จชต.<br/>
                    • แดชบอร์ดความเสี่ยงหลุดภาพรวม<br/>
                    • ผลสัมฤทธิ์กลุ่ม A/B ทุกโรงเรียน
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    • แก้ไขมาตรการ Sandbox<br/>
                    • ปรับระดับความเสี่ยงเชิงพื้นที่<br/>
                    • อนุมัติการขยายผลระดับประเทศ
                  </td>
                  <td className="px-3 py-3 text-rose-700 font-semibold">
                    • ลบสถานศึกษา / มาตรการ<br/>
                    • เพิกถอนสิทธิ์ผู้ใช้<br/>
                    • รีเซ็ตระบบ
                  </td>
                </tr>

                <tr className="bg-blue-50/40">
                  <td className="px-4 py-3 font-bold text-blue-900">
                    🏫 ผู้บริหารสถานศึกษา / โรงเรียนแกนนำ<br/>
                    <span className="text-[10px] font-normal text-slate-500 font-mono">(School Admin / Core School)</span>
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    • ลงทะเบียนทรัพยากรเพื่อแบ่งปัน<br/>
                    • ร้องขอครูหมุนเวียน / รถโมบายล์<br/>
                    • ส่งต่อเคสเด็กเปราะบางให้อบจ.
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    • แดชบอร์ดนักเรียนในโรงเรียนตนเอง<br/>
                    • สถานะทรัพยากรส่วนกลาง<br/>
                    • ผลประเมินสมรรถนะผู้เรียน
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    • ข้อมูลพื้นฐานโรงเรียน<br/>
                    • อัปเดตสถานะการช่วยเหลือเด็ก<br/>
                    • ยืนยันผลการรับเหรียญสมรรถนะ
                  </td>
                  <td className="px-3 py-3 text-slate-600">
                    • ลบทรัพยากรที่โรงเรียนลงทะเบียนไว้<br/>
                    • ยกเลิกคำขอจองใช้ทรัพยากร
                  </td>
                </tr>

                <tr>
                  <td className="px-4 py-3 font-bold text-slate-900">
                    👨‍🏫 ครูผู้สอน / ครูประจำวิชา<br/>
                    <span className="text-[10px] font-normal text-slate-500 font-mono">(Teacher / Facilitator)</span>
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    • เพิ่มแบบฝึกหัดและข้อสอบ IRT<br/>
                    • ออกเหรียญ Open Badges ให้นักเรียน<br/>
                    • บันทึกการสอนเสริม (Remedial)
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    • คะแนนและการทำแบบทดสอบนักเรียน<br/>
                    • คลังสื่อการสอนสองภาษา<br/>
                    • ผังความก้าวหน้า DAG ของห้องเรียน
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    • แก้ไขคะแนนประเมินสมรรถนะ<br/>
                    • อัปเดตสถานะการเข้าเรียน
                  </td>
                  <td className="px-3 py-3 text-slate-500">
                    • ลบโจทย์แบบทดสอบที่ตนเองสร้าง
                  </td>
                </tr>

                <tr className="bg-slate-50">
                  <td className="px-4 py-3 font-bold text-slate-900">
                    🎓 นักเรียน / ผู้เรียน<br/>
                    <span className="text-[10px] font-normal text-slate-500 font-mono">(Student)</span>
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    • ส่งคำตอบแบบประเมินวินิจฉัย<br/>
                    • อัปโหลดผลงานโครงงาน (PBL Evidence)<br/>
                    • ร้องขอเคลมเหรียญสมรรถนะ
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    • เนื้อหาบทเรียนและสื่อสองภาษา<br/>
                    • ผัง DAG และเหรียญตนเองเท่านั้น<br/>
                    • ทำเนียบปราชญ์ชุมชนที่ติดต่อได้
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    • แก้ไขโปรไฟล์ส่วนตัว (ภาษาที่ถนัด)
                  </td>
                  <td className="px-3 py-3 text-rose-500">
                    ❌ ไม่มีสิทธิ์ลบข้อมูลใดๆ ในระบบ
                  </td>
                </tr>

                <tr>
                  <td className="px-4 py-3 font-bold text-teal-900">
                    🤝 ปราชญ์ชุมชน / ภาคี อปท. / ภาคเอกชน<br/>
                    <span className="text-[10px] font-normal text-slate-500 font-mono">(Community Mentor / Partner)</span>
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    • ประเมินและรับรองโครงงานนักเรียน (Endorsement)<br/>
                    • ลงทะเบียนเป็นพี่เลี้ยงชุมชน
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    • รายชื่อโครงงานเยาวชนที่ตนเป็นพี่เลี้ยง<br/>
                    • ทรัพยากรและโจทย์พัฒนาของชุมชน
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    • อัปเดตข้อมูลความเชี่ยวชาญส่วนตัว
                  </td>
                  <td className="px-3 py-3 text-rose-500">
                    ❌ ไม่มีสิทธิ์ลบข้อมูลโครงสร้างหลัก
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal 1: Add School */}
      {showAddSchoolModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="font-bold text-slate-900 text-lg mb-4">
              เพิ่มสถานศึกษาเข้าสู่โครงการ Sandbox
            </h3>

            <form onSubmit={handleAddSchool} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">ชื่อโรงเรียน:</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น โรงเรียนเทศบาล 1 (พัฒนาวิทย์)"
                  value={newSchoolName}
                  onChange={(e) => setNewSchoolName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">จังหวัด:</label>
                  <select
                    value={newSchoolProvince}
                    onChange={(e) => setNewSchoolProvince(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  >
                    <option value="นราธิวาส">นราธิวาส (Active Sandbox)</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">อำเภอ:</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น เมือง, ตากใบ"
                    value={newSchoolDistrict}
                    onChange={(e) => setNewSchoolDistrict(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">จำนวนนักเรียนโดยประมาณ:</label>
                <input
                  type="number"
                  min="50"
                  max="3000"
                  value={newSchoolStudents}
                  onChange={(e) => setNewSchoolStudents(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isCore"
                  checked={newSchoolIsCore}
                  onChange={(e) => setNewSchoolIsCore(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded cursor-pointer"
                />
                <label htmlFor="isCore" className="font-semibold text-slate-800 cursor-pointer">
                  กำหนดเป็นโรงเรียนแกนนำ (Core School)
                </label>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddSchoolModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold cursor-pointer"
                >
                  บันทึกข้อมูล
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Add Competency */}
      {showAddCompetencyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="font-bold text-slate-900 text-lg mb-4">
              สร้างโหนดสมรรถนะใหม่ (Add DAG Node)
            </h3>

            <form onSubmit={handleAddCompetency} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">รหัสสมรรถนะ (Code):</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น SCI-ECO-01"
                  value={newCompCode}
                  onChange={(e) => setNewCompCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">ชื่อสมรรถนะ:</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น วิทยาศาสตร์สิ่งแวดล้อมป่าชายเลน"
                  value={newCompTitle}
                  onChange={(e) => setNewCompTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">หมวดหมู่:</label>
                <select
                  value={newCompCategory}
                  onChange={(e) => setNewCompCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 cursor-pointer"
                >
                  <option value="academic">วิชาการแกนกลาง (Academic)</option>
                  <option value="vocational">ทักษะอาชีพนวัตกรรม (Vocational)</option>
                  <option value="life_skill">ทักษะชีวิต (Life Skill)</option>
                  <option value="local_culture">ภาษาและพหุวัฒนธรรม (Local Culture)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">คำอธิบายสมรรถนะ:</label>
                <textarea
                  rows={3}
                  placeholder="คำอธิบายเกณฑ์และสิ่งที่ผู้เรียนต้องปฏิบัติได้"
                  value={newCompDesc}
                  onChange={(e) => setNewCompDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCompetencyModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold cursor-pointer"
                >
                  สร้างโหนด
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Add Resource */}
      {showAddResourceModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="font-bold text-slate-900 text-lg mb-4">
              ลงทะเบียนทรัพยากรส่วนกลางเพื่อแบ่งปัน
            </h3>

            <form onSubmit={handleAddResource} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">ชื่อทรัพยากร / บริการ:</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น ครูผู้เชี่ยวชาญภาษาอังกฤษเพื่ออาชีพ"
                  value={newResTitle}
                  onChange={(e) => setNewResTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">ประเภททรัพยากร:</label>
                <select
                  value={newResType}
                  onChange={(e) => setNewResType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 cursor-pointer"
                >
                  <option value="teacher">ครูผู้เชี่ยวชาญหมุนเวียน (Specialist Teacher)</option>
                  <option value="lab">ห้องปฏิบัติการเฉพาะทาง (Laboratory)</option>
                  <option value="mobile_van">รถนวัตกรรมเคลื่อนที่ (Mobile Unit)</option>
                  <option value="kit">ชุดอุปกรณ์และสื่อดิจิทัล (Digital Kit)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">สถานศึกษาต้นสังกัด:</label>
                <select
                  value={newResOwner}
                  onChange={(e) => setNewResOwner(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 cursor-pointer"
                >
                  {schools.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">รายละเอียดและเงื่อนไข:</label>
                <textarea
                  rows={2}
                  placeholder="เช่น พร้อมให้บริการสัปดาห์ละ 2 วัน สำหรับโรงเรียนขยายโอกาส"
                  value={newResDesc}
                  onChange={(e) => setNewResDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddResourceModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold cursor-pointer"
                >
                  บันทึก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
