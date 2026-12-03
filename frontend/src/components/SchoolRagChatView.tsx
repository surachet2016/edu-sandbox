import React, { useState, useEffect, useRef } from 'react';
import type {
  School,
  StudentRiskProfile,
  LifePathwayStudent,
  SharedResource,
  OfficerUser,
  SupportedLanguage,
  RagDocument,
  RagCitation,
  RagChatMessage,
} from '../types';
import { initialRagDocuments } from '../mock/ragData';
import {
  Bot,
  ShieldCheck,
  Lock,
  FileText,
  Upload,
  Send,
  Sparkles,
  Trash2,
  PlusCircle,
  Search,
  Database,
  AlertTriangle,
  Building2,
  BookOpen,
  X,
  RotateCcw,
  LogIn,
  Eye,
  Loader2,
  Cpu,
} from 'lucide-react';

interface Props {
  schools: School[];
  studentRisks: StudentRiskProfile[];
  cohortStudents: LifePathwayStudent[];
  resources: SharedResource[];
  currentOfficer: OfficerUser | null;
  onOpenLoginModal: () => void;
  currentLang?: SupportedLanguage;
}

const STORAGE_KEY = 'edu_sandbox_rag_docs_v1';
const API_BASE = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/api`;

const CATEGORY_LABELS: Record<RagDocument['category'], string> = {
  curriculum: 'หลักสูตร/แผนพัฒนา',
  lesson_plan: 'แผนการสอน/คลินิก',
  school_report: 'รายงานสถานศึกษา',
  policy_guide: 'คู่มือ/พ.ร.บ. กลาง',
  community_knowledge: 'ภูมิปัญญา/โครงงาน',
};

/**
 * PDPA PII Masking helper: masks 13-digit Thai national IDs and Thai phone numbers.
 */
function maskPii(input: string): { maskedText: string; maskedCount: number } {
  let count = 0;
  // Match formatted 13-digit Thai ID (x-xxxx-xxxxx-xx-x) or raw 13 digits
  const idRegex = /\b\d-\d{4}-\d{5}-\d{2}-\d\b|\b\d{13}\b/g;
  let result = input.replace(idRegex, () => {
    count += 1;
    return '[ปกปิดเลขบัตร ปชช. ตาม PDPA]';
  });

  // Match Thai mobile / landline numbers (e.g. 081-234-5678, 0812345678, 073-511-115)
  const phoneRegex = /\b0\d{1,2}[-\s]?\d{3}[-\s]?\d{3,4}\b/g;
  result = result.replace(phoneRegex, () => {
    count += 1;
    return '[ปกปิดเบอร์โทรตาม PDPA]';
  });

  return { maskedText: result, maskedCount: count };
}

/**
 * Compute lightweight Thai + English similarity score using normalized tokens & character trigrams.
 */
function computeTextRelevance(query: string, corpus: string): number {
  const qNorm = query.toLowerCase().replace(/[^\u0E00-\u0E7Fa-z0-9\s]/gi, ' ').trim();
  const cNorm = corpus.toLowerCase().replace(/[^\u0E00-\u0E7Fa-z0-9\s]/gi, ' ').trim();
  if (!qNorm || !cNorm) return 0;

  let score = 0;
  const tokens = qNorm.split(/\s+/).filter((t) => t.length >= 2);
  let tokenHits = 0;
  for (const token of tokens) {
    if (cNorm.includes(token)) {
      tokenHits += 1;
      score += 18;
    }
  }

  // Character trigram overlap (helps continuous Thai script without spaces)
  const qCompact = qNorm.replace(/\s+/g, '');
  const cCompact = cNorm.replace(/\s+/g, '');
  if (qCompact.length >= 3) {
    const qGrams = new Set<string>();
    for (let i = 0; i <= qCompact.length - 3; i += 1) {
      qGrams.add(qCompact.slice(i, i + 3));
    }
    let gramHits = 0;
    qGrams.forEach((g) => {
      if (cCompact.includes(g)) gramHits += 1;
    });
    const ratio = qGrams.size > 0 ? gramHits / qGrams.size : 0;
    score += Math.round(ratio * 70);
  }

  if (tokenHits === 0 && score < 22) {
    return 0;
  }
  return Math.min(99, score);
}

function buildExcerpt(text: string, query: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= 180) return clean;
  const tokens = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  for (const tok of tokens) {
    const idx = clean.toLowerCase().indexOf(tok);
    if (idx !== -1) {
      const start = Math.max(0, idx - 50);
      const end = Math.min(clean.length, start + 180);
      return (start > 0 ? '...' : '') + clean.slice(start, end) + (end < clean.length ? '...' : '');
    }
  }
  return clean.slice(0, 180) + '...';
}

export const SchoolRagChatView: React.FC<Props> = ({
  schools,
  studentRisks,
  cohortStudents,
  resources,
  currentOfficer,
  onOpenLoginModal,
}) => {
  // Tenant scope state: locked if school-level officer is logged in
  const isSchoolLocked = Boolean(currentOfficer?.schoolName);
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>(() => {
    if (currentOfficer?.schoolName) {
      const matched = schools.find((s) => s.name === currentOfficer.schoolName);
      if (matched) return matched.id;
    }
    return schools[0]?.id || 'sch-nara-01';
  });

  useEffect(() => {
    if (currentOfficer?.schoolName) {
      const matched = schools.find((s) => s.name === currentOfficer.schoolName);
      if (matched) setSelectedSchoolId(matched.id);
    }
  }, [currentOfficer, schools]);

  const isMacroMode = !isSchoolLocked && selectedSchoolId === 'all_macro';
  const activeSchool = isMacroMode
    ? null
    : schools.find((s) => s.id === selectedSchoolId) || schools[0];

  const [includeSharedDocs, setIncludeSharedDocs] = useState<boolean>(true);
  const [docSearchQuery, setDocSearchQuery] = useState<string>('');

  // Persistent documents state
  const [documents, setDocuments] = useState<RagDocument[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as RagDocument[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage access errors
    }
    return initialRagDocuments;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(documents));
    } catch {
      // Ignore storage quota/security errors
    }
  }, [documents]);

  // Upload / Add document modal state
  const [isAddDocOpen, setIsAddDocOpen] = useState<boolean>(false);
  const [docTitle, setDocTitle] = useState<string>('');
  const [docCategory, setDocCategory] = useState<RagDocument['category']>('school_report');
  const [docContent, setDocContent] = useState<string>('');
  const [selectedUploadFile, setSelectedUploadFile] = useState<File | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);
  const [previewDoc, setPreviewDoc] = useState<RagDocument | null>(null);
  const [uploadSuccessBanner, setUploadSuccessBanner] = useState<string | null>(null);
  const [uploadErrorBanner, setUploadErrorBanner] = useState<string | null>(null);
  const quickFileInputRef = useRef<HTMLInputElement>(null);

  // Chat state
  const [chatInput, setChatInput] = useState<string>('');
  const [messages, setMessages] = useState<RagChatMessage[]>([]);
  const [isLoadingReply, setIsLoadingReply] = useState<boolean>(false);
  const [isUploadingDoc, setIsUploadingDoc] = useState<boolean>(false);
  const [backendStatus, setBackendStatus] = useState<{
    connected: boolean;
    storeKind: string;
    providerLabel: string;
    modelLabel: string;
  }>({
    connected: false,
    storeKind: 'offline_browser',
    providerLabel: 'Client Fallback',
    modelLabel: 'Offline Mode',
  });
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Check Phase 2 Backend API & Vector/LLM status
  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/rag/status`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.success) return;
        const storeLabel =
          data.store === 'supabase_pgvector' ? 'Supabase pgvector' : 'Local Vector Store';
        const llmProvider = data.llm?.provider === 'gemini' ? 'Gemini API' : 'Local Ollama';
        const llmModel = data.llm?.model || 'qwen3.5:4b';
        setBackendStatus({
          connected: true,
          storeKind: storeLabel,
          providerLabel: llmProvider,
          modelLabel: llmModel,
        });
      })
      .catch(() => {
        // Keep offline fallback when backend is not running
      });
    return () => {
      active = false;
    };
  }, []);

  // Load scoped documents from backend when connected
  useEffect(() => {
    if (!backendStatus.connected) return;
    const tenantId = isMacroMode ? 'all_macro' : activeSchool?.id || 'sch-nara-01';
    let active = true;
    fetch(`${API_BASE}/rag/documents?schoolId=${encodeURIComponent(tenantId)}&includeShared=${includeSharedDocs}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.success || !Array.isArray(data.documents)) return;
        setDocuments((prev) => {
          // Keep documents from other schools in local state while syncing active scope
          const serverIds = new Set((data.documents as RagDocument[]).map((d) => d.id));
          const otherDocs = prev.filter(
            (d) =>
              !serverIds.has(d.id) &&
              d.scope === 'school_private' &&
              !isMacroMode &&
              d.schoolId !== tenantId
          );
          return [...(data.documents as RagDocument[]), ...otherDocs];
        });
      })
      .catch(() => {
        // Fallback to local state
      });
    return () => {
      active = false;
    };
  }, [backendStatus.connected, selectedSchoolId, includeSharedDocs, isMacroMode, activeSchool?.id]);

  // Reset welcome message when tenant switches
  useEffect(() => {
    const scopeLabel = isMacroMode
      ? 'โหมดภาพรวม 30 โรงเรียน (Macro Research)'
      : `เฉพาะ ${activeSchool?.name || 'โรงเรียน'}`;
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        timestamp: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.',
        isolatedScopeLabel: scopeLabel,
        content: isMacroMode
          ? 'สวัสดีครับ ผมคือผู้ช่วย AI วิเคราะห์ข้อมูลภาพรวมระดับจังหวัด (Macro Mode) สามารถถามข้อมูลสรุปทั้ง 30 โรงเรียน 11 อำเภอ, สถิติกลุ่มเสี่ยง EWS, หรือระเบียบ พ.ร.บ. พื้นที่นวัตกรรมได้ทันทีครับ'
          : `สวัสดีครับ ผมคือผู้ช่วย AI ประจำ${activeSchool?.name} (ระบบ Multi-Tenant RAG แยกฐานข้อมูลเฉพาะโรงเรียน) ท่านสามารถสอบถามข้อมูลนักเรียนกลุ่มเสี่ยง EWS แผนพัฒนาหลักสูตร ทรัพยากรในโรงเรียน หรืออัปโหลดเอกสารเพิ่มเติมทางซ้ายมือเพื่อใช้แชทถาม-ตอบได้เลยครับ`,
      },
    ]);
  }, [selectedSchoolId, isMacroMode, activeSchool?.name]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Scoped documents for current school / macro view
  const privateDocs = documents.filter((d) =>
    isMacroMode
      ? d.scope === 'school_private'
      : d.scope === 'school_private' && d.schoolId === activeSchool?.id
  );
  const sharedDocs = documents.filter((d) => d.scope === 'shared_province');
  const visibleDocs = [
    ...privateDocs,
    ...(includeSharedDocs ? sharedDocs : []),
  ].filter((d) => {
    if (!docSearchQuery.trim()) return true;
    const q = docSearchQuery.toLowerCase();
    return d.title.toLowerCase().includes(q) || d.content.toLowerCase().includes(q);
  });

  // Live structured data strictly scoped to active school (or all if Macro)
  const scopedRisks = isMacroMode
    ? studentRisks
    : studentRisks.filter((r) => r.schoolName === activeSchool?.name);
  const scopedCohort = isMacroMode
    ? cohortStudents
    : cohortStudents.filter((c) => c.schoolName === activeSchool?.name);
  const scopedResources = isMacroMode
    ? resources
    : resources.filter((res) => res.ownerSchool === activeSchool?.name);

  const isBinaryDocumentFile = (fileName: string): boolean => {
    return /\.(pdf|docx|xlsx|xls)$/i.test(fileName);
  };

  const canSubmitDocument =
    docTitle.trim().length > 0 && (selectedUploadFile !== null || docContent.trim().length > 0);

  const uploadFileToRagBackend = async (
    file: File,
    options?: { title?: string; category?: RagDocument['category'] }
  ) => {
    if (!activeSchool || isUploadingDoc) return;
    setUploadErrorBanner(null);

    if (!backendStatus.connected) {
      if (isBinaryDocumentFile(file.name)) {
        setUploadErrorBanner(
          'การอ่านไฟล์ PDF / Word (.docx) / Excel (.xlsx) ต้องเชื่อมต่อ Backend API (:3001) กรุณาสตาร์ต Backend ก่อนครับ'
        );
        return;
      }
      // Plain text offline fallback
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = typeof ev.target?.result === 'string' ? ev.target.result : '';
        const { maskedText, maskedCount } = maskPii(text.trim());
        if (!maskedText) {
          setUploadErrorBanner('ไฟล์ข้อความไม่มีเนื้อหา');
          return;
        }
        const newDoc: RagDocument = {
          id: `rag-custom-${Date.now()}`,
          schoolId: activeSchool.id,
          schoolName: activeSchool.name,
          scope: 'school_private',
          title: options?.title?.trim() || file.name.replace(/\.[^/.]+$/, ''),
          category: options?.category || 'school_report',
          content: maskedText,
          chunksCount: Math.max(1, Math.ceil(maskedText.length / 350)),
          uploadedBy: currentOfficer?.name || `ผู้ประสานงาน ${activeSchool.name}`,
          uploadedAt: new Date().toLocaleDateString('th-TH', {
            day: 'numeric',
            month: 'short',
            year: '2-digit',
          }),
          pdpaCleared: true,
          maskedPiiCount: maskedCount,
        };
        setDocuments((prev) => [newDoc, ...prev]);
        setUploadSuccessBanner(
          `นำเข้า "${newDoc.title}" เข้าคลังเฉพาะ ${activeSchool.name} เรียบร้อย (${newDoc.chunksCount} chunks)`
        );
        setTimeout(() => setUploadSuccessBanner(null), 5000);
      };
      reader.readAsText(file, 'utf-8');
      return;
    }

    setIsUploadingDoc(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('schoolId', activeSchool.id);
      formData.append('schoolName', activeSchool.name);
      formData.append('title', options?.title?.trim() || file.name.replace(/\.[^/.]+$/, ''));
      formData.append('category', options?.category || 'school_report');
      formData.append('uploadedBy', currentOfficer?.name || `ผู้ประสานงาน ${activeSchool.name}`);

      const res = await fetch(`${API_BASE}/rag/upload-file`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !data.document) {
        setUploadErrorBanner(data?.error || 'ไม่สามารถอ่านไฟล์นี้ได้ กรุณาตรวจสอบรูปแบบไฟล์');
        setIsUploadingDoc(false);
        return;
      }

      const created = data.document as RagDocument;
      setDocuments((prev) => [created, ...prev]);
      setIsAddDocOpen(false);
      setSelectedUploadFile(null);
      setDocTitle('');
      setDocContent('');
      const typeLabel = data.fileType ? `[${data.fileType}] ` : '';
      setUploadSuccessBanner(
        data.maskedPiiCount > 0
          ? `นำเข้า ${typeLabel}"${created.title}" ลง ${backendStatus.storeKind} แล้ว (${created.chunksCount} chunks • PDPA ปกปิด ${data.maskedPiiCount} จุด)`
          : `นำเข้า ${typeLabel}"${created.title}" ลง ${backendStatus.storeKind} เรียบร้อย (${created.chunksCount} chunks)`
      );
      setTimeout(() => setUploadSuccessBanner(null), 6000);
    } catch {
      setUploadErrorBanner('เกิดข้อผิดพลาดในการอัปโหลดไฟล์ไปยัง Backend API');
    } finally {
      setIsUploadingDoc(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadErrorBanner(null);
    if (!docTitle.trim()) {
      setDocTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
    if (isBinaryDocumentFile(file.name)) {
      setSelectedUploadFile(file);
      setDocContent('');
      return;
    }
    setSelectedUploadFile(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = typeof ev.target?.result === 'string' ? ev.target.result : '';
      setDocContent(text);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleQuickDropzoneFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    void uploadFileToRagBackend(file, { category: 'school_report' });
  };

  const handleSaveDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || isUploadingDoc) return;

    if (selectedUploadFile) {
      await uploadFileToRagBackend(selectedUploadFile, {
        title: docTitle,
        category: docCategory,
      });
      return;
    }

    if (!docTitle.trim() || !docContent.trim()) return;

    setIsUploadingDoc(true);
    if (backendStatus.connected) {
      try {
        const res = await fetch(`${API_BASE}/rag/documents`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            schoolId: activeSchool.id,
            schoolName: activeSchool.name,
            title: docTitle.trim(),
            category: docCategory,
            content: docContent.trim(),
            uploadedBy: currentOfficer?.name || `ผู้ประสานงาน ${activeSchool.name}`,
          }),
        });
        const data = await res.json();
        if (res.ok && data?.success && data.document) {
          const created = data.document as RagDocument;
          setDocuments((prev) => [created, ...prev]);
          setIsAddDocOpen(false);
          setDocTitle('');
          setDocContent('');
          setUploadSuccessBanner(
            data.maskedPiiCount > 0
              ? `บันทึก "${created.title}" ลง ${backendStatus.storeKind} แล้ว (PDPA ปกปิดข้อมูลอ่อนไหว ${data.maskedPiiCount} จุด)`
              : `บันทึก "${created.title}" ลง ${backendStatus.storeKind} เรียบร้อย (${created.chunksCount} chunks)`
          );
          setTimeout(() => setUploadSuccessBanner(null), 5000);
          setIsUploadingDoc(false);
          return;
        }
      } catch {
        // Fallback to local browser persistence
      }
    }

    const { maskedText, maskedCount } = maskPii(docContent.trim());
    const newDoc: RagDocument = {
      id: `rag-custom-${Date.now()}`,
      schoolId: activeSchool.id,
      schoolName: activeSchool.name,
      scope: 'school_private',
      title: docTitle.trim(),
      category: docCategory,
      content: maskedText,
      chunksCount: Math.max(1, Math.ceil(maskedText.length / 350)),
      uploadedBy: currentOfficer?.name || `ผู้ประสานงาน ${activeSchool.name}`,
      uploadedAt: new Date().toLocaleDateString('th-TH', {
        day: 'numeric',
        month: 'short',
        year: '2-digit',
      }),
      pdpaCleared: true,
      maskedPiiCount: maskedCount,
    };

    setDocuments((prev) => [newDoc, ...prev]);
    setIsAddDocOpen(false);
    setDocTitle('');
    setDocContent('');
    setIsUploadingDoc(false);
    setUploadSuccessBanner(
      maskedCount > 0
        ? `บันทึก "${newDoc.title}" เข้าคลังเฉพาะ ${activeSchool.name} แล้ว (ระบบ PDPA ปกปิดข้อมูลอ่อนไหวอัตโนมัติ ${maskedCount} จุด)`
        : `บันทึก "${newDoc.title}" เข้าคลังเฉพาะ ${activeSchool.name} เรียบร้อย (${newDoc.chunksCount} chunks)`
    );
    setTimeout(() => setUploadSuccessBanner(null), 5000);
  };

  const handleDeleteDocument = async (docId: string) => {
    if (backendStatus.connected) {
      const tenantId = isMacroMode ? 'all_macro' : activeSchool?.id || '';
      try {
        await fetch(`${API_BASE}/rag/documents/${encodeURIComponent(docId)}?schoolId=${encodeURIComponent(tenantId)}`, {
          method: 'DELETE',
        });
      } catch {
        // Continue updating UI
      }
    }
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
    if (previewDoc?.id === docId) setPreviewDoc(null);
  };

  const buildScopedLiveContext = (cleanQuery: string) => {
    const qLower = cleanQuery.toLowerCase();
    const wantsOverview = /สรุป|ภาพรวม|ข้อมูล|กี่คน|นักเรียน|อำเภอ|สังกัด|ผู้บริหาร|ผอ|พิกัด|หลักสูตร/.test(qLower);
    const wantsEws = /เสี่ยง|ews|หลุด|ขาดเรียน|ยากจน|กสศ|ช่วยเหลือ/.test(qLower);
    const wantsCohort = /cohort|เยาวชน|hope|ความหวัง|pre|post|สมรรถนะ|โครงงาน|กลุ่ม a|กลุ่ม b|กลุ่ม c|คัดกรอง/.test(qLower);
    const wantsResources = /ทรัพยากร|รถโมบาย|แล็บ|ครูหมุนเวียน|จอง|clearinghouse/.test(qLower);

    const parts: string[] = [];
    if (isMacroMode) {
      if (wantsOverview) {
        const totalStudents = schools.reduce((sum, s) => sum + s.studentCount, 0);
        const spmCount = schools.filter((s) => s.affiliation?.includes('มัธยม')).length;
        const sppCount = schools.filter((s) => s.affiliation?.includes('ประถม') || s.affiliation?.includes('สพป')).length;
        const schCount = schools.filter((s) => s.affiliation?.includes('เอกชน') || s.affiliation?.includes('สช')).length;
        const avgMastery = (schools.reduce((sum, s) => sum + s.masteryAvg, 0) / schools.length).toFixed(1);
        parts.push(
          `ภาพรวมสถานศึกษา ${schools.length} แห่ง (11 อำเภอ จ.นราธิวาส): สช. ${schCount} แห่ง, สพม. ${spmCount} แห่ง, สพป. เขต 1-3 รวม ${sppCount} แห่ง | นักเรียนรวม ${totalStudents.toLocaleString()} คน | คะแนนสมรรถนะเฉลี่ย ${avgMastery}%`
        );
      }
      if (wantsEws) {
        const criticalCount = scopedRisks.filter((r) => r.riskLevel === 'critical' || r.riskLevel === 'high').length;
        parts.push(`ข้อมูล EWS ภาพรวม: มีเคสเฝ้าระวังตัวอย่าง ${scopedRisks.length} ราย (ระดับวิกฤต/สูง ${criticalCount} ราย)`);
      }
      if (parts.length === 0) return null;
      return {
        title: `ข้อมูลสดระดับจังหวัด (${schools.length} โรงเรียน)`,
        summary: parts.join('\n'),
        excerpt: parts[0],
      };
    }

    if (!activeSchool) return null;
    if (wantsOverview) {
      parts.push(
        `ข้อมูลพื้นฐาน ${activeSchool.name} (${activeSchool.code}): สังกัด ${activeSchool.affiliation || '-'}, ต.${activeSchool.subdistrict || '-'} อ.${activeSchool.district}, นักเรียน ${activeSchool.studentCount.toLocaleString()} คน, สมรรถนะเฉลี่ย ${activeSchool.masteryAvg}%, เสี่ยงหลุดระบบ ${activeSchool.dropoutRiskRate}%, โมเดลหลักสูตร ${activeSchool.curriculumModel || '-'}, จุดเน้น ${activeSchool.innovationFocus || '-'}, ผู้บริหาร ${activeSchool.directorName || '-'}, ผู้ประสานงาน ${activeSchool.coordinatorName || '-'}`
      );
    }
    if (wantsEws) {
      if (scopedRisks.length > 0) {
        parts.push(
          `รายการ EWS ของ ${activeSchool.name} (${scopedRisks.length} ราย): ` +
            scopedRisks
              .map((r) => `${r.studentCode} (${r.studentNameMasked}) ระดับ ${r.riskLevel} เข้าเรียน ${r.attendanceRate}% ปัจจัย ${r.riskFactors.join(', ')}`)
              .join('; ')
        );
      } else {
        parts.push(`อัตราเสี่ยงหลุดระบบของ ${activeSchool.name} อยู่ที่ ${activeSchool.dropoutRiskRate}% (ไม่มีเคสค้างส่งต่อ)`);
      }
    }
    if (wantsCohort && scopedCohort.length > 0) {
      parts.push(
        `ข้อมูลกลุ่มวิจัย Cohort ของ ${activeSchool.name}: ` +
          scopedCohort.map((c) => `${c.studentCode} (${c.nameMasked}, ${c.grade}) Pre ${c.preScore}->Post ${c.postScore}, Hope ${c.hopeIndex}`).join('; ')
      );
    }
    if (wantsResources && scopedResources.length > 0) {
      parts.push(
        `ทรัพยากรร่วมของ ${activeSchool.name}: ` +
          scopedResources.map((res) => `${res.title} (${res.status})`).join('; ')
      );
    }

    if (parts.length === 0) return null;
    return {
      title: `ข้อมูลสดสถานศึกษา: ${activeSchool.name}`,
      summary: parts.join('\n'),
      excerpt: `นักเรียน ${activeSchool.studentCount.toLocaleString()} คน, สมรรถนะ ${activeSchool.masteryAvg}%, เสี่ยงหลุด ${activeSchool.dropoutRiskRate}%`,
    };
  };

  const runRagQuery = async (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed || isLoadingReply) return;

    const { maskedText: cleanQuery, maskedCount: queryMaskedCount } = maskPii(trimmed);
    const scopeLabel = isMacroMode
      ? 'ภาพรวม 30 โรงเรียน (Macro Mode)'
      : `เฉพาะ ${activeSchool?.name}`;

    const userMsg: RagChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: cleanQuery,
      timestamp: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.',
      isolatedScopeLabel: scopeLabel,
      piiMaskedNotice:
        queryMaskedCount > 0
          ? `ระบบ PDPA ปกปิดเลขบัตรประชาชน/เบอร์โทรศัพท์ในคำถามอัตโนมัติ ${queryMaskedCount} จุดก่อนประมวลผล`
          : undefined,
    };

    setMessages((prev) => [...prev, userMsg]);
    setChatInput('');

    // Phase 2 Live Backend RAG Path
    if (backendStatus.connected) {
      setIsLoadingReply(true);
      try {
        const tenantId = isMacroMode ? 'all_macro' : activeSchool?.id || 'sch-nara-01';
        const tenantName = isMacroMode ? 'ภาพรวม 30 โรงเรียน' : activeSchool?.name || '';
        const liveContext = buildScopedLiveContext(cleanQuery);

        const res = await fetch(`${API_BASE}/rag/query`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            schoolId: tenantId,
            schoolName: tenantName,
            query: cleanQuery,
            includeSharedDocs,
            liveContext,
          }),
        });
        const data = await res.json();
        if (res.ok && data?.success) {
          const providerLabel =
            data.providerUsed === 'gemini'
              ? `Gemini (${data.modelUsed})`
              : data.providerUsed === 'ollama'
              ? `Ollama (${data.modelUsed})`
              : data.providerUsed === 'pdpa_rls_guard'
              ? 'PDPA RLS Guard'
              : data.providerUsed === 'strict_grounding_guard'
              ? 'Strict Grounding'
              : 'Extractive Grounded';

          const assistantMsg: RagChatMessage = {
            id: `a-${Date.now() + 1}`,
            role: 'assistant',
            content: data.answer,
            timestamp: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.',
            citations: Array.isArray(data.citations) && data.citations.length > 0 ? data.citations : undefined,
            isolatedScopeLabel: scopeLabel,
            providerBadge: `${providerLabel} • ${data.storeKind === 'supabase_pgvector' ? 'pgvector' : 'Local Vector'}`,
          };
          setMessages((prev) => [...prev, assistantMsg]);
          setIsLoadingReply(false);
          return;
        }
      } catch {
        // Fallback cleanly to Phase 1 local engine below
      }
      setIsLoadingReply(false);
    }

    // 1. Cross-school leakage guard when scoped to a single school
    if (!isMacroMode && activeSchool) {
      const mentionedOtherSchool = schools.find((s) => {
        if (s.id === activeSchool.id) return false;
        const shortName = s.name.replace(/^โรงเรียน/, '').trim();
        return (
          cleanQuery.includes(s.name) ||
          (shortName.length >= 4 && cleanQuery.includes(shortName))
        );
      });

      if (mentionedOtherSchool) {
        const blockedMsg: RagChatMessage = {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          timestamp: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.',
          isolatedScopeLabel: scopeLabel,
          content:
            `🔒 **ปฏิเสธการเข้าถึงข้ามโรงเรียน (PDPA Row-Level Security)**\n\n` +
            `ขณะนี้ระบบล็อกขอบเขตข้อมูลไว้เฉพาะ **${activeSchool.name}** เท่านั้น ไม่สามารถสืบค้นเอกสารภายในหรือข้อมูลผู้เรียนของ **${mentionedOtherSchool.name}** ได้\n\n` +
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
        };
        setMessages((prev) => [...prev, blockedMsg]);
        return;
      }
    }

    // 2. Build live structured context + retrieve matching documents
    const qLower = cleanQuery.toLowerCase();
    const citations: RagCitation[] = [];
    const answerParts: string[] = [];

    // Structured intent checks
    const wantsOverview =
      /สรุป|ภาพรวม|ข้อมูล|กี่คน|นักเรียน|อำเภอ|สังกัด|ผู้บริหาร|ผอ|พิกัด|หลักสูตร/.test(qLower);
    const wantsEws = /เสี่ยง|ews|หลุด|ขาดเรียน|ยากจน|กสศ|ช่วยเหลือ/.test(qLower);
    const wantsCohort =
      /cohort|เยาวชน|hope|ความหวัง|pre|post|สมรรถนะ|โครงงาน|กลุ่ม a|กลุ่ม b|กลุ่ม c|คัดกรอง/.test(qLower);
    const wantsResources = /ทรัพยากร|รถโมบาย|แล็บ|ครูหมุนเวียน|จอง|clearinghouse/.test(qLower);

    if (isMacroMode) {
      if (wantsOverview) {
        const totalStudents = schools.reduce((sum, s) => sum + s.studentCount, 0);
        const spmCount = schools.filter((s) => s.affiliation?.includes('มัธยม')).length;
        const sppCount = schools.filter(
          (s) => s.affiliation?.includes('ประถม') || s.affiliation?.includes('สพป')
        ).length;
        const schCount = schools.filter(
          (s) => s.affiliation?.includes('เอกชน') || s.affiliation?.includes('สช')
        ).length;
        const avgMastery = (
          schools.reduce((sum, s) => sum + s.masteryAvg, 0) / schools.length
        ).toFixed(1);

        answerParts.push(
          `📊 **ภาพรวมสถานศึกษาในโครงการทั้ง ${schools.length} แห่ง (11 อำเภอ จ.นราธิวาส):**\n` +
            `• สัดส่วนสังกัด: สช. ${schCount} แห่ง, สพม. ${spmCount} แห่ง, สพป. เขต 1-3 รวม ${sppCount} แห่ง\n` +
            `• จำนวนนักเรียนในระบบรวม: **${totalStudents.toLocaleString()} คน** | คะแนนสมรรถนะเฉลี่ย: **${avgMastery}%**`
        );
        citations.push({
          docId: 'live-macro-schools',
          title: `ฐานข้อมูลสด: ทะเบียนสถานศึกษา ${schools.length} โรงเรียน`,
          scope: 'live_metrics',
          excerpt: `รวม ${schools.length} แห่ง นักเรียน ${totalStudents.toLocaleString()} คน (สช. ${schCount}, สพม. ${spmCount}, สพป. ${sppCount})`,
          score: 98,
        });
      }
      if (wantsEws) {
        const criticalCount = scopedRisks.filter(
          (r) => r.riskLevel === 'critical' || r.riskLevel === 'high'
        ).length;
        answerParts.push(
          `🚨 **สรุปข้อมูลเฝ้าระวังเด็กเสี่ยงหลุดจากระบบ (EWS ระดับจังหวัด):**\n` +
            `• พบเคสติดตามในฐานข้อมูลตัวอย่าง ${scopedRisks.length} ราย (ระดับวิกฤต/สูง ${criticalCount} ราย)\n` +
            `• ข้อมูลทั้งหมดถูกปกปิดตัวตนตามมาตรฐาน PDPA แล้ว`
        );
        citations.push({
          docId: 'live-macro-ews',
          title: 'ระบบเตือนภัยล่วงหน้า EWS (ภาพรวมระดับจังหวัด)',
          scope: 'live_metrics',
          excerpt: `เคสเฝ้าระวัง ${scopedRisks.length} ราย (ระดับสูง/วิกฤต ${criticalCount} ราย)`,
          score: 95,
        });
      }
    } else if (activeSchool) {
      if (wantsOverview) {
        answerParts.push(
          `🏫 **ข้อมูลพื้นฐาน ${activeSchool.name} (${activeSchool.code}):**\n` +
            `• **สังกัด:** ${activeSchool.affiliation || '-'} | **ที่ตั้ง:** ต.${activeSchool.subdistrict || '-'} อ.${activeSchool.district} จ.${activeSchool.province}\n` +
            `• **จำนวนนักเรียน:** ${activeSchool.studentCount.toLocaleString()} คน | **คะแนนสมรรถนะเฉลี่ย:** ${activeSchool.masteryAvg}% | **อัตราเสี่ยงหลุดระบบ:** ${activeSchool.dropoutRiskRate}%\n` +
            `• **โมเดลหลักสูตร / จุดเน้น:** ${activeSchool.curriculumModel || '-'} (${activeSchool.innovationFocus || '-'})\n` +
            `• **ผู้บริหาร / ผู้ประสานงาน:** ${activeSchool.directorName || '-'} / ${activeSchool.coordinatorName || '-'}`
        );
        citations.push({
          docId: `live-school-${activeSchool.id}`,
          title: `ข้อมูลสดสถานศึกษา: ${activeSchool.name}`,
          scope: 'live_metrics',
          excerpt: `นักเรียน ${activeSchool.studentCount.toLocaleString()} คน, สมรรถนะเฉลี่ย ${activeSchool.masteryAvg}%, เสี่ยงหลุด ${activeSchool.dropoutRiskRate}%`,
          score: 98,
        });
      }

      if (wantsEws) {
        if (scopedRisks.length > 0) {
          const lines = scopedRisks.map(
            (r) =>
              `- **${r.studentCode} (${r.studentNameMasked})** | ระดับ: \`${r.riskLevel}\` | เข้าเรียน ${r.attendanceRate}% | ปัจจัย: ${r.riskFactors.join(', ')} | หน่วยงาน: ${r.assignedAgency}`
          );
          answerParts.push(
            `🚨 **รายการเฝ้าระวังกลุ่มเสี่ยง (EWS) เฉพาะ ${activeSchool.name} (${scopedRisks.length} ราย):**\n` +
              lines.join('\n')
          );
        } else {
          answerParts.push(
            `✅ **สถิติกลุ่มเสี่ยง (EWS) ของ ${activeSchool.name}:**\n` +
              `• อัตราความเสี่ยงรวมของโรงเรียนอยู่ที่ **${activeSchool.dropoutRiskRate}%** และยังไม่มีเคสแจ้งเตือนระดับวิกฤตที่ค้างส่งต่อในรอบปัจจุบัน`
          );
        }
        citations.push({
          docId: `live-ews-${activeSchool.id}`,
          title: `ข้อมูลสด EWS: ${activeSchool.name}`,
          scope: 'live_metrics',
          excerpt:
            scopedRisks.length > 0
              ? `พบเคสเฝ้าระวังที่ปกปิดชื่อ (PDPA) จำนวน ${scopedRisks.length} ราย`
              : `อัตราความเสี่ยงรวม ${activeSchool.dropoutRiskRate}% (ไม่มีเคสค้างส่งต่อ)`,
          score: 96,
        });
      }

      if (wantsCohort) {
        if (scopedCohort.length > 0) {
          const cohortLines = scopedCohort.map(
            (c) =>
              `- **${c.studentCode} (${c.nameMasked}, ${c.grade})**: Pre ${c.preScore} ➔ Post ${c.postScore} | Hope Index ${c.hopeIndex}/100 | โครงงาน: "${c.communityProjectTitle}"`
          );
          answerParts.push(
            `🎯 **ข้อมูลผู้เรียนกลุ่มวิจัย (Cohort) ของ ${activeSchool.name} (${scopedCohort.length} ราย):**\n` +
              cohortLines.join('\n')
          );
          citations.push({
            docId: `live-cohort-${activeSchool.id}`,
            title: `ข้อมูลติดตามกลุ่ม Cohort: ${activeSchool.name}`,
            scope: 'live_metrics',
            excerpt: `พบข้อมูลกลุ่มเป้าหมาย ${scopedCohort.length} ราย พร้อมคะแนน Pre/Post และ Hope Index`,
            score: 94,
          });
        }
      }

      if (wantsResources && scopedResources.length > 0) {
        const resLines = scopedResources.map(
          (res) => `- **${res.title}** (${res.status}) — ให้บริการวัน: ${res.availabilityDays.join(', ')}`
        );
        answerParts.push(
          `🤝 **ทรัพยากรที่ ${activeSchool.name} เป็นเจ้าภาพแบ่งปัน (Clearinghouse):**\n` +
            resLines.join('\n')
        );
        citations.push({
          docId: `live-res-${activeSchool.id}`,
          title: `คลังทรัพยากรร่วม: ${activeSchool.name}`,
          scope: 'live_metrics',
          excerpt: scopedResources.map((r) => r.title).join(', '),
          score: 92,
        });
      }
    }

    // 3. Semantic / Keyword retrieval over scoped RAG documents
    const candidateDocs = [
      ...privateDocs,
      ...(includeSharedDocs ? sharedDocs : []),
    ];

    const rankedDocs = candidateDocs
      .map((doc) => ({
        doc,
        score: computeTextRelevance(cleanQuery, `${doc.title} ${doc.content}`),
      }))
      .filter((item) => item.score >= 25)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    if (rankedDocs.length > 0) {
      const docSummaries = rankedDocs.map(({ doc }) => {
        const badge = doc.scope === 'school_private' ? 'เฉพาะโรงเรียน' : 'คู่มือกลางจังหวัด';
        return `📄 **จากเอกสาร [${badge}] "${doc.title}":**\n${buildExcerpt(doc.content, cleanQuery)}`;
      });
      answerParts.push(docSummaries.join('\n\n'));

      rankedDocs.forEach(({ doc, score }) => {
        citations.push({
          docId: doc.id,
          title: doc.title,
          scope: doc.scope,
          excerpt: buildExcerpt(doc.content, cleanQuery),
          score,
        });
      });
    }

    // 4. Honest fallback if nothing matched
    let finalReply = '';
    if (answerParts.length === 0) {
      finalReply =
        `🔍 **ไม่พบข้อมูลที่ตรงกับคำถามนี้ในคลังเอกสารของ ${isMacroMode ? 'โครงการ' : activeSchool?.name}**\n\n` +
        `เพื่อป้องกันการแต่งคำตอบเอง (Strict Grounding) AI จะตอบเฉพาะข้อมูลที่มีในฐานข้อมูลของโรงเรียนเท่านั้น ท่านสามารถ:\n` +
        `1. กดปุ่ม **"➕ อัปโหลด / เพิ่มเอกสารโรงเรียน"** ด้านซ้าย เพื่อนำไฟล์หลักสูตร แผนการสอน หรือรายงานของโรงเรียนเข้าสู่ระบบ\n` +
        `2. หรือลองถามเรื่อง: *ข้อมูลพื้นฐานโรงเรียน, เด็กกลุ่มเสี่ยง EWS, การคัดกรอง 2 มิติ A/B/C, หรือการปลดล็อกเวลาเรียน 30%*`;
    } else {
      finalReply = answerParts.join('\n\n---\n\n');
    }

    const assistantMsg: RagChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      content: finalReply,
      timestamp: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.',
      citations: citations.length > 0 ? citations : undefined,
      isolatedScopeLabel: scopeLabel,
      providerBadge: 'Offline Browser Fallback',
    };

    setMessages((prev) => [...prev, assistantMsg]);
  };

  const quickPrompts = isMacroMode
    ? [
        'สรุปภาพรวม 30 โรงเรียนและจำนวนนักเรียนทั้งหมด',
        'สรุปสถิติเด็กกลุ่มเสี่ยง EWS ระดับจังหวัด',
        'เกณฑ์การคัดกรอง 2 มิติ กลุ่ม A B C และ ว.PA',
        'พ.ร.บ. พื้นที่นวัตกรรม ผ่อนปรนเวลาเรียน 30%',
      ]
    : [
        `สรุปข้อมูลพื้นฐานและจุดเน้นของ${activeSchool?.name}`,
        `มีนักเรียนกลุ่มเสี่ยง EWS ใน${activeSchool?.name}กี่คน?`,
        'เกณฑ์คัดกรอง 2 มิติ กลุ่ม A B C และยื่น ว.PA',
        'พ.ร.บ. พื้นที่นวัตกรรม ผ่อนปรนเวลาเรียน 30%',
      ];

  const totalPrivateChunks = privateDocs.reduce((acc, d) => acc + d.chunksCount, 0);

  return (
    <div className="space-y-6">
      {/* =================================================================== */}
      {/* 1. HERO BANNER & MULTI-TENANT SCHOOL ISOLATION BAR */}
      {/* =================================================================== */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-emerald-950 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 text-xs font-semibold">
                <Bot className="w-3.5 h-3.5 text-emerald-300" />
                <span>Multi-Tenant School RAG AI (RLS Isolated)</span>
              </div>
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                  backendStatus.connected
                    ? 'bg-blue-500/20 text-blue-200 border-blue-400/30'
                    : 'bg-amber-500/20 text-amber-200 border-amber-400/30'
                }`}
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>
                  {backendStatus.connected
                    ? `🟢 Live API • ${backendStatus.storeKind} • ${backendStatus.providerLabel} (${backendStatus.modelLabel})`
                    : '🟠 Offline Browser Fallback'}
                </span>
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              AI ผู้ช่วยประจำโรงเรียน (School RAG Assistant)
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              แชทสืบค้นข้อมูลเฉพาะของแต่ละโรงเรียนทั้ง {schools.length} แห่ง อัปโหลดเอกสารแผนการสอน/หลักสูตรของตนเองได้
              พร้อมระบบคัดกรองข้อมูลส่วนบุคคล (PDPA PII Masking) และอ้างอิงแหล่งที่มาทุกคำตอบ
            </p>
          </div>

          {/* School Tenant Switcher / Lock Status */}
          <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20 w-full lg:w-auto min-w-[300px] space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-emerald-300 font-bold flex items-center gap-1">
                <Lock className="w-3.5 h-3.5" />
                {isSchoolLocked ? 'ล็อกสิทธิ์เฉพาะโรงเรียน (Strict RLS)' : 'เลือกบริบทโรงเรียนที่ต้องการแชท'}
              </span>
              {!currentOfficer && (
                <button
                  onClick={onOpenLoginModal}
                  className="text-amber-300 hover:text-amber-200 font-bold underline flex items-center gap-1 cursor-pointer"
                >
                  <LogIn className="w-3 h-3" />
                  <span>ล็อกอินบัญชีโรงเรียน</span>
                </button>
              )}
            </div>

            {isSchoolLocked ? (
              <div className="bg-emerald-900/60 border border-emerald-400/40 rounded-xl px-3 py-2 text-xs font-bold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>{currentOfficer?.schoolName}</span>
              </div>
            ) : (
              <select
                value={selectedSchoolId}
                onChange={(e) => setSelectedSchoolId(e.target.value)}
                aria-label="เลือกโรงเรียนสำหรับห้องแชท RAG"
                className="w-full bg-slate-900 text-white text-xs font-bold px-3 py-2 rounded-xl border border-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                <option value="all_macro">🏛️ ภาพรวมทั้ง {schools.length} โรงเรียน (Macro Research Mode)</option>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    🏫 {s.name} ({s.district})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </div>

      {/* Upload Success & Error Banners */}
      {uploadSuccessBanner && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2 shadow-xs">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{uploadSuccessBanner}</span>
        </div>
      )}
      {uploadErrorBanner && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs font-bold flex items-center justify-between gap-2 shadow-xs">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{uploadErrorBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setUploadErrorBanner(null)}
            className="text-rose-500 hover:text-rose-800 p-0.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* =================================================================== */}
      {/* 2. MAIN 2-COLUMN WORKSPACE: KNOWLEDGE BASE (4) + RAG CHAT (8) */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: School Document Repository */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-600" />
              <div>
                <h2 className="font-bold text-slate-900 text-sm">คลังความรู้ (Knowledge Base)</h2>
                <p className="text-[11px] text-slate-500">
                  {isMacroMode ? 'เอกสารทุกโรงเรียนในเครือข่าย' : `เฉพาะ ${activeSchool?.name}`}
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              {privateDocs.length} ไฟล์ • {totalPrivateChunks} chunks
            </span>
          </div>

          {/* Live Structured Data Badge */}
          <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-[11px] text-emerald-900 space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>ข้อมูลสดในระบบถูกเชื่อมเข้า RAG อัตโนมัติ:</span>
            </div>
            <p className="text-emerald-800">
              • ข้อมูลพื้นฐานสถานศึกษา • รายการ EWS ({scopedRisks.length} เคส) • กลุ่ม Cohort ({scopedCohort.length} ราย)
            </p>
          </div>

          {/* Drag-and-Drop Direct Upload Dropzone + Manual Entry */}
          {!isMacroMode && (
            <div className="space-y-2">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingFile(true);
                }}
                onDragLeave={() => setIsDraggingFile(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingFile(false);
                  handleQuickDropzoneFiles(e.dataTransfer.files);
                }}
                onClick={() => quickFileInputRef.current?.click()}
                className={`rounded-2xl border-2 border-dashed p-4 text-center transition-all cursor-pointer ${
                  isDraggingFile
                    ? 'border-indigo-600 bg-indigo-50 scale-[1.01]'
                    : 'border-indigo-300 bg-indigo-50/40 hover:bg-indigo-50 hover:border-indigo-500'
                }`}
              >
                <input
                  ref={quickFileInputRef}
                  type="file"
                  accept=".pdf,.docx,.xlsx,.xls,.csv,.txt,.md,.json"
                  onChange={(e) => {
                    handleQuickDropzoneFiles(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
                {isUploadingDoc ? (
                  <div className="flex flex-col items-center gap-1.5 py-1 text-indigo-700">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="text-xs font-bold">กำลังอ่านข้อความ แบ่ง Chunks และกรอง PDPA...</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1.5">
                    <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                      <Upload className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-bold text-slate-800">
                      ลากไฟล์วางที่นี่ หรือคลิกเพื่ออัปโหลดตรง
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-1 text-[10px] font-bold">
                      <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800">PDF</span>
                      <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800">Word (.docx)</span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">Excel (.xlsx)</span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">CSV / TXT</span>
                    </div>
                    <span className="text-[10px] text-slate-500">
                      🔒 กรองเลขบัตร 13 หลัก & เบอร์โทรตาม PDPA อัตโนมัติ (สูงสุด 15 MB)
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedUploadFile(null);
                  setUploadErrorBanner(null);
                  setIsAddDocOpen(true);
                }}
                className="w-full py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>อัปโหลดแบบตั้งชื่อ/หมวดหมู่ หรือวางข้อความ</span>
              </button>
            </div>
          )}

          {/* Toggle Shared Provincial Docs + Search */}
          <div className="space-y-2.5">
            <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs cursor-pointer">
              <span className="font-semibold text-slate-700">รวมคู่มือกลางจังหวัด (พ.ร.บ. / ว.PA)</span>
              <input
                type="checkbox"
                checked={includeSharedDocs}
                onChange={(e) => setIncludeSharedDocs(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 cursor-pointer"
              />
            </label>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={docSearchQuery}
                onChange={(e) => setDocSearchQuery(e.target.value)}
                placeholder="ค้นหาชื่อเอกสารในคลัง..."
                className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Document List */}
          <div className="space-y-2.5 overflow-y-auto max-h-[420px] pr-1 flex-1">
            {visibleDocs.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                ยังไม่มีเอกสารเพิ่มเติมสำหรับโรงเรียนนี้ สามารถกดปุ่มด้านบนเพื่อเพิ่มเอกสารได้เลย
              </div>
            ) : (
              visibleDocs.map((doc) => {
                const isCustom = doc.id.startsWith('rag-custom-');
                return (
                  <div
                    key={doc.id}
                    className={`p-3 rounded-xl border transition-all ${
                      doc.scope === 'school_private'
                        ? 'bg-indigo-50/40 border-indigo-200 hover:border-indigo-400'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2">
                        <FileText
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            doc.scope === 'school_private' ? 'text-indigo-600' : 'text-slate-500'
                          }`}
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-1 mb-1">
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                doc.scope === 'school_private'
                                  ? 'bg-indigo-100 text-indigo-800'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {doc.scope === 'school_private' ? '🔒 เฉพาะโรงเรียน' : '🌐 ส่วนกลางจังหวัด'}
                            </span>
                            <span className="text-[10px] font-medium text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                              {CATEGORY_LABELS[doc.category]}
                            </span>
                          </div>
                          <h3 className="text-xs font-bold text-slate-900 leading-snug">
                            {doc.title}
                          </h3>
                          <div className="text-[10px] text-slate-500 mt-1">
                            {doc.chunksCount} chunks • {doc.uploadedAt}
                            {doc.maskedPiiCount ? ` • PDPA Masked ${doc.maskedPiiCount} จุด` : ''}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          title="ดูเนื้อหาเอกสาร"
                          className="p-1 text-slate-400 hover:text-indigo-600 rounded cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => handleDeleteDocument(doc.id)}
                            title="ลบเอกสารนี้"
                            className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Isolated RAG Chat Console */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col overflow-hidden min-h-[640px]">
          {/* Chat Header */}
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs sm:text-sm text-slate-900">
                    {isMacroMode
                      ? `ห้องสนทนา AI ภาพรวม (${schools.length} โรงเรียน)`
                      : `ห้องสนทนา AI ประจำ${activeSchool?.name}`}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                    PDPA Isolated
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  ตอบอ้างอิงจากเอกสารและข้อมูลในขอบเขตโรงเรียนนี้เท่านั้น (Strict Grounding)
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setMessages([
                  {
                    id: `reset-${Date.now()}`,
                    role: 'assistant',
                    timestamp:
                      new Date().toLocaleTimeString('th-TH', {
                        hour: '2-digit',
                        minute: '2-digit',
                      }) + ' น.',
                    isolatedScopeLabel: isMacroMode
                      ? 'ภาพรวม 30 โรงเรียน'
                      : `เฉพาะ ${activeSchool?.name}`,
                    content: `ล้างประวัติแชทแล้ว พร้อมตอบคำถามจากคลังข้อมูลของ ${
                      isMacroMode ? 'ทั้ง 30 โรงเรียน' : activeSchool?.name
                    } ครับ`,
                  },
                ])
              }
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ล้างแชท</span>
            </button>
          </div>

          {/* Quick Prompt Suggestions */}
          <div className="px-5 py-2.5 bg-indigo-50/40 border-b border-slate-100 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-indigo-900 mr-1">คำถามแนะนำ:</span>
            {quickPrompts.map((promptText, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => runRagQuery(promptText)}
                className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white hover:bg-indigo-600 hover:text-white text-indigo-800 border border-indigo-200 transition-colors cursor-pointer"
              >
                {promptText}
              </button>
            ))}
          </div>

          {/* Messages Feed */}
          <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[450px] bg-slate-50/30">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl p-4 text-xs sm:text-sm shadow-2xs space-y-2.5 ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-xs'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs'
                  }`}
                >
                  {/* Scope & Timestamp */}
                  <div
                    className={`flex items-center justify-between gap-3 text-[10px] font-semibold ${
                      msg.role === 'user' ? 'text-indigo-200' : 'text-slate-400'
                    }`}
                  >
                    <span>
                      {msg.role === 'user' ? '👤 ผู้ใช้งาน' : '🤖 School RAG AI'} • {msg.isolatedScopeLabel}
                      {msg.providerBadge ? ` • ${msg.providerBadge}` : ''}
                    </span>
                    <span>{msg.timestamp}</span>
                  </div>

                  {/* PII Mask Alert */}
                  {msg.piiMaskedNotice && (
                    <div className="p-2 rounded-lg bg-amber-500/20 border border-amber-300/50 text-amber-100 text-[11px] flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{msg.piiMaskedNotice}</span>
                    </div>
                  )}

                  {/* Message Content */}
                  <div className="whitespace-pre-line leading-relaxed">{msg.content}</div>

                  {/* Citations */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="pt-2.5 border-t border-slate-100 space-y-1.5">
                      <div className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                        <BookOpen className="w-3 h-3 text-indigo-600" />
                        <span>แหล่งอ้างอิงที่ตรวจพบ (Citations):</span>
                      </div>
                      <div className="grid grid-cols-1 gap-1.5">
                        {msg.citations.map((cit, cIdx) => (
                          <div
                            key={`${cit.docId}-${cIdx}`}
                            className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-[11px]"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-slate-800">{cit.title}</span>
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                                  cit.scope === 'school_private'
                                    ? 'bg-indigo-100 text-indigo-800'
                                    : cit.scope === 'live_metrics'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-slate-200 text-slate-700'
                                }`}
                              >
                                {cit.scope === 'school_private'
                                  ? 'เฉพาะโรงเรียน'
                                  : cit.scope === 'live_metrics'
                                  ? 'ข้อมูลสด'
                                  : 'ส่วนกลาง'}{' '}
                                • {cit.score}%
                              </span>
                            </div>
                            <p className="text-slate-500 mt-0.5 line-clamp-2">{cit.excerpt}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isLoadingReply && (
              <div className="flex items-start">
                <div className="rounded-2xl p-3.5 bg-white border border-slate-200 text-slate-600 text-xs flex items-center gap-2 shadow-2xs">
                  <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
                  <span>กำลังค้นคลังข้อมูลโรงเรียนและให้ {backendStatus.providerLabel} ({backendStatus.modelLabel}) สรุปคำตอบ...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Input Footer */}
          <div className="p-4 bg-white border-t border-slate-200 space-y-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runRagQuery(chatInput);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={
                  isMacroMode
                    ? 'ถามข้อมูลภาพรวม 30 โรงเรียน, EWS, หรือ พ.ร.บ.พื้นที่นวัตกรรม...'
                    : `ถามข้อมูลเฉพาะ ${activeSchool?.name} (เช่น แผนพัฒนา, EWS, กลุ่ม A/B/C)...`
                }
                className="flex-1 px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={!chatInput.trim() || isLoadingReply}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                {isLoadingReply ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>{isLoadingReply ? 'กำลังตอบ...' : 'ส่งคำถาม'}</span>
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between text-[10px] text-slate-400 gap-2">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                {backendStatus.connected
                  ? `Phase 2 Live Backend (${backendStatus.storeKind} + ${backendStatus.providerLabel} ${backendStatus.modelLabel}) • PDPA RLS & PII Masking Active`
                  : 'Offline-First Fallback Active (สามารถเชื่อมต่อ Hono API + Supabase pgvector / Ollama ได้ทันทีเมื่อออนไลน์)'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* MODAL 1: เพิ่ม / อัปโหลดเอกสารเข้าคลังโรงเรียน */}
      {/* =================================================================== */}
      {isAddDocOpen && activeSchool && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95">
            <button
              type="button"
              onClick={() => setIsAddDocOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-1">
              <Upload className="w-5 h-5 text-indigo-600" />
              <h3 className="text-base font-black text-slate-900">
                เพิ่มเอกสารเข้าคลังเฉพาะโรงเรียน
              </h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              เอกสารนี้จะผูกสิทธิ์เฉพาะ <strong>{activeSchool.name}</strong> เท่านั้น และระบบจะปกปิดเลขบัตร ปชช./เบอร์โทรตาม PDPA อัตโนมัติ
            </p>

            <form onSubmit={handleSaveDocument} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  นำเข้าจากไฟล์ (.pdf, .docx, .xlsx, .xls, .csv, .txt, .md) หรือพิมพ์/วางข้อความด้านล่าง:
                </label>
                <input
                  type="file"
                  accept=".pdf,.docx,.xlsx,.xls,.txt,.md,.csv,.json"
                  onChange={handleFileUpload}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                />
              </div>

              {selectedUploadFile && (
                <div className="p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-indigo-900 font-bold">
                    <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>
                      ไฟล์พร้อมนำเข้า: {selectedUploadFile.name} ({(selectedUploadFile.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedUploadFile(null)}
                    className="text-indigo-500 hover:text-indigo-800 p-0.5 cursor-pointer"
                    title="ยกเลิกไฟล์ที่เลือก"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">ชื่อเอกสาร *</label>
                  <input
                    type="text"
                    required
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    placeholder="เช่น แผนซ่อมเสริมการอ่าน ป.4 เทอม 2"
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">หมวดหมู่เอกสาร</label>
                  <select
                    value={docCategory}
                    onChange={(e) => setDocCategory(e.target.value as RagDocument['category'])}
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="school_report">รายงานสถานศึกษา</option>
                    <option value="curriculum">หลักสูตร/แผนพัฒนา</option>
                    <option value="lesson_plan">แผนการสอน/คลินิก</option>
                    <option value="community_knowledge">ภูมิปัญญา/โครงงาน</option>
                  </select>
                </div>
              </div>

              {!selectedUploadFile && (
                <div>
                  <label className="font-bold text-slate-700 block mb-1">เนื้อหาเอกสาร *</label>
                  <textarea
                    required={!selectedUploadFile}
                    rows={6}
                    value={docContent}
                    onChange={(e) => setDocContent(e.target.value)}
                    placeholder="วางข้อความแผนการสอน รายงานโครงการ หรือข้อมูลโรงเรียน (ระบบจะปิดบังเลขบัตรประชาชน 13 หลักและเบอร์โทรอัตโนมัติ)..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddDocOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={!canSubmitDocument || isUploadingDoc}
                  className={`px-5 py-2 rounded-xl font-bold transition-colors ${
                    !canSubmitDocument || isUploadingDoc
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs cursor-pointer'
                  }`}
                >
                  {isUploadingDoc ? 'กำลังบันทึก...' : 'บันทึกเข้าคลัง RAG โรงเรียน'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL 2: แสดงตัวอย่างเนื้อหาเอกสาร */}
      {/* =================================================================== */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative space-y-3">
            <button
              type="button"
              onClick={() => setPreviewDoc(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-xs font-bold text-indigo-700">
              {previewDoc.scope === 'school_private' ? '🔒 เอกสารเฉพาะโรงเรียน' : '🌐 คู่มือกลางจังหวัด'} • {previewDoc.schoolName}
            </div>
            <h3 className="text-base font-black text-slate-900">{previewDoc.title}</h3>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed max-h-72 overflow-y-auto whitespace-pre-line">
              {previewDoc.content}
            </div>
            <div className="text-[11px] text-slate-500 flex items-center justify-between">
              <span>อัปโหลดโดย: {previewDoc.uploadedBy}</span>
              <span>{previewDoc.chunksCount} chunks • PDPA Cleared</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
