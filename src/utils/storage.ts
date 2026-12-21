import type { Quiz, QuizAttempt, StudyDiagram } from '../types';

const KEYS = {
  quizzes: 'studydeck7_saved_quizzes_v1',
  attempts: 'studydeck7_attempts_v1',
  diagrams: 'studydeck7_saved_diagrams_v1',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSavedQuizzes(): Quiz[] {
  return safeRead<Quiz[]>(KEYS.quizzes, []);
}

export function saveQuizzes(quizzes: Quiz[]): void {
  safeWrite(KEYS.quizzes, quizzes);
}

export function loadAttempts(): QuizAttempt[] {
  return safeRead<QuizAttempt[]>(KEYS.attempts, []);
}

export function saveAttempts(attempts: QuizAttempt[]): void {
  safeWrite(KEYS.attempts, attempts.slice(0, 100));
}

export function loadSavedDiagrams(): StudyDiagram[] {
  return safeRead<StudyDiagram[]>(KEYS.diagrams, []);
}

export function saveDiagrams(diagrams: StudyDiagram[]): void {
  safeWrite(KEYS.diagrams, diagrams);
}
