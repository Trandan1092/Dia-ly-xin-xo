export type TopicId = 1 | 2 | 3 | 4;

export type CognitiveLevel = 'Nhận biết' | 'Thông hiểu' | 'Vận dụng';

export type VisualTag =
  | 'world-groups'
  | 'world-globalization'
  | 'world-security'
  | 'latam-geo'
  | 'latam-social-econ'
  | 'eu-history'
  | 'eu-freedoms'
  | 'eu-institutions'
  | 'sea-natural'
  | 'sea-social-econ'
  | 'sea-asean'
  | 'skill-coming-soon';

export interface MCQuestion {
  id: string;
  order: number; // 1..75
  originalLabel: string; // e.g. "Câu 1"
  topicId: TopicId;
  level: CognitiveLevel;
  visualTag: VisualTag;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  optionExplanations: [string, string, string, string];
  quote: string;
  sourceSection: string;
}

export type StatementKey = 'a' | 'b' | 'c' | 'd';

export interface TrueFalseStatement {
  key: StatementKey;
  text: string;
  isTrue: boolean;
  explanation: string;
}

export interface TrueFalseQuestion {
  id: string;
  order: number; // 1..6
  originalLabel: string; // e.g. "Câu 1"
  topicId: TopicId;
  visualTag: VisualTag;
  passage: string;
  statements: [
    TrueFalseStatement,
    TrueFalseStatement,
    TrueFalseStatement,
    TrueFalseStatement
  ];
  sourceSection: string;
}

export interface UpcomingSkillTopic {
  id: string;
  title: string;
  formulaHint: string;
  unitHint: string;
}

export interface TopicMeta {
  id: TopicId;
  code: string;
  shortTitle: string;
  title: string;
  mcCount: number;
  tfCount: number;
  coordinateTag: string;
  summary: string;
}

export type ExamModeId = 'so-gddt-hk1' | 'k12online-hk1';

export interface ExamModeConfig {
  id: ExamModeId;
  name: string;
  badge: string;
  subtitle: string;
  durationMinutes: number;
  mcCount: number;
  tfCount: number;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  scoringRuleLabel: string;
  description: string;
}

export interface ActiveExamSession {
  id: string;
  mode: ExamModeId;
  startedAt: number;
  endsAt: number;
  mcIds: string[];
  tfIds: string[];
  /** Maps displayed option order [0..3] -> original MCQuestion option index [0..3] */
  mcOptionOrders: Record<string, [number, number, number, number]>;
  /** Stored as original option index [0..3] */
  mcAnswers: Record<string, number | undefined>;
  tfAnswers: Record<string, Partial<Record<StatementKey, boolean>>>;
  violations: number;
  violationLog: string[];
  currentIndex: number;
}

export interface ExamTopicBreakdown {
  topicId: TopicId;
  earnedCount: number;
  totalCount: number;
}

export interface ExamAttempt {
  id: string;
  mode: ExamModeId;
  completedAt: number;
  durationSecondsUsed: number;
  totalScore: number; // out of 10
  mcScore: number;
  mcMax: number;
  tfScore: number;
  tfMax: number;
  mcCorrectCount: number;
  tfCorrectStatementsCount: number;
  tfTotalStatementsCount: number;
  violations: number;
  autoSubmittedReason?: 'timeout' | 'violations' | null;
  mcIds: string[];
  tfIds: string[];
  mcOptionOrders: Record<string, [number, number, number, number]>;
  mcAnswers: Record<string, number | undefined>;
  tfAnswers: Record<string, Partial<Record<StatementKey, boolean>>>;
  topicBreakdown: ExamTopicBreakdown[];
}

export interface PracticeProgress {
  mcSelected: Record<string, number>;
  mcChecked: Record<string, boolean>;
  tfSelected: Record<string, Partial<Record<StatementKey, boolean>>>;
  tfChecked: Record<string, boolean>;
  wrongQueue: string[];
}

export type AppTab = 'dashboard' | 'exam' | 'practice' | 'guide' | 'results';
