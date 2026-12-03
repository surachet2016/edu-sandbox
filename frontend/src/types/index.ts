export type UserRole = 'student' | 'teacher' | 'school_admin' | 'policy_maker';

export interface OfficerUser {
  id: string;
  name: string;
  username: string;
  role: 'research_lead' | 'school_director' | 'coordinator_teacher' | 'area_supervisor' | 'system_admin';
  roleTitle: string;
  organization: string;
  schoolName?: string;
  affiliationGroup?: 'spm' | 'spp' | 'opec' | 'research';
  email: string;
  avatarUrl?: string;
}

export interface School {
  id: string;
  code: string;
  name: string;
  province: string;
  district: string;
  subdistrict?: string;
  isCoreSchool: boolean;
  studentCount: number;
  dropoutRiskRate: number; // percentage
  masteryAvg: number; // percentage
  lat: number;
  lng: number;
  status?: 'active' | 'disabled' | 'withdrawn';
  affiliation?: string;
  directorName?: string;
  coordinatorName?: string;
  levels?: string;
  innovationFocus?: string;
  pilotYear?: string;
  curriculumModel?: string;
  nameJawi?: string;
}

export type SupportedLanguage = 'th' | 'en' | 'msa' | 'jawi';

export type GradeBand = 'early_childhood' | 'upper_primary' | 'secondary';

export type LearnerGroupLevel = 'group_a' | 'group_b' | 'group_c';

export interface DiagnosticQuestion {
  id: string;
  nodeId: string;
  gradeBand: GradeBand;
  skillDimension: 'thai_language' | 'subject_content';
  skillTag: string;
  skillTitle: string;
  questionTh: string;
  questionEn?: string;
  questionMsa?: string;
  questionJawi?: string;
  audioThTranscript?: string;
  audioMsaTranscript?: string; // คำอธิบายภาษามลายูถิ่น
  options: {
    text: string;
    textEn?: string;
    textMsa?: string;
    textJawi?: string;
    isCorrect: boolean;
  }[];
  explanationTh: string;
  explanationEn?: string;
  explanationMsa?: string;
  explanationJawi?: string;
}

export interface TargetedVideoResource {
  id: string;
  title: string;
  creatorTeacher: string;
  schoolName: string;
  gradeBand: GradeBand;
  targetGroup: LearnerGroupLevel;
  videoUrl: string;
  duration: string;
  focusSkill: string;
  languageSupport: 'th' | 'bilingual' | 'patani_audio';
  thumbnailDesc?: string;
}

export interface DiagnosticAssessmentSession {
  studentId: string;
  gradeBand: GradeBand;
  thaiScore: number;
  subjectScore: number;
  overallScore: number;
  assignedGroup: LearnerGroupLevel;
  groupTitle: string;
  pedagogicalSummary: string;
  helpAssistanceUsed: {
    thaiAudioClicks: number;
    msaAudioClicks: number;
  };
  recommendedVideos: TargetedVideoResource[];
  evaluatedAt: string;
  teacherConfirmed?: boolean;
  teacherNotes?: string;
}

export interface CompetencyNode {
  id: string;
  code: string;
  title: string;
  titleEn?: string; // English translation
  titleMsa?: string; // Melayu translation (Rumi)
  titleJawi?: string; // Melayu translation (Tulisan Jawi)
  category: 'academic' | 'vocational' | 'life_skill' | 'local_culture';
  gradeLevel: number;
  description: string;
  descriptionEn?: string;
  descriptionMsa?: string;
  descriptionJawi?: string;
  prerequisites: string[];
  status: 'locked' | 'available' | 'in_progress' | 'mastered' | 'remedial';
  masteryScore?: number;
  mediaType?: 'micro_unit' | 'video' | 'ebook' | 'physical_invention';
  mediaUrl?: string;
  videoDuration?: string;
  ebookPages?: {
    pageNumber: number;
    title: string;
    titleEn?: string;
    titleMsa?: string;
    titleJawi?: string;
    contentTh: string;
    contentEn?: string;
    contentMsa?: string;
    contentJawi?: string;
    illustration?: string;
  }[];
  inventionGuide?: {
    materials: string[];
    materialsEn?: string[];
    materialsJawi?: string[];
    steps: string[];
    stepsEn?: string[];
    stepsJawi?: string[];
    samplePhoto?: string;
    badgeRewardCode?: string;
  };
  submittedArtifact?: {
    photoUrl?: string;
    description?: string;
    submittedAt?: string;
  };
}

export interface StudentRiskProfile {
  id: string;
  studentNameMasked: string; // PDPA pseudonymized
  studentCode: string;
  schoolName: string;
  province: string;
  attendanceRate: number;
  povertyScore: number; // 0 - 100
  distanceKm: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  riskFactors: string[];
  interventionStatus: 'pending' | 'in_action' | 'resolved';
  assignedAgency: string;
}

export interface EcoBadge {
  id: string;
  code: string;
  name: string;
  category: 'local_wisdom' | 'digital_maker' | 'multicultural_living' | 'vocational_craft';
  issuer: string;
  criteria: string;
  icon: string;
  color: string;
  earnedCount: number;
}

export interface CommunityMentor {
  id: string;
  name: string;
  expertise: string;
  community: string;
  province: string;
  contactable: boolean;
  activeProjects: number;
}

export interface SharedResource {
  id: string;
  title: string;
  type: 'teacher' | 'lab' | 'mobile_van' | 'kit';
  ownerSchool: string;
  description: string;
  availabilityDays: string[];
  status: 'available' | 'booked' | 'maintenance';
}

export interface SandboxMeasure {
  id: string;
  code: string;
  title: string;
  targetIssue: string;
  regulationWaived: string;
  hypothesis: string;
  status: 'active_pilot' | 'evaluating' | 'ready_for_policy';
  pilotSchoolsCount: number;
  treatmentPerformance: number;
  controlPerformance: number;
  dropoutReductionPct: number;
}

export interface LifePathwayStudent {
  id: string;
  studentCode: string;
  nameMasked: string;
  schoolName: string;
  district: string;
  grade: string;
  preScore: number;
  postScore: number;
  competencies4D: {
    academic: number;
    vocational: number;
    lifeSkill: number;
    bilingual: number;
  };
  hopeIndex: number; // 0 - 100
  careerGoal: string;
  hasPathwayPlan: boolean;
  communityProjectTitle: string;
  status: 'active' | 'graduated' | 'monitored';
}

export interface CommunityLearningSpace {
  id: string;
  code: string;
  title: string;
  dimension: 'local_craft' | 'history' | 'natural_peat_swamp' | 'bilingual' | 'marine_fishery' | 'science_hub';
  district: string;
  locationDescription: string;
  lat: number;
  lng: number;
  mentorName: string;
  keyArtifacts: string[];
  curriculumLinks: string[];
  annualStudentVisitors: number;
  schoolPartnerCount: number;
  status: 'verified' | 'in_development';
}

export interface EcosystemDimensionMetric {
  dimensionNumber: number;
  name: string;
  nameEn: string;
  score: number; // 0 - 100
  status: 'healthy' | 'moderate' | 'critical';
  keyIssues: string[];
  policyActionNeeded: string;
}

export interface DSSPolicyScenario {
  id: string;
  title: string;
  targetPillar: string;
  budgetMln: number;
  expectedDropoutReductionPct: number;
  expectedCompetencyGainPct: number;
  affectedStudentsCount: number;
  recommendationScore: number;
  pros: string[];
  risks: string[];
}

export interface RagDocument {
  id: string;
  schoolId: string; // school.id or 'shared'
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

export interface RagCitation {
  docId: string;
  title: string;
  scope: 'school_private' | 'shared_province' | 'live_metrics';
  excerpt: string;
  score: number;
}

export interface RagChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: RagCitation[];
  isolatedScopeLabel: string;
  piiMaskedNotice?: string;
  providerBadge?: string;
}

