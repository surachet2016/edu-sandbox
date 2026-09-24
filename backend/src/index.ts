import { Hono } from 'hono';
import { serve } from '@hono/node-server';

const app = new Hono();

// CORS Middleware
app.use('*', async (c, next) => {
  c.header('Access-Control-Allow-Origin', '*');
  c.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  c.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (c.req.method === 'OPTIONS') {
    return c.text('', 204);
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

// OUTPUT 2: Spatial Diagnosis & Early Warning System Endpoints
app.get('/api/analytics/spatial-schools', (c) => {
  return c.json({
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [101.8214, 6.4285] },
        properties: {
          code: 'SCH-NARA-01',
          name: 'โรงเรียนนราธิวาส',
          province: 'นราธิวาส',
          district: 'เมืองนราธิวาส',
          isCore: true,
          students: 2552,
          dropoutRiskRate: 2.8,
        },
      },
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [101.8150, 6.4350] },
        properties: {
          code: 'SCH-NARA-02',
          name: 'โรงเรียนนราสิกขาลัย',
          province: 'นราธิวาส',
          district: 'เมืองนราธิวาส',
          isCore: true,
          students: 1355,
          dropoutRiskRate: 3.2,
        },
      },
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [101.6841, 6.1054] },
        properties: {
          code: 'SCH-NARA-03',
          name: 'โรงเรียนสวนพระยาวิทยา',
          province: 'นราธิวาส',
          district: 'จะแนะ',
          isCore: true,
          students: 1391,
          dropoutRiskRate: 5.6,
        },
      },
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [101.8012, 6.4889] },
        properties: {
          code: 'SCH-NARA-04',
          name: 'โรงเรียนร่มเกล้า',
          province: 'นราธิวาส',
          district: 'ยี่งอ',
          isCore: true,
          students: 1295,
          dropoutRiskRate: 4.1,
        },
      },
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [101.7289, 6.2974] },
        properties: {
          code: 'SCH-NARA-05',
          name: 'โรงเรียนมุคตารีวิทยา',
          province: 'นราธิวาส',
          district: 'ระแงะ',
          isCore: false,
          students: 917,
          dropoutRiskRate: 7.8,
        },
      },
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [101.8741, 6.2145] },
        properties: {
          code: 'SCH-NARA-06',
          name: 'โรงเรียนบูกิตประชาอุปถัมภ์',
          province: 'นราธิวาส',
          district: 'เจาะไอร้อง',
          isCore: false,
          students: 855,
          dropoutRiskRate: 8.4,
        },
      },
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [102.0125, 6.0521] },
        properties: {
          code: 'SCH-NARA-07',
          name: 'โรงเรียนบ้านมูโนะ',
          province: 'นราธิวาส',
          district: 'สุไหงโก-ลก',
          isCore: false,
          students: 823,
          dropoutRiskRate: 9.1,
        },
      },
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [101.6620, 6.5185] },
        properties: {
          code: 'SCH-NARA-08',
          name: 'โรงเรียนเจริญวิทยานุสรณ์',
          province: 'นราธิวาส',
          district: 'บาเจาะ',
          isCore: false,
          students: 654,
          dropoutRiskRate: 10.2,
        },
      },
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [101.6450, 6.5050] },
        properties: {
          code: 'SCH-NARA-09',
          name: 'โรงเรียนบ้านบาตู มิตรภาพที่ 66',
          province: 'นราธิวาส',
          district: 'บาเจาะ',
          isCore: false,
          students: 479,
          dropoutRiskRate: 12.8,
        },
      },
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [101.8350, 6.4150] },
        properties: {
          code: 'SCH-NARA-10',
          name: 'โรงเรียนสุกัญศาสน์วิทยา',
          province: 'นราธิวาส',
          district: 'เมืองนราธิวาส',
          isCore: false,
          students: 408,
          dropoutRiskRate: 8.9,
        },
      },
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [101.7920, 6.4420] },
        properties: {
          code: 'SCH-NARA-11',
          name: 'โรงเรียนบ้านมะนังกาหยี',
          province: 'นราธิวาส',
          district: 'เมืองนราธิวาส',
          isCore: false,
          students: 375,
          dropoutRiskRate: 9.5,
        },
      },
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [102.0516, 6.2574] },
        properties: {
          code: 'SCH-NARA-12',
          name: 'โรงเรียนบ้านคลองตัน',
          province: 'นราธิวาส',
          district: 'ตากใบ',
          isCore: false,
          students: 329,
          dropoutRiskRate: 11.4,
        },
      },
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [101.5012, 6.2301] },
        properties: {
          code: 'SCH-NARA-13',
          name: 'โรงเรียนบ้านกลูบี',
          province: 'นราธิวาส',
          district: 'ศรีสาคร',
          isCore: false,
          students: 308,
          dropoutRiskRate: 13.5,
        },
      },
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [101.8110, 6.4210] },
        properties: {
          code: 'SCH-NARA-14',
          name: 'โรงเรียนอัตตัรกียะห์อิสลามียะห์',
          province: 'นราธิวาส',
          district: 'เมืองนราธิวาส',
          isCore: false,
          students: 286,
          dropoutRiskRate: 6.2,
        },
      },
    ],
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

const PORT = 3001;
console.log(`[EDU-Sandbox Edge API] Server running at http://localhost:${PORT}`);

serve({
  fetch: app.fetch,
  port: PORT,
});
