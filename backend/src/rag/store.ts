import fs from 'node:fs';
import path from 'node:path';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { chunkText, computeLexicalScore, cosineSimilarity, buildExcerpt } from './chunker.js';
import { generateEmbedding } from './llm.js';
import { SEED_RAG_DOCS } from './seedDocs.js';

export interface RagDocRecord {
  id: string;
  schoolId: string;
  schoolName: string;
  scope: 'school_private' | 'shared_province';
  title: string;
  category: 'curriculum' | 'lesson_plan' | 'school_report' | 'policy_guide' | 'community_knowledge';
  content: string;
  chunksCount: number;
  uploadedBy: string;
  uploadedAt: string;
  pdpaCleared: boolean;
  maskedPiiCount?: number;
}

export interface RagChunkRecord {
  id: string;
  documentId: string;
  schoolId: string;
  scope: 'school_private' | 'shared_province';
  title: string;
  chunkIndex: number;
  content: string;
  embedding?: number[] | null;
}

export interface RagSearchHit {
  chunkId: string;
  documentId: string;
  title: string;
  scope: 'school_private' | 'shared_province';
  schoolId: string;
  content: string;
  excerpt: string;
  score: number;
}

export interface RagStore {
  getStoreKind(): 'supabase_pgvector' | 'local_json_vector';
  listDocuments(schoolId: string, includeShared: boolean): Promise<RagDocRecord[]>;
  addDocument(doc: Omit<RagDocRecord, 'id' | 'chunksCount'>): Promise<RagDocRecord>;
  deleteDocument(docId: string, requestingSchoolId: string): Promise<boolean>;
  searchChunks(params: {
    schoolId: string;
    includeShared: boolean;
    query: string;
    queryEmbedding?: number[] | null;
    limit?: number;
  }): Promise<RagSearchHit[]>;
}

interface LocalStoreFile {
  documents: RagDocRecord[];
  chunks: RagChunkRecord[];
}

export class LocalJsonRagStore implements RagStore {
  private readonly filePath: string;
  private data: LocalStoreFile;

  constructor(dataDir = path.resolve(process.cwd(), 'data')) {
    this.filePath = path.join(dataDir, 'rag_store.json');
    this.data = this.loadOrSeed(dataDir);
  }

  getStoreKind(): 'supabase_pgvector' | 'local_json_vector' {
    return 'local_json_vector';
  }

  private loadOrSeed(dataDir: string): LocalStoreFile {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        const parsed = JSON.parse(raw) as LocalStoreFile;
        if (Array.isArray(parsed.documents) && Array.isArray(parsed.chunks)) {
          return parsed;
        }
      }
    } catch {
      // Re-seed if corrupted
    }

    fs.mkdirSync(dataDir, { recursive: true });
    const documents: RagDocRecord[] = [];
    const chunks: RagChunkRecord[] = [];

    for (const seed of SEED_RAG_DOCS) {
      const parts = chunkText(seed.content);
      documents.push({
        ...seed,
        chunksCount: parts.length || 1,
      });
      parts.forEach((part, idx) => {
        chunks.push({
          id: `${seed.id}-c${idx}`,
          documentId: seed.id,
          schoolId: seed.schoolId,
          scope: seed.scope,
          title: seed.title,
          chunkIndex: idx,
          content: part,
          embedding: null,
        });
      });
    }

    const seeded: LocalStoreFile = { documents, chunks };
    fs.writeFileSync(this.filePath, JSON.stringify(seeded, null, 2), 'utf-8');
    return seeded;
  }

  private persist(): void {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf-8');
  }

  async listDocuments(schoolId: string, includeShared: boolean): Promise<RagDocRecord[]> {
    return this.data.documents.filter((doc) => {
      if (schoolId === 'all_macro') {
        return doc.scope === 'school_private' || (includeShared && doc.scope === 'shared_province');
      }
      if (doc.scope === 'school_private' && doc.schoolId === schoolId) return true;
      if (includeShared && doc.scope === 'shared_province') return true;
      return false;
    });
  }

  async addDocument(doc: Omit<RagDocRecord, 'id' | 'chunksCount'>): Promise<RagDocRecord> {
    const id = `rag-custom-${Date.now()}`;
    const parts = chunkText(doc.content);
    const created: RagDocRecord = {
      ...doc,
      id,
      chunksCount: parts.length || 1,
    };

    const newChunks: RagChunkRecord[] = [];
    for (let i = 0; i < parts.length; i += 1) {
      const emb = await generateEmbedding(`${doc.title}\n${parts[i]}`);
      newChunks.push({
        id: `${id}-c${i}`,
        documentId: id,
        schoolId: doc.schoolId,
        scope: doc.scope,
        title: doc.title,
        chunkIndex: i,
        content: parts[i],
        embedding: emb,
      });
    }

    this.data.documents.unshift(created);
    this.data.chunks.unshift(...newChunks);
    this.persist();
    return created;
  }

  async deleteDocument(docId: string, requestingSchoolId: string): Promise<boolean> {
    const target = this.data.documents.find((d) => d.id === docId);
    if (!target) return false;
    if (!target.id.startsWith('rag-custom-')) return false;
    if (requestingSchoolId !== 'all_macro' && target.schoolId !== requestingSchoolId) {
      return false;
    }

    this.data.documents = this.data.documents.filter((d) => d.id !== docId);
    this.data.chunks = this.data.chunks.filter((c) => c.documentId !== docId);
    this.persist();
    return true;
  }

  async searchChunks(params: {
    schoolId: string;
    includeShared: boolean;
    query: string;
    queryEmbedding?: number[] | null;
    limit?: number;
  }): Promise<RagSearchHit[]> {
    const limit = params.limit ?? 4;
    const scopedChunks = this.data.chunks.filter((c) => {
      if (params.schoolId === 'all_macro') {
        return c.scope === 'school_private' || (params.includeShared && c.scope === 'shared_province');
      }
      if (c.scope === 'school_private' && c.schoolId === params.schoolId) return true;
      if (params.includeShared && c.scope === 'shared_province') return true;
      return false;
    });

    const scored = scopedChunks.map((chunk) => {
      const lex = computeLexicalScore(params.query, `${chunk.title} ${chunk.content}`);
      let vec = 0;
      if (params.queryEmbedding && chunk.embedding) {
        vec = Math.round(Math.max(0, cosineSimilarity(params.queryEmbedding, chunk.embedding)) * 100);
      }
      const combined = vec > 0 ? Math.round(vec * 0.65 + lex * 0.35) : lex;
      return {
        chunk,
        score: Math.min(99, combined),
      };
    });

    const hits: RagSearchHit[] = [];
    const seenDocs = new Set<string>();
    for (const item of scored.filter((s) => s.score >= 24).sort((a, b) => b.score - a.score)) {
      if (seenDocs.has(item.chunk.documentId) && hits.length >= 2) continue;
      seenDocs.add(item.chunk.documentId);
      hits.push({
        chunkId: item.chunk.id,
        documentId: item.chunk.documentId,
        title: item.chunk.title,
        scope: item.chunk.scope,
        schoolId: item.chunk.schoolId,
        content: item.chunk.content,
        excerpt: buildExcerpt(item.chunk.content, params.query),
        score: item.score,
      });
      if (hits.length >= limit) break;
    }

    return hits;
  }
}

export class SupabasePgVectorStore implements RagStore {
  private readonly client: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.client = createClient(url, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  getStoreKind(): 'supabase_pgvector' | 'local_json_vector' {
    return 'supabase_pgvector';
  }

  async listDocuments(schoolId: string, includeShared: boolean): Promise<RagDocRecord[]> {
    let query = this.client
      .from('school_documents')
      .select('id, school_id, school_name, scope, title, category, content, chunks_count, uploaded_by, created_at, pdpa_cleared, masked_pii_count')
      .order('created_at', { ascending: false });

    if (schoolId === 'all_macro') {
      if (!includeShared) {
        query = query.eq('scope', 'school_private');
      }
    } else if (includeShared) {
      query = query.or(`school_id.eq.${schoolId},scope.eq.shared_province`);
    } else {
      query = query.eq('school_id', schoolId).eq('scope', 'school_private');
    }

    const { data, error } = await query;
    if (error || !data) return [];

    return data.map((row) => ({
      id: String(row.id),
      schoolId: String(row.school_id),
      schoolName: String(row.school_name),
      scope: row.scope as 'school_private' | 'shared_province',
      title: String(row.title),
      category: row.category as RagDocRecord['category'],
      content: String(row.content),
      chunksCount: Number(row.chunks_count ?? 1),
      uploadedBy: String(row.uploaded_by ?? 'school_officer'),
      uploadedAt: new Date(String(row.created_at)).toLocaleDateString('th-TH', {
        day: 'numeric',
        month: 'short',
        year: '2-digit',
      }),
      pdpaCleared: Boolean(row.pdpa_cleared),
      maskedPiiCount: Number(row.masked_pii_count ?? 0),
    }));
  }

  async addDocument(doc: Omit<RagDocRecord, 'id' | 'chunksCount'>): Promise<RagDocRecord> {
    const parts = chunkText(doc.content);
    const { data: insertedDoc, error } = await this.client
      .from('school_documents')
      .insert({
        school_id: doc.schoolId,
        school_name: doc.schoolName,
        scope: doc.scope,
        title: doc.title,
        category: doc.category,
        content: doc.content,
        chunks_count: parts.length || 1,
        uploaded_by: doc.uploadedBy,
        pdpa_cleared: doc.pdpaCleared,
        masked_pii_count: doc.maskedPiiCount ?? 0,
      })
      .select()
      .single();

    if (error || !insertedDoc) {
      throw new Error(error?.message || 'Failed to insert school_documents');
    }

    const chunkRows = [];
    for (let i = 0; i < parts.length; i += 1) {
      const emb = await generateEmbedding(`${doc.title}\n${parts[i]}`);
      chunkRows.push({
        document_id: insertedDoc.id,
        school_id: doc.schoolId,
        scope: doc.scope,
        chunk_index: i,
        content: parts[i],
        embedding: emb,
        metadata: { title: doc.title, category: doc.category },
      });
    }

    if (chunkRows.length > 0) {
      await this.client.from('document_chunks').insert(chunkRows);
    }

    return {
      ...doc,
      id: String(insertedDoc.id),
      chunksCount: parts.length || 1,
    };
  }

  async deleteDocument(docId: string, requestingSchoolId: string): Promise<boolean> {
    let query = this.client.from('school_documents').delete().eq('id', docId);
    if (requestingSchoolId !== 'all_macro') {
      query = query.eq('school_id', requestingSchoolId).eq('scope', 'school_private');
    }
    const { error } = await query;
    return !error;
  }

  async searchChunks(params: {
    schoolId: string;
    includeShared: boolean;
    query: string;
    queryEmbedding?: number[] | null;
    limit?: number;
  }): Promise<RagSearchHit[]> {
    const limit = params.limit ?? 4;

    if (params.queryEmbedding) {
      const { data, error } = await this.client.rpc('match_school_chunks', {
        query_embedding: params.queryEmbedding,
        target_school_id: params.schoolId,
        include_shared: params.includeShared,
        match_threshold: 0.35,
        match_count: limit,
      });

      if (!error && Array.isArray(data) && data.length > 0) {
        return data.map((row: Record<string, unknown>) => ({
          chunkId: String(row.chunk_id),
          documentId: String(row.document_id),
          title: String(row.title),
          scope: row.scope as 'school_private' | 'shared_province',
          schoolId: String(row.school_id),
          content: String(row.content),
          excerpt: buildExcerpt(String(row.content), params.query),
          score: Math.min(99, Math.round(Number(row.similarity ?? 0.5) * 100)),
        }));
      }
    }

    // Lexical fallback over Supabase documents
    const docs = await this.listDocuments(params.schoolId, params.includeShared);
    const hits: RagSearchHit[] = [];
    for (const d of docs) {
      const score = computeLexicalScore(params.query, `${d.title} ${d.content}`);
      if (score >= 24) {
        hits.push({
          chunkId: `${d.id}-lex`,
          documentId: d.id,
          title: d.title,
          scope: d.scope,
          schoolId: d.schoolId,
          content: d.content,
          excerpt: buildExcerpt(d.content, params.query),
          score,
        });
      }
    }
    return hits.sort((a, b) => b.score - a.score).slice(0, limit);
  }
}

export function createRagStore(): RagStore {
  const url = (process.env.SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (url && key) {
    return new SupabasePgVectorStore(url, key);
  }
  return new LocalJsonRagStore();
}
