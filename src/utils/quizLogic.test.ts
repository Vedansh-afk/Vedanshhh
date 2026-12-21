import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeAnswer,
  isAnswerCorrect,
  gradeQuizAttempt,
  computeStudyStats,
  buildRetryMissedQuiz,
  formatDuration,
  formatFileSize,
} from './quizLogic';
import type { Quiz, QuizQuestion } from '../types';

const sampleQuestions: QuizQuestion[] = [
  {
    id: 'q1',
    type: 'mcq',
    prompt: 'What pigment makes leaves green?',
    options: ['Chlorophyll', 'Melanin', 'Starch', 'Oxygen'],
    correctAnswer: 'Chlorophyll',
    explanation: 'Chlorophyll captures sunlight.',
    hint: 'Found in chloroplasts.',
    topicTag: 'Plants',
  },
  {
    id: 'q2',
    type: 'true-false',
    prompt: 'Heat from the Sun reaches Earth via radiation.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'Radiation travels through empty space.',
    hint: 'No medium needed.',
    topicTag: 'Heat',
  },
  {
    id: 'q3',
    type: 'fill-blank',
    prompt: 'Tiny pores on leaves are called ________.',
    options: [],
    correctAnswer: 'stomata',
    explanation: 'Stomata handle gas exchange.',
    hint: 'Starts with st.',
    topicTag: 'Plants',
  },
  {
    id: 'q4',
    type: 'fill-blank',
    prompt: '3/4 equals ________%.',
    options: [],
    correctAnswer: '75%',
    explanation: '3 divided by 4 is 0.75.',
    hint: 'Three quarters.',
    topicTag: 'Fractions',
  },
];

test('normalizeAnswer trims, lowercases, and strips trailing punctuation', () => {
  assert.equal(normalizeAnswer('  Stomata!  '), 'stomata');
  assert.equal(normalizeAnswer('Cell   Wall.'), 'cell wall');
});

test('isAnswerCorrect checks mcq, true-false, and fill-blank flexibly', () => {
  assert.equal(isAnswerCorrect(sampleQuestions[0], 'chlorophyll'), true);
  assert.equal(isAnswerCorrect(sampleQuestions[0], 'Starch'), false);
  assert.equal(isAnswerCorrect(sampleQuestions[1], 'true'), true);
  assert.equal(isAnswerCorrect(sampleQuestions[2], '  STOMATA '), true);
  assert.equal(isAnswerCorrect(sampleQuestions[3], '75%'), true);
  assert.equal(isAnswerCorrect(sampleQuestions[3], '75.0%'), true);
  assert.equal(isAnswerCorrect(sampleQuestions[3], '75'), false);
});

test('gradeQuizAttempt calculates score, percentage, streak, missed ids, and topic breakdown', () => {
  const result = gradeQuizAttempt(sampleQuestions, {
    q1: 'Chlorophyll',
    q2: 'True',
    q3: 'pores',
    q4: '75%',
  });

  assert.equal(result.score, 3);
  assert.equal(result.total, 4);
  assert.equal(result.percentage, 75);
  assert.equal(result.bestStreak, 2);
  assert.deepEqual(result.missedQuestionIds, ['q3']);

  const plantsTag = result.topicBreakdown.find((t) => t.tag === 'Plants');
  assert.ok(plantsTag);
  assert.equal(plantsTag.correct, 1);
  assert.equal(plantsTag.total, 2);
  assert.equal(plantsTag.accuracy, 50);
});

test('computeStudyStats aggregates attempts properly', () => {
  const stats = computeStudyStats(
    [
      {
        id: 'a1',
        quizId: 's1',
        quizTitle: 'Sci',
        subject: 'science',
        score: 4,
        total: 5,
        percentage: 80,
        bestStreak: 3,
        durationSeconds: 60,
        completedAt: '2026-12-01T00:00:00Z',
        answers: {},
        missedQuestionIds: ['q1'],
      },
      {
        id: 'a2',
        quizId: 's2',
        quizTitle: 'Math',
        subject: 'mathematics',
        score: 5,
        total: 5,
        percentage: 100,
        bestStreak: 5,
        durationSeconds: 45,
        completedAt: '2026-12-02T00:00:00Z',
        answers: {},
        missedQuestionIds: [],
      },
    ],
    7
  );

  assert.equal(stats.totalQuizzesTaken, 2);
  assert.equal(stats.questionsAnswered, 10);
  assert.equal(stats.averageScore, 90);
  assert.equal(stats.bestStreak, 5);
  assert.equal(stats.savedQuizCount, 7);
});

test('buildRetryMissedQuiz returns only missed questions', () => {
  const quiz: Quiz = {
    id: 'qz1',
    title: 'Sample',
    subject: 'science',
    topic: 'Plants',
    difficulty: 'easy',
    sourceLabel: 'Core',
    createdAt: '2026-12-01T00:00:00Z',
    questions: sampleQuestions,
  };
  const retry = buildRetryMissedQuiz(quiz, ['q2', 'q4']);
  assert.ok(retry);
  assert.equal(retry.questions.length, 2);
  assert.deepEqual(
    retry.questions.map((q) => q.id),
    ['q2', 'q4']
  );
  assert.equal(buildRetryMissedQuiz(quiz, []), null);
});

test('formatDuration and formatFileSize format cleanly', () => {
  assert.equal(formatDuration(125), '2:05');
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.00 MB');
});
