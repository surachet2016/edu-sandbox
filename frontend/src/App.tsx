import { useState } from 'react';
import type { UserRole, CompetencyNode, OfficerUser, SupportedLanguage } from './types';
import { 
  initialSchools, 
  initialCompetencies, 
  initialStudentRisks, 
  initialBadges, 
  initialMentors, 
  initialResources, 
  initialSandboxMeasures 
} from './mock/data';
import { 
  initial12Dimensions, 
  initialCohortStudents, 
  initialLearningSpaces, 
  initialDSSScenarios 
} from './mock/ecosystemData';
import { Navbar } from './components/Navbar';
import { AdaptiveLearningView } from './components/AdaptiveLearningView';
import { SpatialDashboardView } from './components/SpatialDashboardView';
import { EcoLearningView } from './components/EcoLearningView';
import { SystemicInnovationView } from './components/SystemicInnovationView';
import { PolicySandboxView } from './components/PolicySandboxView';
import { ExecutiveDSSView } from './components/ExecutiveDSSView';
import { AdminManagementView } from './components/AdminManagementView';
import { OfficerDataEntryView } from './components/OfficerDataEntryView';
import { SchoolRagChatView } from './components/SchoolRagChatView';
import { OfficerLoginModal } from './components/OfficerLoginModal';
import { UserManualModal } from './components/UserManualModal';
import { ShieldCheck } from 'lucide-react';

export function App() {
  const [activeTab, setActiveTab] = useState<string>('adaptive');
  const [role, setRole] = useState<UserRole>('teacher');
  const [currentLang, setCurrentLang] = useState<SupportedLanguage>('th');
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [offlineLogs, setOfflineLogs] = useState<string[]>([]);
  const [syncToast, setSyncToast] = useState<string | null>(null);

  // Officer Authentication State
  const [currentOfficer, setCurrentOfficer] = useState<OfficerUser | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  // User Manual Modal State
  const [isManualModalOpen, setIsManualModalOpen] = useState<boolean>(false);

  // States for the 5 outputs
  const [schools, setSchools] = useState(initialSchools);
  const [competencies, setCompetencies] = useState(initialCompetencies);
  const [studentRisks, setStudentRisks] = useState(initialStudentRisks);
  const [badges, setBadges] = useState(initialBadges);
  const [mentors] = useState(initialMentors);
  const [resources, setResources] = useState(initialResources);
  const [measures, setMeasures] = useState(initialSandboxMeasures);

  // States for 12 Dimensions & Executive DSS
  const [dimensions] = useState(initial12Dimensions);
  const [cohortStudents, setCohortStudents] = useState(initialCohortStudents);
  const [learningSpaces, setLearningSpaces] = useState(initialLearningSpaces);
  const [dssScenarios] = useState(initialDSSScenarios);

  // Output 1 handler: update competency node score & status
  const handleUpdateCompetency = (nodeId: string, score: number, status: CompetencyNode['status']) => {
    setCompetencies((prev) =>
      prev.map((c) => {
        if (c.id === nodeId) {
          return { ...c, masteryScore: score, status };
        }
        if (nodeId === 'node-2' && status === 'mastered' && c.id === 'node-4') {
          return { ...c, status: 'available' };
        }
        return c;
      })
    );
  };

  // Output 2 handler: dispatch intervention for student
  const handleInterveneStudent = (studentId: string) => {
    setStudentRisks((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, interventionStatus: 'in_action' } : s))
    );
    setSyncToast('ส่งต่อข้อมูลเคสนักเรียนกลุ่มเปราะบางให้หน่วยงานท้องถิ่นเรียบร้อยแล้ว');
    setTimeout(() => setSyncToast(null), 3000);
  };

  // Output 3 handler: claim eco-badge
  const handleClaimBadge = (badgeId: string) => {
    setBadges((prev) =>
      prev.map((b) => (b.id === badgeId ? { ...b, earnedCount: b.earnedCount + 1 } : b))
    );
    setSyncToast('ออกเหรียญสมรรถนะดิจิทัล (Open Badge 3.0) สำเร็จ!');
    setTimeout(() => setSyncToast(null), 3000);
  };

  // Output 4 handler: book shared resource
  const handleBookResource = (resourceId: string) => {
    setResources((prev) =>
      prev.map((r) => (r.id === resourceId ? { ...r, status: 'booked' } : r))
    );
    setSyncToast('บันทึกการจองใช้ทรัพยากรร่วมข้ามโรงเรียนเรียบร้อย');
    setTimeout(() => setSyncToast(null), 3000);
  };

  // Offline handler
  const addOfflineLog = (action: string) => {
    setOfflineLogs((prev) => [...prev, action]);
  };

  const syncOfflineData = () => {
    const count = offlineLogs.length;
    setOfflineLogs([]);
    setSyncToast(`ซิงค์ข้อมูลผลการเรียนรู้ ${count} รายการจากเครื่องออฟไลน์ขึ้นระบบคลาวด์สำเร็จ!`);
    setTimeout(() => setSyncToast(null), 3500);
  };

  const handleLoginOfficer = (officer: OfficerUser) => {
    setCurrentOfficer(officer);
    setSyncToast(`ยินดีต้อนรับ: ${officer.name} (${officer.roleTitle})`);
    setTimeout(() => setSyncToast(null), 3500);
  };

  const handleLogoutOfficer = () => {
    setCurrentOfficer(null);
    setSyncToast('ออกจากระบบเจ้าหน้าที่เรียบร้อยแล้ว');
    setTimeout(() => setSyncToast(null), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        role={role}
        setRole={setRole}
        isOnline={isOnline}
        setIsOnline={setIsOnline}
        offlineQueueCount={offlineLogs.length}
        syncOfflineData={syncOfflineData}
        currentOfficer={currentOfficer}
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
        onLogout={handleLogoutOfficer}
        onOpenManualModal={() => setIsManualModalOpen(true)}
        currentLang={currentLang}
        onLanguageChange={setCurrentLang}
      />

      {/* Officer Login Modal */}
      <OfficerLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLogin={handleLoginOfficer}
      />

      {/* User Manual Modal */}
      <UserManualModal
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        onSelectTab={(tabId) => setActiveTab(tabId)}
        onSwitchRole={(newRole) => setRole(newRole)}
      />

      {/* Sync Toast Notification */}
      {syncToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center gap-2 text-xs font-semibold animate-in fade-in slide-in-from-bottom-3">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{syncToast}</span>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Active Tab View Rendering */}
        {activeTab === 'adaptive' && (
          <AdaptiveLearningView
            competencies={competencies}
            onUpdateCompetency={handleUpdateCompetency}
            isOnline={isOnline}
            addOfflineLog={addOfflineLog}
            currentLang={currentLang}
            onLanguageChange={setCurrentLang}
          />
        )}

        {activeTab === 'dashboard' && (
          <SpatialDashboardView
            schools={schools}
            studentRisks={studentRisks}
            onInterveneStudent={handleInterveneStudent}
            currentOfficer={currentOfficer}
          />
        )}

        {activeTab === 'eco' && (
          <EcoLearningView
            badges={badges}
            mentors={mentors}
            onClaimBadge={handleClaimBadge}
          />
        )}

        {activeTab === 'systemic' && (
          <SystemicInnovationView
            resources={resources}
            onBookResource={handleBookResource}
          />
        )}

        {activeTab === 'sandbox' && (
          <PolicySandboxView measures={measures} />
        )}

        {activeTab === 'dss' && (
          <ExecutiveDSSView
            dimensions={dimensions}
            cohortStudents={cohortStudents}
            learningSpaces={learningSpaces}
            dssScenarios={dssScenarios}
            schools={schools}
            studentRisks={studentRisks}
            currentOfficer={currentOfficer}
          />
        )}

        {activeTab === 'rag' && (
          <SchoolRagChatView
            schools={schools}
            studentRisks={studentRisks}
            cohortStudents={cohortStudents}
            resources={resources}
            currentOfficer={currentOfficer}
            onOpenLoginModal={() => setIsLoginModalOpen(true)}
            currentLang={currentLang}
          />
        )}

        {activeTab === 'entry' && (
          <OfficerDataEntryView
            currentOfficer={currentOfficer}
            onOpenLoginModal={() => setIsLoginModalOpen(true)}
            onLogout={handleLogoutOfficer}
            schools={schools}
            setSchools={setSchools}
            studentRisks={studentRisks}
            setStudentRisks={setStudentRisks}
            resources={resources}
            setResources={setResources}
            badges={badges}
            setBadges={setBadges}
            cohortStudents={cohortStudents}
            setCohortStudents={setCohortStudents}
            learningSpaces={learningSpaces}
            setLearningSpaces={setLearningSpaces}
          />
        )}

        {activeTab === 'admin' && (
          <AdminManagementView
            schools={schools}
            setSchools={setSchools}
            competencies={competencies}
            setCompetencies={setCompetencies}
            badges={badges}
            setBadges={setBadges}
            resources={resources}
            setResources={setResources}
            measures={measures}
            setMeasures={setMeasures}
            studentRisks={studentRisks}
            setStudentRisks={setStudentRisks}
          />
        )}
      </main>

      {/* Project Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-800">EDU-Sandbox Platform</span>
            <span>•</span>
            <span>จังหวัดนราธิวาส (พื้นที่นวัตกรรมการศึกษา • {schools.length} โรงเรียนนำร่อง)</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsManualModalOpen(true)}
              className="text-blue-600 hover:text-blue-800 font-semibold cursor-pointer flex items-center gap-1"
            >
              📖 คู่มือการใช้งานระบบ
            </button>
            <span className="inline-flex items-center gap-1 text-slate-600">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              มาตรฐานความปลอดภัย PDPA
            </span>
            <span>PostgreSQL 16 + PostGIS + Hono Edge API</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
