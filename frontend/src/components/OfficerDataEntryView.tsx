import React, { useState } from 'react';
import type { 
  OfficerUser, 
  School, 
  StudentRiskProfile, 
  SharedResource, 
  EcoBadge,
  LifePathwayStudent,
  CommunityLearningSpace
} from '../types';
import { 
  Lock, 
  LogIn, 
  Building, 
  AlertTriangle, 
  Share2, 
  Award, 
  PlusCircle, 
  Save, 
  CheckCircle2, 
  Users, 
  Download,
  MapPin,
  Target,
  FileSpreadsheet
} from 'lucide-react';
import { DataExchangeDropzone } from './DataExchangeDropzone';

interface Props {
  currentOfficer: OfficerUser | null;
  onOpenLoginModal: () => void;
  onLogout: () => void;
  schools: School[];
  setSchools: React.Dispatch<React.SetStateAction<School[]>>;
  studentRisks: StudentRiskProfile[];
  setStudentRisks: React.Dispatch<React.SetStateAction<StudentRiskProfile[]>>;
  resources: SharedResource[];
  setResources: React.Dispatch<React.SetStateAction<SharedResource[]>>;
  badges: EcoBadge[];
  setBadges: React.Dispatch<React.SetStateAction<EcoBadge[]>>;
  cohortStudents: LifePathwayStudent[];
  setCohortStudents: React.Dispatch<React.SetStateAction<LifePathwayStudent[]>>;
  learningSpaces: CommunityLearningSpace[];
  setLearningSpaces: React.Dispatch<React.SetStateAction<CommunityLearningSpace[]>>;
}

export const OfficerDataEntryView: React.FC<Props> = ({
  currentOfficer,
  onOpenLoginModal,
  onLogout,
  schools,
  setSchools,
  studentRisks,
  setStudentRisks,
  resources,
  setResources,
  badges,
  setBadges,
  cohortStudents,
  setCohortStudents,
  learningSpaces,
  setLearningSpaces,
}) => {
  const [activeFormTab, setActiveFormTab] = useState<'upload' | 'school' | 'ews' | 'resource' | 'badge' | 'cohort' | 'space'>('upload');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // =========================================================================
  // FORM 1: School & Innovation Registry States
  // =========================================================================
  const [schoolName, setSchoolName] = useState('');
  const [affiliation, setAffiliation] = useState('สำนักงานเขตพื้นที่การศึกษามัธยมศึกษานราธิวาส');
  const [district, setDistrict] = useState('เมืองนราธิวาส');
  const [isCoreSchool, setIsCoreSchool] = useState(false);
  const [studentCount, setStudentCount] = useState<number>(350);
  const [teacherCount, setTeacherCount] = useState<number>(25);
  const [directorName, setDirectorName] = useState('');
  const [directorPhone, setDirectorPhone] = useState('');
  const [coordinatorName, setCoordinatorName] = useState('');
  const [coordinatorPhone, setCoordinatorPhone] = useState('');
  const [selectedLevels, setSelectedLevels] = useState<string[]>(['มัธยมศึกษาตอนต้น', 'มัธยมศึกษาตอนปลาย']);
  const [selectedInnovations, setSelectedInnovations] = useState<string[]>([
    'การจัดการเรียนรู้เชิงรุก (Active Learning)',
    'การเรียนรู้แบบ Coding และ STEM',
    'การนำปัญญาประดิษฐ์มาประยุกต์ใช้เพื่อการศึกษา (AI for Education)',
  ]);
  const [editingSchoolId, setEditingSchoolId] = useState<string | null>(null);

  const narathiwatDistricts = [
    'เมืองนราธิวาส',
    'บาเจาะ',
    'ตากใบ',
    'ยี่งอ',
    'ระแงะ',
    'ศรีสาคร',
    'จะแนะ',
    'เจาะไอร้อง',
    'สุไหงโก-ลก',
    'สุไหงปาดี',
    'แว้ง',
    'รือเสาะ',
    'สุคิริน',
  ];

  const innovationOptions = [
    'การเรียนรู้ฐานสมรรถนะ (Competency-based)',
    'การจัดการเรียนรู้เชิงรุก (Active Learning)',
    'การพัฒนาทักษะดิจิทัล (Digital Learning)',
    'การนำปัญญาประดิษฐ์มาประยุกต์ใช้เพื่อการศึกษา (AI for Education)',
    'การเรียนรู้แบบ Coding และ STEM',
    'การพัฒนาทักษะอาชีพและทักษะชีวิต (Vocational Skills)',
    'สุขภาวะทางกายและจิตใจของผู้เรียน',
    'การศึกษาพหุวัฒนธรรมและภาษาถิ่น (Bilingual)',
  ];

  const handleLevelToggle = (lvl: string) => {
    setSelectedLevels((prev) =>
      prev.includes(lvl) ? prev.filter((x) => x !== lvl) : [...prev, lvl]
    );
  };

  const handleInnovationToggle = (inv: string) => {
    setSelectedInnovations((prev) =>
      prev.includes(inv) ? prev.filter((x) => x !== inv) : [...prev, inv]
    );
  };

  const handleSaveSchool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolName.trim()) {
      alert('กรุณากรอกชื่อสถานศึกษา');
      return;
    }

    if (editingSchoolId) {
      // Update existing school
      setSchools((prev) =>
        prev.map((s) => {
          if (s.id === editingSchoolId) {
            return {
              ...s,
              name: schoolName,
              affiliation,
              district,
              isCoreSchool,
              studentCount: Number(studentCount),
              directorName,
              coordinatorName,
              levels: selectedLevels.join(', '),
              innovationFocus: selectedInnovations.join(', '),
            };
          }
          return s;
        })
      );
      showToast(`อัปเดตข้อมูลสถานศึกษา "${schoolName}" เรียบร้อยแล้ว`);
      setEditingSchoolId(null);
    } else {
      // Create new school
      const newCode = `SCH-NARA-${String(schools.length + 1).padStart(2, '0')}`;
      const newSchool: School = {
        id: `sch-nara-${Date.now()}`,
        code: newCode,
        name: schoolName,
        province: 'นราธิวาส',
        district,
        isCoreSchool,
        studentCount: Number(studentCount),
        dropoutRiskRate: Number((Math.random() * 4 + 4).toFixed(1)),
        masteryAvg: Number((Math.random() * 15 + 65).toFixed(1)),
        lat: 6.4255 + (Math.random() - 0.5) * 0.4,
        lng: 101.8253 + (Math.random() - 0.5) * 0.4,
        status: 'active',
        affiliation,
        directorName,
        coordinatorName,
        levels: selectedLevels.join(', '),
        innovationFocus: selectedInnovations.join(', '),
      };
      setSchools((prev) => [newSchool, ...prev]);
      showToast(`บันทึกข้อมูลสถานศึกษาใหม่ "${schoolName}" เข้าสู่ระบบเรียบร้อย`);
    }

    // Reset Form
    setSchoolName('');
    setDirectorName('');
    setDirectorPhone('');
    setCoordinatorName('');
    setCoordinatorPhone('');
    setIsCoreSchool(false);
  };

  const handleEditSchoolClick = (sch: School) => {
    setEditingSchoolId(sch.id);
    setSchoolName(sch.name);
    setAffiliation(sch.affiliation || 'สำนักงานเขตพื้นที่การศึกษามัธยมศึกษานราธิวาส');
    setDistrict(sch.district);
    setIsCoreSchool(sch.isCoreSchool);
    setStudentCount(sch.studentCount);
    setDirectorName(sch.directorName || '');
    setCoordinatorName(sch.coordinatorName || '');
    if (sch.levels) {
      setSelectedLevels(sch.levels.split(', ').map((s) => s.trim()));
    }
    if (sch.innovationFocus) {
      setSelectedInnovations(sch.innovationFocus.split(', ').map((s) => s.trim()));
    }
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  // =========================================================================
  // FORM 2: EWS Case Entry States
  // =========================================================================
  const [studentRawName, setStudentRawName] = useState('');
  const [studentSchool, setStudentSchool] = useState(schools[0]?.name || 'โรงเรียนนราธิวาส');
  const [gradeLevel, setGradeLevel] = useState('ม.2');
  const [attendanceRate, setAttendanceRate] = useState<number>(68);
  const [povertyScore, setPovertyScore] = useState<number>(85);
  const [distanceKm, setDistanceKm] = useState<number>(14);
  const [selectedRiskFactors, setSelectedRiskFactors] = useState<string[]>([
    'ขาดเรียนบ่อยช่วงฤดูกรีดยาง/ช่วยครอบครัวทำกิน',
    'รายได้ครอบครัวต่ำกว่าเกณฑ์ความยากจนพิเศษ (กสศ.)',
  ]);
  const [interventionAction, setInterventionAction] = useState('ปรับเวลาเรียนแบบ Block-course และเสนอทุนการศึกษา กสศ.');

  const riskFactorOptions = [
    'ขาดเรียนบ่อยช่วงฤดูกรีดยาง/ช่วยครอบครัวทำกิน',
    'รายได้ครอบครัวต่ำกว่าเกณฑ์ความยากจนพิเศษ (กสศ.)',
    'การเดินทางยากลำบาก / อยู่ในพื้นที่ห่างไกล',
    'ปัญหาผลการเรียนตกต่ำและไม่ผ่านสมรรถนะแกนกลาง',
    'อุปสรรคการสื่อสารภาษาไทย / ต้องการสื่อทวิภาษา',
    'ภาวะความเครียดหรือภาระดูแลผู้ป่วยในครอบครัว',
  ];

  const handleRiskFactorToggle = (rf: string) => {
    setSelectedRiskFactors((prev) =>
      prev.includes(rf) ? prev.filter((x) => x !== rf) : [...prev, rf]
    );
  };

  const handleSaveEWS = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentRawName.trim()) {
      alert('กรุณากรอกชื่อนักเรียนเพื่อเข้าสู่กระบวนการคัดกรอง');
      return;
    }

    // PDPA Masking: mask the surname
    const parts = studentRawName.trim().split(' ');
    const maskedName = parts.length > 1
      ? `${parts[0]} ${parts[1][0]}.***`
      : `${parts[0].slice(0, 3)}***`;

    const newRiskProfile: StudentRiskProfile = {
      id: `risk-nara-${Date.now()}`,
      studentNameMasked: maskedName,
      studentCode: `STD-NARA-${Math.floor(1000 + Math.random() * 9000)}`,
      schoolName: studentSchool,
      province: 'นราธิวาส',
      attendanceRate: Number(attendanceRate),
      povertyScore: Number(povertyScore),
      distanceKm: Number(distanceKm),
      riskLevel: povertyScore >= 80 || attendanceRate < 70 ? 'critical' : 'high',
      riskFactors: selectedRiskFactors,
      interventionStatus: 'pending',
      assignedAgency: 'กศจ.นราธิวาส / กสศ. และ อปท. ในพื้นที่',
    };

    setStudentRisks((prev) => [newRiskProfile, ...prev]);
    showToast(`บันทึกเคสนักเรียนกลุ่มเสี่ยง (รหัส ${newRiskProfile.studentCode}) เข้าสู่ระบบ EWS เรียบร้อย`);
    setStudentRawName('');
  };

  // =========================================================================
  // FORM 3: Shared Resource Registration States
  // =========================================================================
  const [resourceTitle, setResourceTitle] = useState('');
  const [resourceType, setResourceType] = useState<'teacher' | 'lab' | 'mobile_van' | 'kit'>('teacher');
  const [resourceOwnerSchool, setResourceOwnerSchool] = useState(schools[0]?.name || 'โรงเรียนนราธิวาส');
  const [resourceCapacity, setResourceCapacity] = useState('');
  const [selectedDays, setSelectedDays] = useState<string[]>(['อังคาร', 'พฤหัสบดี']);

  const handleSaveResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resourceTitle.trim()) {
      alert('กรุณากรอกชื่อทรัพยากรที่ต้องการแบ่งปัน');
      return;
    }

    const newRes: SharedResource = {
      id: `res-${Date.now()}`,
      title: resourceTitle,
      type: resourceType,
      ownerSchool: resourceOwnerSchool,
      description: resourceCapacity || 'พร้อมแบ่งปันให้กับโรงเรียนเครือข่ายในจังหวัดนราธิวาส',
      availabilityDays: selectedDays,
      status: 'available',
    };

    setResources((prev) => [newRes, ...prev]);
    showToast(`ลงทะเบียนทรัพยากรส่วนกลาง "${resourceTitle}" เข้าสู่ Clearinghouse สำเร็จ`);
    setResourceTitle('');
    setResourceCapacity('');
  };

  // =========================================================================
  // FORM 4: Eco-Badge Issuance States
  // =========================================================================
  const [badgeStudentName, setBadgeStudentName] = useState('');
  const [selectedBadgeId, setSelectedBadgeId] = useState(badges[0]?.id || '');
  const [evidenceNotes, setEvidenceNotes] = useState('');

  const handleIssueBadge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!badgeStudentName.trim()) {
      alert('กรุณากรอกชื่อผู้เรียนที่ได้รับเหรียญสมรรถนะ');
      return;
    }

    const targetBadge = badges.find((b) => b.id === selectedBadgeId);
    if (!targetBadge) return;

    setBadges((prev) =>
      prev.map((b) => (b.id === selectedBadgeId ? { ...b, earnedCount: b.earnedCount + 1 } : b))
    );

    showToast(`ออกเหรียญดิจิทัล "${targetBadge.name}" ให้กับ ${badgeStudentName} สำเร็จ (W3C Verifiable Credential Issued)`);
    setBadgeStudentName('');
    setEvidenceNotes('');
  };

  // =========================================================================
  // FORM 5: Cohort 800 Life Pathway Student Entry States
  // =========================================================================
  const [cohortRawName, setCohortRawName] = useState('');
  const [cohortSchool, setCohortSchool] = useState(schools[0]?.name || 'โรงเรียนนราธิวาส');
  const [cohortGrade, setCohortGrade] = useState('ม.2');
  const [cohortPreScore, setCohortPreScore] = useState<number>(55);
  const [cohortPostScore, setCohortPostScore] = useState<number>(82);
  const [cohortAcademic, setCohortAcademic] = useState<number>(75);
  const [cohortVocational, setCohortVocational] = useState<number>(85);
  const [cohortLifeSkill, setCohortLifeSkill] = useState<number>(85);
  const [cohortBilingual, setCohortBilingual] = useState<number>(80);
  const [cohortHopeIndex, setCohortHopeIndex] = useState<number>(85);
  const [cohortCareerGoal, setCohortCareerGoal] = useState('');
  const [cohortProjectTitle, setCohortProjectTitle] = useState('');

  const handleSaveCohortStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cohortRawName.trim()) {
      alert('กรุณากรอกชื่อผู้เรียน');
      return;
    }

    const parts = cohortRawName.trim().split(' ');
    const masked = parts.length > 1 ? `${parts[0]} ${parts[1][0]}.***` : `${parts[0].slice(0, 3)}***`;
    const targetSchool = schools.find((s) => s.name === cohortSchool);

    const newStudent: LifePathwayStudent = {
      id: `cohort-${Date.now()}`,
      studentCode: `NARA-STD-${Math.floor(100 + Math.random() * 900)}`,
      nameMasked: masked,
      schoolName: cohortSchool,
      district: targetSchool?.district || 'เมืองนราธิวาส',
      grade: cohortGrade,
      preScore: Number(cohortPreScore),
      postScore: Number(cohortPostScore),
      competencies4D: {
        academic: Number(cohortAcademic),
        vocational: Number(cohortVocational),
        lifeSkill: Number(cohortLifeSkill),
        bilingual: Number(cohortBilingual),
      },
      hopeIndex: Number(cohortHopeIndex),
      careerGoal: cohortCareerGoal || 'ผู้ประกอบการดิจิทัลชุมชนและนวัตกรท้องถิ่น',
      hasPathwayPlan: true,
      communityProjectTitle: cohortProjectTitle || 'โครงงานประยุกต์ใช้องค์ความรู้เพื่อพัฒนาชุมชน',
      status: 'active',
    };

    setCohortStudents((prev) => [newStudent, ...prev]);
    showToast(`บันทึกข้อมูลผู้เรียนในกลุ่มเป้าหมาย 800 คน (รหัส ${newStudent.studentCode}) สำเร็จ`);
    setCohortRawName('');
    setCohortCareerGoal('');
    setCohortProjectTitle('');
  };

  // =========================================================================
  // FORM 6: Community Learning Space Entry States
  // =========================================================================
  const [spaceTitle, setSpaceTitle] = useState('');
  const [spaceDimension, setSpaceDimension] = useState<CommunityLearningSpace['dimension']>('local_craft');
  const [spaceDistrict, setSpaceDistrict] = useState('เมืองนราธิวาส');
  const [spaceLocation, setSpaceLocation] = useState('');
  const [spaceMentor, setSpaceMentor] = useState('');
  const [spaceArtifacts, setSpaceArtifacts] = useState('');
  const [spaceCurriculum, setSpaceCurriculum] = useState('');
  const [spaceVisitors, setSpaceVisitors] = useState<number>(500);

  const handleSaveLearningSpace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spaceTitle.trim()) {
      alert('กรุณากรอกชื่อแหล่งเรียนรู้หรือทุนชุมชน');
      return;
    }

    const newSpace: CommunityLearningSpace = {
      id: `space-${Date.now()}`,
      code: `SPACE-${spaceDistrict.substring(0, 3).toUpperCase()}-${Math.floor(10 + Math.random() * 90)}`,
      title: spaceTitle,
      dimension: spaceDimension,
      district: spaceDistrict,
      locationDescription: spaceLocation || `อำเภอ${spaceDistrict} จังหวัดนราธิวาส`,
      lat: 6.4255 + (Math.random() - 0.5) * 0.3,
      lng: 101.8253 + (Math.random() - 0.5) * 0.3,
      mentorName: spaceMentor || 'ปราชญ์ชาวบ้านและผู้นำชุมชน',
      keyArtifacts: spaceArtifacts ? spaceArtifacts.split(',').map((s) => s.trim()) : ['ภูมิปัญญาท้องถิ่น'],
      curriculumLinks: spaceCurriculum ? spaceCurriculum.split(',').map((s) => s.trim()) : ['สาระการเรียนรู้ท้องถิ่น'],
      annualStudentVisitors: Number(spaceVisitors),
      schoolPartnerCount: Math.floor(Math.random() * 6) + 4,
      status: 'verified',
    };

    setLearningSpaces((prev) => [newSpace, ...prev]);
    showToast(`บันทึกแหล่งเรียนรู้ 12 มิติ "${spaceTitle}" เข้าสู่ทำเนียบทุนชุมชนสำเร็จ`);
    setSpaceTitle('');
    setSpaceLocation('');
    setSpaceMentor('');
    setSpaceArtifacts('');
    setSpaceCurriculum('');
  };

  // Auto-sync school selectors if currentOfficer is bound to a specific school
  React.useEffect(() => {
    if (currentOfficer?.schoolName) {
      setStudentSchool(currentOfficer.schoolName);
      setResourceOwnerSchool(currentOfficer.schoolName);
      setCohortSchool(currentOfficer.schoolName);
      const existing = schools.find((s) => s.name === currentOfficer.schoolName);
      if (existing) {
        setSchoolName(existing.name);
        setDistrict(existing.district);
        if (existing.affiliation) setAffiliation(existing.affiliation);
        setStudentCount(existing.studentCount);
        setDirectorName(existing.directorName || '');
        setCoordinatorName(existing.coordinatorName || '');
      }
    }
  }, [currentOfficer, schools]);

  // Export Data Handler
  const handleExportData = () => {
    const exportData = {
      exportTimestamp: new Date().toISOString(),
      officer: currentOfficer,
      province: 'นราธิวาส',
      totalSchools: schools.length,
      schools,
      studentRisks,
      sharedResources: resources,
      ecoBadges: badges,
      cohort800Students: cohortStudents,
      communityLearningSpaces: learningSpaces,
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `EDU-Sandbox-Narathiwat-Full-DSS-Data-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    showToast('ดาวน์โหลดสำเนาฐานข้อมูลเต็มรูปแบบ (โรงเรียน, EWS, Cohort 800, แหล่งเรียนรู้ 12 มิติ) สำเร็จ');
  };

  // =========================================================================
  // VIEW: If NOT logged in, show login prompt
  // =========================================================================
  if (!currentOfficer) {
    return (
      <div className="space-y-6">
        {/* Banner */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-blue-200 text-xs font-semibold mb-3 border border-white/20">
              <Lock className="w-3.5 h-3.5 text-amber-300" />
              พอร์ทัลบันทึกข้อมูลสำหรับเจ้าหน้าที่ (Officer Portal)
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mb-2">
              ระบบบันทึกและจัดการข้อมูลนวัตกรรมเชิงพื้นที่
            </h1>
            <p className="text-sm text-blue-100 leading-relaxed mb-6">
              ช่องทางสำหรับอาจารย์นักวิจัย มนร., ผู้บริหารสถานศึกษา, ครูผู้ประสานงาน และเจ้าหน้าที่เขตพื้นที่การศึกษา
              ในการป้อนและปรับปรุงข้อมูลโรงเรียน คัดกรองเด็กกลุ่มเสี่ยง EWS และลงทะเบียนทรัพยากรร่วม
            </p>
            <button
              onClick={onOpenLoginModal}
              className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-900 font-extrabold px-6 py-3 rounded-2xl shadow-lg shadow-amber-500/20 text-sm transition-all cursor-pointer transform hover:-translate-y-0.5"
            >
              <LogIn className="w-4 h-4" />
              เข้าสู่ระบบเจ้าหน้าที่เพื่อเริ่มต้นป้อนข้อมูล
            </button>
          </div>
        </div>

        {/* Feature Cards Preview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold mb-3">
              🏫
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1">ข้อมูลสถานศึกษา</h3>
            <p className="text-xs text-slate-500">
              ลงทะเบียนและแก้ไขข้อมูล {schools.length} โรงเรียนนำร่องใน จ.นราธิวาส พร้อมสำรวจระดับความพร้อมด้านนวัตกรรม
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold mb-3">
              🚨
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1">คัดกรองเด็กกลุ่มเสี่ยง EWS</h3>
            <p className="text-xs text-slate-500">
              บันทึกข้อมูลนักเรียนที่มีความเสี่ยงหลุดออกจากระบบตามเกณฑ์ความยากจนและเวลาเรียน (PDPA Masked)
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold mb-3">
              🚌
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1">ทรัพยากรส่วนกลาง</h3>
            <p className="text-xs text-slate-500">
              ลงทะเบียนห้องแล็บ รถโมบายล์ดิจิทัล และครูหมุนเวียน Coding เข้าสู่ระบบ Clearinghouse
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold mb-3">
              🎖️
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1">ออกเหรียญสมรรถนะ</h3>
            <p className="text-xs text-slate-500">
              บันทึกและออกใบรับรองดิจิทัลมาตรฐาน W3C Open Badges 3.0 สำหรับทักษะภูมิปัญญาและนวัตกรรม
            </p>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW: LOGGED IN OFFICER PORTAL
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-2 text-xs font-semibold animate-in fade-in slide-in-from-bottom-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Officer Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-sm">
            {currentOfficer.name[0]}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-slate-900 text-base">
                {currentOfficer.name}
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                {currentOfficer.roleTitle}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                ออนไลน์
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {currentOfficer.schoolName ? `${currentOfficer.schoolName} • ` : ''}
              {currentOfficer.organization}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 self-end md:self-auto">
          <button
            onClick={handleExportData}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-semibold bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer"
            title="ดาวน์โหลดฐานข้อมูลสถานศึกษาและ EWS"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span>Export ข้อมูล (JSON)</span>
          </button>

          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </div>

      {/* Main Tabs for Data Entry */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setActiveFormTab('upload')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeFormTab === 'upload'
              ? 'bg-gradient-to-r from-blue-700 to-indigo-700 text-white shadow-md shadow-indigo-200 ring-2 ring-indigo-300'
              : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4 text-indigo-500" />
          <span>📥 แนบไฟล์ & นำเข้า Excel (Data Exchange)</span>
          <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-900 text-[10px] font-black">
            แนะนำ
          </span>
        </button>

        <button
          onClick={() => setActiveFormTab('school')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeFormTab === 'school'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>1. บันทึกข้อมูลสถานศึกษา ({schools.length})</span>
        </button>

        <button
          onClick={() => setActiveFormTab('ews')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeFormTab === 'ews'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-200'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>2. คัดกรองเด็กกลุ่มเสี่ยง EWS ({studentRisks.length})</span>
        </button>

        <button
          onClick={() => setActiveFormTab('resource')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeFormTab === 'resource'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-200'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Share2 className="w-4 h-4" />
          <span>3. ทรัพยากรส่วนกลาง ({resources.length})</span>
        </button>

        <button
          onClick={() => setActiveFormTab('badge')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeFormTab === 'badge'
              ? 'bg-amber-600 text-white shadow-md shadow-amber-200'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>4. ออกเหรียญสมรรถนะ ({badges.length})</span>
        </button>

        <button
          onClick={() => setActiveFormTab('cohort')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeFormTab === 'cohort'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Target className="w-4 h-4" />
          <span>5. ผู้เรียนเป้าหมาย 800 คน & แผนชีวิต ({cohortStudents.length})</span>
        </button>

        <button
          onClick={() => setActiveFormTab('space')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeFormTab === 'space'
              ? 'bg-emerald-700 text-white shadow-md shadow-emerald-200'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>6. ทุนชุมชนและแหล่งเรียนรู้ ({learningSpaces.length})</span>
        </button>
      </div>

      {/* =================================================================== */}
      {/* TAB 0: DATA EXCHANGE DROPZONE (BATCH FILE UPLOAD & TEMPLATES) */}
      {/* =================================================================== */}
      {activeFormTab === 'upload' && (
        <DataExchangeDropzone
          currentOfficer={currentOfficer}
          schools={schools}
          setSchools={setSchools}
          studentRisks={studentRisks}
          setStudentRisks={setStudentRisks}
          cohortStudents={cohortStudents}
          setCohortStudents={setCohortStudents}
          showToast={showToast}
        />
      )}

      {/* =================================================================== */}
      {/* TAB 1: SCHOOL REGISTRY FORM */}
      {/* =================================================================== */}
      {activeFormTab === 'school' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveSchool}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <Building className="w-5 h-5 text-blue-600" />
                  <span>
                    {editingSchoolId
                      ? `แก้ไขข้อมูลสถานศึกษา: "${schoolName}"`
                      : 'แบบฟอร์มลงทะเบียนสถานศึกษาใหม่ (โครงการวิจัย มนร. / บพท.)'}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  กรอกข้อมูลรายละเอียดสถานศึกษาและสำรวจระดับความพร้อมด้านนวัตกรรม 6 มิติในจังหวัดนราธิวาส
                </p>
              </div>
              {editingSchoolId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingSchoolId(null);
                    setSchoolName('');
                  }}
                  className="text-xs text-slate-500 hover:text-slate-800 underline cursor-pointer"
                >
                  ยกเลิกการแก้ไข
                </button>
              )}
            </div>

            {/* School General Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ชื่อสถานศึกษา (ระบุชื่อเต็ม) *
                </label>
                <input
                  type="text"
                  required
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="เช่น โรงเรียนนราธิวาส, โรงเรียนบ้านบาตู"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  อำเภอที่ตั้ง (จ.นราธิวาส) *
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  {narathiwatDistricts.map((d) => (
                    <option key={d} value={d}>
                      อ. {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  หน่วยงานต้นสังกัด *
                </label>
                <select
                  value={affiliation}
                  onChange={(e) => setAffiliation(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="สำนักงานเขตพื้นที่การศึกษามัธยมศึกษานราธิวาส">
                    สพม. นราธิวาส
                  </option>
                  <option value="สำนักงานเขตพื้นที่การศึกษาประถมศึกษานราธิวาส เขต 1">
                    สพป. นราธิวาส เขต 1
                  </option>
                  <option value="สำนักงานเขตพื้นที่การศึกษาประถมศึกษานราธิวาส เขต 2">
                    สพป. นราธิวาส เขต 2
                  </option>
                  <option value="สำนักงานเขตพื้นที่การศึกษาประถมศึกษานราธิวาส เขต 3">
                    สพป. นราธิวาส เขต 3
                  </option>
                  <option value="สำนักงานคณะกรรมการส่งเสริมการศึกษาเอกชน (สช.)">
                    สช. (โรงเรียนเอกชนสอนศาสนาอิสลาม)
                  </option>
                  <option value="องค์การบริหารส่วนจังหวัดนราธิวาส (อปท.)">
                    อบจ. นราธิวาส / องค์กรปกครองส่วนท้องถิ่น
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  จำนวนนักเรียนทั้งหมด (คน)
                </label>
                <input
                  type="number"
                  min={1}
                  value={studentCount}
                  onChange={(e) => setStudentCount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  จำนวนครูและบุคลากร (คน)
                </label>
                <input
                  type="number"
                  min={1}
                  value={teacherCount}
                  onChange={(e) => setTeacherCount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* School Contacts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <h4 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-blue-600" />
                  ข้อมูลผู้บริหารสถานศึกษา
                </h4>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={directorName}
                    onChange={(e) => setDirectorName(e.target.value)}
                    placeholder="ชื่อ-สกุล ผู้อำนวยการ"
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={directorPhone}
                    onChange={(e) => setDirectorPhone(e.target.value)}
                    placeholder="เบอร์โทรศัพท์ / LINE ID"
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                  />
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-indigo-600" />
                  ข้อมูลครูผู้ประสานงานโครงการ
                </h4>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={coordinatorName}
                    onChange={(e) => setCoordinatorName(e.target.value)}
                    placeholder="ชื่อ-สกุล ครูผู้ประสานงาน"
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={coordinatorPhone}
                    onChange={(e) => setCoordinatorPhone(e.target.value)}
                    placeholder="เบอร์โทรศัพท์ / LINE ID"
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Role & Level Checkboxes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  ระดับชั้นที่เปิดสอน (เลือกได้มากกว่า 1 ข้อ)
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {['ปฐมวัย/อนุบาล', 'ประถมศึกษา', 'มัธยมศึกษาตอนต้น', 'มัธยมศึกษาตอนปลาย'].map((lvl) => (
                    <label key={lvl} className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={selectedLevels.includes(lvl)}
                        onChange={() => handleLevelToggle(lvl)}
                        className="rounded text-blue-600"
                      />
                      <span>{lvl}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  สถานะบทบาทใน Sandbox
                </label>
                <div className="p-3 rounded-xl border border-slate-200 space-y-2">
                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="radio"
                      name="roleInSandbox"
                      checked={isCoreSchool}
                      onChange={() => setIsCoreSchool(true)}
                      className="text-blue-600"
                    />
                    <span className="font-bold text-blue-900">
                      🌟 โรงเรียนแกนนำ (Core School) - ศูนย์กลางการเรียนรู้และแบ่งปันทรัพยากร
                    </span>
                  </label>
                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="radio"
                      name="roleInSandbox"
                      checked={!isCoreSchool}
                      onChange={() => setIsCoreSchool(false)}
                      className="text-blue-600"
                    />
                    <span className="text-slate-700">
                      🤝 โรงเรียนเครือข่ายบริวาร (Satellite School) - ร่วมใช้นวัตกรรมและเชื่อมต่อ
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Innovation Focus */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                จุดเน้นและความพร้อมด้านนวัตกรรมการศึกษา (ตรงตามแบบสอบถาม มนร.)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                {innovationOptions.map((inv) => (
                  <label
                    key={inv}
                    className={`flex items-start gap-2 p-2.5 rounded-xl border cursor-pointer transition-all ${
                      selectedInnovations.includes(inv)
                        ? 'border-blue-500 bg-blue-50/60 font-semibold text-blue-900'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedInnovations.includes(inv)}
                      onChange={() => handleInnovationToggle(inv)}
                      className="mt-0.5 rounded text-blue-600"
                    />
                    <span>{inv}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-200 transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{editingSchoolId ? 'บันทึกการแก้ไข' : 'บันทึกสถานศึกษาเข้าสู่ระบบ'}</span>
              </button>
            </div>
          </form>

          {/* Existing Schools Table */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  รายชื่อสถานศึกษาในระบบ จ.นราธิวาส ({schools.length} แห่ง)
                </h3>
                <p className="text-xs text-slate-500">
                  สามารถคลิกเพื่อแก้ไขข้อมูล หรือปรับปรุงความพร้อมด้านนวัตกรรม
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                นักเรียนรวม: {schools.reduce((acc, s) => acc + s.studentCount, 0).toLocaleString()} คน
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-700 font-bold border-y border-slate-200 uppercase">
                  <tr>
                    <th className="py-2.5 px-3">รหัส</th>
                    <th className="py-2.5 px-3">ชื่อสถานศึกษา</th>
                    <th className="py-2.5 px-3">อำเภอ</th>
                    <th className="py-2.5 px-3">สังกัด</th>
                    <th className="py-2.5 px-3 text-right">จำนวน นร.</th>
                    <th className="py-2.5 px-3">บทบาท</th>
                    <th className="py-2.5 px-3 text-center">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {schools.map((sch) => (
                    <tr key={sch.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{sch.code}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">
                        {sch.name}
                        {sch.directorName && (
                          <span className="block text-[11px] font-normal text-slate-400">
                            ผอ. {sch.directorName}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">อ. {sch.district}</td>
                      <td className="py-2.5 px-3 truncate max-w-[160px] text-slate-500" title={sch.affiliation}>
                        {sch.affiliation || 'สพม. นราธิวาส'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-800">
                        {sch.studentCount.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3">
                        {sch.isCoreSchool ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-bold text-[10px]">
                            🌟 แกนนำ
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px]">
                            บริวาร
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          onClick={() => handleEditSchoolClick(sch)}
                          className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-[11px] transition-colors cursor-pointer mr-1"
                        >
                          แก้ไข
                        </button>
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
      {/* TAB 2: EWS DROPOUT RISK FORM */}
      {/* =================================================================== */}
      {activeFormTab === 'ews' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveEWS}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6"
          >
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <span>แบบฟอร์มคัดกรองนักเรียนกลุ่มเสี่ยงออกกลางคัน (Early Warning Intake)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                บันทึกเพื่อเข้าสู่ระบบเฝ้าระวัง EWS และส่งต่อความช่วยเหลือเชิงรุกตามมาตรฐาน PDPA
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ชื่อ-สกุลนักเรียน (ระบบจะ Masking อัตโนมัติ) *
                </label>
                <input
                  type="text"
                  required
                  value={studentRawName}
                  onChange={(e) => setStudentRawName(e.target.value)}
                  placeholder="เช่น ด.ช. ซัยฟุลลอฮ์ เจ๊ะมะ"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  โรงเรียนที่สังกัด *
                  {currentOfficer?.schoolName && (
                    <span className="ml-1 text-[10px] text-emerald-700 font-normal bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                      🔒 กำหนดตามสิทธิ์สถานศึกษาของท่าน
                    </span>
                  )}
                </label>
                <select
                  value={studentSchool}
                  disabled={Boolean(currentOfficer?.schoolName)}
                  onChange={(e) => setStudentSchool(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                    currentOfficer?.schoolName ? 'bg-slate-100 text-slate-600 cursor-not-allowed font-medium' : 'bg-white'
                  }`}
                >
                  {schools.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name} ({s.district})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ระดับชั้น
                </label>
                <select
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                >
                  <option value="ป.1">ประถมศึกษาปีที่ 1</option>
                  <option value="ป.2">ประถมศึกษาปีที่ 2</option>
                  <option value="ป.3">ประถมศึกษาปีที่ 3</option>
                  <option value="ป.4">ประถมศึกษาปีที่ 4</option>
                  <option value="ป.5">ประถมศึกษาปีที่ 5</option>
                  <option value="ป.6">ประถมศึกษาปีที่ 6</option>
                  <option value="ม.1">มัธยมศึกษาปีที่ 1</option>
                  <option value="ม.2">มัธยมศึกษาปีที่ 2</option>
                  <option value="ม.3">มัธยมศึกษาปีที่ 3</option>
                  <option value="ม.4">มัธยมศึกษาปีที่ 4</option>
                  <option value="ม.5">มัธยมศึกษาปีที่ 5</option>
                  <option value="ม.6">มัธยมศึกษาปีที่ 6</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  อัตราการมาเรียนเฉลี่ย (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={attendanceRate}
                  onChange={(e) => setAttendanceRate(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ดัชนีความยากจนครอบครัว (0-100)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={povertyScore}
                  onChange={(e) => setPovertyScore(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ระยะทางจากบ้านมา รร. (กิโลเมตร)
                </label>
                <input
                  type="number"
                  min={0}
                  value={distanceKm}
                  onChange={(e) => setDistanceKm(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
            </div>

            {/* Risk Factors Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                ปัจจัยความเสี่ยงที่พบ (เลือกได้หลายข้อ)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {riskFactorOptions.map((rf) => (
                  <label
                    key={rf}
                    className={`flex items-start gap-2 p-2.5 rounded-xl border cursor-pointer transition-all ${
                      selectedRiskFactors.includes(rf)
                        ? 'border-rose-500 bg-rose-50/60 font-semibold text-rose-900'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedRiskFactors.includes(rf)}
                      onChange={() => handleRiskFactorToggle(rf)}
                      className="mt-0.5 rounded text-rose-600"
                    />
                    <span>{rf}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Recommended Action */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                มาตรการช่วยเหลือเบื้องต้นที่เสนอ
              </label>
              <input
                type="text"
                value={interventionAction}
                onChange={(e) => setInterventionAction(e.target.value)}
                placeholder="เช่น ส่งต่อทุนการศึกษา กสศ., ให้เรียนเสริม Block Course 30%"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="pt-2 flex items-center justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-200 transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>บันทึกเคสเด็กกลุ่มเสี่ยงเข้าสู่ระบบ EWS</span>
              </button>
            </div>
          </form>

          {/* Risk Profile Table */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-900">
              ทะเบียนเด็กกลุ่มเสี่ยงในระบบ EWS ({studentRisks.length} คน)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-700 font-bold border-y border-slate-200 uppercase">
                  <tr>
                    <th className="py-2.5 px-3">รหัส / ชื่อ-สกุล</th>
                    <th className="py-2.5 px-3">โรงเรียน</th>
                    <th className="py-2.5 px-3 text-center">มาเรียน</th>
                    <th className="py-2.5 px-3 text-center">ดัชนียากจน</th>
                    <th className="py-2.5 px-3">ระดับความเสี่ยง</th>
                    <th className="py-2.5 px-3">สถานะช่วยเหลือ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentRisks.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3">
                        <span className="font-bold text-slate-900">{st.studentNameMasked}</span>
                        <span className="block text-[10px] font-mono text-slate-400">{st.studentCode}</span>
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-800">{st.schoolName}</td>
                      <td className="py-2.5 px-3 text-center font-semibold text-rose-700">
                        {st.attendanceRate}%
                      </td>
                      <td className="py-2.5 px-3 text-center font-semibold text-amber-700">
                        {st.povertyScore}/100
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            st.riskLevel === 'critical'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {st.riskLevel === 'critical' ? '🔴 เสี่ยงวิกฤต' : '🟡 เสี่ยงสูง'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                            st.interventionStatus === 'in_action'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {st.interventionStatus === 'in_action' ? 'ดำเนินการช่วยเหลือแล้ว' : 'รอส่งต่อ'}
                        </span>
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
      {/* TAB 3: SHARED RESOURCE FORM */}
      {/* =================================================================== */}
      {activeFormTab === 'resource' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveResource}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6"
          >
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Share2 className="w-5 h-5 text-emerald-600" />
                <span>ลงทะเบียนทรัพยากรส่วนกลาง (Shared Resource Clearinghouse)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                เปิดให้โรงเรียนแกนนำนำสิ่งอำนวยความสะดวก ครูผู้เชี่ยวชาญ หรือแล็บเคลื่อนที่มาแบ่งปัน
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ชื่อทรัพยากร / บริการที่เปิดแบ่งปัน *
                </label>
                <input
                  type="text"
                  required
                  value={resourceTitle}
                  onChange={(e) => setResourceTitle(e.target.value)}
                  placeholder="เช่น ครูหมุนเวียน Coding, รถโมบายล์แล็บ Starlink, ห้องแล็บวิทยาศาสตร์"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ประเภททรัพยากร
                </label>
                <select
                  value={resourceType}
                  onChange={(e) => setResourceType(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option value="teacher">ครูผู้เชี่ยวชาญหมุนเวียน (Specialist Teacher)</option>
                  <option value="mobile_van">รถโมบายล์แล็บดิจิทัล (Digital Mobile Lab)</option>
                  <option value="lab">ห้องปฏิบัติการวิทยาศาสตร์ (Science Lab)</option>
                  <option value="kit">ชุดทดลอง / สื่อ Coding & IoT (Learning Kit)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  โรงเรียนเจ้าของทรัพยากร
                  {currentOfficer?.schoolName && (
                    <span className="ml-1 text-[10px] text-emerald-700 font-normal bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                      🔒 กำหนดตามสิทธิ์สถานศึกษาของท่าน
                    </span>
                  )}
                </label>
                <select
                  value={resourceOwnerSchool}
                  disabled={Boolean(currentOfficer?.schoolName)}
                  onChange={(e) => setResourceOwnerSchool(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                    currentOfficer?.schoolName ? 'bg-slate-100 text-slate-600 cursor-not-allowed font-medium' : 'bg-white'
                  }`}
                >
                  {schools.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name} ({s.district})
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  รายละเอียดขีดความสามารถ / การรองรับ
                </label>
                <input
                  type="text"
                  value={resourceCapacity}
                  onChange={(e) => setResourceCapacity(e.target.value)}
                  placeholder="เช่น รองรับ นร. 40 คน/รอบ พร้อมชุดทดลอง Microscale และ VR"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  วันที่พร้อมให้บริการ
                </label>
                <div className="flex flex-wrap gap-2 text-xs">
                  {['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์'].map((day) => (
                    <label
                      key={day}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border cursor-pointer transition-all ${
                        selectedDays.includes(day)
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 font-semibold'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedDays.includes(day)}
                        onChange={() =>
                          setSelectedDays((prev) =>
                            prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
                          )
                        }
                        className="rounded text-emerald-600"
                      />
                      <span>{day}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-200 transition-all cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>ลงทะเบียนทรัพยากรเข้าสู่ Clearinghouse</span>
              </button>
            </div>
          </form>

          {/* Resources Table */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-900">
              ทรัพยากรส่วนกลางในระบบ ({resources.length} รายการ)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {resources.map((res) => (
                <div key={res.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 uppercase">
                    {res.type}
                  </span>
                  <h4 className="font-bold text-xs text-slate-900">{res.title}</h4>
                  <p className="text-[11px] text-slate-500">{res.description}</p>
                  <p className="text-[10px] text-blue-600 font-semibold">📍 {res.ownerSchool}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: ECO-BADGE ISSUANCE FORM */}
      {/* =================================================================== */}
      {activeFormTab === 'badge' && (
        <div className="space-y-6">
          <form
            onSubmit={handleIssueBadge}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6"
          >
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-600" />
                <span>ออกเหรียญรับรองสมรรถนะดิจิทัล (W3C Open Badges 3.0)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                ออกเหรียญรับรองทักษะภูมิปัญญา นวัตกรรมดิจิทัล และพหุวัฒนธรรมแก่นักเรียนใน จ.นราธิวาส
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ชื่อ-สกุล นักเรียนที่ผ่านการประเมิน *
                </label>
                <input
                  type="text"
                  required
                  value={badgeStudentName}
                  onChange={(e) => setBadgeStudentName(e.target.value)}
                  placeholder="เช่น ด.ญ. ฟาตีมา มะดาอูด"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  เหรียญสมรรถนะที่มอบ *
                </label>
                <select
                  value={selectedBadgeId}
                  onChange={(e) => setSelectedBadgeId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                >
                  {badges.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.issuer})
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  คำอธิบายหลักฐานผลงานเชิงประจักษ์ (Portfolio Evidence)
                </label>
                <textarea
                  rows={3}
                  value={evidenceNotes}
                  onChange={(e) => setEvidenceNotes(e.target.value)}
                  placeholder="เช่น ผ่านการออกแบบลายผ้าบาติกดิจิทัลและผลิตผลงานผ้าจริงร่วมกับวิสาหกิจชุมชนบาติกตากใบ..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md shadow-amber-200 transition-all cursor-pointer"
              >
                <Award className="w-4 h-4" />
                <span>อนุมัติและออกเหรียญสมรรถนะดิจิทัล</span>
              </button>
            </div>
          </form>

          {/* Badges Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {badges.map((bg) => (
              <div key={bg.id} className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xl">🎖️</span>
                  <span className="text-xs font-bold text-slate-700 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200">
                    ออกแล้ว {bg.earnedCount} เหรียญ
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-900">{bg.name}</h4>
                <p className="text-xs text-slate-500">{bg.criteria}</p>
                <p className="text-[11px] text-amber-700 font-semibold pt-1">
                  ผู้ออกเหรียญ: {bg.issuer}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 5: COHORT 800 LIFE PATHWAY FORM */}
      {/* =================================================================== */}
      {activeFormTab === 'cohort' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveCohortStudent}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6"
          >
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-600" />
                <span>บันทึกข้อมูลผู้เรียนกลุ่มเป้าหมายวิจัย 800 คน และแผนเส้นทางชีวิต (Life Pathway Plan)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                ติดตามผลลัพธ์ระดับผู้เรียนตามสัญญาโครงการวิจัย มนร./บพท. (คะแนนก่อน-หลัง, สมรรถนะ 4 มิติ และดัชนีความหวัง)
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ชื่อ-สกุล ผู้เรียน (ระบบจะ Masking อัตโนมัติ) *
                </label>
                <input
                  type="text"
                  required
                  value={cohortRawName}
                  onChange={(e) => setCohortRawName(e.target.value)}
                  placeholder="เช่น ด.ช. มูฮัมหมัด ซัยฟุลลอฮ์"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  โรงเรียนที่สังกัด *
                  {currentOfficer?.schoolName && (
                    <span className="ml-1 text-[10px] text-emerald-700 font-normal bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                      🔒 กำหนดตามสิทธิ์สถานศึกษาของท่าน
                    </span>
                  )}
                </label>
                <select
                  value={cohortSchool}
                  disabled={Boolean(currentOfficer?.schoolName)}
                  onChange={(e) => setCohortSchool(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    currentOfficer?.schoolName ? 'bg-slate-100 text-slate-600 cursor-not-allowed font-medium' : 'bg-white'
                  }`}
                >
                  {schools.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name} ({s.district})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ระดับชั้น
                </label>
                <select
                  value={cohortGrade}
                  onChange={(e) => setCohortGrade(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="ป.6">ประถมศึกษาปีที่ 6</option>
                  <option value="ม.1">มัธยมศึกษาปีที่ 1</option>
                  <option value="ม.2">มัธยมศึกษาปีที่ 2</option>
                  <option value="ม.3">มัธยมศึกษาปีที่ 3</option>
                  <option value="ม.4">มัธยมศึกษาปีที่ 4</option>
                  <option value="ม.5">มัธยมศึกษาปีที่ 5</option>
                  <option value="ม.6">มัธยมศึกษาปีที่ 6</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  คะแนนก่อนเรียน (Pre-test)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={cohortPreScore}
                  onChange={(e) => setCohortPreScore(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  คะแนนหลังเรียน (Post-test)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={cohortPostScore}
                  onChange={(e) => setCohortPostScore(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ดัชนีความหวังและแรงจูงใจ (Hope Index 0-100)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={cohortHopeIndex}
                  onChange={(e) => setCohortHopeIndex(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* 4-Dimension Competencies */}
            <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 space-y-3">
              <h4 className="text-xs font-bold text-indigo-950">
                คะแนนประเมินสมรรถนะ 4 มิติ (เต็ม 100 คะแนน)
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">1. วิชาการ</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={cohortAcademic}
                    onChange={(e) => setCohortAcademic(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">2. ทักษะอาชีพ</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={cohortVocational}
                    onChange={(e) => setCohortVocational(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">3. ทักษะชีวิต</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={cohortLifeSkill}
                    onChange={(e) => setCohortLifeSkill(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">4. สองภาษา</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={cohortBilingual}
                    onChange={(e) => setCohortBilingual(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Life Pathway Plan & Community Project */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  เป้าหมายเส้นทางอาชีพและอนาคต (Career Goal)
                </label>
                <input
                  type="text"
                  value={cohortCareerGoal}
                  onChange={(e) => setCohortCareerGoal(e.target.value)}
                  placeholder="เช่น นักพัฒนา IoT เกษตรอัจฉริยะ, นักออกแบบลายผ้าบาติก"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ชิ้นงาน / โครงงานพัฒนาชุมชนจริง
                </label>
                <input
                  type="text"
                  value={cohortProjectTitle}
                  onChange={(e) => setCohortProjectTitle(e.target.value)}
                  placeholder="เช่น ระบบรดน้ำแปลงเกษตรอัตโนมัติ, การแปรรูปผลิตภัณฑ์ท้องถิ่น"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-200 transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>บันทึกผู้เรียนเข้าสู่กลุ่มเป้าหมาย 800 คน</span>
              </button>
            </div>
          </form>

          {/* Student Cohort Table */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-900">
              รายชื่อผู้เรียนกลุ่มเป้าหมายที่บันทึกแล้ว ({cohortStudents.length} คน)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-700 font-bold border-y border-slate-200 uppercase">
                  <tr>
                    <th className="py-2.5 px-3">รหัส / ชื่อผู้เรียน</th>
                    <th className="py-2.5 px-3">โรงเรียน</th>
                    <th className="py-2.5 px-3 text-center">ก่อน ➔ หลัง</th>
                    <th className="py-2.5 px-3 text-center">ดัชนีความหวัง</th>
                    <th className="py-2.5 px-3">เป้าหมายเส้นทางชีวิต</th>
                    <th className="py-2.5 px-3">โครงงานชุมชน</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {cohortStudents.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-semibold text-slate-900">
                        {st.nameMasked}
                        <span className="block text-[10px] font-mono text-slate-400">{st.studentCode}</span>
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-800">{st.schoolName}</td>
                      <td className="py-2.5 px-3 text-center font-bold">
                        <span className="text-slate-400">{st.preScore}</span>
                        <span className="mx-1 text-slate-300">➔</span>
                        <span className="text-emerald-600">{st.postScore}</span>
                      </td>
                      <td className="py-2.5 px-3 text-center font-semibold text-amber-700">
                        ⭐ {st.hopeIndex}/100
                      </td>
                      <td className="py-2.5 px-3 text-blue-700 font-semibold">{st.careerGoal}</td>
                      <td className="py-2.5 px-3 truncate max-w-[200px]" title={st.communityProjectTitle}>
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
      {/* TAB 6: COMMUNITY LEARNING SPACES FORM */}
      {/* =================================================================== */}
      {activeFormTab === 'space' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveLearningSpace}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6"
          >
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-700" />
                <span>บันทึกทุนชุมชน แหล่งเรียนรู้ และปราชญ์ท้องถิ่น 12 มิติ (Community Capital Spaces)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                ขึ้นทะเบียนแหล่งเรียนรู้ชุมชนเพื่อให้นักเรียนและสถานศึกษาในจังหวัดนราธิวาสเชื่อมโยงสู่หลักสูตร
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ชื่อแหล่งเรียนรู้ / ทุนชุมชน *
                </label>
                <input
                  type="text"
                  required
                  value={spaceTitle}
                  onChange={(e) => setSpaceTitle(e.target.value)}
                  placeholder="เช่น ศูนย์เรียนรู้เรือกอและบ้านทอน, ป่าพรุโต๊ะแดง"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  มิติการเรียนรู้
                </label>
                <select
                  value={spaceDimension}
                  onChange={(e) => setSpaceDimension(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
                >
                  <option value="local_craft">ภูมิปัญญางานฝีมือ/บาติก/เรือกอและ</option>
                  <option value="history">ประวัติศาสตร์/เมืองเก่ามะนารอ</option>
                  <option value="natural_peat_swamp">ป่าพรุ/นิเวศธรรมชาติ</option>
                  <option value="marine_fishery">ประมงชายฝั่ง/แปรรูปอาหารฮาลาล</option>
                  <option value="science_hub">วิทยาศาสตร์และเทคโนโลยี</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  อำเภอที่ตั้ง
                </label>
                <select
                  value={spaceDistrict}
                  onChange={(e) => setSpaceDistrict(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
                >
                  {narathiwatDistricts.map((d) => (
                    <option key={d} value={d}>
                      อ. {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ปราชญ์ชุมชน / วิทยากรผู้ดูแล
                </label>
                <input
                  type="text"
                  value={spaceMentor}
                  onChange={(e) => setSpaceMentor(e.target.value)}
                  placeholder="เช่น ปราชญ์ช่างศิลป์เรือกอและบ้านทอน"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  คำอธิบายสถานที่และที่ตั้ง
                </label>
                <input
                  type="text"
                  value={spaceLocation}
                  onChange={(e) => setSpaceLocation(e.target.value)}
                  placeholder="เช่น หมู่ที่ 5 ต.โคกเคียน อ.เมือง จ.นราธิวาส"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  องค์ความรู้ / ชิ้นงานสำคัญ (คั่นด้วยเครื่องหมายจุลภาค ,)
                </label>
                <input
                  type="text"
                  value={spaceArtifacts}
                  onChange={(e) => setSpaceArtifacts(e.target.value)}
                  placeholder="เช่น การต่อเรือกอและ, การจักสานกระจูด, ลายกนกมลายู"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  จำนวนผู้เรียนเข้าใช้ต่อปี (คน-ครั้ง)
                </label>
                <input
                  type="number"
                  min={0}
                  value={spaceVisitors}
                  onChange={(e) => setSpaceVisitors(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-md shadow-emerald-200 transition-all cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>บันทึกเข้าสู่ทำเนียบทุนชุมชน 12 มิติ</span>
              </button>
            </div>
          </form>

          {/* Learning Spaces Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {learningSpaces.map((sp) => (
              <div key={sp.id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold">
                    {sp.code}
                  </span>
                  <span className="text-xs text-slate-500">
                    👥 {sp.annualStudentVisitors.toLocaleString()} คน-ครั้ง/ปี
                  </span>
                </div>
                <h4 className="font-bold text-xs text-slate-900">{sp.title}</h4>
                <p className="text-[11px] text-slate-500">{sp.locationDescription}</p>
                <p className="text-[10px] text-emerald-700 font-semibold">ปราชญ์: {sp.mentorName}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
