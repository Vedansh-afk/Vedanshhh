import { useMemo, useState } from 'react';
import { Layers, Play, Search, Trash2 } from 'lucide-react';
import { SUBJECTS, getSubjectMeta } from '../data/subjects';
import type { Quiz, QuizAttempt, StudyDiagram, SubjectId } from '../types';
import { formatDuration } from '../utils/quizLogic';

interface LibraryViewProps {
  savedQuizzes: Quiz[];
  starterQuizzes: Quiz[];
  attempts: QuizAttempt[];
  diagrams: StudyDiagram[];
  onStartQuiz: (quiz: Quiz) => void;
  onDeleteQuiz: (quizId: string) => void;
  onOpenDiagram: (diagram: StudyDiagram) => void;
  onDeleteDiagram: (diagramId: string) => void;
  onCreateNew: () => void;
}

export function LibraryView({
  savedQuizzes,
  starterQuizzes,
  attempts,
  diagrams,
  onStartQuiz,
  onDeleteQuiz,
  onOpenDiagram,
  onDeleteDiagram,
  onCreateNew,
}: LibraryViewProps) {
  const [tab, setTab] = useState<'quizzes' | 'history' | 'diagrams'>('quizzes');
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');

  const allQuizzes = useMemo(
    () => [...savedQuizzes, ...starterQuizzes],
    [savedQuizzes, starterQuizzes]
  );

  const filteredQuizzes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allQuizzes.filter((quiz) => {
      if (subjectFilter !== 'all' && quiz.subject !== subjectFilter) return false;
      if (!q) return true;
      return (
        quiz.title.toLowerCase().includes(q) ||
        quiz.topic.toLowerCase().includes(q) ||
        quiz.sourceLabel.toLowerCase().includes(q)
      );
    });
  }, [allQuizzes, search, subjectFilter]);

  const filteredAttempts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return attempts.filter((a) => {
      if (subjectFilter !== 'all' && a.subject !== subjectFilter) return false;
      if (!q) return true;
      return a.quizTitle.toLowerCase().includes(q);
    });
  }, [attempts, search, subjectFilter]);

  const filteredDiagrams = useMemo(() => {
    const q = search.trim().toLowerCase();
    return diagrams.filter((d) => {
      if (subjectFilter !== 'all' && d.subject !== subjectFilter) return false;
      if (!q) return true;
      return d.title.toLowerCase().includes(q) || d.topic.toLowerCase().includes(q);
    });
  }, [diagrams, search, subjectFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            My Quizzes &amp; Diagrams
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Replay saved quizzes, track past scores, and reopen your edited SVG diagrams.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateNew}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
        >
          New Quiz
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div role="tablist" className="inline-flex p-1 bg-slate-100 rounded-xl self-start">
          {(
            [
              { id: 'quizzes', label: `Quizzes (${allQuizzes.length})` },
              { id: 'history', label: `History (${attempts.length})` },
              { id: 'diagrams', label: `Diagrams (${diagrams.length})` },
            ] as Array<{ id: 'quizzes' | 'history' | 'diagrams'; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`px-4 py-1.5 text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                tab === item.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              aria-label="Search library"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search titles or topics..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:border-blue-500 outline-none"
            />
          </div>
          <select
            aria-label="Filter by subject"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value as 'all' | SubjectId)}
            className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:border-blue-500 outline-none"
          >
            <option value="all">All Subjects</option>
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tab Content */}
      {tab === 'quizzes' && (
        filteredQuizzes.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <p className="font-display text-lg font-bold text-slate-900">No matching quizzes</p>
            <p className="text-sm text-slate-600 mt-1">Try clearing your search or creating a new quiz.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredQuizzes.map((quiz) => {
              const meta = getSubjectMeta(quiz.subject);
              const bestAttempt = attempts
                .filter((a) => a.quizId === quiz.id)
                .sort((a, b) => b.percentage - a.percentage)[0];
              return (
                <article
                  key={quiz.id}
                  className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{quiz.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{quiz.questions.length} Qs</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 mt-2">
                      {quiz.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">{quiz.topic}</p>
                    <p className="text-xs text-slate-500 mt-3">
                      {bestAttempt
                        ? `Best score: ${bestAttempt.score}/${bestAttempt.total} (${bestAttempt.percentage}%)`
                        : `Source: ${quiz.sourceLabel}`}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onStartQuiz(quiz)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Play
                    </button>
                    {!quiz.isBuiltIn && (
                      <button
                        type="button"
                        aria-label={`Delete quiz ${quiz.title}`}
                        onClick={() => onDeleteQuiz(quiz.id)}
                        className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )
      )}

      {tab === 'history' && (
        filteredAttempts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <p className="font-display text-lg font-bold text-slate-900">No attempts yet</p>
            <p className="text-sm text-slate-600 mt-1">Complete any quiz to see your score history here.</p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3.5 px-5">Quiz</th>
                  <th className="py-3.5 px-5">Subject</th>
                  <th className="py-3.5 px-5">Score</th>
                  <th className="py-3.5 px-5">Best Streak</th>
                  <th className="py-3.5 px-5">Time</th>
                  <th className="py-3.5 px-5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredAttempts.map((attempt) => {
                  const meta = getSubjectMeta(attempt.subject);
                  return (
                    <tr key={attempt.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-5 font-semibold text-slate-900">{attempt.quizTitle}</td>
                      <td className="py-3.5 px-5 text-slate-600">{meta.label}</td>
                      <td className="py-3.5 px-5 font-mono tabular-nums font-medium text-slate-900">
                        {attempt.score}/{attempt.total} ({attempt.percentage}%)
                      </td>
                      <td className="py-3.5 px-5 font-mono tabular-nums text-slate-700">
                        {attempt.bestStreak}
                      </td>
                      <td className="py-3.5 px-5 font-mono tabular-nums text-slate-700">
                        {formatDuration(attempt.durationSeconds)}
                      </td>
                      <td className="py-3.5 px-5 text-slate-500 tabular-nums">
                        {new Date(attempt.completedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )
      )}

      {tab === 'diagrams' && (
        filteredDiagrams.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <p className="font-display text-lg font-bold text-slate-900">No diagrams found</p>
            <p className="text-sm text-slate-600 mt-1">Open Diagram Lab to create an editable layered SVG diagram.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDiagrams.map((diag) => {
              const meta = getSubjectMeta(diag.subject);
              return (
                <article
                  key={diag.id}
                  className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
                      <span aria-hidden="true">·</span>
                      <span>{diag.isBuiltIn ? 'Starter Diagram' : 'Custom SVG'}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 mt-2">
                      {diag.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1.5">{diag.description}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenDiagram(diag)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      <Layers className="w-4 h-4 text-blue-600" />
                      Edit Layers
                    </button>
                    {!diag.isBuiltIn && (
                      <button
                        type="button"
                        aria-label={`Delete diagram ${diag.title}`}
                        onClick={() => onDeleteDiagram(diag.id)}
                        className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )
      )}
    </div>
  );
}
