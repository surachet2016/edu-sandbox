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
        geometry: { type: 'Point', coordinates: [101.8253, 6.4255] },
        properties: {
          code: 'SCH-NARA-01',
          name: 'โรงเรียนแกนนำนราธิวาสวิทยานุกูล (Core School)',
          province: 'นราธิวาส',
          isCore: true,
          students: 850,
          dropoutRiskRate: 4.2,
        },
      },
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [101.2501, 6.8672] },
        properties: {
          code: 'SCH-PATT-01',
          name: 'โรงเรียนแกนนำปัตตานีพัฒนาวิทย์ (Core School)',
          province: 'ปัตตานี',
          isCore: true,
          students: 920,
          dropoutRiskRate: 3.8,
        },
      },
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [101.2811, 6.5411] },
        properties: {
          code: 'SCH-YALA-01',
          name: 'โรงเรียนแกนนำยะลาเฉลิมพระเกียรติ (Core School)',
          province: 'ยะลา',
          isCore: true,
          students: 1100,
          dropoutRiskRate: 3.1,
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
