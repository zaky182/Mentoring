export interface UserInfo {
  id: string;
  nrp: string;
  email: string | null;
  name: string;
  jabatan: string;
  penempatan: string;
}

export interface LogItem {
  id: string;
  date: string;
  time: string;
  location: string;
  topic: string;
  actionPlan: string;
  resolution: string;
  actionStatus: string;
  evidenceUrl: string | null;
  evidenceName: string | null;
}

export interface CompetencyItemDTO {
  id?: string;
  category: string;
  aspectTitle: string;
  ownedCompetency: string;
  currentCondition: string;
}

export interface DiscoverYouDTO {
  id: string;
  date: string;
  preTestTitle: string;
  preTestScore: number | null;
  competencies: CompetencyItemDTO[];
}

export interface TrainingItemDTO {
  id?: string;
  title: string;
  targetCompetency: string;
  trainingDate: string;
}

export interface TrainingEvalItemDTO {
  id?: string;
  activity: string;
  result: string;
}

export interface ActionPlanStepDTO {
  id?: string;
  stepKey: string;
  stepLabel: string;
  planActivity: string;
  planTimeframe: string;
  actualActivity: string;
  actualTimeframe: string;
  feedbackApresiasi: string;
  feedbackEvaluasi: string;
  feedbackMotivasi: string;
}

export interface ActionPlanDTO {
  id: string;
  cycle: number;
  date: string;
  mode: string;
  trainings: TrainingItemDTO[];
  evalItems: TrainingEvalItemDTO[];
  steps: ActionPlanStepDTO[];
}

export interface MidPointDTO {
  id: string;
  date: string;
  status: string;
  evalLevel3Json: string;
  q1Overall: string;
  q2Resources: string;
  q3Relationship: string;
  q4Collaboration: string;
  q5LogHelpful: string;
  q6Additional: string;
  att1: number;
  att2: number;
  att3: number;
  disc1: number;
  disc2: number;
  disc3: number;
  beh1: number;
  beh2: number;
  beh3: number;
  summaryNote: string;
}

export interface FinalReviewDTO {
  id: string;
  date: string;
  status: string;
  r1Overview: string;
  r2HelpMentee: string;
  r3MostUseful: string;
  r4Recommend: string;
  r5MentorAgain: string;
  r6Additional: string;
  postTestScore: number | null;
  remedialScore: number | null;
  finalAttendance: number | null;
  finalDiscipline: number | null;
  finalBehavior: number | null;
  behaviorSummary: string;
  overallConclusion: string;
}

export interface MenteeSurveyDTO {
  id: string;
  experienceScore: number;
  programSatisfactionScore: number;
  experienceNote: string;
  programTestimonial: string;
  submittedAt: string;
}

export interface ProgramDetailDTO {
  id: string;
  title: string;
  period: string;
  status: string;
  currentStage: number;
  mentorId: string;
  menteeId: string;
  mentor: UserInfo;
  mentee: UserInfo;
  logs: LogItem[];
  discoverYou: DiscoverYouDTO | null;
  actionPlans: ActionPlanDTO[];
  midPoint: MidPointDTO | null;
  finalReview: FinalReviewDTO | null;
  menteeSurvey: MenteeSurveyDTO | null;
}

export interface ProgramPermissions {
  isAdmin: boolean;
  isMentor: boolean;
  isMentee: boolean;
  canEditMentorFields: boolean;
  canSeeInternal: boolean;
}
