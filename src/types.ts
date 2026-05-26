/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface WellbeingIndicators {
  emotionalRegulation: number; // 1 to 5
  confidence: number;          // 1 to 5
  peerRelationships: number;   // 1 to 5
  classroomEngagement: number; // 1 to 5
  belonging: number;           // 1 to 5
}

export interface LearningEvidence {
  id: string;
  type: 'Quiz' | 'Anecdotal' | 'Project' | 'Reflection' | 'Exit Ticket' | 'Parent Note' | 'Photo' | 'Audio Reflection';
  score?: string;
  content: string;
  date: string;
  author: string;
  tags?: string[];
}

export interface ConceptTimeline {
  period: string;
  growth: string;
  level: 'Beginning' | 'Developing' | 'Mastered';
}

export interface SubjectProgress {
  name: string;
  mastery: 'Deep' | 'Partial' | 'Support'; // Green 🟢, Yellow 🟡, Red 🔴
  evidence: LearningEvidence[];
  timeline: ConceptTimeline[];
}

export interface SubjectsMap {
  [subjectId: string]: SubjectProgress;
}

export interface SkillsMap {
  [skillId: string]: 'Novice' | 'Emerging' | 'Developing' | 'Proficient' | 'Advanced'; // 🌱, 🌿, 🌳, ⭐, 🚀
}

export interface SELHistoryItem {
  date: string;
  mood: string;
  engagement: number;
  regulation: number;
  peerRel: number;
  note: string;
}

export interface CoCurricularItem {
  area: string;
  participation: string;
  passionLevel: 'High' | 'Medium' | 'Low';
  confidenceGrowth: string;
  notes: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  type: 'image' | 'text' | 'link' | 'video' | 'audio';
  url?: string;
  content?: string;
  description: string;
  date: string;
}

export interface AIInsights {
  summary: string;
  differentiationStrategies: string[];
  extensionTasks: string[];
  studentGoals: string[];
  parentHomeSupport: string[];
  predictionWarning?: string;
}

export interface Student {
  id: string;
  name: string;
  preferredName: string;
  pronouns: string;
  grade: string;
  photoUrl: string;
  learningStyles: string[];
  interests: string[];
  aspirations: string;
  languageProfile: string;
  strengthIntroduction: string;
  familyNotes: string;
  supportAccommodations: string;
  neurodiversityNotes: string;
  wellbeingIndicators: WellbeingIndicators;
  subjects: SubjectsMap;
  skills: SkillsMap;
  selHistory: SELHistoryItem[];
  coCurricular: CoCurricularItem[];
  portfolio: PortfolioItem[];
  aiInsights?: AIInsights;
  growthPoints?: number;
  badges?: { title: string; date: string; description: string; skillName: string }[];
  leaderboardOptIn?: boolean;
  gender?: 'Male' | 'Female' | 'Non-Binary' | string;
  teacherContextualInput?: string;
}

export interface PendingAssessment {
  id: string;
  studentName: string;
  subject: string;
  taskTitle: string;
  submittedDate: string;
  previewText?: string;
}

export interface ParentCommunicationLog {
  id: string;
  studentName: string;
  date: string;
  type: 'Email' | 'In-person' | 'Call' | 'Portal Message';
  focus: string;
  summary: string;
  outcome: string;
}

export interface UnitProgress {
  id: string;
  title: string;
  transdisciplinaryTheme: string; // e.g. "Who We Are", "How We Express Ourselves"
  subjectIntegrations: string[];
  duration: string;
  status: 'Planning' | 'Underway' | 'Completed';
  coveragePercentage: number;
  centralIdea?: string;
  linesOfInquiry?: string[];
}
