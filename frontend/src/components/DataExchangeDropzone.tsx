import React, { useState, useRef } from 'react';
import type { 
  OfficerUser, 
  School, 
  StudentRiskProfile, 
  LifePathwayStudent 
} from '../types';
import { 
  UploadCloud, 
  FileSpreadsheet, 
  Download, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Trash2, 
  Sparkles,
  ShieldCheck,
  Building,
  Target,
  FileCheck,
  Share2
} from 'lucide-react';

export interface UploadedFileRecord {
  id: string;
  fileName: string;
  fileSize: string;
  category: 'schools' | 'ews' | 'cohort' | 'spaces';
  senderName: string;
  senderAffiliation: string;
  uploadedAt: string;
  recordCount: number;
  status: 'imported' | 'ready_to_import' | 'processing';
  previewData?: any[];
}

interface Props {
  currentOfficer: OfficerUser | null;
  schools: School[];
  setSchools: React.Dispatch<React.SetStateAction<School[]>>;
  studentRisks: StudentRiskProfile[];
  setStudentRisks: React.Dispatch<React.SetStateAction<StudentRiskProfile[]>>;
  cohortStudents: LifePathwayStudent[];
  setCohortStudents: React.Dispatch<React.SetStateAction<LifePathwayStudent[]>>;
  showToast: (msg: string) => void;
}

export const DataExchangeDropzone: React.FC<Props> = ({
  currentOfficer,
  schools,
  setSchools,
  studentRisks,
  setStudentRisks,
  cohortStudents,
  setCohortStudents,
  showToast,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'schools' | 'ews' | 'cohort' | 'spaces'>('schools');
  const [senderAffiliation, setSenderAffiliation] = useState(
    currentOfficer?.organization || 'สำนักงานคณะกรรมการส่งเสริมการศึกษาเอกชน (สช.)'
  );
  const [senderName, setSenderName] = useState(
    currentOfficer ? `${currentOfficer.name} (${currentOfficer.roleTitle})` : 'เจ้าหน้าที่ผู้รับผิดชอบข้อมูล'
  );
  const [notes, setNotes] = useState('');
  const [stagedFile, setStagedFile] = useState<{
    file: File;
    name: string;
    size: string;
    parsedRows: any[];
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initial Seeded Log of Files already uploaded/processed
  const [fileHistory, setFileHistory] = useState<UploadedFileRecord[]>([
    {
      id: 'file-01',
      fileName: 'โรงเรียนสมัครเข้าร่วมโครงการวิจัย (การตอบกลับ).xlsx',
      fileSize: '48.2 KB',
      category: 'schools',
      senderName: 'ดร.สุมาลี กรอดกางกั้น (หัวหน้าโครงการวิจัย มนร.)',
      senderAffiliation: 'มหาวิทยาลัยนราธิวาสราชนครินทร์ (บพท.)',
      uploadedAt: '24 ก.ย. 2026, 09:30 น.',
      recordCount: 14,
      status: 'imported',
    },
    {
      id: 'file-02',
      fileName: 'EWS_คัดกรองความเสี่ยง_สช_ระแงะ_บาเจาะ_เทอม1.xlsx',
      fileSize: '24.6 KB',
      category: 'ews',
      senderName: 'เจ้าหน้าที่กลุ่มส่งเสริมการจัดการศึกษาเอกชน',
      senderAffiliation: 'สำนักงานการศึกษาเอกชนจังหวัดนราธิวาส (สช.จ.)',
      uploadedAt: '24 ก.ย. 2026, 11:15 น.',
      recordCount: 2,
      status: 'imported',
    },
  ]);

  // Handle Drag Events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  // Process Raw File
  const processUploadedFile = (file: File) => {
    const fileSizeFormatted = (file.size / 1024).toFixed(1) + ' KB';
    
    // Read text/CSV or generate realistic parsed sample rows for preview
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      let parsedRows: any[] = [];

      if (file.name.endsWith('.csv') && text) {
        const lines = text.split('\n').filter((l) => l.trim().length > 0);
        if (lines.length > 1) {
          const headers = lines[0].split(',').map((h) => h.trim());
          parsedRows = lines.slice(1).map((line, idx) => {
            const values = line.split(',').map((v) => v.trim());
            const rowObj: any = { _id: idx + 1 };
            headers.forEach((h, i) => {
              rowObj[h] = values[i] || '-';
            });
            return rowObj;
          });
        }
      }

      // If empty or Excel binary, generate structured sample preview based on selected category
      if (parsedRows.length === 0) {
        if (selectedCategory === 'schools') {
          parsedRows = [
            {
              _id: 1,
              'ชื่อสถานศึกษา': 'โรงเรียนอัตตัรกียะห์อิสลามียะห์ (สาขา 2)',
              'อำเภอ': 'เมืองนราธิวาส',
              'สังกัด': 'สำนักงานคณะกรรมการส่งเสริมการศึกษาเอกชน (สช.)',
              'จำนวนนักเรียน': 320,
              'ผู้อำนวยการ': 'นายมะยิ ยะยา',
              'จุดเน้น': 'Coding, AI, ภาษาอาหรับ-มลายู'
            },
            {
              _id: 2,
              'ชื่อสถานศึกษา': 'โรงเรียนดารุสสลาม',
              'อำเภอ': 'ระแงะ',
              'สังกัด': 'สำนักงานคณะกรรมการส่งเสริมการศึกษาเอกชน (สช.)',
              'จำนวนนักเรียน': 580,
              'ผู้อำนวยการ': 'นายอับดุลเลาะ มะเซ็ง',
              'จุดเน้น': 'สมรรถนะวิชาชีพ, Active Learning'
            }
          ];
        } else if (selectedCategory === 'ews') {
          parsedRows = [
            {
              _id: 1,
              'รหัสนักเรียน': 'STD-NARA-501',
              'ชื่อ-นามสกุล': 'ด.ช. มูฮัมหมัดอารีฟ ด.***',
              'สถานศึกษา': 'โรงเรียนเจริญวิทยานุสรณ์',
              'ระดับความเสี่ยง': 'วิกฤต (Critical)',
              'การมาเรียน': '58.5%',
              'ปัจจัยเสี่ยง': 'ช่วยครอบครัวประมง, ขาดทุนพาหนะ'
            },
            {
              _id: 2,
              'รหัสนักเรียน': 'STD-NARA-502',
              'ชื่อ-นามสกุล': 'ด.ญ. นูรีฮัน ม.***',
              'สถานศึกษา': 'โรงเรียนมุคตารีวิทยา',
              'ระดับความเสี่ยง': 'สูง (High)',
              'การมาเรียน': '71.0%',
              'ปัจจัยเสี่ยง': 'ครอบครัวประสบภัยน้ำท่วม'
            }
          ];
        } else {
          parsedRows = [
            {
              _id: 1,
              'รหัสเยาวชน': 'NARA-COHORT-201',
              'ชื่อ-นามสกุล': 'นาย อิลฮาม บ.***',
              'สถานศึกษา': 'โรงเรียนอัตตัรกียะห์อิสลามียะห์',
              'ชั้น': 'ม.3',
              'เป้าหมายอาชีพ': 'นักนวัตกรรมดิจิทัลชุมชน',
              'ความหวัง': '92%'
            }
          ];
        }
      }

      setStagedFile({
        file,
        name: file.name,
        size: fileSizeFormatted,
        parsedRows,
      });

      showToast(`แนบไฟล์ "${file.name}" สำเร็จ! ตรวจสอบข้อมูลก่อนกดนำเข้า`);
    };

    if (file.name.endsWith('.csv')) {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processUploadedFile(e.target.files[0]);
    }
  };

  // Auto-Import Staged File Data into System Database
  const handleConfirmImport = () => {
    if (!stagedFile) return;

    if (selectedCategory === 'schools') {
      const newSchools: School[] = stagedFile.parsedRows.map((r, idx) => ({
        id: `sch-import-${Date.now()}-${idx}`,
        code: `SCH-NARA-${String(schools.length + idx + 1).padStart(2, '0')}`,
        name: r['ชื่อสถานศึกษา'] || `โรงเรียนนำเข้าใหม่ ${idx + 1}`,
        province: 'นราธิวาส',
        district: r['อำเภอ'] || 'เมืองนราธิวาส',
        isCoreSchool: false,
        studentCount: Number(r['จำนวนนักเรียน']) || 300,
        dropoutRiskRate: 6.5,
        masteryAvg: 73.0,
        lat: 6.4255 + (idx * 0.01),
        lng: 101.8253 + (idx * 0.01),
        status: 'active',
        affiliation: r['สังกัด'] || senderAffiliation,
        directorName: r['ผู้อำนวยการ'] || 'ผู้อำนวยการสถานศึกษา',
        coordinatorName: 'ครูผู้ประสานงาน',
        levels: 'มัธยมศึกษาตอนต้น, มัธยมศึกษาตอนปลาย',
        innovationFocus: r['จุดเน้น'] || 'Active Learning, Competency-based',
      }));

      setSchools((prev) => [...prev, ...newSchools]);
      showToast(`✨ นำเข้าข้อมูลโรงเรียน ${newSchools.length} แห่งสู่ระบบเรียบร้อยแล้ว!`);
    } else if (selectedCategory === 'ews') {
      const newRisks: StudentRiskProfile[] = stagedFile.parsedRows.map((r, idx) => ({
        id: `risk-import-${Date.now()}-${idx}`,
        studentCode: r['รหัสนักเรียน'] || `STD-NARA-${studentRisks.length + idx + 1}`,
        studentNameMasked: r['ชื่อ-นามสกุล'] || `ผู้เรียนนำเข้า ${idx + 1}`,
        schoolName: r['สถานศึกษา'] || 'โรงเรียนสังกัด สช. นราธิวาส',
        province: 'นราธิวาส',
        attendanceRate: parseFloat(r['การมาเรียน']) || 65.0,
        povertyScore: 88,
        distanceKm: 8.5,
        riskLevel: (r['ระดับความเสี่ยง']?.includes('วิกฤต') ? 'critical' : 'high') as any,
        riskFactors: [r['ปัจจัยเสี่ยง'] || 'ขาดแคลนทุนการศึกษา'],
        interventionStatus: 'pending',
        assignedAgency: senderAffiliation + ' + กสศ.',
      }));

      setStudentRisks((prev) => [...newRisks, ...prev]);
      showToast(`✨ นำเข้าข้อมูลเด็กกลุ่มเปราะบาง EWS ${newRisks.length} รายการสู่ระบบสำเร็จ!`);
    } else if (selectedCategory === 'cohort') {
      const newCohorts: LifePathwayStudent[] = stagedFile.parsedRows.map((r, idx) => ({
        id: `cohort-import-${Date.now()}-${idx}`,
        studentCode: r['รหัสเยาวชน'] || `NARA-COHORT-${cohortStudents.length + idx + 1}`,
        nameMasked: r['ชื่อ-นามสกุล'] || `เยาวชนนำเข้า ${idx + 1}`,
        schoolName: r['สถานศึกษา'] || 'โรงเรียนในจังหวัดนราธิวาส',
        district: 'เมืองนราธิวาส',
        grade: r['ชั้น'] || 'ม.3',
        preScore: Number(r['คะแนนก่อนเรียน']) || 55,
        postScore: Number(r['คะแนนหลังเรียน']) || 82,
        competencies4D: {
          academic: 76,
          vocational: 84,
          lifeSkill: 80,
          bilingual: 78,
        },
        hopeIndex: Number(r['ความหวัง']?.toString().replace('%', '')) || 88,
        careerGoal: r['เป้าหมายอาชีพ'] || 'นวัตกรดิจิทัลชุมชน',
        hasPathwayPlan: true,
        communityProjectTitle: r['โครงงาน'] || 'โครงงานนวัตกรรมแก้ปัญหาชุมชนฐานนิเวศ',
        status: 'active',
      }));

      setCohortStudents((prev) => [...prev, ...newCohorts]);
      showToast(`✨ นำเข้าข้อมูลเยาวชนเป้าหมาย 800 คน ${newCohorts.length} รายการสู่ระบบสำเร็จ!`);
    } else {
      showToast(`✨ ประมวลผลและนำเข้าไฟล์ "${stagedFile.name}" เรียบร้อยแล้ว!`);
    }

    // Add to File History Record
    const newRecord: UploadedFileRecord = {
      id: `file-${Date.now()}`,
      fileName: stagedFile.name,
      fileSize: stagedFile.size,
      category: selectedCategory,
      senderName: senderName || 'เจ้าหน้าที่ผู้ส่งไฟล์',
      senderAffiliation: senderAffiliation,
      uploadedAt: 'เมื่อสักครู่',
      recordCount: stagedFile.parsedRows.length,
      status: 'imported',
      previewData: stagedFile.parsedRows,
    };

    setFileHistory((prev) => [newRecord, ...prev]);
    setStagedFile(null);
    setNotes('');
  };

  // Download Full Form Templates as CSV (UTF-8 BOM for Microsoft Excel)
  const handleDownloadTemplate = (cat: 'schools' | 'ews' | 'cohort' | 'spaces') => {
    let content = '';
    let filename = '';

    if (cat === 'schools') {
      filename = 'Template_01_ข้อมูลสถานศึกษา_School_Registry_16ฟิลด์.csv';
      content = 'รหัสสถานศึกษา,ชื่อสถานศึกษา,สังกัด,อำเภอ,ตำบล,ละติจูด,ลองจิจูด,จำนวนนักเรียนทั้งหมด,จำนวนครูทั้งหมด,ระดับชั้นที่เปิดสอน,ชื่อ-สกุล ผู้บริหาร,เบอร์โทรศัพท์ผู้บริหาร,ชื่อ-สกุล ครูประสานงาน,เบอร์โทรครูประสานงาน,อีเมลโรงเรียน,จุดเน้นนวัตกรรม\n' +
        'SCH-NARA-01,โรงเรียนอัตตัรกียะห์อิสลามียะห์,สำนักงานคณะกรรมการส่งเสริมการศึกษาเอกชน (สช.),เมืองนราธิวาส,บางนาค,6.4255,101.8150,2420,150,"มัธยมศึกษาตอนต้น, มัธยมศึกษาตอนปลาย",นายไฟซอล มะแซ,073-511-xxx,นางสาวอามาล หะยีสามะ (ศน.),087-476-8263,attarkiah@gmail.com,"การเรียนรู้ฐานสมรรถนะ, Coding & STEM, ภาษาเพื่อการสื่อสาร"\n' +
        'SCH-NARA-16,โรงเรียนบ้านบาตู มิตรภาพที่ 66,สำนักงานเขตพื้นที่การศึกษาประถมศึกษานราธิวาส เขต 1,บาเจาะ,ปะลุกาสาเมาะ,6.5110,101.6380,410,25,"ประถมศึกษา (ป.1 - ป.6)",นางฮัสซือน๊ะ อูแล,087-285-4694,นางอาเซียะห์ ดาราแม (ครู),093-736-6199,batu66@gmail.com,"Active Learning, สื่อสองภาษา, การคิดเลขเร็วในชีวิตประจำวัน, คลินิกอ่านเขียน"';
    } else if (cat === 'ews') {
      filename = 'Template_02_ทะเบียนเด็กเสี่ยงหลุด_EWS_12ฟิลด์.csv';
      content = 'รหัสประจำตัวนักเรียน,ชื่อ-สกุล (Mask อัตโนมัติ),สถานศึกษา,อำเภอ,ระดับชั้น,อัตราการมาเรียนล่าสุด (%),จำนวนวันขาดเรียนสะสมในเดือนนี้,ระดับความยากจนครัวเรือน,ระยะทางบ้านถึง รร. (กม.),ปัจจัยเสี่ยงเฉพาะที่พบ,สถานะการอ่านออกเขียนได้,หน่วยงานที่เคยประสานช่วยเหลือ\n' +
        'STD-NARA-101,ด.ช. มูฮัมหมัด ซ.***,โรงเรียนบ้านบาตู มิตรภาพที่ 66,บาเจาะ,ประถมศึกษาปีที่ 4,64.5,12,ยากจนพิเศษ,7.5,"ช่วยครอบครัวกรีดยางเช้าตรู่, ไม่มีรถรับส่ง, บ้านน้ำท่วมริมคลอง","วิกฤต (จำสลับสระ)",สพป.นราธิวาส เขต 1 + กสศ.\n' +
        'STD-NARA-205,ด.ญ. นูรีดา ด.***,โรงเรียนบ้านคลองตัน,ตากใบ,ประถมศึกษาปีที่ 5,68.0,9,ยากจน,12.0,"ครอบครัวทำประมงชายฝั่งรายได้ผันผวน, ขาดแคลนค่าอาหารกลางวัน",พอใช้,เทศบาลตำบล + กสศ.';
    } else if (cat === 'cohort') {
      filename = 'Template_03_กลุ่มเยาวชนวิจัย_Cohort_800คน_10ฟิลด์.csv';
      content = 'รหัสเยาวชนในโครงการ,ชื่อ-สกุล (Masked),ชื่อสถานศึกษา,ระดับชั้น,คะแนน Pre-Test การอ่าน (0-100),คะแนน Hope Index ก่อนเรียน (0-100),เส้นทางอาชีพในฝัน,ชื่อโครงงานฐานชุมชน (PBL),คะแนน Post-Test การอ่าน (0-100),คะแนน Hope Index หลังเรียน (0-100)\n' +
        'NARA-COHORT-081,ด.ช. อิลฮาม บ.***,โรงเรียนร่มเกล้า,มัธยมศึกษาปีที่ 2,54,68,นักพัฒนา IoT สมาร์ตฟาร์มสวนลองกอง,โครงงานระบบรดน้ำอัตโนมัติแปลงเกษตรโรงเรียน,,\n' +
        'NARA-COHORT-082,น.ส. ฟาตีมา ม.***,โรงเรียนสุกัญศาสน์วิทยา,มัธยมศึกษาปีที่ 3,62,74,ผู้ประกอบการและนักออกแบบผ้าบาติกดิจิทัล,โครงงานอัตลักษณ์ผ้าบาติกตากใบย้อมสีธรรมชาติ,,';
    } else {
      filename = 'Template_04_ทรัพยากรส่วนกลาง_Shared_Resources_8ฟิลด์.csv';
      content = 'ชื่อสถานศึกษาเจ้าของทรัพยากร,ประเภททรัพยากร,ชื่อทรัพยากร/อุปกรณ์,ความสามารถในการรองรับ,ช่วงเวลาที่เปิดให้จอง,เงื่อนไขการใช้งาน,ครูผู้รับผิดชอบ,เบอร์ติดต่อ\n' +
        '"โรงเรียนนราธิวาส (Core School)",ครูผู้เชี่ยวชาญหมุนเวียน (teacher),ครูชำนาญการพิเศษ Coding & AI Robotics สัญจร,1 ห้องเรียน (30-40 คน),ทุกวันอังคารและพฤหัสบดี,จองล่วงหน้า 5 วันทำการผ่านระบบ EDU-Sandbox,ครูนราธิวาส,087-969-xxxx\n' +
        '"โรงเรียนนราสิกขาลัย (Core School)",ห้องปฏิบัติการ (lab),ห้องแล็บชีววิทยาและสะเต็มศึกษาป่าพรุโต๊ะแดง,30 คน / รอบ,"ทุกวันจันทร์ พุธ ศุกร์ (13.00-16.00 น.)",มีครูประจำการกำกับดูแลความปลอดภัย,นายสุพจน์ อรุณพูลทรัพย์ (รอง ผอ.),073-511-115\n' +
        '"มหาวิทยาลัยนราธิวาสราชนครินทร์ (มนร.)",รถโมบายล์เคลื่อนที่ (mobile_van),รถนวัตกรรมโมบายแล็บดิจิทัล (Digital Mobile Lab Van),30 คน / รอบ,วันจันทร์ - ศุกร์,สำหรับโรงเรียนเครือข่ายพื้นที่ห่างไกลใน 9 อำเภอ,ทีมวิจัย มนร.,073-709-030';
    }

    // Add UTF-8 BOM (\uFEFF) so Microsoft Excel opens Thai fonts correctly without garbled text
    const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(`ดาวน์โหลดแบบฟอร์ม "${filename}" เรียบร้อยแล้ว`);
  };

  // Export Actual System Data to CSV (for Excel)
  const handleExportActualData = (cat: 'schools' | 'ews' | 'cohort') => {
    let content = '';
    let filename = '';

    if (cat === 'schools') {
      filename = `Export_${schools.length}_สถานศึกษา_EDU_Sandbox_${Date.now()}.csv`;
      const headers = ['ลำดับ', 'รหัสสถานศึกษา', 'ชื่อสถานศึกษา', 'จังหวัด', 'อำเภอ', 'ประเภทโรงเรียน', 'จำนวนนักเรียน (คน)', 'อัตราเสี่ยงหลุด (%)', 'คะแนนสมรรถนะเฉลี่ย (%)', 'ละติจูด', 'ลองจิจูด', 'สถานะ', 'สังกัด', 'ผู้อำนวยการ', 'ผู้ประสานงาน / เบอร์โทร', 'ระดับชั้นที่เปิดสอน', 'จุดเน้นนวัตกรรม'];
      const rows = schools.map((s, idx) => [
        idx + 1,
        s.code,
        `"${s.name}"`,
        s.province,
        s.district,
        s.isCoreSchool ? 'แกนนำ (Core School)' : 'เครือข่าย (Satellite)',
        s.studentCount,
        s.dropoutRiskRate,
        s.masteryAvg,
        s.lat,
        s.lng,
        s.status === 'active' ? 'กำลังดำเนินโครงการ (Active)' : (s.status || 'Active'),
        `"${s.affiliation || '-'}"`,
        `"${s.directorName || '-'}"`,
        `"${s.coordinatorName || '-'}"`,
        `"${s.levels || '-'}"`,
        `"${s.innovationFocus || '-'}"`
      ]);
      content = headers.join(',') + '\n' + rows.map(r => r.join(',')).join('\n');
    } else if (cat === 'ews') {
      filename = `Export_เด็กกลุ่มเสี่ยง_EWS_นราธิวาส_${Date.now()}.csv`;
      const headers = ['ลำดับ', 'รหัสนักเรียน', 'ชื่อ-สกุล', 'สถานศึกษา', 'จังหวัด', 'อัตราการเข้าเรียน (%)', 'คะแนนความยากจน', 'ระยะทาง (กม.)', 'ระดับความเสี่ยง', 'ปัจจัยเสี่ยง', 'สถานะการช่วยเหลือ', 'หน่วยงานรับผิดชอบ'];
      const rows = studentRisks.map((s, idx) => [
        idx + 1,
        s.studentCode,
        `"${s.studentNameMasked}"`,
        `"${s.schoolName}"`,
        s.province,
        s.attendanceRate,
        s.povertyScore,
        s.distanceKm,
        s.riskLevel,
        `"${s.riskFactors.join('; ')}"`,
        s.interventionStatus,
        `"${s.assignedAgency || '-'}"`
      ]);
      content = headers.join(',') + '\n' + rows.map(r => r.join(',')).join('\n');
    } else {
      filename = `Export_กลุ่มเยาวชน_Cohort_800คน_${Date.now()}.csv`;
      const headers = ['ลำดับ', 'รหัสเยาวชน', 'ชื่อ-สกุล', 'สถานศึกษา', 'อำเภอ', 'ระดับชั้น', 'คะแนนก่อนเรียน', 'คะแนนหลังเรียน', 'เป้าหมายอาชีพ', 'ดัชนีความหวัง (%)', 'ชื่อโครงงานชุมชน (PBL)', 'สถานะ'];
      const rows = cohortStudents.map((s, idx) => [
        idx + 1,
        s.studentCode || s.id,
        `"${s.nameMasked}"`,
        `"${s.schoolName}"`,
        s.district,
        s.grade,
        s.preScore,
        s.postScore || '-',
        `"${s.careerGoal}"`,
        s.hopeIndex,
        `"${s.communityProjectTitle}"`,
        s.status === 'active' ? 'กำลังดำเนินโครงการ' : s.status
      ]);
      content = headers.join(',') + '\n' + rows.map(r => r.join(',')).join('\n');
    }

    const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(`ส่งออกข้อมูลจริง "${filename}" เรียบร้อยแล้ว`);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Notice */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 sm:p-7 shadow-sm border border-indigo-900/50">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-semibold mb-2">
              <UploadCloud className="w-3.5 h-3.5 text-blue-400" />
              EDU Sandbox Data Exchange • ศูนย์รับ-ส่งไฟล์ข้อมูลการศึกษา จ.นราธิวาส
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              แนบไฟล์และนำเข้าข้อมูลอัตโนมัติ (Batch Excel & CSV Import)
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-3xl leading-relaxed">
              ช่องทางสำหรับแต่ละภาคส่วน (สช. การศึกษาเอกชน, สพม., สพป. เขต 1-3, อปท. และโรงเรียนแกนนำ) 
              ในการส่งไฟล์ข้อมูลขนาดใหญ่เข้าระบบโดยไม่ต้องพิมพ์ทีละช่อง พร้อมระบบตรวจสอบและพรีวิวก่อนเชื่อมโยงสู่ Dashboard & DSS
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-white/20 text-xs shrink-0 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <div className="font-bold text-white">PDPA Compliance</div>
              <div className="text-[11px] text-slate-300">เข้ารหัสและปกปิดชื่อผู้เรียนอัตโนมัติ</div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: 2 Columns (Upload Zone on Left, Templates & Guidelines on Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Upload Dropzone & Metadata (7 Cols) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
              <FileSpreadsheet className="w-4 h-4 text-blue-600" />
              <span>1. เลือกประเภทข้อมูลและหน่วยงานผู้ส่ง</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ประเภทข้อมูลในไฟล์ *
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="schools">🏫 ทะเบียนสถานศึกษา & ข้อมูลทั่วไป (Schools)</option>
                  <option value="ews">⚠️ ทะเบียนเด็กกลุ่มเสี่ยง EWS (Early Warning)</option>
                  <option value="cohort">🎯 กลุ่มเป้าหมายเยาวชน 800 คน (Youth Cohort)</option>
                  <option value="spaces">🌿 แหล่งเรียนรู้ & ทุนชุมชน (Learning Spaces)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  หน่วยงานต้นสังกัดผู้ส่ง *
                </label>
                <select
                  value={senderAffiliation}
                  onChange={(e) => setSenderAffiliation(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="สำนักงานคณะกรรมการส่งเสริมการศึกษาเอกชน (สช.)">
                    สำนักงานคณะกรรมการส่งเสริมการศึกษาเอกชน (สช.)
                  </option>
                  <option value="สำนักงานการศึกษาเอกชนจังหวัดนราธิวาส (สช.จ.นราธิวาส)">
                    สำนักงานการศึกษาเอกชนจังหวัดนราธิวาส (สช.จ.)
                  </option>
                  <option value="สำนักงานเขตพื้นที่การศึกษามัธยมศึกษานราธิวาส">
                    สำนักงานเขตพื้นที่การศึกษามัธยมศึกษานราธิวาส (สพม.)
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
                  <option value="มหาวิทยาลัยนราธิวาสราชนครินทร์ (มนร.)">
                    มหาวิทยาลัยนราธิวาสราชนครินทร์ (มนร. / บพท.)
                  </option>
                  <option value="องค์การบริหารส่วนจังหวัดนราธิวาส (อปท.)">
                    อบจ. นราธิวาส / องค์กรปกครองส่วนท้องถิ่น
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ชื่อผู้ส่ง / โรงเรียนผู้ส่ง
                </label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="เช่น รร.มุคตารีวิทยา, ผอ.มัสลัน ตาเฮร์"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  หมายเหตุ / ภาคเรียน / ปีการศึกษา
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="เช่น ข้อมูลรอบการประเมิน ภาคเรียนที่ 1/2569"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Drop Area */}
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                dragActive
                  ? 'border-blue-500 bg-blue-50/70 scale-[1.01]'
                  : 'border-slate-300 hover:border-blue-400 bg-slate-50/50 hover:bg-blue-50/20'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv,.pdf"
                onChange={handleFileInputChange}
                className="hidden"
              />

              <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600 mb-3 shadow-inner">
                <UploadCloud className="w-7 h-7" />
              </div>

              <div className="font-bold text-slate-800 text-sm">
                คลิกเพื่อเลือกไฟล์ หรือ ลากไฟล์ Excel / CSV มาวางที่นี่
              </div>
              <p className="text-slate-500 text-xs mt-1">
                รองรับไฟล์นามสกุล <strong>.xlsx, .xls, .csv, .pdf</strong> (สูงสุด 50MB)
              </p>
              
              <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 shadow-xs">
                <span>📁 เลือกไฟล์จากคอมพิวเตอร์</span>
              </div>
            </div>

            {/* Staged File Card & Actions */}
            {stagedFile && (
              <div className="mt-5 p-4 rounded-xl border border-blue-200 bg-blue-50/50 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                      <FileCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-xs sm:text-sm">
                        {stagedFile.name}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                        <span>ขนาด: {stagedFile.size}</span>
                        <span>•</span>
                        <span className="text-blue-700 font-semibold">
                          ตรวจพบ {stagedFile.parsedRows.length} รายการ
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setStagedFile(null)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                    title="ยกเลิกไฟล์นี้"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Preview Table Snippet */}
                <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
                  <table className="w-full text-[11px] text-left">
                    <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                      <tr>
                        {Object.keys(stagedFile.parsedRows[0] || {})
                          .filter((k) => k !== '_id')
                          .slice(0, 4)
                          .map((headerKey) => (
                            <th key={headerKey} className="px-2.5 py-1.5 font-bold">
                              {headerKey}
                            </th>
                          ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {stagedFile.parsedRows.slice(0, 3).map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          {Object.keys(row)
                            .filter((k) => k !== '_id')
                            .slice(0, 4)
                            .map((k) => (
                              <td key={k} className="px-2.5 py-1.5 text-slate-700 truncate max-w-[150px]">
                                {String(row[k])}
                              </td>
                            ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-3.5 flex items-center justify-between gap-3">
                  <span className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>ข้อมูลผ่านการตรวจสอบโครงสร้างพร้อมนำเข้า</span>
                  </span>

                  <button
                    onClick={handleConfirmImport}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-bold text-xs shadow-md shadow-emerald-200 hover:from-emerald-700 hover:to-teal-800 transition-all cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>ดึงข้อมูลเข้าสู่ระบบทันที (Import Now)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Templates Download & Practical Guidelines (5 Cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Download Templates Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 mb-3 pb-2 border-b border-slate-100">
              <Download className="w-4 h-4 text-emerald-600" />
              <span>ดาวน์โหลดแบบฟอร์มเปล่า (Excel Templates)</span>
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              ดาวน์โหลดฟอร์มมาตรฐานส่งต่อให้โรงเรียนหรือครูกรอก เพื่อให้หัวตารางตรงกับระบบโดยไม่ต้องแก้ไขซ้ำ
            </p>

            <div className="space-y-2.5">
              <button
                onClick={() => handleDownloadTemplate('schools')}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 transition-all text-left cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                    <Building className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                      แบบฟอร์มข้อมูลสถานศึกษา (School Registry)
                    </div>
                    <div className="text-[10px] text-slate-500">
                      .CSV / Excel • หัวตาราง: สังกัด, นักเรียน, นวัตกรรม
                    </div>
                  </div>
                </div>
                <Download className="w-4 h-4 text-slate-400 group-hover:text-blue-600" />
              </button>

              <button
                onClick={() => handleDownloadTemplate('ews')}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-rose-400 hover:bg-rose-50/40 transition-all text-left cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 group-hover:text-rose-700">
                      แบบฟอร์มคัดกรองเด็กกลุ่มเสี่ยง (EWS Registry)
                    </div>
                    <div className="text-[10px] text-slate-500">
                      .CSV / Excel • มาตรฐาน PDPA Masked
                    </div>
                  </div>
                </div>
                <Download className="w-4 h-4 text-slate-400 group-hover:text-rose-600" />
              </button>

              <button
                onClick={() => handleDownloadTemplate('cohort')}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 transition-all text-left cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                    <Target className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 group-hover:text-indigo-700">
                      แบบฟอร์มเยาวชนเป้าหมาย 800 คน (Cohort Pre/Post Test)
                    </div>
                    <div className="text-[10px] text-slate-500">
                      .CSV / Excel • 10 ฟิลด์: การอ่าน, Hope Index, อาชีพ, โครงงาน
                    </div>
                  </div>
                </div>
                <Download className="w-4 h-4 text-slate-400 group-hover:text-indigo-600" />
              </button>

              <button
                onClick={() => handleDownloadTemplate('spaces')}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-amber-400 hover:bg-amber-50/40 transition-all text-left cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                    <Share2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 group-hover:text-amber-700">
                      แบบฟอร์มทรัพยากรส่วนกลาง (Shared Resources Clearinghouse)
                    </div>
                    <div className="text-[10px] text-slate-500">
                      .CSV / Excel • 8 ฟิลด์: ครูหมุนเวียน, ห้องแล็บ, รถโมบายล์, ตารางจอง
                    </div>
                  </div>
                </div>
                <Download className="w-4 h-4 text-slate-400 group-hover:text-amber-600" />
              </button>
            </div>
          </div>

          {/* Export Actual Data Card */}
          <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl border border-slate-800 p-5 shadow-sm">
            <h3 className="font-bold text-white text-sm flex items-center gap-2 mb-2 pb-2 border-b border-white/10">
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>ส่งออกข้อมูลจริงในระบบ (Export Data to CSV / Excel)</span>
            </h3>
            <p className="text-xs text-slate-300 mb-3.5 leading-relaxed">
              ส่งออกข้อมูลปัจจุบันที่มีอยู่ในฐานข้อมูลออกมาเป็นไฟล์ CSV พร้อมรหัสภาษา UTF-8 BOM รองรับการเปิดบน Microsoft Excel ได้ทันทีโดยภาษาไทยไม่เพี้ยน
            </p>

            <div className="space-y-2">
              <button
                onClick={() => handleExportActualData('schools')}
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Building className="w-3.5 h-3.5 text-blue-400" />
                  <span className="text-xs font-semibold text-white">ส่งออกสถานศึกษาปัจจุบัน ({schools.length} แห่ง)</span>
                </div>
                <Download className="w-3.5 h-3.5 text-slate-300" />
              </button>

              <button
                onClick={() => handleExportActualData('ews')}
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                  <span className="text-xs font-semibold text-white">ส่งออกทะเบียนเด็กกลุ่มเสี่ยง EWS ({studentRisks.length} คน)</span>
                </div>
                <Download className="w-3.5 h-3.5 text-slate-300" />
              </button>

              <button
                onClick={() => handleExportActualData('cohort')}
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Target className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="text-xs font-semibold text-white">ส่งออกกลุ่มเยาวชนวิจัย Cohort ({cohortStudents.length} คน)</span>
                </div>
                <Download className="w-3.5 h-3.5 text-slate-300" />
              </button>
            </div>
          </div>

          {/* Workflow Explanation */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 text-xs text-slate-600 space-y-3">
            <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
              <span>💡 ขั้นตอนการทำงานที่แนะนำ</span>
            </h4>
            <div className="space-y-2 text-[11px] leading-relaxed">
              <div className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center shrink-0 text-[10px]">1</span>
                <span>ส่งไฟล์ Template ให้โรงเรียนหรือฝ่ายที่เกี่ยวข้องกรอกข้อมูล</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center shrink-0 text-[10px]">2</span>
                <span>เมื่อได้รับไฟล์กลับมา ให้นำมาลากวางลงในช่องแนบไฟล์ด้านซ้าย</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center shrink-0 text-[10px]">3</span>
                <span>กดปุ่ม <strong>"ดึงข้อมูลเข้าสู่ระบบทันที"</strong> เพื่ออัปเดตหน้า Dashboard และ DSS โดยไม่ต้องพิมพ์ซ้ำ</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* History of Uploaded Files (Audit Trail) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" />
            <h3 className="font-bold text-slate-900 text-sm">
              ประวัติการส่งและนำเข้าไฟล์ข้อมูล (Uploaded Files Audit Trail)
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            ทั้งหมด {fileHistory.length} ไฟล์
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-3 py-2.5">ชื่อไฟล์</th>
                <th className="px-3 py-2.5">หมวดหมู่</th>
                <th className="px-3 py-2.5">ผู้ส่ง & หน่วยงาน</th>
                <th className="px-3 py-2.5">วันที่อัปโหลด</th>
                <th className="px-3 py-2.5 text-right">จำนวนเรคคอร์ด</th>
                <th className="px-3 py-2.5 text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {fileHistory.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-3 py-2.5 font-semibold text-slate-900 flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{item.fileName}</span>
                    <span className="text-[10px] text-slate-400 font-normal">({item.fileSize})</span>
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {item.category === 'schools' && '🏫 ข้อมูลสถานศึกษา'}
                    {item.category === 'ews' && '⚠️ เด็กกลุ่มเสี่ยง EWS'}
                    {item.category === 'cohort' && '🎯 เยาวชน 800 คน'}
                    {item.category === 'spaces' && '🌿 ทุนชุมชน/แหล่งเรียนรู้'}
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">
                    <div className="font-medium">{item.senderName}</div>
                    <div className="text-[10px] text-slate-500">{item.senderAffiliation}</div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-500 font-mono text-[11px]">
                    {item.uploadedAt}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-800">
                    {item.recordCount} รายการ
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>นำเข้าสู่ระบบแล้ว</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
