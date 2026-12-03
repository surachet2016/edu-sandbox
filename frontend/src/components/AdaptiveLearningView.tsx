import React, { useState } from 'react';
import type { 
  CompetencyNode, 
  GradeBand, 
  LearnerGroupLevel, 
  DiagnosticQuestion, 
  TargetedVideoResource, 
  DiagnosticAssessmentSession 
} from '../types';
import { initialDiagnosticQuestions, initialTargetedVideos } from '../mock/diagnosticData';
import { 
  CheckCircle2, 
  Clock, 
  Lock, 
  Sparkles, 
  Volume2, 
  BookOpen, 
  RotateCcw, 
  ArrowRight, 
  AlertCircle,
  Award,
  Layers,
  Video,
  Wrench,
  Camera,
  Upload,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Check,
  GraduationCap,
  UserCheck,
  PlusCircle,
  Headphones,
  X
} from 'lucide-react';

interface Props {
  competencies: CompetencyNode[];
  onUpdateCompetency: (nodeId: string, score: number, status: CompetencyNode['status']) => void;
  isOnline: boolean;
  addOfflineLog: (action: string) => void;
  currentLang?: 'th' | 'en' | 'msa' | 'jawi';
  onLanguageChange?: (lang: 'th' | 'en' | 'msa' | 'jawi') => void;
}

export const AdaptiveLearningView: React.FC<Props> = ({
  competencies,
  onUpdateCompetency,
  isOnline,
  addOfflineLog,
  currentLang = 'th',
  onLanguageChange,
}) => {
  const [selectedNode, setSelectedNode] = useState<CompetencyNode>(competencies[1]);
  const [bilingualLang, setBilingualLang] = useState<'th' | 'en' | 'msa' | 'jawi'>(currentLang);

  // Grade Band Adaptation State (3 ช่วงชั้นเรียน)
  const [selectedGradeBand, setSelectedGradeBand] = useState<GradeBand>('secondary');

  // Media Registry State (รองรับสื่อที่ครูจะส่งในการอบรม 21 ต.ค.)
  const [targetedVideos, setTargetedVideos] = useState<TargetedVideoResource[]>(initialTargetedVideos);
  const [isMediaUploadModalOpen, setIsMediaUploadModalOpen] = useState<boolean>(false);
  const [newMediaTitle, setNewMediaTitle] = useState('');
  const [newMediaTeacher, setNewMediaTeacher] = useState('');
  const [newMediaSchool, setNewMediaSchool] = useState('');
  const [newMediaGradeBand, setNewMediaGradeBand] = useState<GradeBand>('secondary');
  const [newMediaGroup, setNewMediaGroup] = useState<LearnerGroupLevel>('group_a');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newMediaDuration, setNewMediaDuration] = useState('04:30');
  const [newMediaSkill, setNewMediaSkill] = useState('');

  // 2D Diagnostic State
  const [answers2D, setAnswers2D] = useState<Record<string, number>>({});
  const [diagnosticSubmitted, setDiagnosticSubmitted] = useState<boolean>(false);
  const [audioHelpCounts, setAudioHelpCounts] = useState<{ thai: number; msa: number }>({ thai: 0, msa: 0 });
  const [playingAudioSnippet, setPlayingAudioSnippet] = useState<{ title: string; text: string; lang: 'th' | 'msa' } | null>(null);
  const [evaluationResult, setEvaluationResult] = useState<DiagnosticAssessmentSession | null>(null);
  const [teacherOverriddenGroup, setTeacherOverriddenGroup] = useState<LearnerGroupLevel | null>(null);
  const [teacherNotes, setTeacherNotes] = useState<string>('');
  const [teacherConfirmed, setTeacherConfirmed] = useState<boolean>(false);

  React.useEffect(() => {
    if (currentLang) setBilingualLang(currentLang);
  }, [currentLang]);

  const getNodeTitle = (node: CompetencyNode) => {
    if (bilingualLang === 'en' && node.titleEn) return node.titleEn;
    if (bilingualLang === 'jawi' && node.titleJawi) return node.titleJawi;
    if (bilingualLang === 'msa' && node.titleMsa) return node.titleMsa;
    return node.title;
  };

  const getNodeDesc = (node: CompetencyNode) => {
    if (bilingualLang === 'en' && node.descriptionEn) return node.descriptionEn;
    if (bilingualLang === 'jawi' && node.descriptionJawi) return node.descriptionJawi;
    if (bilingualLang === 'msa' && node.descriptionMsa) return node.descriptionMsa;
    return node.description;
  };
  const [isTakingQuiz, setIsTakingQuiz] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);

  // Multimodal Media States
  const [ebookPage, setEbookPage] = useState<number>(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [videoCompleted, setVideoCompleted] = useState<boolean>(false);
  const [checkedMaterials, setCheckedMaterials] = useState<Record<string, boolean>>({});
  const [submittedArtifacts, setSubmittedArtifacts] = useState<Record<string, { photoUrl: string; description: string; submittedAt: string }>>({});
  const [artifactCaption, setArtifactCaption] = useState<string>('');
  const [artifactToast, setArtifactToast] = useState<boolean>(false);

  const handleSimulateAudio = () => {
    setAudioPlaying(true);
    setTimeout(() => {
      setAudioPlaying(false);
    }, 2000);
  };

  const handleSelectNode = (node: CompetencyNode) => {
    setSelectedNode(node);
    setIsTakingQuiz(false);
    handleResetDiagnostic();
    setEbookPage(0);
    setIsVideoPlaying(false);
  };

  // -------------------------------------------------------------------------
  // 2-Dimensional Diagnostic & Learner Grouping Handlers
  // -------------------------------------------------------------------------
  const activeQuestions = initialDiagnosticQuestions.filter(
    (q) => q.gradeBand === selectedGradeBand
  );

  const handleSelectAnswer2D = (questionId: string, optionIndex: number) => {
    setAnswers2D((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handlePlayAudioSnippet = (type: 'th' | 'msa', question: DiagnosticQuestion) => {
    setAudioHelpCounts((prev) => ({
      ...prev,
      [type === 'th' ? 'thai' : 'msa']: prev[type === 'th' ? 'thai' : 'msa'] + 1,
    }));

    const textToRead =
      type === 'th'
        ? question.audioThTranscript || question.questionTh
        : question.audioMsaTranscript || question.questionMsa || question.questionTh;

    setPlayingAudioSnippet({
      title: type === 'th' ? '🔊 เสียงอ่านโจทย์ภาษาไทย' : '🔊 คำอธิบายภาษามลายูถิ่น (Patani Malay Scaffolding)',
      text: textToRead,
      lang: type,
    });
  };

  const handleSubmit2DDiagnostic = () => {
    let thaiCorrect = 0;
    let thaiTotal = 0;
    let subjectCorrect = 0;
    let subjectTotal = 0;

    activeQuestions.forEach((q) => {
      const selectedOptIdx = answers2D[q.id];
      const isCorrect = selectedOptIdx !== undefined && q.options[selectedOptIdx]?.isCorrect;

      if (q.skillDimension === 'thai_language') {
        thaiTotal += 1;
        if (isCorrect) thaiCorrect += 1;
      } else {
        subjectTotal += 1;
        if (isCorrect) subjectCorrect += 1;
      }
    });

    const thaiScore = thaiTotal > 0 ? Math.round((thaiCorrect / thaiTotal) * 100) : 100;
    const subjectScore = subjectTotal > 0 ? Math.round((subjectCorrect / subjectTotal) * 100) : 100;
    const overallScore = Math.round((thaiScore + subjectScore) / 2);

    let assignedGroup: LearnerGroupLevel = 'group_c';
    let groupTitle = 'กลุ่ม C: ระดับต่อยอด (Advanced / Competency Mastery)';
    let pedagogicalSummary = 'ผู้เรียนอ่านจับใจความโจทย์ภาษาไทยได้ดี และคิดคำนวณแก้ปัญหาทางวิชาการได้คล่องแคล่ว แนะนำให้ก้าวสู่โจทย์ประยุกต์และสร้างชิ้นงานนวัตกรรม (Maker Quest)';

    if (thaiScore < 70) {
      assignedGroup = 'group_a';
      groupTitle = 'กลุ่ม A: ระดับพื้นฐาน (Foundational Scaffolding)';
      pedagogicalSummary = 'ผู้เรียนยังติดขัดด้านการอ่านจับใจความและคำศัพท์ภาษาไทย ควรได้รับการเสริมทักษะด้วยภาพจำลองและเสียงภาษามลายูถิ่นเชื่อมโยงความหมาย';
    } else if (subjectScore < 70) {
      assignedGroup = 'group_b';
      groupTitle = 'กลุ่ม B: ระดับกำลังพัฒนา (Developing / Transitional)';
      pedagogicalSummary = 'ผู้เรียนเข้าใจคำศัพท์พื้นฐานได้ดี แต่ยังติดขัดขั้นตอนการตั้งสมการหรือวิธีคิดเชิงวิชาการ แนะนำคลิปฝึกเทคนิคขีดเส้นใต้คำสำคัญและคิดทีละขั้นตอน';
    }

    const recommended = targetedVideos.filter(
      (v) => v.gradeBand === selectedGradeBand && v.targetGroup === assignedGroup
    );

    const sessionResult: DiagnosticAssessmentSession = {
      studentId: 'STD-CURRENT',
      gradeBand: selectedGradeBand,
      thaiScore,
      subjectScore,
      overallScore,
      assignedGroup,
      groupTitle,
      pedagogicalSummary,
      helpAssistanceUsed: {
        thaiAudioClicks: audioHelpCounts.thai,
        msaAudioClicks: audioHelpCounts.msa,
      },
      recommendedVideos: recommended,
      evaluatedAt: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.',
      teacherConfirmed: false,
    };

    setEvaluationResult(sessionResult);
    setTeacherOverriddenGroup(null);
    setTeacherConfirmed(false);
    setDiagnosticSubmitted(true);

    const newStatus = assignedGroup === 'group_c' ? 'mastered' : 'remedial';
    onUpdateCompetency(selectedNode.id, overallScore, newStatus);

    if (!isOnline) {
      addOfflineLog(`คัดกรองวินิจฉัย 2 มิติ (${selectedGradeBand}) ได้คะแนนไทย ${thaiScore}%, วิชาการ ${subjectScore}% -> จัดเข้า ${assignedGroup}`);
    }
  };

  const handleResetDiagnostic = () => {
    setAnswers2D({});
    setDiagnosticSubmitted(false);
    setEvaluationResult(null);
    setTeacherOverriddenGroup(null);
    setTeacherConfirmed(false);
    setPlayingAudioSnippet(null);
  };

  const handleRegisterNewMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMediaTitle.trim() || !newMediaUrl.trim()) return;

    const newResource: TargetedVideoResource = {
      id: `vdo-user-${Date.now()}`,
      title: newMediaTitle.trim(),
      creatorTeacher: newMediaTeacher.trim() || 'คุณครูผู้เข้าร่วมอบรม',
      schoolName: newMediaSchool.trim() || 'โรงเรียนในเครือข่าย Sandbox',
      gradeBand: newMediaGradeBand,
      targetGroup: newMediaGroup,
      videoUrl: newMediaUrl.trim(),
      duration: newMediaDuration || '04:00 นาที',
      focusSkill: newMediaSkill.trim() || 'ทักษะเฉพาะจุดตามมาตรฐาน ว.PA',
      languageSupport: 'bilingual',
      thumbnailDesc: 'สื่อการสอนดิจิทัลที่ผ่านการผลิตและขึ้นทะเบียนในระบบ Sandbox',
    };

    setTargetedVideos((prev) => [newResource, ...prev]);
    setIsMediaUploadModalOpen(false);

    setNewMediaTitle('');
    setNewMediaUrl('');
    setNewMediaSkill('');
  };

  const handleToggleMaterial = (idx: number) => {
    const key = `${selectedNode.id}-${idx}`;
    setCheckedMaterials(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSimulateArtifactUpload = () => {
    const defaultSample = 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80';
    setSubmittedArtifacts(prev => ({
      ...prev,
      [selectedNode.id]: {
        photoUrl: defaultSample,
        description: artifactCaption.trim() || 'ชุดเซนเซอร์วัดความชื้นแปลงสาธิตสวนยางพารา อ.จะแนะ ต่อเสร็จและส่งข้อมูลทดสอบสำเร็จ',
        submittedAt: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.'
      }
    }));
    setArtifactToast(true);
    setTimeout(() => setArtifactToast(false), 3000);

    if (!isOnline) {
      addOfflineLog(`ส่งภาพถ่ายสิ่งประดิษฐ์ ${selectedNode.code} เข้ากล่องงานประเมินสมรรถนะ (ออฟไลน์คิว)`);
    }
  };

  const renderMediaTypeBadge = (node: CompetencyNode) => {
    switch (node.mediaType) {
      case 'video':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
            <Video className="w-3 h-3 text-rose-600" />
            วิดีโอคลิป ({node.videoDuration || '05:00'})
          </span>
        );
      case 'ebook':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
            <BookOpen className="w-3 h-3 text-indigo-600" />
            E-Book สองภาษา ({node.ebookPages?.length || 1} หน้า)
          </span>
        );
      case 'physical_invention':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
            <Wrench className="w-3 h-3 text-amber-700" />
            สิ่งประดิษฐ์ Maker Quest
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
            <Layers className="w-3 h-3 text-blue-600" />
            บทเรียนกระชับ Micro-Unit
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-800 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              ผลผลิตหลักที่ 1: แพลตฟอร์มเพื่อการเรียนรู้รายบุคคล (Core School)
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Adaptive Learning & Multimodal Studio
            </h1>
            <p className="text-blue-200/90 text-sm mt-1 max-w-2xl">
              ระบบวินิจฉัยและแนะนำเส้นทางการเรียนรู้รายบุคคล (DAG) รองรับสื่อหลากหลายรูปแบบ: 
              วิดีโอคลิปการสอน, E-Book พลิกหน้าสองภาษา (ไทย - มลายู), และเควสต์สิ่งประดิษฐ์จริง (Maker Quest) รับ Open Badges
            </p>
          </div>

          {/* Multilingual Switcher (4 Languages) */}
          <div className="flex flex-wrap items-center bg-white/10 backdrop-blur-md rounded-xl p-1 border border-white/20 gap-1">
            <button
              onClick={() => {
                setBilingualLang('th');
                onLanguageChange?.('th');
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                bilingualLang === 'th' ? 'bg-white text-blue-900 shadow-sm' : 'text-blue-100 hover:text-white'
              }`}
            >
              🇹🇭 ไทย
            </button>
            <button
              onClick={() => {
                setBilingualLang('en');
                onLanguageChange?.('en');
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                bilingualLang === 'en' ? 'bg-white text-blue-900 shadow-sm' : 'text-blue-100 hover:text-white'
              }`}
            >
              🇬🇧 English
            </button>
            <button
              onClick={() => {
                setBilingualLang('msa');
                onLanguageChange?.('msa');
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                bilingualLang === 'msa' ? 'bg-white text-blue-900 shadow-sm' : 'text-blue-100 hover:text-white'
              }`}
            >
              🇲🇾 Rumi
            </button>
            <button
              onClick={() => {
                setBilingualLang('jawi');
                onLanguageChange?.('jawi');
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer font-serif ${
                bilingualLang === 'jawi' ? 'bg-emerald-600 text-white shadow-sm' : 'text-blue-100 hover:text-white'
              }`}
            >
              ✍️ جاوي
            </button>
          </div>
        </div>
      </div>

      {/* Grade Band Adaptation Selector Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <GraduationCap className="w-5 h-5 text-indigo-600 shrink-0" />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-slate-900">เลือกระดับช่วงชั้นเรียน (Grade Band Adaptation):</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                ระบบปรับเนื้อหาตามวัย
              </span>
            </div>
            <span className="text-[11px] text-slate-500">
              ข้อสอบคัดกรอง 2 มิติ ปุ่มเสียงสองภาษา และคลังสื่อวิดีโอจะปรับเปลี่ยนตามช่วงชั้นที่เลือก
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setSelectedGradeBand('early_childhood');
              handleResetDiagnostic();
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedGradeBand === 'early_childhood'
                ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-300'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span>🟢 ปฐมวัย - ป.2</span>
            <span className="text-[10px] font-normal opacity-90">(ครูประเมิน)</span>
          </button>

          <button
            onClick={() => {
              setSelectedGradeBand('upper_primary');
              handleResetDiagnostic();
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedGradeBand === 'upper_primary'
                ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-300'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span>🔵 ป.4 - ป.6</span>
            <span className="text-[10px] font-normal opacity-90">(เสียงช่วยอ่าน)</span>
          </button>

          <button
            onClick={() => {
              setSelectedGradeBand('secondary');
              handleResetDiagnostic();
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedGradeBand === 'secondary'
                ? 'bg-purple-600 text-white shadow-sm ring-2 ring-purple-300'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span>🟣 ม.1 - ม.3</span>
            <span className="text-[10px] font-normal opacity-90">(บริบทชีวิต & IoT)</span>
          </button>

          <button
            onClick={() => setIsMediaUploadModalOpen(true)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer bg-amber-500 hover:bg-amber-600 text-white shadow-xs flex items-center gap-1 ml-auto md:ml-2"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>➕ ครูขึ้นทะเบียนสื่อใหม่ (21 ต.ค.)</span>
          </button>
        </div>
      </div>

      {/* Floating Audio Snippet Playback Card */}
      {playingAudioSnippet && (
        <div className="bg-purple-900 text-white p-3.5 rounded-xl shadow-lg border border-purple-700 flex items-start justify-between gap-3 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-start gap-2.5">
            <Volume2 className="w-5 h-5 text-amber-300 shrink-0 mt-0.5 animate-pulse" />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-amber-300">{playingAudioSnippet.title}</span>
                <span className="text-[10px] bg-purple-800 text-purple-200 px-2 py-0.5 rounded-full font-mono">
                  {playingAudioSnippet.lang === 'th' ? 'Thai Audio' : 'Patani Malay Dialect'}
                </span>
              </div>
              <p className="text-xs text-purple-100 mt-1 italic">
                "{playingAudioSnippet.text}"
              </p>
              <div className="text-[10px] text-purple-300 mt-1 flex items-center gap-2">
                <span>✓ บันทึกการใช้ตัวช่วย: ไทย {audioHelpCounts.thai} ครั้ง • มลายูถิ่น {audioHelpCounts.msa} ครั้ง</span>
                <span>(เป็นข้อมูลเชิงการสอน ไม่หักคะแนน)</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setPlayingAudioSnippet(null)}
            className="text-purple-300 hover:text-white p-1 rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Grid: DAG Map on Left + Learning Console on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: DAG Knowledge Graph Visualizer (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-600" />
              <h2 className="font-bold text-slate-900">ผังเส้นทางสมรรถนะ (DAG Nodes)</h2>
            </div>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              Curriculum & Media Map
            </span>
          </div>

          <p className="text-xs text-slate-500 mb-4">
            คลิกเลือกโหนดเพื่อดูสื่อการสอน (วิดีโอ, E-Book, หรือสิ่งประดิษฐ์) หรือทำแบบประเมินวินิจฉัย
          </p>

          {/* Nodes List */}
          <div className="space-y-3 flex-1 overflow-y-auto max-h-[640px] pr-1">
            {competencies.map((node) => {
              const isSelected = selectedNode.id === node.id;
              const isRemedial = node.id.includes('rem');

              return (
                <div
                  key={node.id}
                  onClick={() => handleSelectNode(node)}
                  className={`relative p-4 rounded-xl border-2 transition-all cursor-pointer ${
                    isRemedial
                      ? 'bg-amber-50/70 border-dashed border-amber-300 hover:border-amber-400'
                      : isSelected
                      ? 'border-blue-600 bg-blue-50/50 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  {/* Status Indicator */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {node.status === 'mastered' && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      )}
                      {node.status === 'in_progress' && (
                        <Clock className="w-5 h-5 text-blue-600 shrink-0 animate-pulse" />
                      )}
                      {node.status === 'remedial' && (
                        <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                      )}
                      {node.status === 'available' && (
                        <BookOpen className="w-5 h-5 text-indigo-600 shrink-0" />
                      )}
                      {node.status === 'locked' && (
                        <Lock className="w-5 h-5 text-slate-400 shrink-0" />
                      )}

                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-mono font-bold text-slate-500">
                            {node.code}
                          </span>
                          {renderMediaTypeBadge(node)}
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                          {getNodeTitle(node)}
                        </h3>
                      </div>
                    </div>

                    {/* Score / Status Badge */}
                    {node.masteryScore !== undefined && (
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                          node.masteryScore >= 80
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {node.masteryScore}%
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 mt-2 line-clamp-2">
                    {node.description}
                  </p>

                  {isRemedial && (
                    <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                      <Sparkles className="w-3 h-3" />
                      Adaptive Branch: แตกกิ่งซ่อมเสริมอัตโนมัติ
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Interactive Learning & Multimodal Console (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            {/* Header of Selected Node */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    {selectedNode.category} • Grade {selectedNode.gradeLevel}
                  </span>
                  {renderMediaTypeBadge(selectedNode)}
                </div>
                <h2 className="text-xl font-black text-slate-900 mt-1">
                  {getNodeTitle(selectedNode)}
                </h2>
              </div>

              {/* Top Action Tabs: Lesson vs Quiz */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSimulateAudio}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                    audioPlaying
                      ? 'bg-purple-100 border-purple-300 text-purple-700 animate-pulse'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  <Volume2 className="w-4 h-4 text-purple-600" />
                  <span>{audioPlaying ? 'กำลังอ่านออกเสียง...' : 'เสียงบรรยาย'}</span>
                </button>
              </div>
            </div>

            {/* Mode Tabs */}
            <div className="flex border-b border-slate-200 mb-5">
              <button
                onClick={() => setIsTakingQuiz(false)}
                className={`flex items-center gap-2 px-4 py-2 font-bold text-xs border-b-2 transition-colors cursor-pointer ${
                  !isTakingQuiz 
                    ? 'border-blue-600 text-blue-600 bg-blue-50/40 rounded-t-lg' 
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>1. สื่อการสอน & ภารกิจเรียนรู้ (Multimodal Media)</span>
              </button>
              <button
                onClick={() => setIsTakingQuiz(true)}
                className={`flex items-center gap-2 px-4 py-2 font-bold text-xs border-b-2 transition-colors cursor-pointer ${
                  isTakingQuiz 
                    ? 'border-blue-600 text-blue-600 bg-blue-50/40 rounded-t-lg' 
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>2. แบบประเมินวินิจฉัย (Adaptive Diagnostic)</span>
              </button>
            </div>

            {/* Content Body */}
            {!isTakingQuiz ? (
              <div className="space-y-4">
                {/* Node Overview Box */}
                <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                  <h4 className="text-xs font-bold text-slate-700 uppercase mb-0.5">คำอธิบายสมรรถนะ:</h4>
                  <p 
                    className={`text-xs text-slate-700 leading-relaxed ${bilingualLang === 'jawi' ? 'font-serif text-sm' : ''}`}
                    dir={bilingualLang === 'jawi' && selectedNode.descriptionJawi ? 'rtl' : 'ltr'}
                  >
                    {getNodeDesc(selectedNode)}
                  </p>
                </div>

                {/* ========================================================= */}
                {/* 1. VIDEO PLAYER RENDERER */}
                {/* ========================================================= */}
                {selectedNode.mediaType === 'video' && (
                  <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-900 shadow-sm text-white">
                    <div className="relative aspect-video bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950 flex flex-col items-center justify-center p-6 text-center">
                      <div className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
                        VDO Clip • จ.นราธิวาส
                      </div>
                      <div className="absolute top-3 right-3 bg-black/60 text-white text-[10px] font-mono px-2 py-0.5 rounded">
                        {selectedNode.videoDuration || '06:45 นาที'}
                      </div>

                      {/* Play / Pause Interactive Button */}
                      <button
                        onClick={() => {
                          setIsVideoPlaying(!isVideoPlaying);
                          if (!isVideoPlaying) setVideoCompleted(true);
                        }}
                        className="w-16 h-16 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer mb-3"
                      >
                        {isVideoPlaying ? (
                          <Pause className="w-8 h-8 fill-current" />
                        ) : (
                          <Play className="w-8 h-8 fill-current ml-1" />
                        )}
                      </button>

                      <h4 className="text-sm font-bold max-w-md">
                        {getNodeTitle(selectedNode)}
                      </h4>
                      <p className="text-xs text-slate-300 mt-1 max-w-sm">
                        {isVideoPlaying ? 'กำลังสตรีมคลิปวิดีโอจากคลังสื่อครูแกนนำ...' : 'คลิกเพื่อเริ่มเล่นวิดีโอ (รองรับ YouTube / MP4 / แคชออฟไลน์)'}
                      </p>

                      {/* Video Controls Bar */}
                      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 to-transparent flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => setIsVideoPlaying(!isVideoPlaying)} 
                            className="text-white hover:text-blue-400 cursor-pointer"
                          >
                            {isVideoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          </button>
                          <span className="text-[11px] text-slate-300 font-mono">
                            {isVideoPlaying ? '03:12 / 06:45' : '00:00 / ' + (selectedNode.videoDuration || '06:45')}
                          </span>
                        </div>
                        <a
                          href={selectedNode.mediaUrl || 'https://www.youtube.com'}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-blue-300 hover:text-white"
                        >
                          <span>เปิดดูคลิปต้นฉบับ</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>

                    {/* Completion Checklist after Watching */}
                    <div className="p-4 bg-slate-800/80 flex items-center justify-between border-t border-slate-700">
                      <div className="flex items-center gap-2">
                        {videoCompleted ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-400" />
                        )}
                        <span className="text-xs text-slate-200">
                          {videoCompleted 
                            ? 'บันทึกเวลาเรียนวิดีโอสำเร็จ (พร้อมทำแบบประเมินวินิจฉัย)' 
                            : 'ดูคลิปให้จบอย่างน้อย 80% เพื่อยืนยันการเรียนรู้'}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          setVideoCompleted(true);
                          setIsTakingQuiz(true);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        ไปทำแบบทดสอบ ➔
                      </button>
                    </div>
                  </div>
                )}

                {/* ========================================================= */}
                {/* 2. E-BOOK FLIPBOOK RENDERER */}
                {/* ========================================================= */}
                {selectedNode.mediaType === 'ebook' && (
                  <div className="rounded-xl border border-indigo-200 bg-gradient-to-b from-indigo-50/50 to-white p-5 shadow-xs space-y-4">
                    <div className="flex items-center justify-between border-b border-indigo-100 pb-3">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-indigo-700" />
                        <div>
                          <h3 className="text-sm font-bold text-indigo-950">
                            หนังสืออิเล็กทรอนิกส์สองภาษา (Interactive Flipbook)
                          </h3>
                          <span className="text-[11px] text-indigo-700">
                            พัฒนาโดยความร่วมมือครูนราธิวาส & มนร.
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2.5 py-1 rounded bg-indigo-100 text-indigo-900 font-mono">
                          หน้า {ebookPage + 1} / {selectedNode.ebookPages?.length || 1}
                        </span>
                        <a
                          href={selectedNode.mediaUrl || 'https://anyflip.com'}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-semibold"
                        >
                          <span>AnyFlip</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>

                    {/* Book Page Spread */}
                    {selectedNode.ebookPages && selectedNode.ebookPages[ebookPage] ? (
                      <div className="bg-white rounded-xl border border-indigo-100 shadow-sm p-5 space-y-3 min-h-[220px] flex flex-col justify-between">
                        <div>
                          {selectedNode.ebookPages[ebookPage].illustration && (
                            <div className="text-xs font-semibold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 mb-3 inline-block">
                              {selectedNode.ebookPages[ebookPage].illustration}
                            </div>
                          )}
                          <h4 className="text-sm font-bold text-slate-900 mb-2">
                            {selectedNode.ebookPages[ebookPage].title}
                          </h4>

                          {/* Multilingual Content Comparison (Thai | English | Melayu Rumi | Tulisan Jawi) */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs leading-relaxed">
                            <div className="p-3 rounded-lg bg-blue-50/50 border border-blue-100 text-slate-800">
                              <span className="font-bold text-blue-900 block mb-1">🇹🇭 ภาษาไทย:</span>
                              {selectedNode.ebookPages[ebookPage].contentTh}
                            </div>
                            <div className="p-3 rounded-lg bg-indigo-50/50 border border-indigo-100 text-slate-800">
                              <span className="font-bold text-indigo-900 block mb-1">🇬🇧 English:</span>
                              {selectedNode.ebookPages[ebookPage].contentEn || selectedNode.ebookPages[ebookPage].contentTh}
                            </div>
                            <div className="p-3 rounded-lg bg-emerald-50/50 border border-emerald-100 text-slate-800">
                              <span className="font-bold text-emerald-900 block mb-1">🇲🇾 Melayu (Rumi):</span>
                              {selectedNode.ebookPages[ebookPage].contentMsa || 'Kandungan bahasa Melayu sedang dikemas kini.'}
                            </div>
                            <div className="p-3 rounded-lg bg-amber-50/60 border border-amber-200 text-slate-900" dir="rtl">
                              <span className="font-bold text-amber-900 block mb-1 font-sans text-right">✍️ توليسن جاوي (Jawi):</span>
                              <div className="font-serif text-sm leading-loose text-right text-slate-900">
                                {selectedNode.ebookPages[ebookPage].contentJawi || 'کاندوڠن جاوي سدڠ دکمس کيني.'}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Page Turn Buttons */}
                        <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-2">
                          <button
                            disabled={ebookPage === 0}
                            onClick={() => setEbookPage(p => Math.max(0, p - 1))}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                            <span>หน้าก่อนหน้า</span>
                          </button>
                          
                          <div className="flex gap-1.5">
                            {selectedNode.ebookPages.map((_, i) => (
                              <button
                                key={i}
                                onClick={() => setEbookPage(i)}
                                className={`w-2.5 h-2.5 rounded-full transition-all ${
                                  ebookPage === i ? 'bg-indigo-600 w-5' : 'bg-slate-300'
                                }`}
                              />
                            ))}
                          </div>

                          <button
                            disabled={ebookPage >= selectedNode.ebookPages.length - 1}
                            onClick={() => setEbookPage(p => Math.min(selectedNode.ebookPages!.length - 1, p + 1))}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 text-xs font-bold text-indigo-800 hover:bg-indigo-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <span>หน้าถัดไป</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">ไม่มีหน้าเอกสารในเล่มนี้</p>
                    )}
                  </div>
                )}

                {/* ========================================================= */}
                {/* 3. PHYSICAL INVENTION / MAKER QUEST RENDERER */}
                {/* ========================================================= */}
                {selectedNode.mediaType === 'physical_invention' && (
                  <div className="rounded-xl border border-amber-200 bg-gradient-to-b from-amber-50/60 to-white p-5 shadow-xs space-y-4">
                    <div className="flex items-center justify-between border-b border-amber-200 pb-3">
                      <div className="flex items-center gap-2">
                        <Wrench className="w-5 h-5 text-amber-700" />
                        <div>
                          <h3 className="text-sm font-bold text-amber-950">
                            ภารกิจประดิษฐ์และลงมือปฏิบัติจริง (Physical Maker Quest)
                          </h3>
                          <span className="text-[11px] text-amber-800">
                            เน้นการแก้ปัญหาบริบทพื้นที่ สวนยาง / สวนผลไม้ จ.นราธิวาส
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-200 text-amber-900">
                        Maker Hub
                      </span>
                    </div>

                    {/* Materials Checklist */}
                    {selectedNode.inventionGuide && (
                      <div className="space-y-3">
                        <div className="bg-white rounded-xl border border-amber-200 p-4">
                          <h4 className="text-xs font-bold text-slate-800 uppercase mb-2 flex items-center gap-1.5">
                            <Layers className="w-4 h-4 text-amber-600" />
                            <span>1. รายการอุปกรณ์และชิ้นส่วน (Materials Checklist):</span>
                          </h4>
                          <div className="space-y-1.5">
                            {(bilingualLang === 'en' && selectedNode.inventionGuide.materialsEn ? selectedNode.inventionGuide.materialsEn : bilingualLang === 'jawi' && selectedNode.inventionGuide.materialsJawi ? selectedNode.inventionGuide.materialsJawi : selectedNode.inventionGuide.materials).map((item, idx) => {
                              const isChecked = !!checkedMaterials[`${selectedNode.id}-${idx}`];
                              return (
                                <label
                                  key={idx}
                                  onClick={() => handleToggleMaterial(idx)}
                                  className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer hover:text-slate-900 select-none"
                                >
                                  <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                                    isChecked ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white'
                                  }`}>
                                    {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                                  </div>
                                  <span className={isChecked ? 'line-through text-slate-400' : ''}>{item}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>

                        {/* Step by step Assembly */}
                        <div className="bg-white rounded-xl border border-amber-200 p-4">
                          <h4 className="text-xs font-bold text-slate-800 uppercase mb-2 flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-amber-600" />
                            <span>2. ขั้นตอนการประดิษฐ์และทดลอง (Assembly Steps):</span>
                          </h4>
                          <ol className="space-y-1.5 text-xs text-slate-700 list-decimal list-inside leading-relaxed">
                            {(bilingualLang === 'en' && selectedNode.inventionGuide.stepsEn ? selectedNode.inventionGuide.stepsEn : bilingualLang === 'jawi' && selectedNode.inventionGuide.stepsJawi ? selectedNode.inventionGuide.stepsJawi : selectedNode.inventionGuide.steps).map((st, sidx) => (
                              <li key={sidx} className="pl-1">
                                <span>{st}</span>
                              </li>
                            ))}
                          </ol>
                        </div>

                        {/* Artifact Photo Uploader Section */}
                        <div className="bg-gradient-to-r from-amber-100/60 to-orange-100/60 rounded-xl border border-amber-300 p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                              <Camera className="w-4 h-4 text-amber-800" />
                              <span>3. ส่งหลักฐานชิ้นงานสิ่งประดิษฐ์ (Artifact Submission):</span>
                            </h4>
                            <span className="text-[11px] font-bold text-amber-900">
                              รางวัล: {selectedNode.inventionGuide.badgeRewardCode}
                            </span>
                          </div>

                          {submittedArtifacts[selectedNode.id] ? (
                            <div className="bg-white rounded-lg p-3 border border-emerald-200 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800">
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                  ส่งผลงานสิ่งประดิษฐ์เรียบร้อยแล้ว
                                </span>
                                <span className="text-[11px] text-slate-500">
                                  ส่งเมื่อ {submittedArtifacts[selectedNode.id].submittedAt}
                                </span>
                              </div>
                              <p className="text-xs text-slate-700 italic">
                                "{submittedArtifacts[selectedNode.id].description}"
                              </p>
                              <div className="flex items-center gap-3 pt-1">
                                <img
                                  src={submittedArtifacts[selectedNode.id].photoUrl}
                                  alt="Artifact Submission"
                                  className="w-20 h-14 object-cover rounded-md border border-slate-200"
                                />
                                <div className="text-[11px] text-slate-600">
                                  <div>✓ สถานะ: <strong>รอครูตรวจให้คะแนน Rubric</strong></div>
                                  <div className="text-amber-800 font-semibold mt-0.5">🏅 ปลดล็อคเหรียญ Open Badge อัตโนมัติหลังตรวจผ่าน</div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <input
                                type="text"
                                value={artifactCaption}
                                onChange={(e) => setArtifactCaption(e.target.value)}
                                placeholder="พิมพ์อธิบายการทำงานของสิ่งประดิษฐ์ เช่น ผลการวัดความชื้นในดินแปลงสวนลองกอง..."
                                className="w-full text-xs p-2.5 rounded-lg border border-amber-300 bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                              />
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  onClick={handleSimulateArtifactUpload}
                                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
                                >
                                  <Upload className="w-3.5 h-3.5" />
                                  <span>📸 ถ่ายรูป / อัปโหลดภาพสิ่งประดิษฐ์ส่งครู</span>
                                </button>
                                <span className="text-[11px] text-amber-900">
                                  (ระบบรองรับไฟล์ JPG, PNG, MP4 สั้นไม่เกิน 15MB)
                                </span>
                              </div>
                            </div>
                          )}

                          {artifactToast && (
                            <div className="mt-2 text-xs font-bold text-emerald-800 bg-emerald-100 p-2 rounded border border-emerald-300 animate-fade-in">
                              ✓ บันทึกภาพสิ่งประดิษฐ์ส่งเข้ากล่องผลงานของครูเรียบร้อยแล้ว!
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ========================================================= */}
                {/* 4. DEFAULT MICRO-LEARNING UNIT */}
                {/* ========================================================= */}
                {selectedNode.mediaType === 'micro_unit' && (
                  <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-blue-900 font-bold text-sm">
                      <BookOpen className="w-4 h-4 text-blue-600" />
                      <span>บทเรียนกระชับ (Micro-Learning Unit):</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {bilingualLang === 'th'
                        ? 'บทเรียนเน้นทักษะกระชับ ใช้ภาพและการเชื่อมโยงกับบริบทการทำงานจริงในพื้นที่นราธิวาส เพื่อให้ผู้เรียนสามารถนำความรู้ไปประยุกต์ใช้ได้ทันที'
                        : 'Pelajaran padat berasaskan kemahiran kontekstual Narathiwat untuk aplikasi praktikal segera.'}
                    </p>
                    
                    <div className="p-3 bg-white rounded-lg border border-blue-200 text-xs font-mono text-blue-950">
                      💡 สมรรถนะสำคัญ: {selectedNode.title}
                    </div>
                  </div>
                )}

                {/* Offline Cache Notice */}
                <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Offline-Ready:</strong> ข้อมูลบทเรียน โครงงานประดิษฐ์ และ E-Book ของโหนดนี้ถูกบันทึกใน IndexedDB บนเครื่องของโรงเรียนแล้ว นักเรียนเปิดเรียนและส่งงานได้แม้ไม่มีอินเทอร์เน็ต
                  </span>
                </div>
              </div>
            ) : (
              /* 2-Dimensional Diagnostic & Learner Grouping Mode */
              <div className="space-y-5">
                {/* Mode Header Banner */}
                <div className="bg-gradient-to-r from-indigo-900 via-blue-900 to-slate-900 text-white p-4 sm:p-5 rounded-2xl shadow-sm">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
                        2D Adaptive Diagnostic Screening
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                        {selectedGradeBand === 'early_childhood' ? 'ปฐมวัย - ป.2' : selectedGradeBand === 'upper_primary' ? 'ประถมปลาย (ป.4-6)' : 'มัธยมศึกษา (ม.1-3)'}
                      </span>
                    </div>

                    <div className="text-[11px] text-blue-200 flex items-center gap-1.5 font-mono">
                      <Headphones className="w-3.5 h-3.5 text-amber-300" />
                      <span>ตัวช่วยเสียง: ไทย {audioHelpCounts.thai} • มลายูถิ่น {audioHelpCounts.msa}</span>
                    </div>
                  </div>

                  <h3 className="text-base sm:text-lg font-black text-white">
                    แบบประเมินวินิจฉัยแยก 2 มิติ (ภาษาไทย vs สาระวิชาการ)
                  </h3>
                  <p className="text-xs text-blue-200/90 mt-1">
                    ระบบแยกการวัดผลเพื่อไม่ให้เด็กที่ติดกำแพงภาษาไทยถูกตัดสินว่าอ่อนวิชาการ พร้อมจัดกลุ่ม A (พื้นฐาน), B (กำลังพัฒนา), C (ต่อยอด) เพื่อรับคลิปวิดีโอที่ครูสร้างไว้
                  </p>
                </div>

                {/* Diagnostic Question Cards (2 มิติ) */}
                {!diagnosticSubmitted ? (
                  <div className="space-y-4">
                    {activeQuestions.map((q, qIndex) => {
                      const selectedOption = answers2D[q.id];
                      const isThaiDimension = q.skillDimension === 'thai_language';

                      return (
                        <div
                          key={q.id}
                          className="bg-white border-2 border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3"
                        >
                          {/* Question Card Header */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                                  isThaiDimension
                                    ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                    : 'bg-blue-100 text-blue-800 border border-blue-200'
                                }`}
                              >
                                {isThaiDimension ? 'มิติที่ 1: ทักษะภาษาไทย' : 'มิติที่ 2: สาระวิชาการ/คิดคำนวณ'}
                              </span>
                              <span className="text-xs font-semibold text-slate-600">
                                ข้อที่ {qIndex + 1}: {q.skillTitle}
                              </span>
                            </div>

                            {/* Audio Scaffolding Buttons (2 ภาษา) */}
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handlePlayAudioSnippet('th', q)}
                                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-purple-100 text-purple-900 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer border border-slate-200"
                                title="กดฟังเสียงอ่านโจทย์ภาษาไทย"
                              >
                                <Volume2 className="w-3.5 h-3.5 text-purple-600" />
                                <span>ฟังเสียงไทย</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handlePlayAudioSnippet('msa', q)}
                                className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer border border-amber-200"
                                title="กดฟังคำอธิบายภาษามลายูถิ่น"
                              >
                                <Volume2 className="w-3.5 h-3.5 text-amber-600" />
                                <span>ฟังมลายูถิ่น</span>
                              </button>
                            </div>
                          </div>

                          {/* Question Text */}
                          <div className="pt-1">
                            <p 
                              className={`text-sm font-bold text-slate-900 leading-relaxed ${bilingualLang === 'jawi' ? 'font-serif text-base' : ''}`}
                              dir={bilingualLang === 'jawi' ? 'rtl' : 'ltr'}
                            >
                              {bilingualLang === 'en'
                                ? q.questionEn || q.questionTh
                                : bilingualLang === 'jawi'
                                ? q.questionJawi || q.questionMsa || q.questionTh
                                : bilingualLang === 'msa'
                                ? q.questionMsa || q.questionTh
                                : q.questionTh}
                            </p>
                          </div>

                          {/* Options */}
                          <div className="space-y-2 pt-1">
                            {q.options.map((opt, optIdx) => {
                              const isSelected = selectedOption === optIdx;

                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  onClick={() => handleSelectAnswer2D(q.id, optIdx)}
                                  className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center justify-between ${
                                    isSelected
                                      ? 'border-blue-600 bg-blue-50/90 text-blue-950 font-bold shadow-xs'
                                      : 'border-slate-200 hover:border-slate-300 bg-white text-slate-800'
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5">
                                    <span className="w-5 h-5 rounded-full border border-slate-300 flex items-center justify-center text-xs text-slate-500 font-mono">
                                      {String.fromCharCode(65 + optIdx)}
                                    </span>
                                    <span 
                                      className={bilingualLang === 'jawi' ? 'font-serif text-sm' : ''}
                                      dir={bilingualLang === 'jawi' ? 'rtl' : 'ltr'}
                                    >
                                      {bilingualLang === 'en'
                                        ? opt.textEn || opt.text
                                        : bilingualLang === 'jawi'
                                        ? opt.textJawi || opt.text
                                        : bilingualLang === 'msa'
                                        ? opt.textMsa || opt.text
                                        : opt.text}
                                    </span>
                                  </div>

                                  {isSelected && (
                                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 ml-2" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* ========================================================= */
                  /* EVALUATION RESULT & LEARNER GROUPING DASHBOARD */
                  /* ========================================================= */
                  evaluationResult && (
                    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2">
                      {/* Overall Grouping Badge Card */}
                      <div
                        className={`p-5 rounded-2xl border-2 ${
                          (teacherOverriddenGroup || evaluationResult.assignedGroup) === 'group_a'
                            ? 'bg-amber-50/80 border-amber-300 text-amber-950'
                            : (teacherOverriddenGroup || evaluationResult.assignedGroup) === 'group_b'
                            ? 'bg-blue-50/80 border-blue-300 text-blue-950'
                            : 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-black/10">
                          <div>
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white text-xs font-black shadow-xs mb-1">
                              <Award className="w-3.5 h-3.5 text-amber-500" />
                              <span>ผลการจัดกลุ่มผู้เรียน (Learner Grouping Profile)</span>
                            </div>
                            <h4 className="text-xl font-black">
                              {(teacherOverriddenGroup || evaluationResult.assignedGroup) === 'group_a'
                                ? 'กลุ่ม A: ระดับพื้นฐาน (Foundational Scaffolding)'
                                : (teacherOverriddenGroup || evaluationResult.assignedGroup) === 'group_b'
                                ? 'กลุ่ม B: ระดับกำลังพัฒนา (Developing / Transitional)'
                                : 'กลุ่ม C: ระดับต่อยอด (Advanced / Competency Mastery)'}
                            </h4>
                          </div>

                          <div className="text-right">
                            <span className="text-2xl font-black">
                              {evaluationResult.overallScore}%
                            </span>
                            <span className="text-[11px] block opacity-80">คะแนนเฉลี่ยรวม</span>
                          </div>
                        </div>

                        {/* 2-Dimensional Score Breakdown */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
                          <div className="bg-white/80 rounded-xl p-3 border border-black/5 shadow-2xs">
                            <div className="flex justify-between items-center text-xs font-bold text-purple-900 mb-1">
                              <span>มิติที่ 1: ทักษะภาษาไทย</span>
                              <span className="font-mono">{evaluationResult.thaiScore}%</span>
                            </div>
                            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                              <div
                                className="bg-purple-600 h-2 rounded-full"
                                style={{ width: `${evaluationResult.thaiScore}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-slate-500 mt-1 block">
                              {evaluationResult.thaiScore >= 70 ? '✓ ผ่านเกณฑ์จับใจความ' : '⚠ ติดขัดคำศัพท์/ใจความ'}
                            </span>
                          </div>

                          <div className="bg-white/80 rounded-xl p-3 border border-black/5 shadow-2xs">
                            <div className="flex justify-between items-center text-xs font-bold text-blue-900 mb-1">
                              <span>มิติที่ 2: สาระวิชาการ/คิดคำนวณ</span>
                              <span className="font-mono">{evaluationResult.subjectScore}%</span>
                            </div>
                            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${evaluationResult.subjectScore}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-slate-500 mt-1 block">
                              {evaluationResult.subjectScore >= 70 ? '✓ ผ่านเกณฑ์คิดคำนวณ' : '⚠ ติดขัดขั้นตอนแก้ปัญหา'}
                            </span>
                          </div>
                        </div>

                        {/* Pedagogical Indicator Explanation */}
                        <p className="text-xs mt-3 leading-relaxed opacity-90">
                          <strong>คำวินิจฉัยเชิงการสอน:</strong> {evaluationResult.pedagogicalSummary}
                        </p>

                        <div className="mt-2 text-[11px] text-slate-600 flex items-center gap-2">
                          <Headphones className="w-3.5 h-3.5 text-purple-600" />
                          <span>
                            สถิติการเปิดฟังเสียงตัวช่วย: ภาษาไทย {audioHelpCounts.thai} ครั้ง • มลายูถิ่น {audioHelpCounts.msa} ครั้ง (ไม่มีการหักคะแนน)
                          </span>
                        </div>
                      </div>

                      {/* ===================================================== */}
                      {/* RECOMMENDED TARGETED VIDEOS FROM LOCAL TEACHERS */}
                      {/* ===================================================== */}
                      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-slate-100">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <Video className="w-4 h-4 text-rose-600" />
                              <h4 className="font-black text-slate-900 text-sm">
                                คลังวิดีโอที่แนะนำสำหรับกลุ่มของคุณ (Targeted Playlist)
                              </h4>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              สื่อที่ครูแกนนำผลิตไว้เพื่อตอบโจทย์ผู้เรียนกลุ่มนี้โดยตรง
                            </p>
                          </div>

                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800">
                            พบ {evaluationResult.recommendedVideos.length} สื่อการสอน
                          </span>
                        </div>

                        <div className="space-y-3">
                          {evaluationResult.recommendedVideos.map((vdo) => (
                            <div
                              key={vdo.id}
                              className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-400 bg-slate-50/50 hover:bg-blue-50/30 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-mono">
                                    {vdo.duration}
                                  </span>
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                                    {vdo.languageSupport === 'patani_audio'
                                      ? 'เสียงมลายูถิ่น + ไทย'
                                      : vdo.languageSupport === 'bilingual'
                                      ? 'สองภาษา'
                                      : 'ภาษาไทย'}
                                  </span>
                                </div>
                                <h5 className="text-xs sm:text-sm font-bold text-slate-900">
                                  {vdo.title}
                                </h5>
                                <p className="text-[11px] text-slate-500">
                                  ผู้สร้าง: <strong>{vdo.creatorTeacher}</strong> • {vdo.schoolName}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  // Switch to lesson view and load this video
                                  setIsTakingQuiz(false);
                                  setIsVideoPlaying(true);
                                }}
                                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer flex items-center gap-1.5"
                              >
                                <Play className="w-3.5 h-3.5 fill-current" />
                                <span>เปิดดูคลิปนี้</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* ===================================================== */}
                      {/* TEACHER REVIEW & OVERRIDE CONSOLE */}
                      {/* ===================================================== */}
                      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3">
                        <div className="flex items-center gap-2 text-slate-900 font-bold text-xs sm:text-sm">
                          <UserCheck className="w-4 h-4 text-emerald-600" />
                          <span>การตรวจทานและยืนยันผลโดยคุณครู (Teacher Review & Override):</span>
                        </div>
                        <p className="text-xs text-slate-600">
                          ครูสามารถปรับเปลี่ยนกลุ่มตามพฤติกรรมการเรียนจริงในห้องเรียน เพื่อความยืดหยุ่นและเป็นธรรมต่อผู้เรียน:
                        </p>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setTeacherOverriddenGroup('group_a')}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              (teacherOverriddenGroup || evaluationResult.assignedGroup) === 'group_a'
                                ? 'bg-amber-600 text-white shadow-xs'
                                : 'bg-white border border-slate-200 text-slate-700'
                            }`}
                          >
                            กลุ่ม A (พื้นฐาน)
                          </button>

                          <button
                            type="button"
                            onClick={() => setTeacherOverriddenGroup('group_b')}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              (teacherOverriddenGroup || evaluationResult.assignedGroup) === 'group_b'
                                ? 'bg-blue-600 text-white shadow-xs'
                                : 'bg-white border border-slate-200 text-slate-700'
                            }`}
                          >
                            กลุ่ม B (กำลังพัฒนา)
                          </button>

                          <button
                            type="button"
                            onClick={() => setTeacherOverriddenGroup('group_c')}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              (teacherOverriddenGroup || evaluationResult.assignedGroup) === 'group_c'
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-white border border-slate-200 text-slate-700'
                            }`}
                          >
                            กลุ่ม C (ต่อยอด)
                          </button>
                        </div>

                        <div className="pt-2">
                          <input
                            type="text"
                            value={teacherNotes}
                            onChange={(e) => setTeacherNotes(e.target.value)}
                            placeholder="บันทึกข้อสังเกตของครู เช่น เด็กเข้าใจภาษาพูด แต่ต้องการเวลาในการอ่านตัวหนังสือ..."
                            className="w-full text-xs p-2.5 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <button
                            type="button"
                            onClick={() => setTeacherConfirmed(true)}
                            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>{teacherConfirmed ? '✓ บันทึกการยืนยันเรียบร้อย' : 'ยืนยันผลการประเมินนี้'}</span>
                          </button>

                          {teacherConfirmed && (
                            <span className="text-xs text-emerald-700 font-bold animate-fade-in">
                              ✓ ครูผู้สอนรับรองผลการจัดกลุ่มเรียบร้อยแล้ว
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                )}
              </div>
            )}
          </div>

          {/* Action Buttons at Footer */}
          <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
            {!isTakingQuiz ? (
              <button
                onClick={() => setIsTakingQuiz(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-sm transition-all cursor-pointer"
              >
                <span>เริ่มทำแบบประเมินวินิจฉัย 2 มิติ (Start Diagnostic Test)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : !diagnosticSubmitted ? (
              <div className="flex items-center gap-3 w-full justify-between">
                <button
                  onClick={() => setIsTakingQuiz(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-sm font-semibold cursor-pointer"
                >
                  กลับไปดูบทเรียน
                </button>
                <button
                  onClick={handleSubmit2DDiagnostic}
                  disabled={Object.keys(answers2D).length < activeQuestions.length}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-sm shadow-sm cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>ประมวลผลการคัดกรอง 2 มิติและจัดกลุ่ม</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between w-full">
                <button
                  onClick={handleResetDiagnostic}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>ประเมินใหม่อีกครั้ง</span>
                </button>
                <button
                  onClick={() => {
                    handleResetDiagnostic();
                    setIsTakingQuiz(false);
                    const currentIndex = competencies.findIndex(c => c.id === selectedNode.id);
                    const nextNode = competencies[(currentIndex + 1) % competencies.length];
                    handleSelectNode(nextNode);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                >
                  <span>ไปโหนดสมรรถนะถัดไป</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* MODAL: ครูขึ้นทะเบียนสื่อใหม่ (เตรียมพร้อมสำหรับงานอบรม 21 ต.ค.) */}
      {/* ================================================================= */}
      {isMediaUploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95">
            <button
              onClick={() => setIsMediaUploadModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-2">
              <PlusCircle className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-black text-slate-900">
                ขึ้นทะเบียนสื่อการสอนใหม่ (EDU Sandbox Content Hub)
              </h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              สำหรับครูผู้เข้าร่วมอบรมวันที่ 21 ต.ค. นำลิงก์วิดีโอ (YouTube / Canva / Drive) มาใส่ในระบบเพื่อกระจายสู่เด็กนักเรียน
            </p>

            <form onSubmit={handleRegisterNewMedia} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">ชื่อคลิปวิดีโอ / หัวข้อบทเรียน:</label>
                <input
                  type="text"
                  required
                  value={newMediaTitle}
                  onChange={(e) => setNewMediaTitle(e.target.value)}
                  placeholder="เช่น คลิปถอดรหัสโจทย์สวนยางพารา 3 นาที"
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">ชื่อครูผู้สร้าง:</label>
                  <input
                    type="text"
                    required
                    value={newMediaTeacher}
                    onChange={(e) => setNewMediaTeacher(e.target.value)}
                    placeholder="เช่น คุณครูอาอีซะฮ์ ดาโอ๊ะ"
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">โรงเรียน:</label>
                  <input
                    type="text"
                    required
                    value={newMediaSchool}
                    onChange={(e) => setNewMediaSchool(e.target.value)}
                    placeholder="เช่น รร.อัตตัรกียะห์อิสลามียะห์"
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">ระดับช่วงชั้น:</label>
                  <select
                    value={newMediaGradeBand}
                    onChange={(e) => setNewMediaGradeBand(e.target.value as GradeBand)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                  >
                    <option value="early_childhood">ปฐมวัย - ป.2</option>
                    <option value="upper_primary">ประถมปลาย (ป.4 - ป.6)</option>
                    <option value="secondary">มัธยมศึกษา (ม.1 - ม.3)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">จัดเข้ากลุ่มเป้าหมาย:</label>
                  <select
                    value={newMediaGroup}
                    onChange={(e) => setNewMediaGroup(e.target.value as LearnerGroupLevel)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                  >
                    <option value="group_a">กลุ่ม A (พื้นฐาน / ช่วยคำศัพท์)</option>
                    <option value="group_b">กลุ่ม B (กำลังพัฒนา / แก้โจทย์)</option>
                    <option value="group_c">กลุ่ม C (ต่อยอด / โครงงาน)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">ลิงก์ URL สื่อ (YouTube / Canva / Drive):</label>
                  <input
                    type="url"
                    required
                    value={newMediaUrl}
                    onChange={(e) => setNewMediaUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">ความยาวคลิป (เช่น 04:30 นาที):</label>
                  <input
                    type="text"
                    value={newMediaDuration}
                    onChange={(e) => setNewMediaDuration(e.target.value)}
                    placeholder="04:30 นาที"
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">ทักษะสำคัญที่สอน (ใช้ยื่น ว.PA):</label>
                <input
                  type="text"
                  value={newMediaSkill}
                  onChange={(e) => setNewMediaSkill(e.target.value)}
                  placeholder="เช่น การถอดรหัสคำสำคัญในโจทย์ปัญหาคณิตศาสตร์"
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsMediaUploadModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-xs cursor-pointer"
                >
                  บันทึกสื่อขึ้นระบบ EDU Sandbox
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

