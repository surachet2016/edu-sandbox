export type UserRole = 'student' | 'teacher' | 'school_admin' | 'policy_maker';

export interface OfficerUser {
  id: string;
  name: string;
  username: string;
  role: 'research_lead' | 'school_director' | 'coordinator_teacher' | 'area_supervisor' | 'system_admin';
  roleTitle: string;
  organization: string;
  schoolName?: string;
  email: string;
  avatarUrl?: string;
}

export interface School {
  id: string;
  code: string;
  name: string;
  province: string;
  district: string;
  isCoreSchool: boolean;
  studentCount: number;
  dropoutRiskRate: number; // percentage
  masteryAvg: number; // percentage
  lat: number;
  lng: number;
  status?: 'active' | 'disabled';
  affiliation?: string;
  directorName?: string;
  coordinatorName?: string;
  levels?: string;
  innovationFocus?: string;
}

export interface CompetencyNode {
  id: string;
  code: string;
  title: string;
  titleMsa?: string; // Melayu translation
  category: 'academic' | 'vocational' | 'life_skill' | 'local_culture';
  gradeLevel: number;
  description: string;
  prerequisites: string[];
  status: 'locked' | 'available' | 'in_progress' | 'mastered' | 'remedial';
  masteryScore?: number;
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

