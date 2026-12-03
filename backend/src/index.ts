import 'dotenv/config';
import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { createRagStore } from './rag/store.js';
import { maskPii, detectCrossSchoolMention } from './rag/pdpa.js';
import { SCHOOL_DIRECTORY } from './rag/seedDocs.js';
import { extractTextFromUploadedFile, MAX_UPLOAD_BYTES } from './rag/extractor.js';
import {
  getProviderInfo,
  checkOllamaHealth,
  generateEmbedding,
  generateGroundedAnswer,
} from './rag/llm.js';

const app = new Hono();
const ragStore = createRagStore();

// CORS Middleware
app.use('*', async (c, next) => {
  c.header('Access-Control-Allow-Origin', '*');
  c.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  c.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (c.req.method === 'OPTIONS') {
    return c.body(null, 204);
  }
  await next();
});

// Health check endpoint
app.get('/api/health', (c) => {
  return c.json({
    status: 'online',
    service: 'EDU-Sandbox Edge API',
    timestamp: new Date().toISOString(),
    region: 'Southern Border Provinces (Narathiwat, Pattani, Yala)',
  });
});

// OUTPUT 1: Adaptive Learning & Diagnostic Assessment Endpoints
app.get('/api/adaptive/competencies', (c) => {
  return c.json({
    success: true,
    data: [
      {
        id: '22222222-2222-2222-2222-222222222201',
        code: 'MATH-FND-01',
        title: 'จำนวนและการดำเนินการพื้นฐานชีวิตประจำวัน',
        titleMsa: 'Nombor dan Operasi Asas Harian',
        category: 'academic',
        prerequisites: [],
      },
      {
        id: '22222222-2222-2222-2222-222222222202',
        code: 'MATH-ALG-02',
        title: 'สมการเชิงเส้นและการวางแผนผลิตผลชุมชน',
        titleMsa: 'Persamaan Linear & Perancangan Hasil Komuniti',
        category: 'academic',
        prerequisites: ['22222222-2222-2222-2222-222222222201'],
      },
      {
        id: '22222222-2222-2222-2222-222222222203',
        code: 'LANG-BIL-01',
        title: 'การสื่อสารสองภาษาเชิงหน้าที่ (ไทย - มลายูถิ่น)',
        titleMsa: 'Komunikasi Dwibahasa Fungsional (Thai - Melayu)',
        category: 'local_culture',
        prerequisites: ['22222222-2222-2222-2222-222222222201'],
      },
    ],
  });
});

app.post('/api/adaptive/diagnostic-evaluate', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const score = body.score || 0;
  const isMastered = score >= 75;

  return c.json({
    success: true,
    evaluatedScore: score,
    status: isMastered ? 'mastered' : 'needs_remedial',
    recommendation: isMastered
      ? 'ปลดล็อคโหนดสมรรถนะถัดไปตาม DAG Path'
      : 'แนะนำเข้าคลินิกเสริมพิเศษ (Adaptive Remedial Branch)',
    remedialNode: isMastered
      ? null
      : {
          code: 'REMEDIAL-ALG-01',
          title: 'คลินิกสอนเสริม: การย้ายข้างสมการด้วยภาพจำลอง',
          estimatedMinutes: 15,
        },
  });
});

app.post('/api/adaptive/diagnostic-2d-evaluate', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const thaiScore = typeof body.thaiScore === 'number' ? body.thaiScore : 100;
  const subjectScore = typeof body.subjectScore === 'number' ? body.subjectScore : 100;
  const gradeBand = body.gradeBand || 'secondary';

  let assignedGroup = 'group_c';
  let groupTitle = 'กลุ่ม C: ระดับต่อยอด (Advanced / Competency Mastery)';
  let pedagogicalSummary = 'ผู้เรียนอ่านจับใจความโจทย์ภาษาไทยได้ดี และคิดคำนวณแก้ปัญหาได้คล่องแคล่ว แนะนำให้ก้าวสู่โจทย์ประยุกต์และสร้างชิ้นงานนวัตกรรม (Maker Quest)';

  if (thaiScore < 70) {
    assignedGroup = 'group_a';
    groupTitle = 'กลุ่ม A: ระดับพื้นฐาน (Foundational Scaffolding)';
    pedagogicalSummary = 'ผู้เรียนยังติดขัดด้านการอ่านจับใจความและคำศัพท์ภาษาไทย ควรได้รับการเสริมทักษะด้วยภาพจำลองและเสียงภาษามลายูถิ่นเชื่อมโยงความหมาย';
  } else if (subjectScore < 70) {
    assignedGroup = 'group_b';
    groupTitle = 'กลุ่ม B: ระดับกำลังพัฒนา (Developing / Transitional)';
    pedagogicalSummary = 'ผู้เรียนเข้าใจคำศัพท์พื้นฐานได้ดี แต่ยังติดขัดขั้นตอนการตั้งสมการหรือวิธีคิดเชิงวิชาการ แนะนำคลิปฝึกเทคนิคขีดเส้นใต้คำสำคัญและคิดทีละขั้นตอน';
  }

  return c.json({
    success: true,
    gradeBand,
    scores: {
      thaiScore,
      subjectScore,
      overallScore: Math.round((thaiScore + subjectScore) / 2),
    },
    grouping: {
      assignedGroup,
      groupTitle,
      pedagogicalSummary,
    },
    audioAssistanceTelemetry: body.audioAssistanceUsed || { thai: 0, msa: 0 },
    evaluatedAt: new Date().toISOString(),
  });
});

// OUTPUT 2: Spatial Diagnosis & Early Warning System Endpoints (30 Pilot Schools)
app.get('/api/analytics/spatial-schools', (c) => {
  const schools = [
    { code: '1196100005', name: 'โรงเรียนอัตตัรกียะห์อิสลามียะห์', affiliation: 'สช.', district: 'เมืองนราธิวาส', lng: 101.8193797, lat: 6.430883, isCore: true, students: 2420, dropoutRiskRate: 3.2 },
    { code: '1196100001', name: 'โรงเรียนพิมานวิทย์นราธิวาส', affiliation: 'สช.', district: 'เมืองนราธิวาส', lng: 101.8190541, lat: 6.4347449, isCore: false, students: 650, dropoutRiskRate: 4.8 },
    { code: '1196100008', name: 'โรงเรียนสุกัญศาสน์วิทยา', affiliation: 'สช.', district: 'เมืองนราธิวาส', lng: 101.7834294, lat: 6.341134212, isCore: false, students: 580, dropoutRiskRate: 5.4 },
    { code: '1196100052', name: 'โรงเรียนรอมาเนีย', affiliation: 'สช.', district: 'แว้ง', lng: 101.8680757, lat: 5.927684618, isCore: false, students: 490, dropoutRiskRate: 6.8 },
    { code: '1196100091', name: 'โรงเรียนอัชฌชากีน', affiliation: 'สช.', district: 'แว้ง', lng: 101.8846927, lat: 5.971799521, isCore: false, students: 520, dropoutRiskRate: 7.1 },
    { code: '1196100016', name: 'โรงเรียนอนุบาลบ้านสมถวิล', affiliation: 'สช.', district: 'ตากใบ', lng: 102.0425864, lat: 6.248558767, isCore: false, students: 310, dropoutRiskRate: 4.2 },
    { code: '1196100076', name: 'โรงเรียนดารุลอามาน', affiliation: 'สช.', district: 'บาเจาะ', lng: 101.6897511, lat: 6.4901505, isCore: false, students: 460, dropoutRiskRate: 6.5 },
    { code: '1196100024', name: 'โรงเรียนเจริญวิทยานุสรณ์', affiliation: 'สช.', district: 'บาเจาะ', lng: 101.6897511, lat: 6.4901505, isCore: false, students: 620, dropoutRiskRate: 5.8 },
    { code: '1196100088', name: 'โรงเรียนอิสลามวิทยานุสรณ์', affiliation: 'สช.', district: 'ยี่งอ', lng: 101.6969489, lat: 6.4216163, isCore: false, students: 480, dropoutRiskRate: 5.9 },
    { code: '1196100031', name: 'โรงเรียนอัครศาสน์วิทยา', affiliation: 'สช.', district: 'ยี่งอ', lng: 101.7045192, lat: 6.408544172, isCore: false, students: 510, dropoutRiskRate: 6.4 },
    { code: '1196100035', name: 'โรงเรียนแหลมทองวิทยา', affiliation: 'สช.', district: 'ระแงะ', lng: 101.7172338, lat: 6.2962789, isCore: false, students: 430, dropoutRiskRate: 7.6 },
    { code: '1196100072', name: 'โรงเรียนมุคตารีวิทยา', affiliation: 'สช.', district: 'ระแงะ', lng: 101.7006051, lat: 6.283338849, isCore: false, students: 917, dropoutRiskRate: 7.2 },
    { code: '1196100071', name: 'โรงเรียนญะบัญนูร', affiliation: 'สช.', district: 'ศรีสาคร', lng: 101.5032577, lat: 6.261787088, isCore: false, students: 390, dropoutRiskRate: 8.1 },
    { code: '1096240354', name: 'โรงเรียนร่มเกล้า', affiliation: 'สพม.', district: 'ยี่งอ', lng: 101.694615, lat: 6.384728, isCore: true, students: 1295, dropoutRiskRate: 4.1 },
    { code: '1096240349', name: 'โรงเรียนนราสิกขาลัย', affiliation: 'สพม.', district: 'เมืองนราธิวาส', lng: 101.822601, lat: 6.423361, isCore: true, students: 1355, dropoutRiskRate: 3.2 },
    { code: '1096240365', name: 'โรงเรียนสวนพระยาวิทยา', affiliation: 'สพม.', district: 'จะแนะ', lng: 101.700061, lat: 6.166432, isCore: true, students: 1391, dropoutRiskRate: 5.6 },
    { code: '1096240366', name: 'โรงเรียนบูกิตประชาอุปถัมภ์', affiliation: 'สพม.', district: 'เจาะไอร้อง', lng: 101.843498, lat: 6.199871, isCore: false, students: 855, dropoutRiskRate: 8.4 },
    { code: '1096240348', name: 'โรงเรียนนราธิวาส', affiliation: 'สพม.', district: 'เมืองนราธิวาส', lng: 101.815374, lat: 6.437056, isCore: true, students: 2552, dropoutRiskRate: 2.8 },
    { code: '1096240359', name: 'โรงเรียนเวียงสุวรรณวิทยาคม', affiliation: 'สพม.', district: 'แว้ง', lng: 101.8815, lat: 5.9312, isCore: false, students: 920, dropoutRiskRate: 6.2 },
    { code: '1096240031', name: 'โรงเรียนบ้านมะนังกาหยี', affiliation: 'สพป. เขต 1', district: 'เมืองนราธิวาส', lng: 101.771857, lat: 6.351319, isCore: false, students: 340, dropoutRiskRate: 5.7 },
    { code: '1096240100', name: 'โรงเรียนบ้านบาตู มิตรภาพที่ 66', affiliation: 'สพป. เขต 1', district: 'บาเจาะ', lng: 101.629181, lat: 6.61686, isCore: false, students: 410, dropoutRiskRate: 6.9 },
    { code: '1096240282', name: 'โรงเรียนบ้านกลูบี (ศรีสาคร)', affiliation: 'สพป. เขต 1', district: 'ศรีสาคร', lng: 101.558705, lat: 6.205413, isCore: false, students: 290, dropoutRiskRate: 7.8 },
    { code: '1096240242', name: 'โรงเรียนบ้านมูโนะ', affiliation: 'สพป. เขต 2', district: 'สุไหงโก-ลก', lng: 102.036408, lat: 6.072487, isCore: false, students: 823, dropoutRiskRate: 9.1 },
    { code: '1096240061', name: 'โรงเรียนบ้านคลองตัน', affiliation: 'สพป. เขต 2', district: 'ตากใบ', lng: 101.986247, lat: 6.311001, isCore: false, students: 380, dropoutRiskRate: 6.0 },
    { code: '1096240265', name: 'โรงเรียนบ้านสากอ', affiliation: 'สพป. เขต 2', district: 'สุไหงปาดี', lng: 101.8495, lat: 6.0082, isCore: false, students: 365, dropoutRiskRate: 7.4 },
    { code: '1096240267', name: 'โรงเรียนบ้านกลูบี (สุไหงปาดี)', affiliation: 'สพป. เขต 2', district: 'สุไหงปาดี', lng: 101.8562, lat: 6.0165, isCore: false, students: 245, dropoutRiskRate: 8.2 },
    { code: '1096240253', name: 'โรงเรียนบ้านบือราแง', affiliation: 'สพป. เขต 2', district: 'สุไหงปาดี', lng: 101.880991, lat: 6.116868, isCore: false, students: 280, dropoutRiskRate: 7.5 },
    { code: '1096240140', name: 'โรงเรียนบ้านกาเด็ง', affiliation: 'สพป. เขต 3', district: 'ระแงะ', lng: 101.6554, lat: 6.2271, isCore: false, students: 315, dropoutRiskRate: 7.9 },
    { code: '1096240324', name: 'โรงเรียนบ้านดุซงยอ', affiliation: 'สพป. เขต 3', district: 'จะแนะ', lng: 101.6987, lat: 6.1670, isCore: false, students: 420, dropoutRiskRate: 8.3 },
    { code: '1096240347', name: 'โรงเรียนบ้านตาโงะ', affiliation: 'สพป. เขต 3', district: 'เจาะไอร้อง', lng: 101.8717, lat: 6.2246, isCore: false, students: 350, dropoutRiskRate: 8.0 },
  ];

  return c.json({
    type: 'FeatureCollection',
    features: schools.map((s) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [s.lng, s.lat] },
      properties: {
        code: s.code,
        name: s.name,
        affiliation: s.affiliation,
        province: 'นราธิวาส',
        district: s.district,
        isCore: s.isCore,
        students: s.students,
        dropoutRiskRate: s.dropoutRiskRate,
      },
    })),
  });
});

// OUTPUT 3: Eco-Learning Badges Endpoints
app.get('/api/eco-learning/badges', (c) => {
  return c.json({
    standard: '1EdTech Open Badges 3.0 / W3C Verifiable Credentials',
    badges: [
      {
        id: 'urn:uuid:33333333-3333-3333-3333-333333333301',
        code: 'BADGE-BATIK-PRO',
        name: 'ช่างศิลป์ประยุกต์ลายผ้าบาติกพื้นถิ่น',
        category: 'local_wisdom',
        issuer: 'ศูนย์นวัตกรรมศิลป์ชายแดนใต้',
      },
      {
        id: 'urn:uuid:33333333-3333-3333-3333-333333333302',
        code: 'BADGE-AGRI-IOT',
        name: 'นวัตกรดิจิทัลเกษตรแปรรูปฮาลาล',
        category: 'digital_maker',
        issuer: 'มหาวิทยาลัยนราธิวาสราชนครินทร์',
      },
    ],
  });
});

// OUTPUT 4: Systemic Innovation & Resource Sharing Endpoints
app.get('/api/systemic/resources', (c) => {
  return c.json({
    poolName: 'Southern Border Shared Resource Clearinghouse',
    availableCount: 3,
    items: [
      {
        title: 'ครูชำนาญการพิเศษ Coding & AI Robotics (ครูหมุนเวียน)',
        type: 'specialist_teacher',
        availableDays: ['อังคาร', 'พฤหัสบดี'],
        status: 'available',
      },
      {
        title: 'รถนวัตกรรมโมบายแล็บดิจิทัล (Digital Mobile Lab Van)',
        type: 'mobile_van',
        availableDays: ['จันทร์ - ศุกร์'],
        status: 'available',
      },
    ],
  });
});

// OUTPUT 5: Policy Sandbox Measures & Brief Endpoints
app.get('/api/sandbox/measures', (c) => {
  return c.json({
    sandboxArea: 'พื้นที่นวัตกรรมการศึกษา 3 จังหวัดชายแดนใต้',
    activeMeasuresCount: 2,
    measures: [
      {
        code: 'SANDBOX-M1-TIME-FLEX',
        title: 'มาตรการยืดหยุ่นโครงสร้างเวลาเรียนและเทียบโอนทักษะวิถีชุมชน 30%',
        regulationWaived: 'ระเบียบ ศธ. ว่าด้วยเวลาเรียนขั้นต่ำ 200 วัน/ปี (ผ่อนปรนให้จัด Block-Course)',
        status: 'active_pilot',
        treatmentVsControlGain: '+20.6%',
        dropoutReductionPct: '46.2%',
      },
    ],
  });
});

// OUTPUT 6 (Phase 2 Live): Multi-Tenant School RAG API Endpoints
app.get('/api/rag/status', async (c) => {
  const llm = getProviderInfo();
  const ollama = await checkOllamaHealth();
  return c.json({
    success: true,
    store: ragStore.getStoreKind(),
    llm,
    ollama,
    rlsEnforced: true,
    pdpaMasking: true,
  });
});

app.get('/api/rag/documents', async (c) => {
  const schoolId = (c.req.query('schoolId') || 'shared').trim();
  const includeShared = c.req.query('includeShared') !== 'false';
  const docs = await ragStore.listDocuments(schoolId, includeShared);
  return c.json({
    success: true,
    schoolId,
    includeShared,
    store: ragStore.getStoreKind(),
    rlsEnforced: true,
    documents: docs,
  });
});

app.post('/api/rag/documents', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const schoolId = typeof body.schoolId === 'string' ? body.schoolId.trim() : '';
  const schoolName = typeof body.schoolName === 'string' ? body.schoolName.trim() : '';
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const content = typeof body.content === 'string' ? body.content.trim() : '';
  const category = typeof body.category === 'string' ? body.category : 'school_report';
  const uploadedBy = typeof body.uploadedBy === 'string' ? body.uploadedBy.trim() : 'ครูผู้รับผิดชอบ';

  if (!schoolId || schoolId === 'all_macro' || schoolId === 'shared') {
    return c.json(
      { success: false, error: 'Valid private schoolId is required to upload a school document.' },
      400
    );
  }
  if (!title || !content) {
    return c.json({ success: false, error: 'Both title and content are required.' }, 400);
  }

  const { maskedText, maskedCount } = maskPii(content);
  const validCategories = ['curriculum', 'lesson_plan', 'school_report', 'policy_guide', 'community_knowledge'];
  const safeCategory = (validCategories.includes(category) ? category : 'school_report') as
    | 'curriculum'
    | 'lesson_plan'
    | 'school_report'
    | 'policy_guide'
    | 'community_knowledge';

  const created = await ragStore.addDocument({
    schoolId,
    schoolName: schoolName || schoolId,
    scope: 'school_private',
    title,
    category: safeCategory,
    content: maskedText,
    uploadedBy,
    uploadedAt: new Date().toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: '2-digit',
    }),
    pdpaCleared: true,
    maskedPiiCount: maskedCount,
  });

  return c.json({
    success: true,
    store: ragStore.getStoreKind(),
    maskedPiiCount: maskedCount,
    document: created,
  });
});

app.post('/api/rag/upload-file', async (c) => {
  const formData = await c.req.formData().catch(() => null);
  if (!formData) {
    return c.json({ success: false, error: 'Invalid multipart form data.' }, 400);
  }

  const fileEntry = formData.get('file');
  const schoolId = String(formData.get('schoolId') ?? '').trim();
  const schoolName = String(formData.get('schoolName') ?? '').trim();
  const customTitle = String(formData.get('title') ?? '').trim();
  const category = String(formData.get('category') ?? 'school_report').trim();
  const uploadedBy = String(formData.get('uploadedBy') ?? 'ครูผู้รับผิดชอบ').trim();

  if (!(fileEntry instanceof File)) {
    return c.json({ success: false, error: 'กรุณาแนบไฟล์เอกสารที่ต้องการนำเข้า' }, 400);
  }
  if (fileEntry.size === 0) {
    return c.json({ success: false, error: 'ไฟล์ที่แนบไม่มีข้อมูล (0 bytes)' }, 400);
  }
  if (fileEntry.size > MAX_UPLOAD_BYTES) {
    return c.json({ success: false, error: 'ไฟล์มีขนาดเกิน 15 MB' }, 400);
  }
  if (!schoolId || schoolId === 'all_macro' || schoolId === 'shared') {
    return c.json(
      { success: false, error: 'กรุณาเลือกโรงเรียนเฉพาะเจาะจงก่อนอัปโหลดเอกสารเข้าคลังส่วนตัว' },
      400
    );
  }

  let extracted;
  try {
    const bytes = new Uint8Array(await fileEntry.arrayBuffer());
    extracted = await extractTextFromUploadedFile(fileEntry.name, bytes);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'ไม่สามารถอ่านข้อความจากไฟล์นี้ได้';
    return c.json({ success: false, error: message }, 400);
  }

  const { maskedText, maskedCount } = maskPii(extracted.text);
  const validCategories = ['curriculum', 'lesson_plan', 'school_report', 'policy_guide', 'community_knowledge'];
  const safeCategory = (validCategories.includes(category) ? category : 'school_report') as
    | 'curriculum'
    | 'lesson_plan'
    | 'school_report'
    | 'policy_guide'
    | 'community_knowledge';

  const resolvedTitle = customTitle || fileEntry.name.replace(/\.[^/.]+$/, '');

  const created = await ragStore.addDocument({
    schoolId,
    schoolName: schoolName || schoolId,
    scope: 'school_private',
    title: resolvedTitle,
    category: safeCategory,
    content: maskedText,
    uploadedBy: uploadedBy || `ครู ${schoolName || schoolId}`,
    uploadedAt: new Date().toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: '2-digit',
    }),
    pdpaCleared: true,
    maskedPiiCount: maskedCount,
  });

  return c.json({
    success: true,
    store: ragStore.getStoreKind(),
    fileType: extracted.fileType,
    pageOrSheetCount: extracted.pageOrSheetCount,
    extractedChars: maskedText.length,
    maskedPiiCount: maskedCount,
    document: created,
  });
});

app.delete('/api/rag/documents/:id', async (c) => {
  const docId = c.req.param('id');
  const schoolId = (c.req.query('schoolId') || '').trim();
  if (!docId || !schoolId) {
    return c.json({ success: false, error: 'Document id and schoolId are required.' }, 400);
  }
  const deleted = await ragStore.deleteDocument(docId, schoolId);
  if (!deleted) {
    return c.json({ success: false, error: 'Document not found or permission denied.' }, 403);
  }
  return c.json({ success: true, deletedId: docId });
});

app.post('/api/rag/query', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const schoolId = typeof body.schoolId === 'string' ? body.schoolId.trim() : '';
  const schoolName = typeof body.schoolName === 'string' ? body.schoolName.trim() : schoolId;
  const rawQuery = typeof body.query === 'string' ? body.query.trim() : '';
  const includeSharedDocs = body.includeSharedDocs !== false;
  const liveContext =
    body.liveContext && typeof body.liveContext === 'object'
      ? (body.liveContext as { summary?: string; excerpt?: string; title?: string })
      : null;

  if (!schoolId || !rawQuery) {
    return c.json(
      {
        success: false,
        error: 'Both schoolId (tenant scope) and query are required.',
      },
      400
    );
  }

  const { maskedText: cleanQuery, maskedCount: queryMaskedCount } = maskPii(rawQuery);
  const piiMaskedNotice =
    queryMaskedCount > 0
      ? `ระบบ PDPA ปกปิดเลขบัตรประชาชน/เบอร์โทรศัพท์ในคำถามอัตโนมัติ ${queryMaskedCount} จุดก่อนประมวลผล`
      : undefined;

  const isMacro = schoolId === 'all_macro';
  const crossSchool = detectCrossSchoolMention(cleanQuery, schoolId, schoolName, SCHOOL_DIRECTORY);
  if (crossSchool) {
    return c.json({
      success: true,
      schoolId,
      rlsEnforced: true,
      pdpaMasked: true,
      piiMaskedNotice,
      storeKind: ragStore.getStoreKind(),
      providerUsed: 'pdpa_rls_guard',
      modelUsed: 'row-level-security',
      answer:
        `🔒 **ปฏิเสธการเข้าถึงข้ามโรงเรียน (PDPA Row-Level Security)**\n\n` +
        `ขณะนี้ระบบล็อกขอบเขตข้อมูลไว้เฉพาะ **${schoolName}** เท่านั้น ไม่สามารถสืบค้นเอกสารภายในหรือข้อมูลผู้เรียนของ **${crossSchool.name}** ได้\n\n` +
        `• หากท่านเป็นเจ้าหน้าที่ระดับเขตพื้นที่/นักวิจัย (Macro) กรุณาสลับเป็นโหมด "ภาพรวมทั้ง 30 โรงเรียน" หรือล็อกอินด้วยบัญชีโรงเรียนนั้นๆ ครับ`,
      citations: [
        {
          docId: 'rag-shared-03',
          title: 'แนวทางการคุ้มครองข้อมูลส่วนบุคคลผู้เยาว์ (PDPA) และระบบเตือนภัย EWS',
          scope: 'shared_province',
          excerpt: 'ต้องแยกสิทธิ์การเข้าถึงข้อมูลเฉพาะโรงเรียนต้นสังกัด (Row Level Security)',
          score: 99,
        },
      ],
      evaluatedAt: new Date().toISOString(),
    });
  }

  const queryEmbedding = await generateEmbedding(cleanQuery);
  const hits = await ragStore.searchChunks({
    schoolId,
    includeShared: includeSharedDocs,
    query: cleanQuery,
    queryEmbedding,
    limit: 4,
  });

  const hasLiveSummary = Boolean(liveContext?.summary && liveContext.summary.trim().length > 0);
  if (hits.length === 0 && !hasLiveSummary) {
    return c.json({
      success: true,
      schoolId,
      rlsEnforced: true,
      pdpaMasked: true,
      piiMaskedNotice,
      storeKind: ragStore.getStoreKind(),
      providerUsed: 'strict_grounding_guard',
      modelUsed: 'no-match-guard',
      answer:
        `🔍 **ไม่พบข้อมูลที่ตรงกับคำถามนี้ในคลังเอกสารของ ${isMacro ? 'โครงการ' : schoolName}**\n\n` +
        `เพื่อป้องกันการแต่งคำตอบเอง (Strict Grounding) AI จะตอบเฉพาะข้อมูลที่มีในฐานข้อมูลของโรงเรียนเท่านั้น ท่านสามารถกดปุ่ม **"อัปโหลด / เพิ่มเอกสารเฉพาะโรงเรียน"** เพื่อนำเอกสารเข้ามาให้ AI เรียนรู้เพิ่มเติมได้ครับ`,
      citations: [],
      evaluatedAt: new Date().toISOString(),
    });
  }

  const llmResult = await generateGroundedAnswer({
    schoolName,
    isMacro,
    query: cleanQuery,
    liveSummary: liveContext?.summary,
    contextBlocks: hits.map((h) => ({
      title: h.title,
      scope: h.scope,
      content: h.content,
    })),
  });

  const citations: Array<{
    docId: string;
    title: string;
    scope: 'school_private' | 'shared_province' | 'live_metrics';
    excerpt: string;
    score: number;
  }> = [];

  if (hasLiveSummary && liveContext?.title) {
    citations.push({
      docId: `live-${schoolId}`,
      title: liveContext.title,
      scope: 'live_metrics',
      excerpt: liveContext.excerpt || liveContext.summary!.slice(0, 180),
      score: 98,
    });
  }

  hits.forEach((h) => {
    citations.push({
      docId: h.documentId,
      title: h.title,
      scope: h.scope,
      excerpt: h.excerpt,
      score: h.score,
    });
  });

  return c.json({
    success: true,
    schoolId,
    includeSharedDocs,
    rlsEnforced: true,
    pdpaMasked: true,
    piiMaskedNotice,
    storeKind: ragStore.getStoreKind(),
    providerUsed: llmResult.providerUsed,
    modelUsed: llmResult.modelUsed,
    answer: llmResult.answer,
    citations,
    evaluatedAt: new Date().toISOString(),
  });
});

const PORT = Number(process.env.PORT || 3001);
console.log(`[EDU-Sandbox Edge API] Server running at http://localhost:${PORT}`);

serve({
  fetch: app.fetch,
  port: PORT,
});
