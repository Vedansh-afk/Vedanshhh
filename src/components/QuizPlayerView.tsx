import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  Lightbulb,
  Loader2,
  XCircle,
} from 'lucide-react';
import { getSubjectMeta } from '../data/subjects';
import type { Quiz, QuizAttempt } from '../types';
import { formatDuration, gradeQuizAttempt, isAnswerCorrect } from '../utils/quizLogic';

interface QuizPlayerViewProps {
  quiz: Quiz;
  onComplete: (attempt: QuizAttempt) => void;
  onExit: () => void;
}

export function QuizPlayerView({ quiz, onComplete, onExit }: QuizPlayerViewProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [draftInput, setDraftInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [timedMode, setTimedMode] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [extraExplanation, setExtraExplanation] = useState<Record<string, string>>({});
  const [explainingId, setExplainingId] = useState<string | null>(null);
  const [explainError, setExplainError] = useState('');

  const meta = getSubjectMeta(quiz.subject);
  const question = quiz.questions[currentIdx];
  const isChecked = Boolean(checkedMap[question.id]);
  const currentAnswer = answers[question.id] ?? '';
  const correct = isChecked && isAnswerCorrect(question, currentAnswer);

  // Live streak & score computed deterministically from checked questions
  let runningScore = 0;
  let currentStreak = 0;
  for (const q of quiz.questions) {
    if (!checkedMap[q.id]) continue;
    if (isAnswerCorrect(q, answers[q.id] ?? '')) {
      runningScore += 1;
      currentStreak += 1;
    } else {
      currentStreak = 0;
    }
  }

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setDraftInput(answers[question.id] ?? '');
    setShowHint(false);
    setExplainError('');
  }, [currentIdx, question.id]);

  // Keyboard shortcuts: 1-4 select MCQ options, Enter checks or advances
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTextField =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.tagName === 'SELECT';

      if (!isChecked && question.type === 'mcq' && !isTextField) {
        const num = Number(e.key);
        if (num >= 1 && num <= question.options.length) {
          const picked = question.options[num - 1];
          setAnswers((prev) => ({ ...prev, [question.id]: picked }));
        }
      }

      if (e.key === 'Enter' && !isTextField) {
        if (isChecked) {
          if (currentIdx < quiz.questions.length - 1) {
            setCurrentIdx((idx) => idx + 1);
          } else {
            finishQuiz();
          }
        } else if (currentAnswer.trim()) {
          handleCheckAnswer();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleSelectOption = (option: string) => {
    if (isChecked) return;
    setAnswers((prev) => ({ ...prev, [question.id]: option }));
  };

  const handleCheckAnswer = () => {
    const finalAns = question.type === 'fill-blank' ? draftInput.trim() : currentAnswer;
    if (!finalAns) return;
    setAnswers((prev) => ({ ...prev, [question.id]: finalAns }));
    setCheckedMap((prev) => ({ ...prev, [question.id]: true }));
  };

  const handleExplainMore = async () => {
    setExplainError('');
    setExplainingId(question.id);
    try {
      const res = await fetch('/api/quiz/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: meta.label,
          question: question.prompt,
          correctAnswer: question.correctAnswer,
          userAnswer: currentAnswer,
          existingExplanation: question.explanation,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not load extra explanation.');
      }
      setExtraExplanation((prev) => ({ ...prev, [question.id]: data.explanation }));
    } catch (err) {
      setExplainError(
        err instanceof Error ? err.message : 'Could not reach the tutor right now.'
      );
    } finally {
      setExplainingId(null);
    }
  };

  const finishQuiz = () => {
    const summary = gradeQuizAttempt(quiz.questions, answers);
    const attempt: QuizAttempt = {
      id: `attempt-${Date.now()}`,
      quizId: quiz.id,
      quizTitle: quiz.title,
      subject: quiz.subject,
      score: summary.score,
      total: summary.total,
      percentage: summary.percentage,
      bestStreak: summary.bestStreak,
      durationSeconds: elapsedSeconds,
      completedAt: new Date().toISOString(),
      answers,
      missedQuestionIds: summary.missedQuestionIds,
    };
    onComplete(attempt);
  };

  const progressPct = Math.round(((currentIdx + 1) / quiz.questions.length) * 100);
  const answeredCount = Object.keys(checkedMap).length;
  const allAnswered = answeredCount === quiz.questions.length;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Top Quiz Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Exit Quiz
        </button>

        <div className="flex items-center gap-4 text-xs sm:text-sm font-medium text-slate-600">
          <span className="tabular-nums">
            Score: <strong className="text-slate-900 font-mono">{runningScore}</strong>/{answeredCount || 0}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            Streak: <strong className="text-slate-900 font-mono">{currentStreak}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setTimedMode((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-slate-700 hover:text-blue-600 cursor-pointer tabular-nums"
          >
            <Clock className="w-4 h-4" />
            <span className="font-mono">{timedMode ? formatDuration(elapsedSeconds) : 'Untimed'}</span>
          </button>
        </div>
      </div>

      {/* Title & Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
            {' · '}
            {quiz.title}
          </span>
          <span className="font-mono tabular-nums">
            Question {currentIdx + 1} of {quiz.questions.length}
          </span>
        </div>
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            {question.topicTag}
            {' · '}
            {question.type === 'mcq'
              ? 'Multiple Choice'
              : question.type === 'true-false'
                ? 'True or False'
                : 'Fill in the Blank'}
          </span>
          {!isChecked && question.hint && (
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className="inline-flex items-center gap-1 font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              {showHint ? 'Hide Hint' : 'Show Hint'}
            </button>
          )}
        </div>

        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
          {question.prompt}
        </h2>

        {showHint && !isChecked && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
            <strong>Hint:</strong> {question.hint}
          </div>
        )}

        {/* Answer Inputs */}
        {(question.type === 'mcq' || question.type === 'true-false') && (
          <div className="space-y-2.5">
            {question.options.map((option, idx) => {
              const isSelected = currentAnswer === option;
              const isCorrectOption = isAnswerCorrect(question, option);

              let styleClass =
                'border-slate-200 bg-white text-slate-900 hover:border-blue-400 hover:bg-blue-50/40';
              if (isChecked) {
                if (isCorrectOption) {
                  styleClass = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                } else if (isSelected && !isCorrectOption) {
                  styleClass = 'border-rose-400 bg-rose-50 text-rose-950';
                } else {
                  styleClass = 'border-slate-200 bg-slate-50 text-slate-500';
                }
              } else if (isSelected) {
                styleClass = 'border-blue-600 bg-blue-50 text-blue-950 ring-1 ring-blue-600';
              }

              return (
                <button
                  key={`${question.id}-opt-${idx}`}
                  type="button"
                  disabled={isChecked}
                  onClick={() => handleSelectOption(option)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors flex items-center justify-between gap-4 cursor-pointer disabled:cursor-default ${styleClass}`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-md bg-slate-100 text-slate-700 font-mono text-xs font-semibold flex items-center justify-center shrink-0">
                      {question.type === 'mcq' ? String.fromCharCode(65 + idx) : idx + 1}
                    </span>
                    <span className="text-sm sm:text-base font-medium leading-snug">{option}</span>
                  </span>
                  {isChecked && isCorrectOption && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-label="Correct answer" />
                  )}
                  {isChecked && isSelected && !isCorrectOption && (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" aria-label="Incorrect choice" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {question.type === 'fill-blank' && (
          <div className="space-y-2">
            <label htmlFor="fill-blank-answer" className="block text-sm font-medium text-slate-700">
              Type your answer
            </label>
            <input
              id="fill-blank-answer"
              type="text"
              disabled={isChecked}
              value={draftInput}
              onChange={(e) => {
                setDraftInput(e.target.value);
                setAnswers((prev) => ({ ...prev, [question.id]: e.target.value }));
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !isChecked && draftInput.trim()) {
                  e.preventDefault();
                  handleCheckAnswer();
                }
              }}
              placeholder="Write 1–3 words..."
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none disabled:bg-slate-50"
            />
          </div>
        )}

        {/* Instant Feedback Panel */}
        {isChecked && (
          <div
            role="status"
            aria-live="polite"
            className={`p-4 sm:p-5 rounded-xl border space-y-2.5 ${
              correct
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-rose-50 border-rose-200 text-rose-950'
            }`}
          >
            <div className="flex items-center gap-2 font-display font-bold text-base">
              {correct ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Correct</span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>Not quite — correct answer: {question.correctAnswer}</span>
                </>
              )}
            </div>
            <p className="text-sm leading-relaxed text-slate-800">{question.explanation}</p>

            {extraExplanation[question.id] && (
              <div className="mt-3 pt-3 border-t border-slate-300/60 text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                <strong className="block mb-1 text-slate-900">Simple Tutor Example</strong>
                {extraExplanation[question.id]}
              </div>
            )}

            {explainError && (
              <p className="text-xs text-rose-700 font-medium">{explainError}</p>
            )}

            {!extraExplanation[question.id] && (
              <button
                type="button"
                disabled={explainingId === question.id}
                onClick={handleExplainMore}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 cursor-pointer pt-1"
              >
                {explainingId === question.id ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Getting a simpler example…
                  </>
                ) : (
                  <>
                    <HelpCircle className="w-3.5 h-3.5" />
                    Explain with a simpler example
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </button>

          {!isChecked ? (
            <button
              type="button"
              disabled={!(question.type === 'fill-blank' ? draftInput.trim() : currentAnswer.trim())}
              onClick={handleCheckAnswer}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Check Answer
            </button>
          ) : currentIdx < quiz.questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIdx((i) => i + 1)}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              Next Question
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={finishQuiz}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors cursor-pointer"
            >
              Finish &amp; See Results
            </button>
          )}
        </div>
      </section>

      {/* Question Navigator */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2" aria-label="Jump to question">
          {quiz.questions.map((q, idx) => {
            const isCurrent = idx === currentIdx;
            const qChecked = Boolean(checkedMap[q.id]);
            const qCorrect = qChecked && isAnswerCorrect(q, answers[q.id] ?? '');
            let dotStyle = 'bg-white border-slate-300 text-slate-600';
            if (isCurrent) {
              dotStyle = 'bg-blue-600 border-blue-600 text-white';
            } else if (qChecked && qCorrect) {
              dotStyle = 'bg-emerald-100 border-emerald-400 text-emerald-800';
            } else if (qChecked && !qCorrect) {
              dotStyle = 'bg-rose-100 border-rose-400 text-rose-800';
            }
            return (
              <button
                key={q.id}
                type="button"
                aria-label={`Go to question ${idx + 1}`}
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => setCurrentIdx(idx)}
                className={`w-9 h-9 rounded-lg border text-xs font-mono font-semibold tabular-nums cursor-pointer ${dotStyle}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {allAnswered && currentIdx < quiz.questions.length - 1 && (
          <button
            type="button"
            onClick={finishQuiz}
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
          >
            Submit Quiz Now
          </button>
        )}
      </div>
    </div>
  );
}
