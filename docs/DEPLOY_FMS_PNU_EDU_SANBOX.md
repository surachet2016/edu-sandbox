# Deployment Brief: EDU-Sandbox Narathiwat (`fms.pnu.ac.th/edu-sanbox`)

**Target URL:** `https://fms.pnu.ac.th/edu-sanbox`  
**Deployment Type:** Subpath Deployment (`/edu-sanbox/`) — Static Frontend (Vite Build) + Node.js Backend API (Hono)  
**Intended For:** Hermes AI Agent / Server Administrator (มหาวิทยาลัยนราธิวาสราชนครินทร์ (Princess of Naradhiwas University))

---

## 1. Tech Stack & Runtime Requirements
- **Server Runtime:** Node.js >= 20 LTS (both `frontend/` and `backend/` use `"type": "module"` / ESM)
- **Process Manager:** PM2 or `systemd` (keep Backend API running persistently on `127.0.0.1:3001`)
- **Web Server / Reverse Proxy:** Nginx (or Apache) serving static build at `/edu-sanbox/` and proxying API at `/edu-sanbox/api/` ➔ `http://127.0.0.1:3001/api/`

### Frontend (`frontend/`)
- **Framework:** React `19.2.8` + TypeScript `~6.0.2` + Vite `8.2.2`
- **Styling & UI:** Tailwind CSS `4.1.0` (`@tailwindcss/vite`), `lucide-react`, `clsx`, `tailwind-merge`
- **GIS Map:** `leaflet` `1.9.4` (uses public ArcGIS / OpenStreetMap tile layers)
- **Install & Build Commands:**
  ```bash
  npm --prefix frontend ci
  npm --prefix frontend run build
  ```
- **Build Output Directory:** `frontend/dist/` (pure static SPA, no SSR required)

### Backend (`backend/`)
- **Framework:** Hono `4.7.2` + `@hono/node-server` `1.13.8` (TypeScript `~5.7.3`, `moduleResolution: NodeNext`)
- **RAG & File Parsing Libraries:**
  - `unpdf` `^2.2.3` (PDF text extraction)
  - `mammoth` `^1.13.0` (Word `.docx` extraction)
  - `xlsx` `^0.18.5` (Excel `.xlsx`/`.xls` extraction)
  - `@supabase/supabase-js` `^2.49.1` (optional Supabase `pgvector` driver)
  - `dotenv` `^16.4.7`
- **Install, Build & Start Commands:**
  ```bash
  npm --prefix backend ci
  npm --prefix backend run build   # outputs backend/dist/index.js
  npm --prefix backend run start   # runs node dist/index.js on port 3001
  ```

### Database & AI Providers (Auto-selected via `backend/.env`)
- **Vector / RAG Storage:**
  - **Mode A (Default / Zero-config Local):** Persistent JSON store at `backend/data/rag_store.json` (ensure `backend/data/` is writable by the Node process)
  - **Mode B (Production Cloud / Self-hosted PostgreSQL):** Supabase / PostgreSQL 16 + `postgis` + `pgvector` (activated automatically when `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` are set)
  - **SQL Migration Order (`supabase/`):**
    1. `supabase/migrations/01_initial_schema.sql`
    2. `supabase/seed.sql` (30 participating schools in Narathiwat)
    3. `supabase/migrations/02_rag_pgvector.sql` (`school_documents`, `document_chunks`, `match_school_chunks`, RLS)
- **LLM Provider:**
  - **Mode A (Cloud):** Google Gemini API (`gemini-2.5-flash` + `gemini-embedding-001`) when `GEMINI_API_KEY` is set
  - **Mode B (On-Premise / PDPA Local):** Ollama (`OLLAMA_BASE_URL`, e.g. `http://127.0.0.1:11434`, model `qwen3.5:4b` or server GPU model) when `GEMINI_API_KEY` is empty
  - **Fallback:** Built-in grounded extractive fallback if LLM is unreachable

---

## 2. CRITICAL Pre-Deploy Adjustments for Subpath `/edu-sanbox/`
Before building `frontend/` for `https://fms.pnu.ac.th/edu-sanbox`, ensure these 3 adjustments are applied:

1. **`frontend/vite.config.ts`**:
   Add `base: '/edu-sanbox/',` (or conditional `base: command === 'build' ? '/edu-sanbox/' : '/',`) so static assets resolve to `/edu-sanbox/assets/...` instead of root `/assets/...`.
2. **`frontend/src/components/SchoolRagChatView.tsx`**:
   Update the 6 `fetch('/api/rag/...')` calls to use a base-aware prefix:
   ```ts
   const API_BASE = `${import.meta.env.BASE_URL}api`;
   ```
   So API requests go to `/edu-sanbox/api/rag/...` (`status`, `documents`, `upload-file`, `query`) and do **not** collide with other applications on `fms.pnu.ac.th`.
3. **`frontend/index.html`**:
   Update `<title>` to `EDU-Sandbox นราธิวาส` and change `<link rel="icon" ... href="/favicon.svg" />` to `href="./favicon.svg"` (relative).

---

## 3. Environment Configuration (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and configure:

```env
PORT=3001
LLM_PROVIDER=auto

# Option A: Cloud Gemini API (leave blank to use local/on-prem Ollama)
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
GEMINI_EMBEDDING_MODEL=gemini-embedding-001

# Option B: On-Premise Ollama (PNU server)
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen3.5:4b

# Optional: Supabase PostgreSQL + pgvector (leave blank for local backend/data/rag_store.json)
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

---

## 4. Recommended Nginx Config for `fms.pnu.ac.th/edu-sanbox`

```nginx
# Redirect /edu-sanbox -> /edu-sanbox/
location = /edu-sanbox {
    return 301 /edu-sanbox/;
}

# Backend API proxy (/edu-sanbox/api/* -> http://127.0.0.1:3001/api/*)
location /edu-sanbox/api/ {
    proxy_pass http://127.0.0.1:3001/api/;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    # Required for PDF / Word / Excel uploads (up to 15 MB) and LLM response time
    client_max_body_size 20M;
    proxy_connect_timeout 30s;
    proxy_read_timeout 90s;
    proxy_send_timeout 60s;
}

# Static Vite Frontend SPA
location /edu-sanbox/ {
    alias /var/www/edu-sanbox/frontend/dist/;
    index index.html;
    try_files $uri $uri/ /edu-sanbox/index.html;
}
```

---

## 5. Backend Service Setup (PM2 Example)

```bash
cd /var/www/edu-sanbox/backend
npm ci
npm run build
mkdir -p data
pm2 start dist/index.js --name edu-sanbox-api --cwd /var/www/edu-sanbox/backend
pm2 save
```

*(Note: Ensure `--cwd /var/www/edu-sanbox/backend` is set so `dotenv` reads `backend/.env` and `LocalJsonRagStore` writes to `backend/data/rag_store.json`.)*

---

## 6. Post-Deploy Verification Checklist
1. `curl https://fms.pnu.ac.th/edu-sanbox/api/health` ➔ HTTP `200` (`"status": "online"`)
2. `curl https://fms.pnu.ac.th/edu-sanbox/api/rag/status` ➔ HTTP `200` (`"success": true`, shows active `store` and `llm`)
3. Open `https://fms.pnu.ac.th/edu-sanbox/` in a browser:
   - Confirm CSS/JS assets load with HTTP `200` (no 404 on `/assets/`).
   - Confirm Spatial GIS Map renders all **30 participating schools** across 11 districts.
   - Open tab **`🤖 AI ประจำโรงเรียน (RAG)`** ➔ confirm **`🟢 Live API`** badge appears and test uploading a PDF/DOCX/XLSX file + asking a grounded question.
