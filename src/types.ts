export type SubjectId =
  | 'mathematics'
  | 'science'
  | 'english'
  | 'history'
  | 'geography'
  | 'civics'
  | 'computer'
  | 'gk';

export type QuestionType = 'mcq' | 'true-false' | 'fill-blank';
export type Difficulty = 'easy' | 'medium' | 'challenge';
export type QuestionStyle = 'mixed' | 'mcq' | 'true-false' | 'fill-blank';

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  hint: string;
  topicTag: string;
}

export interface Quiz {
  id: string;
  title: string;
  subject: SubjectId;
  topic: string;
  difficulty: Difficulty;
  sourceLabel: string;
  createdAt: string;
  isBuiltIn?: boolean;
  questions: QuizQuestion[];
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  subject: SubjectId;
  score: number;
  total: number;
  percentage: number;
  bestStreak: number;
  durationSeconds: number;
  completedAt: string;
  answers: Record<string, string>;
  missedQuestionIds: string[];
}

export interface DiagramLayerItem {
  id: string;
  name: string;
  visible: boolean;
  fillColor: string;
  strokeColor: string;
  textColor: string;
  opacity: number;
}

export interface DiagramTextItem {
  index: number;
  id: string;
  layerId: string;
  text: string;
  originalText: string;
  x: string;
  y: string;
}

export interface StudyDiagram {
  id: string;
  title: string;
  subject: SubjectId;
  topic: string;
  description: string;
  svg: string;
  originalSvg: string;
  createdAt: string;
  isBuiltIn?: boolean;
}

export type AppView = 'home' | 'create' | 'play' | 'results' | 'diagram' | 'library';

export interface SubjectMeta {
  id: SubjectId;
  label: string;
  shortLabel: string;
  description: string;
  chapters: string[];
  accentHex: string;
  softBgClass: string;
  textClass: string;
  borderClass: string;
  dotColor: string;
  image?: string;
}
