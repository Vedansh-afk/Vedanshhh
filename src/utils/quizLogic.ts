import type { Quiz, QuizAttempt, QuizQuestion } from '../types';

export function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/^[.,;:!?"']+|[.,;:!?"']+$/g, '');
}

export function isAnswerCorrect(question: QuizQuestion, userAnswer: string): boolean {
  if (!userAnswer || !userAnswer.trim()) return false;
  const normalizedUser = normalizeAnswer(userAnswer);
  const normalizedExpected = normalizeAnswer(question.correctAnswer);

  if (normalizedUser === normalizedExpected) return true;

  // Support minor numeric equivalence for fill-in-the-blank (e.g. "0.5" vs ".5" or "50%" vs "50")
  if (question.type === 'fill-blank') {
    const stripPercent = (s: string) => s.replace(/\s*%$/, '').trim();
    const numUser = Number(stripPercent(normalizedUser));
    const numExpected = Number(stripPercent(normalizedExpected));
    if (
      stripPercent(normalizedUser) !== '' &&
      stripPercent(normalizedExpected) !== '' &&
      !Number.isNaN(numUser) &&
      !Number.isNaN(numExpected) &&
      Math.abs(numUser - numExpected) < 1e-6 &&
      normalizedUser.includes('%') === normalizedExpected.includes('%')
    ) {
      return true;
    }
  }

  return false;
}

export interface GradeSummary {
  score: number;
  total: number;
  percentage: number;
  bestStreak: number;
  missedQuestionIds: string[];
  topicBreakdown: Array<{ tag: string; correct: number; total: number; accuracy: number }>;
}

export function gradeQuizAttempt(questions: QuizQuestion[], answers: Record<string, string>): GradeSummary {
  let score = 0;
  let currentStreak = 0;
  let bestStreak = 0;
  const missedQuestionIds: string[] = [];
  const tagMap = new Map<string, { correct: number; total: number }>();

  for (const question of questions) {
    const userAns = answers[question.id] ?? '';
    const correct = isAnswerCorrect(question, userAns);
    const tag = question.topicTag || 'General';
    const prev = tagMap.get(tag) ?? { correct: 0, total: 0 };
    prev.total += 1;

    if (correct) {
      score += 1;
      currentStreak += 1;
      bestStreak = Math.max(bestStreak, currentStreak);
      prev.correct += 1;
    } else {
      currentStreak = 0;
      missedQuestionIds.push(question.id);
    }

    tagMap.set(tag, prev);
  }

  const total = questions.length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const topicBreakdown = Array.from(tagMap.entries()).map(([tag, counts]) => ({
    tag,
    correct: counts.correct,
    total: counts.total,
    accuracy: counts.total > 0 ? Math.round((counts.correct / counts.total) * 100) : 0,
  }));

  return {
    score,
    total,
    percentage,
    bestStreak,
    missedQuestionIds,
    topicBreakdown,
  };
}

export interface StudyStats {
  totalQuizzesTaken: number;
  questionsAnswered: number;
  averageScore: number;
  bestStreak: number;
  savedQuizCount: number;
}

export function computeStudyStats(attempts: QuizAttempt[], savedQuizCount: number): StudyStats {
  if (attempts.length === 0) {
    return {
      totalQuizzesTaken: 0,
      questionsAnswered: 0,
      averageScore: 0,
      bestStreak: 0,
      savedQuizCount,
    };
  }

  const questionsAnswered = attempts.reduce((sum, a) => sum + a.total, 0);
  const totalPct = attempts.reduce((sum, a) => sum + a.percentage, 0);
  const bestStreak = attempts.reduce((max, a) => Math.max(max, a.bestStreak), 0);

  return {
    totalQuizzesTaken: attempts.length,
    questionsAnswered,
    averageScore: Math.round(totalPct / attempts.length),
    bestStreak,
    savedQuizCount,
  };
}

export function buildRetryMissedQuiz(sourceQuiz: Quiz, missedIds: string[]): Quiz | null {
  const missedSet = new Set(missedIds);
  const missedQuestions = sourceQuiz.questions.filter((q) => missedSet.has(q.id));
  if (missedQuestions.length === 0) return null;

  return {
    ...sourceQuiz,
    id: `retry-${sourceQuiz.id}-${Date.now()}`,
    title: `${sourceQuiz.title} — Missed Review`,
    sourceLabel: 'Retry Missed Questions',
    createdAt: new Date().toISOString(),
    isBuiltIn: false,
    questions: missedQuestions,
  };
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getScoreMessage(percentage: number): { heading: string; tone: string } {
  if (percentage >= 90) return { heading: 'Exam-ready mastery', tone: 'emerald' };
  if (percentage >= 75) return { heading: 'Strong understanding', tone: 'cobalt' };
  if (percentage >= 50) return { heading: 'Solid progress — review the misses', tone: 'amber' };
  return { heading: 'Good warm-up — try reviewing the notes', tone: 'rose' };
}
