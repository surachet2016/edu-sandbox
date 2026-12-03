# คู่มือการตั้งค่าและใช้งานระบบ School RAG AI ขั้นที่ 2 (Production-Ready Architecture)

เอกสารนี้อธิบายสถาปัตยกรรมและขั้นตอนการรันระบบ **Multi-Tenant School RAG AI** ของโครงการ EDU-Sandbox จังหวัดนราธิวาส (30 โรงเรียน) ที่เชื่อมต่อระหว่าง **Frontend (React + Vite Proxy)** ➔ **Hono Edge API** ➔ **Vector Store (`Supabase pgvector` หรือ `Local Vector Store`)** + **LLM (`Gemini API` หรือ `Local Ollama`)**

---

## 1. สถาปัตยกรรมระบบ (Phase 2 Architecture)

```mermaid
flowchart LR
    FE["Frontend (React 19 + Vite Proxy)\n/api/rag/*"] --> API["Hono Backend API (:3001)\n• PDPA PII Masking\n• Cross-School RLS Guard"]
    API --> Store{"Vector Store\n(Auto-select via .env)"}
    Store -- "มี SUPABASE_URL" --> Supa["Supabase PostgreSQL 16 + pgvector\n(school_documents + document_chunks)"]
    Store -- "ยังไม่มี .env" --> Local["Persistent Local Store\n(backend/data/rag_store.json)"]
    API --> LLM{"LLM Provider\n(Auto-select via .env)"}
    LLM -- "มี GEMINI_API_KEY" --> Gemini["Gemini API\n(gemini-2.5-flash + gemini-embedding-001)"]
    LLM -- "ไม่มี GEMINI_API_KEY" --> Ollama["Local Ollama (:11434)\n(qwen3.5:4b / Typhoon / Gemma)"]
```

---

## 2. การใช้งานแบบ Local ทันที (ไม่ต้องต่อ Cloud / ปลอดภัยสูงสุด)

ค่าเริ่มต้นของระบบถูกตั้งให้ทำงานบนเครื่องเซิร์ฟเวอร์ในพื้นที่ได้ทันทีโดยไม่ต้องกรอก Key ภายนอก:
- **Vector Store:** ใช้ `backend/data/rag_store.json` เก็บเอกสารและ Chunks แยกตาม `schoolId`
- **LLM:** เชื่อมต่อ **Ollama (`http://127.0.0.1:11434`)** โมเดล `qwen3.5:4b` (หรือเปลี่ยนเป็นโมเดลภาษาไทยที่ มนร. โฮสต์เองได้)

### วิธีสตาร์ตเซิร์ฟเวอร์คู่ (Backend + Frontend):
```bash
# Terminal 1: รัน Hono Backend API (พอร์ต 3001)
npm --prefix backend run dev

# Terminal 2: รัน Vite Frontend (พอร์ต 5173 พร้อม Proxy /api -> 3001)
npm --prefix frontend run dev -- --host
```

---

## 3. การเชื่อมต่อ Supabase (`pgvector`) สำหรับใช้งานจริงทุกโรงเรียน

1. สร้างโปรเจกต์บน **Supabase** แล้วเปิด **SQL Editor** รันสคริปต์ตามลำดับ:
   - `supabase/migrations/01_initial_schema.sql`
   - `supabase/seed.sql` (ข้อมูลโรงเรียน 30 แห่ง)
   - `supabase/migrations/02_rag_pgvector.sql` (สร้างตาราง `school_documents`, `document_chunks`, ฟังก์ชัน `match_school_chunks` และนโยบาย `RLS`)
2. คัดลอกไฟล์ `backend/.env.example` เป็น `backend/.env` แล้วใส่ค่าจริง:
```env
PORT=3001
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

---

## 4. การเลือกใช้ Gemini API หรือ On-Premise Ollama (มนร.)

- **กรณีใช้ Gemini API (Cloud):** ตั้งค่าใน `backend/.env`
  ```env
  LLM_PROVIDER=gemini
  GEMINI_API_KEY=your-gemini-api-key
  GEMINI_MODEL=gemini-2.5-flash
  GEMINI_EMBEDDING_MODEL=gemini-embedding-001
  ```
- **กรณีใช้ Server On-Premise ของ มนร. (PDPA Strict Local):** ตั้งค่าใน `backend/.env`
  ```env
  LLM_PROVIDER=ollama
  OLLAMA_BASE_URL=http://127.0.0.1:11434
  OLLAMA_MODEL=qwen3.5:4b
  ```
  *(หากต้องการโฮสต์บนเครื่อง GPU ของ มนร. ให้เปลี่ยน `OLLAMA_BASE_URL` เป็น IP/URL ของเซิร์ฟเวอร์ มนร.)*

---

## 5. การนำเข้าไฟล์เอกสารของโรงเรียนโดยตรง (Drag & Drop)
- แท็บ `🤖 AI ประจำโรงเรียน (RAG)` รองรับการลากวาง (Drag & Drop) ไฟล์ **PDF (`.pdf`), Word (`.docx`), Excel (`.xlsx` / `.xls`), CSV, TXT, Markdown** ขนาดสูงสุด 15 MB ผ่าน Endpoint `POST /api/rag/upload-file`
- Backend ใช้ `unpdf` (PDF), `mammoth` (Word), และ `xlsx` (Excel) แปลงไฟล์เป็นข้อความแล้วส่งผ่านตัวกรอง PDPA อัตโนมัติก่อนแบ่ง Chunks เข้า Vector Store

## 6. มาตรการความปลอดภัย PDPA ที่มีใน Backend
1. **PII Masking (`backend/src/rag/pdpa.ts`):** ปกปิดเลขบัตรประชาชน 13 หลักและเบอร์โทรศัพท์ทั้งก่อนบันทึกเอกสารและก่อนส่งคำถามเข้า LLM
2. **Tenant Isolation (`detectCrossSchoolMention` + SQL Filter):** หากล็อกอินด้วยสิทธิ์โรงเรียนเดียว ระบบจะปฏิเสธการเข้าถึงเอกสารหรือสถิติของโรงเรียนอื่นทันที
3. **Strict Grounding:** บังคับ System Prompt ให้ตอบเฉพาะข้อมูลในบริบทที่สืบค้นได้ พร้อมแนบ Citations และแจ้งเตือนเมื่อไม่พบข้อมูล
