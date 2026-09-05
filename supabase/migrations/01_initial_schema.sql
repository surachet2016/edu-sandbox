-- ====================================================================
-- EDU-Sandbox Database Schema (PostgreSQL 16 + PostGIS)
-- Project: Area-based Education Innovation Sandbox for Southern Border Provinces
-- ====================================================================

-- 1. Enable Required Extensions
create extension if not exists "uuid-ossp";
create extension if not exists "postgis";

-- 2. Enum Types
create type user_role as enum (
  'student',
  'teacher',
  'school_admin',
  'area_officer',
  'policy_maker',
  'community_mentor'
);

create type risk_level_type as enum (
  'low',
  'medium',
  'high',
  'critical'
);

create type sandbox_status_type as enum (
  'draft',
  'active_pilot',
  'evaluating',
  'recommended_for_policy',
  'scaled_nationwide'
);

-- ====================================================================
-- OUTPUT 1 & SYSTEM FOUNDATION: Schools, Users & Adaptive Learning
-- ====================================================================

-- 3. Schools Table (Core Schools & Satellite Network)
create table if not exists schools (
  id uuid default gen_random_uuid() primary key,
  school_code varchar(30) unique not null,
  name text not null,
  province varchar(50) not null, -- e.g. นราธิวาส, ปัตตานี, ยะลา
  district varchar(50) not null,
  subdistrict varchar(50),
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  location geometry(Point, 4326),
  is_core_school boolean default false,
  is_sandbox_pilot boolean default false,
  student_count int default 0,
  teacher_count int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 4. User Profiles (PDPA-compliant with Hashed Identity)
create table if not exists profiles (
  id uuid default gen_random_uuid() primary key,
  full_name text not null,
  role user_role default 'student',
  school_id uuid references schools(id) on delete set null,
  national_id_hash text, -- Hashed with SHA-256 for PDPA compliance
  student_code varchar(30),
  grade_level int, -- 1-12 (ป.1 - ม.6)
  preferred_language varchar(10) default 'th', -- 'th' (Thai), 'msa' (Melayu)
  avatar_url text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 5. Competency Framework (DAG Knowledge Graph for Adaptive Learning)
create table if not exists competencies (
  id uuid default gen_random_uuid() primary key,
  code varchar(50) unique not null,
  title text not null,
  category varchar(50) not null, -- 'academic', 'vocational', 'life_skill', 'local_culture'
  grade_level int not null,
  description text,
  prerequisite_ids uuid[] default array[]::uuid[], -- Directed Acyclic Graph dependencies
  created_at timestamptz default now()
);

-- 6. Learning Contents (Multi-modal & Offline Cacheable)
create table if not exists learning_contents (
  id uuid default gen_random_uuid() primary key,
  competency_id uuid references competencies(id) on delete cascade,
  title text not null,
  description text,
  content_type varchar(30) not null, -- 'interactive_sim', 'video', 'bilingual_audio', 'quiz'
  difficulty_level int check (difficulty_level between 1 and 5),
  language varchar(10) default 'th', -- 'th', 'msa', 'en'
  content_url text,
  offline_cacheable boolean default true,
  estimated_minutes int default 15,
  created_at timestamptz default now()
);

-- 7. Student Mastery & Adaptive Learning Logs
create table if not exists student_mastery_logs (
  id uuid default gen_random_uuid() primary key,
  student_id uuid references profiles(id) on delete cascade,
  competency_id uuid references competencies(id) on delete cascade,
  mastery_score numeric(5, 2) check (mastery_score between 0 and 100),
  attempts_count int default 1,
  status varchar(20) check (status in ('not_started', 'in_progress', 'mastered', 'needs_remedial')),
  remedial_node_id uuid references competencies(id),
  offline_synced boolean default false,
  last_evaluated_at timestamptz default now()
);

-- ====================================================================
-- OUTPUT 2: Spatial System Diagnosis & Early Warning System (EWS)
-- ====================================================================

-- 8. Student Early Warning Risk Evaluations
create table if not exists student_risk_evaluations (
  id uuid default gen_random_uuid() primary key,
  student_id uuid references profiles(id) on delete cascade,
  school_id uuid references schools(id) on delete cascade,
  attendance_rate numeric(5, 2), -- % เข้าเรียน
  academic_risk_score numeric(5, 2), -- 0-100
  poverty_index int, -- 0-100
  distance_to_school_km numeric(5, 2),
  dropout_risk_level risk_level_type default 'low',
  factors jsonb default '[]'::jsonb, -- e.g. ["ขาดเรียนเกิน 15 วัน", "ความยากจนฉับพลัน"]
  intervention_status varchar(30) default 'pending_review',
  assigned_officer_id uuid references profiles(id),
  evaluated_at timestamptz default now()
);

-- ====================================================================
-- OUTPUT 3: Eco-Learning Ecosystem & Micro-Credentials (ชายแดนใต้)
-- ====================================================================

-- 9. Eco-Learning Badges & Micro-Credentials (W3C Open Badges compliant)
create table if not exists eco_badges (
  id uuid default gen_random_uuid() primary key,
  badge_name text not null,
  badge_code varchar(50) unique not null,
  category varchar(50) not null, -- 'local_wisdom', 'vocational_craft', 'multicultural_living', 'digital_maker'
  issuer_organization text default 'Southern Border Education Sandbox Network',
  criteria_description text not null,
  icon_name text not null,
  badge_image_url text,
  created_at timestamptz default now()
);

-- 10. Student Badges & PBL Portfolio
create table if not exists student_badges (
  id uuid default gen_random_uuid() primary key,
  student_id uuid references profiles(id) on delete cascade,
  badge_id uuid references eco_badges(id) on delete cascade,
  issued_at timestamptz default now(),
  evidence_url text,
  project_title text,
  mentor_endorsement text
);

-- 11. Community Mentors & Wisdom Experts
create table if not exists community_mentors (
  id uuid default gen_random_uuid() primary key,
  profile_id uuid references profiles(id) on delete cascade,
  expertise_area text not null, -- e.g. "งานผ้าบาติกและหัตถกรรมพื้นถิ่น", "เกษตรแปรรูปฮาลาล"
  community_name text not null,
  district text not null,
  province text not null,
  availability_status varchar(20) default 'active',
  created_at timestamptz default now()
);

-- ====================================================================
-- OUTPUT 4: Systemic Innovation (Cross-School & Multi-Sector Network)
-- ====================================================================

-- 12. Shared Resource Pool (Clearinghouse for Teachers, Labs & Mobile Kits)
create table if not exists shared_resources (
  id uuid default gen_random_uuid() primary key,
  owner_school_id uuid references schools(id) on delete cascade,
  resource_type varchar(50) not null, -- 'specialist_teacher', 'science_lab', 'digital_kit_van', 'vr_learning_set'
  title text not null,
  capacity_description text,
  available_days text[],
  status varchar(20) default 'available',
  created_at timestamptz default now()
);

-- 13. Resource Booking & Joint Deployments
create table if not exists resource_bookings (
  id uuid default gen_random_uuid() primary key,
  resource_id uuid references shared_resources(id) on delete cascade,
  requesting_school_id uuid references schools(id) on delete cascade,
  scheduled_date date not null,
  purpose text not null,
  status varchar(20) default 'approved',
  created_at timestamptz default now()
);

-- ====================================================================
-- OUTPUT 5: Policy Sandbox Management & Regulatory Waivers
-- ====================================================================

-- 14. Sandbox Measures & Regulatory Waivers
create table if not exists sandbox_measures (
  id uuid default gen_random_uuid() primary key,
  measure_code varchar(30) unique not null,
  title text not null,
  target_issue text not null, -- ปัญหา/ข้อติดขัดในพื้นที่
  regulation_waived text not null, -- ระเบียบ/กฎหมายที่ขอทดลองผ่อนปรน
  core_hypothesis text not null, -- สมมติฐานเชิงนโยบาย
  kpi_metrics jsonb not null, -- ตัวชี้วัดเชิงประจักษ์
  status sandbox_status_type default 'active_pilot',
  pilot_schools_count int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 15. Policy Evaluation Metrics & A/B Evidence
create table if not exists sandbox_evaluations (
  id uuid default gen_random_uuid() primary key,
  measure_id uuid references sandbox_measures(id) on delete cascade,
  quarter varchar(10) not null, -- e.g. '2026-Q1'
  treatment_group_performance numeric(5, 2),
  control_group_performance numeric(5, 2),
  inequality_reduction_pct numeric(5, 2),
  qualitative_feedback text,
  recorded_at timestamptz default now()
);

-- ====================================================================
-- Row Level Security (RLS) Configuration
-- ====================================================================
alter table schools enable row level security;
alter table profiles enable row level security;
alter table competencies enable row level security;
alter table learning_contents enable row level security;
alter table student_mastery_logs enable row level security;
alter table student_risk_evaluations enable row level security;
alter table eco_badges enable row level security;
alter table student_badges enable row level security;
alter table community_mentors enable row level security;
alter table shared_resources enable row level security;
alter table resource_bookings enable row level security;
alter table sandbox_measures enable row level security;
alter table sandbox_evaluations enable row level security;

-- Public read policies for foundational catalogs
create policy "Allow read for all active users" on schools for select using (true);
create policy "Allow read competencies" on competencies for select using (true);
create policy "Allow read contents" on learning_contents for select using (true);
create policy "Allow read eco_badges" on eco_badges for select using (true);
create policy "Allow read sandbox_measures" on sandbox_measures for select using (true);
create policy "Allow read shared_resources" on shared_resources for select using (true);
