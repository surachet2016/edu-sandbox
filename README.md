# 🎓 โครงการพัฒนานวัตกรรมการศึกษาเชิงพื้นที่ (EDU-Sandbox: Southern Border)
### ระบบนิเวศนวัตกรรม แพลตฟอร์ม และเทคโนโลยีเพื่อลดความเหลื่อมล้ำทางการศึกษา (3 จังหวัดชายแดนใต้)

---

## 📌 สรุปผลผลิตหลัก 5 ด้าน (5 Core Technical Outputs)

| ผลผลิตหลัก (Output) | ขอบเขต & รายละเอียดทางวิศวกรรม (Engineering Scope) | โครงสร้างไฟล์ / โมดูล |
| :--- | :--- | :--- |
| **1. แพลตฟอร์มเพื่อการเรียนรู้รายบุคคล (Adaptive Learning)** | ติดตั้งในโรงเรียนแกนนำ (Core School) 1 แพลตฟอร์ม รองรับ **Offline-First PWA (IndexedDB + Service Worker)** จัดการเรียนรู้ด้วย **DAG-based Knowledge Graph** ปรับระดับความยากตามความสามารถผู้เรียน (IRT Model) และสื่อสองภาษา (ไทย - มลายูถิ่น) | `frontend/src/components/AdaptiveLearningView.tsx`<br/>`backend/src/index.ts (/api/adaptive/*)` |
| **2. ระบบฐานข้อมูลและ Dashboard (System Diagnosis)** | ระบบวิเคราะห์ข้อมูลเชิงพื้นที่ (**PostGIS Spatial Database**) ผสาน **Early Warning System (EWS)** สำหรับตรวจจับความเสี่ยงเด็กหลุดจากระบบ และ **What-If Decision Simulator** สนับสนุนการตัดสินใจเชิงนโยบายระดับจังหวัด (ผวจ. / ศธจ. / อบจ.) | `frontend/src/components/SpatialDashboardView.tsx`<br/>`backend/src/index.ts (/api/analytics/*)` |
| **3. โมเดลนวัตกรรมระบบนิเวศ Eco-Learning (เยาวชนชายแดนใต้)** | ต้นแบบโมเดล 1 โมเดล ครอบคลุม 3 เสาหลัก: ภูมิปัญญาท้องถิ่น/วิถีวัฒนธรรม, นวัตกรดิจิทัลเกษตรแปรรูป, และทักษะชีวิตพหุวัฒนธรรม พร้อมคลังเหรียญรับรองสมรรถนะดิจิทัลมาตรฐาน **W3C Open Badges 3.0 / Micro-Credentials** และเครือข่ายปราชญ์ชุมชน | `frontend/src/components/EcoLearningView.tsx`<br/>`backend/src/index.ts (/api/eco-learning/*)` |
| **4. นวัตกรรมเชิงระบบ (Systemic Innovation)** | นวัตกรรมการบริหารสถานศึกษา 1 นวัตกรรม ผ่านศูนย์แลกเปลี่ยนทรัพยากรทางการศึกษา **(Shared Resource Clearinghouse)** ครูหมุนเวียน/ห้องแล็บ/รถโมบายล์แล็บดิจิทัล และระบบบูรณาการแก้ปัญหากลุ่มเปราะบางร่วมกับ อปท. และภาคีเอกชน | `frontend/src/components/SystemicInnovationView.tsx`<br/>`backend/src/index.ts (/api/systemic/*)` |
| **5. ข้อเสนอแนะเชิงนโยบายและมาตรการ (Policy Sandbox)** | กลไกขับเคลื่อนพื้นที่นวัตกรรม 1 มาตรการ (Regulatory Waiver Tracker) ทดลองผ่อนปรนเวลาเรียน 30% และหลักสูตรทวิภาษา ติดตามผลลัพธ์แบบ A/B (Treatment vs Control) พร้อมระบบสร้างสมุดข้อเสนอแนะเชิงนโยบายอัตโนมัติ (**Automated Policy Brief Generator**) | `frontend/src/components/PolicySandboxView.tsx`<br/>`backend/src/index.ts (/api/sandbox/*)` |

---

## 🛠️ สถาปัตยกรรมเทคโนโลยี (Technology Stack)

```mermaid
flowchart TD
    Client["🎨 Frontend PWA WebApp<br/>React 19 + TypeScript + Tailwind CSS v4 + Shadcn UI"]
    EdgeAPI["⚡ Edge API Gateway<br/>Hono Framework on Cloudflare Workers / Node.js"]
    DB["🗄️ Spatial & Relational Database<br/>Supabase (PostgreSQL 16 + PostGIS + RLS)"]
    
    Client -->|REST & GraphQL| EdgeAPI
    EdgeAPI -->|SQL Queries & PostGIS GeoJSON| DB
    Client -.->|Local Offline Cache / IndexedDB| Client
```

* **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons, PWA Caching
* **Backend:** Hono Framework, Node.js / Cloudflare Workers Edge Runtime
* **Database:** PostgreSQL 16 + PostGIS (Geo-coordinates & Spatial Indexing)
* **Data Privacy:** มาตรการคุ้มครองข้อมูลส่วนบุคคลเด็กเยาวชนตาม พ.ร.บ. PDPA (Data Pseudonymization & Hashing)

---

## 🚀 แนวทางการทดสอบและเปิดใช้งานระบบ (Quickstart)

### 1. การรันส่วน Frontend:
```bash
cd frontend
npm install
npm run dev
# เปิดเบราว์เซอร์ที่ http://localhost:5173
```

### 2. การคอมไพล์และทดสอบ Frontend Build:
```bash
cd frontend
npm run build
```

### 3. โครงสร้างฐานข้อมูล Supabase (DDL & Seed Data):
* สคริปต์สร้างตารางและ RLS: `supabase/migrations/01_initial_schema.sql`
* ข้อมูลเริ่มต้น (โรงเรียนแกนนำ 3 จชต., สมรรถนะ, เหรียญ, มาตรการ): `supabase/seed.sql`

---

## 📂 โครงสร้างไดเรกทอรีโครงการ (Project Structure)
```
EDU-SanBox/
├── frontend/                   # เว็บแอปพลิเคชันหลัก (React 19 + Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.tsx                   # แถบนำทาง สลับ Role & จำลองโหมดออฟไลน์ (PWA)
│   │   │   ├── AdaptiveLearningView.tsx     # [Output 1] Adaptive Learning & DAG Graph
│   │   │   ├── SpatialDashboardView.tsx     # [Output 2] GIS Map & Early Warning System
│   │   │   ├── EcoLearningView.tsx          # [Output 3] Eco-Learning & Open Badges 3.0
│   │   │   ├── SystemicInnovationView.tsx   # [Output 4] Shared Resource Clearinghouse
│   │   │   └── PolicySandboxView.tsx        # [Output 5] Sandbox Waivers & Policy Brief
│   │   ├── mock/data.ts                     # ชุดข้อมูลจำลองโรงเรียนและสถานะเชิงประจักษ์
│   │   ├── types/index.ts                   # โครงสร้าง Data Interface
│   │   ├── App.tsx                          # Root Container & State Management
│   │   └── main.tsx
│   └── package.json
├── backend/                    # Edge API Service (Hono Framework)
│   ├── src/index.ts                         # Endpoints สำหรับทั้ง 5 Outputs
│   └── package.json
└── supabase/                   # ฐานข้อมูล PostgreSQL 16 + PostGIS
    ├── migrations/01_initial_schema.sql     # สคริปต์สร้าง Database Schema & RLS
    └── seed.sql                             # ข้อมูลจำลองสำหรับ 3 จังหวัดชายแดนใต้
```
