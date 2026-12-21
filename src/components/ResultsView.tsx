import {
  CheckCircle2,
  Layers,
  Printer,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { getSubjectMeta } from '../data/subjects';
import type { Quiz, QuizAttempt } from '../types';
import {
  formatDuration,
  getScoreMessage,
  gradeQuizAttempt,
  isAnswerCorrect,
} from '../utils/quizLogic';

interface ResultsViewProps {
  quiz: Quiz;
  attempt: QuizAttempt;
  onRetryAll: () => void;
  onRetryMissed: () => void;
  onOpenDiagramLab: () => void;
  onBackHome: () => void;
}

export function ResultsView({
  quiz,
  attempt,
  onRetryAll,
  onRetryMissed,
  onOpenDiagramLab,
  onBackHome,
}: ResultsViewProps) {
  const meta = getSubjectMeta(quiz.subject);
  const summary = gradeQuizAttempt(quiz.questions, attempt.answers);
  const msg = getScoreMessage(attempt.percentage);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (attempt.percentage / 100) * circumference;
  const ringColor =
    attempt.percentage >= 80
      ? '#059669'
      : attempt.percentage >= 50
        ? '#2563EB'
        : '#D97706';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Score Summary Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-4 flex justify-center">
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-36 h-36 -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="12"
              />
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={ringColor}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                {attempt.percentage}%
              </span>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {attempt.score}/{attempt.total}
              </span>
            </div>
          </div>
        </div>

        <div className="md:col-span-8 space-y-4">
          <p className="text-xs font-medium text-slate-500">
            <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
            {' · '}
            {quiz.title}
          </p>
          <h1 className="font-display text-3xl font-extrabold text-slate-900">
            {msg.heading}
          </h1>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600 tabular-nums">
            <span>
              Correct: <strong className="text-slate-900 font-mono">{attempt.score}</strong> of {attempt.total}
            </span>
            <span>
              Best streak: <strong className="text-slate-900 font-mono">{attempt.bestStreak}</strong>
            </span>
            <span>
              Time taken: <strong className="text-slate-900 font-mono">{formatDuration(attempt.durationSeconds)}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 no-print">
            {attempt.missedQuestionIds.length > 0 && (
              <button
                type="button"
                onClick={onRetryMissed}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Retry {attempt.missedQuestionIds.length} Missed
              </button>
            )}
            <button
              type="button"
              onClick={onRetryAll}
              className="px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
            >
              Retake Full Quiz
            </button>
            <button
              type="button"
              onClick={onOpenDiagramLab}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-slate-800 border border-slate-200 hover:bg-slate-50 rounded-xl cursor-pointer"
            >
              <Layers className="w-4 h-4 text-blue-600" />
              Diagram Lab
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
          </div>
        </div>
      </section>

      {/* Topic Strength Breakdown */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900">Topic Breakdown</h2>
        <div className="space-y-4">
          {summary.topicBreakdown.map((item) => (
            <div key={item.tag} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-800">{item.tag}</span>
                <span className="font-mono text-xs text-slate-600 tabular-nums">
                  {item.correct}/{item.total} ({item.accuracy}%)
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    item.accuracy >= 80
                      ? 'bg-emerald-500'
                      : item.accuracy >= 50
                        ? 'bg-blue-500'
                        : 'bg-amber-500'
                  }`}
                  style={{ width: `${item.accuracy}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Full Question Review */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-slate-900">Question-by-Question Review</h2>
          <button
            type="button"
            onClick={onBackHome}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700 cursor-pointer no-print"
          >
            Back to Subjects
          </button>
        </div>

        <div className="space-y-3">
          {quiz.questions.map((q, idx) => {
            const userAns = attempt.answers[q.id] ?? '';
            const ok = isAnswerCorrect(q, userAns);
            return (
              <article
                key={q.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-2"
              >
                <div className="flex items-start justify-between gap-4">
                  <p className="text-sm sm:text-base font-semibold text-slate-900">
                    <span className="font-mono text-slate-400 mr-2">{idx + 1}.</span>
                    {q.prompt}
                  </p>
                  {ok ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      Correct
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 shrink-0">
                      <XCircle className="w-4 h-4" />
                      Missed
                    </span>
                  )}
                </div>

                <div className="text-xs sm:text-sm text-slate-600 space-y-1 pt-1">
                  <p>
                    Your answer:{' '}
                    <span className={ok ? 'font-semibold text-emerald-700' : 'font-semibold text-rose-700'}>
                      {userAns || 'Skipped'}
                    </span>
                  </p>
                  {!ok && (
                    <p>
                      Correct answer:{' '}
                      <span className="font-semibold text-emerald-800">{q.correctAnswer}</span>
                    </p>
                  )}
                  <p className="text-slate-600 pt-1">{q.explanation}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
