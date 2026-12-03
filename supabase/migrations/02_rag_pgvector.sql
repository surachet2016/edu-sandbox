-- ====================================================================
-- EDU-Sandbox Phase 2 Migration: Multi-Tenant School RAG (pgvector)
-- ====================================================================

create extension if not exists "vector";

-- 1. School Documents Registry (Multi-Tenant with PDPA Isolation)
create table if not exists school_documents (
  id uuid default gen_random_uuid() primary key,
  school_id text not null, -- e.g. 'sch-nara-01'..'sch-nara-30' or 'shared'
  school_name text not null,
  scope text not null check (scope in ('school_private', 'shared_province')),
  title text not null,
  category text not null,
  content text not null,
  chunks_count int default 1,
  uploaded_by text default 'school_officer',
  pdpa_cleared boolean default true,
  masked_pii_count int default 0,
  created_at timestamptz default now()
);

-- 2. Document Chunks & Embeddings (768-dim for gemini-embedding-001 / bge-m3)
create table if not exists document_chunks (
  id uuid default gen_random_uuid() primary key,
  document_id uuid references school_documents(id) on delete cascade,
  school_id text not null,
  scope text not null check (scope in ('school_private', 'shared_province')),
  chunk_index int not null default 0,
  content text not null,
  embedding vector(768),
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create index if not exists idx_school_documents_school_scope
  on school_documents (school_id, scope);

create index if not exists idx_document_chunks_school_scope
  on document_chunks (school_id, scope);

create index if not exists idx_document_chunks_embedding
  on document_chunks using hnsw (embedding vector_cosine_ops);

-- 3. Vector Similarity Search RPC with Strict Multi-Tenant School Isolation
create or replace function match_school_chunks (
  query_embedding vector(768),
  target_school_id text,
  include_shared boolean default true,
  match_threshold float default 0.35,
  match_count int default 5
)
returns table (
  chunk_id uuid,
  document_id uuid,
  title text,
  scope text,
  school_id text,
  content text,
  similarity float
)
language sql
stable
as $$
  select
    dc.id as chunk_id,
    dc.document_id,
    sd.title,
    dc.scope,
    dc.school_id,
    dc.content,
    1 - (dc.embedding <=> query_embedding) as similarity
  from document_chunks dc
  join school_documents sd on sd.id = dc.document_id
  where dc.embedding is not null
    and (
      target_school_id = 'all_macro'
      or dc.school_id = target_school_id
      or (include_shared and dc.scope = 'shared_province')
    )
    and (1 - (dc.embedding <=> query_embedding)) >= match_threshold
  order by dc.embedding <=> query_embedding
  limit match_count;
$$;

-- 4. Row Level Security (RLS)
alter table school_documents enable row level security;
alter table document_chunks enable row level security;

create policy "Allow read shared_province documents"
  on school_documents for select
  using (scope = 'shared_province');

create policy "Allow read school_private documents by tenant claim"
  on school_documents for select
  using (
    scope = 'school_private'
    and school_id = coalesce(auth.jwt() ->> 'school_id', '')
  );

create policy "Allow read shared_province chunks"
  on document_chunks for select
  using (scope = 'shared_province');

create policy "Allow read school_private chunks by tenant claim"
  on document_chunks for select
  using (
    scope = 'school_private'
    and school_id = coalesce(auth.jwt() ->> 'school_id', '')
  );
