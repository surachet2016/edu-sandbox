import React, { useState } from 'react';
import type { CompetencyNode } from '../types';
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
  Layers
} from 'lucide-react';

interface Props {
  competencies: CompetencyNode[];
  onUpdateCompetency: (nodeId: string, score: number, status: CompetencyNode['status']) => void;
  isOnline: boolean;
  addOfflineLog: (action: string) => void;
}

export const AdaptiveLearningView: React.FC<Props> = ({
  competencies,
  onUpdateCompetency,
  isOnline,
  addOfflineLog,
}) => {
  const [selectedNode, setSelectedNode] = useState<CompetencyNode>(competencies[1]);
  const [bilingualLang, setBilingualLang] = useState<'th' | 'msa'>('th');
  const [isTakingQuiz, setIsTakingQuiz] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);

  // Sample Quiz for Node-2 (สมการเชิงเส้นและผลผลิตชุมชน)
  const sampleQuiz = {
    questionTh: 'สวนยางพาราของชุมชนผลิตน้ำยางได้วันละ x กิโลกรัม หากขายได้กิโลกรัมละ 60 บาท และมีต้นทุนคงที่วันละ 300 บาท ถ้าต้องการกำไรสุทธิ 1,500 บาทต่อวัน จะต้องผลิตน้ำยางวันละกี่กิโลกรัม? (60x - 300 = 1500)',
    questionMsa: 'Kebun getah komuniti menghasilkan x kg getah beku sehari. Jika harga jualan 60 Baht/kg dan kos tetap 300 Baht/hari, berapakah kg getah diperlukan untuk untung bersih 1,500 Baht sehari?',
    options: [
      { text: '25 กิโลกรัม (Kilogram)', isCorrect: false },
      { text: '30 กิโลกรัม (Kilogram) [คำตอบถูกต้อง]', isCorrect: true },
      { text: '35 กิโลกรัม (Kilogram)', isCorrect: false },
      { text: '40 กิโลกรัม (Kilogram)', isCorrect: false },
    ],
    explanationTh: 'วิธีทำ: 60x - 300 = 1,500 ➔ 60x = 1,800 ➔ x = 30 กิโลกรัม',
    explanationMsa: 'Penyelesaian: 60x - 300 = 1,500 ➔ 60x = 1,800 ➔ x = 30 kg',
  };

  const handleSimulateAudio = () => {
    setAudioPlaying(true);
    setTimeout(() => {
      setAudioPlaying(false);
    }, 2000);
  };

  const handleSubmitQuiz = () => {
    if (quizAnswer === null) return;
    setQuizSubmitted(true);
    const isCorrect = sampleQuiz.options[quizAnswer].isCorrect;
    const score = isCorrect ? 95 : 55;
    const newStatus = isCorrect ? 'mastered' : 'remedial';

    onUpdateCompetency(selectedNode.id, score, newStatus);

    if (!isOnline) {
      addOfflineLog(`ทำแบบประเมินสมรรถนะ ${selectedNode.code} ได้คะแนน ${score}% (ออฟไลน์แคช)`);
    }
  };

  const handleResetQuiz = () => {
    setQuizAnswer(null);
    setQuizSubmitted(false);
    setIsTakingQuiz(false);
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
              Adaptive Learning & Competency Graph
            </h1>
            <p className="text-blue-200/90 text-sm mt-1 max-w-2xl">
              ระบบวินิจฉัยและแนะนำเส้นทางการเรียนรู้แบบรายบุคคล (DAG Knowledge Graph) ปรับความยากอัตโนมัติ 
              พร้อมคลังสื่อพหุภาษา (ไทย - มลายูถิ่น) และระบบแคชออฟไลน์ในโรงเรียนแกนนำ
            </p>
          </div>

          {/* Bilingual Switcher */}
          <div className="flex items-center bg-white/10 backdrop-blur-md rounded-xl p-1 border border-white/20">
            <button
              onClick={() => setBilingualLang('th')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                bilingualLang === 'th' ? 'bg-white text-blue-900 shadow-sm' : 'text-blue-100 hover:text-white'
              }`}
            >
              🇹🇭 ภาษาไทย (TH)
            </button>
            <button
              onClick={() => setBilingualLang('msa')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                bilingualLang === 'msa' ? 'bg-white text-blue-900 shadow-sm' : 'text-blue-100 hover:text-white'
              }`}
            >
              🇲🇾 มลายูถิ่น (Melayu)
            </button>
          </div>
        </div>
      </div>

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
              Core Curriculum Map
            </span>
          </div>

          <p className="text-xs text-slate-500 mb-4">
            คลิกที่โหนดเพื่อตรวจดูเนื้อหา หรือทำแบบประเมินวินิจฉัยเพื่อปลดล็อคกิ่งถัดไป
          </p>

          {/* Nodes List */}
          <div className="space-y-3 flex-1">
            {competencies.map((node) => {
              const isSelected = selectedNode.id === node.id;
              const isRemedial = node.id.includes('rem');

              return (
                <div
                  key={node.id}
                  onClick={() => {
                    setSelectedNode(node);
                    setIsTakingQuiz(false);
                    setQuizSubmitted(false);
                  }}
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
                        <span className="text-xs font-mono font-bold text-slate-500 block">
                          {node.code}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900">
                          {bilingualLang === 'msa' && node.titleMsa ? node.titleMsa : node.title}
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

        {/* Right Column: Interactive Learning & Diagnostic Assessment (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            {/* Header of Selected Node */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  {selectedNode.category} • Grade {selectedNode.gradeLevel}
                </span>
                <h2 className="text-xl font-black text-slate-900 mt-1">
                  {bilingualLang === 'msa' && selectedNode.titleMsa
                    ? selectedNode.titleMsa
                    : selectedNode.title}
                </h2>
              </div>

              {/* Audio Narration Button */}
              <button
                onClick={handleSimulateAudio}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                  audioPlaying
                    ? 'bg-purple-100 border-purple-300 text-purple-700 animate-pulse'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <Volume2 className="w-4 h-4 text-purple-600" />
                <span>{audioPlaying ? 'กำลังอ่านออกเสียง...' : 'ฟังเสียงบรรยาย (Audio)'}</span>
              </button>
            </div>

            {/* Content Body */}
            {!isTakingQuiz ? (
              <div className="space-y-4">
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                  <h4 className="text-xs font-bold text-slate-700 uppercase mb-1">คำอธิบายสมรรถนะ:</h4>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {selectedNode.description}
                  </p>
                </div>

                {/* Micro-learning Material Sample */}
                <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-blue-900 font-bold text-sm">
                    <BookOpen className="w-4 h-4 text-blue-600" />
                    <span>บทเรียนกระชับ (Micro-Learning Unit):</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {bilingualLang === 'th'
                      ? 'สมการเชิงเส้นตัวแปรเดียว คือรูปแบบความสัมพันธ์ ax + b = c ซึ่งในชีวิตจริงเราสามารถนำไปใช้คำนวณผลกำไรของสวนยาง การค้าขายในตลาดนัด หรือการจัดสรรงบประมาณครัวเรือน'
                      : 'Persamaan linear satu pembolehubah adalah ax + b = c yang boleh digunakan untuk mengira keuntungan kebun getah atau belanjawan keluarga.'}
                  </p>
                  
                  <div className="p-3 bg-white rounded-lg border border-blue-200 text-xs font-mono text-blue-950">
                    สมการตัวอย่าง: 60x - 300 = 1,500 (หารายได้สุทธิจากผลผลิตน้ำยางพารา)
                  </div>
                </div>

                {/* Offline Cache Notice */}
                <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Offline-Ready:</strong> เนื้อหาและแบบฝึกหัดของหน่วยนี้ถูกบันทึกใน IndexedDB ของเครื่องแล้ว นักเรียนสามารถเปิดเรียนได้แม้เน็ตตัด
                  </span>
                </div>
              </div>
            ) : (
              /* Diagnostic Quiz Mode */
              <div className="space-y-4">
                <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-indigo-800 uppercase tracking-wide">
                      แบบประเมินวินิจฉัยความพร้อม (Formative Diagnostic)
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-200 text-indigo-900">
                      IRT Adaptive
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {bilingualLang === 'msa' ? sampleQuiz.questionMsa : sampleQuiz.questionTh}
                  </p>
                </div>

                {/* Quiz Options */}
                <div className="space-y-2">
                  {sampleQuiz.options.map((opt, idx) => (
                    <button
                      key={idx}
                      disabled={quizSubmitted}
                      onClick={() => setQuizAnswer(idx)}
                      className={`w-full text-left p-3 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                        quizAnswer === idx
                          ? 'border-blue-600 bg-blue-50/80 text-blue-900 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300 bg-white text-slate-800'
                      } ${quizSubmitted && opt.isCorrect ? 'border-emerald-500 bg-emerald-50 text-emerald-900' : ''}`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{opt.text}</span>
                        {quizSubmitted && opt.isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Quiz Feedback when submitted */}
                {quizSubmitted && (
                  <div
                    className={`p-4 rounded-xl border ${
                      sampleQuiz.options[quizAnswer!].isCorrect
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold text-sm mb-1">
                      {sampleQuiz.options[quizAnswer!].isCorrect ? (
                        <>
                          <Award className="w-5 h-5 text-emerald-600" />
                          <span>ยินดีด้วย! คุณผ่านเกณฑ์สมรรถนะ (Mastered)</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-5 h-5 text-amber-600" />
                          <span>คะแนนไม่ถึงเกณฑ์ ระบบแนะนำโหนดซ่อมเสริม (Remedial Branch)</span>
                        </>
                      )}
                    </div>
                    <p className="text-xs mt-1">
                      {bilingualLang === 'msa' ? sampleQuiz.explanationMsa : sampleQuiz.explanationTh}
                    </p>
                  </div>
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
                <span>เริ่มทำแบบประเมินวินิจฉัย (Start Diagnostic Test)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : !quizSubmitted ? (
              <div className="flex items-center gap-3 w-full justify-end">
                <button
                  onClick={handleResetQuiz}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-sm font-semibold cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleSubmitQuiz}
                  disabled={quizAnswer === null}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-sm shadow-sm cursor-pointer"
                >
                  <span>ส่งคำตอบประเมินผล</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between w-full">
                <button
                  onClick={handleResetQuiz}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>ลองทำแบบทดสอบอีกครั้ง</span>
                </button>
                <button
                  onClick={() => {
                    handleResetQuiz();
                    // Select next node
                    const next = competencies.find(c => c.id === 'node-3') || competencies[0];
                    setSelectedNode(next);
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
    </div>
  );
};
