import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Globe,
  Laptop,
  Layers,
  Scale,
  Upload,
} from 'lucide-react';
import { HERO_STUDY_IMAGE, SUBJECTS, getSubjectMeta } from '../data/subjects';
import type { Quiz, StudyDiagram, SubjectId } from '../types';
import type { StudyStats } from '../utils/quizLogic';

interface HomeViewProps {
  quizzes: Quiz[];
  diagrams: StudyDiagram[];
  stats: StudyStats;
  onStartQuiz: (quiz: Quiz) => void;
  onCreateWithSubject: (subject: SubjectId, chapter?: string) => void;
  onOpenCreate: (mode?: 'topic' | 'upload' | 'notes') => void;
  onOpenDiagram: (diagram?: StudyDiagram) => void;
}

function SubjectInlineArt({ subjectId }: { subjectId: SubjectId }) {
  if (subjectId === 'geography') {
    return (
      <div className="w-full h-full bg-sky-50 flex items-center justify-center relative overflow-hidden">
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <circle cx="120" cy="86" r="46" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M88 68 Q112 52 132 76 T162 84" fill="none" stroke="#0369A1" strokeWidth="2" />
          <path d="M82 96 Q116 112 152 96" fill="none" stroke="#0369A1" strokeWidth="2" />
          <line x1="120" y1="30" x2="120" y2="142" stroke="#0284C7" strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="176" cy="48" r="16" fill="#FDE047" stroke="#EAB308" strokeWidth="2" />
          <path d="M26 126 Q72 88 118 126 T214 126" fill="none" stroke="#0D9488" strokeWidth="2.5" />
        </svg>
        <Globe className="w-6 h-6 text-sky-700 absolute bottom-3 right-3 opacity-80" aria-hidden="true" />
      </div>
    );
  }
  if (subjectId === 'civics') {
    return (
      <div className="w-full h-full bg-teal-50 flex items-center justify-center relative overflow-hidden">
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <polygon points="120,28 52,66 188,66" fill="#99F6E4" stroke="#0D9488" strokeWidth="2.5" />
          <rect x="66" y="72" width="18" height="46" rx="3" fill="#FFFFFF" stroke="#0D9488" strokeWidth="2" />
          <rect x="111" y="72" width="18" height="46" rx="3" fill="#FFFFFF" stroke="#0D9488" strokeWidth="2" />
          <rect x="156" y="72" width="18" height="46" rx="3" fill="#FFFFFF" stroke="#0D9488" strokeWidth="2" />
          <rect x="46" y="120" width="148" height="14" rx="4" fill="#0D9488" />
        </svg>
        <Scale className="w-6 h-6 text-teal-700 absolute bottom-3 right-3 opacity-80" aria-hidden="true" />
      </div>
    );
  }
  if (subjectId === 'computer') {
    return (
      <div className="w-full h-full bg-blue-50 flex items-center justify-center relative overflow-hidden">
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <rect x="48" y="34" width="144" height="84" rx="10" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.5" />
          <rect x="64" y="50" width="52" height="10" rx="3" fill="#BFDBFE" />
          <rect x="64" y="68" width="108" height="8" rx="3" fill="#E2E8F0" />
          <rect x="64" y="84" width="84" height="8" rx="3" fill="#93C5FD" />
          <rect x="92" y="118" width="56" height="10" rx="4" fill="#2563EB" />
          <text x="132" y="60" fontFamily="IBM Plex Mono, monospace" fontSize="12" fill="#1D4ED8">0101</text>
        </svg>
        <Laptop className="w-6 h-6 text-blue-700 absolute bottom-3 right-3 opacity-80" aria-hidden="true" />
      </div>
    );
  }
  return (
    <div className="w-full h-full bg-violet-50 flex items-center justify-center relative overflow-hidden">
      <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
        <circle cx="120" cy="80" r="44" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2" />
        <ellipse cx="120" cy="80" rx="68" ry="20" transform="rotate(-18 120 80)" fill="none" stroke="#8B5CF6" strokeWidth="2.5" />
        <circle cx="120" cy="80" r="18" fill="#7C3AED" />
        <circle cx="176" cy="54" r="6" fill="#F59E0B" />
        <circle cx="62" cy="108" r="5" fill="#6366F1" />
      </svg>
      <Compass className="w-6 h-6 text-violet-700 absolute bottom-3 right-3 opacity-80" aria-hidden="true" />
    </div>
  );
}

export function HomeView({
  quizzes,
  diagrams,
  stats,
  onStartQuiz,
  onCreateWithSubject,
  onOpenCreate,
  onOpenDiagram,
}: HomeViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedSubjectImgs, setFailedSubjectImgs] = useState<Record<string, boolean>>({});
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');

  const filteredQuizzes = useMemo(() => {
    if (subjectFilter === 'all') return quizzes.slice(0, 6);
    return quizzes.filter((q) => q.subject === subjectFilter).slice(0, 6);
  }, [quizzes, subjectFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
          <p className="text-sm font-medium text-blue-700">
            Class 7 Exam Studio · All Subjects &amp; PDF Upload
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
            Turn your Class 7 notes into interactive quizzes
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
            Pick any chapter across Maths, Science, English, History, Geography, Civics, or Computers—or upload your textbook PDF and photos to generate exam-ready practice quizzes with instant explanations and editable layered diagrams.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onOpenCreate('upload')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Upload PDF or Notes
            </button>
            <button
              type="button"
              onClick={() => onOpenDiagram()}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Layers className="w-4 h-4 text-blue-600" />
              Open Diagram Lab
            </button>
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-3 gap-y-1 text-xs text-slate-500 pt-1">
            <span>Supports PDF, PNG, JPG &amp; TXT</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span>MCQ, True/False &amp; Fill-in-Blank</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span>Instant step-by-step hints</span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full min-h-[280px] rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm">
            {!heroImgFailed ? (
              <img
                src={HERO_STUDY_IMAGE}
                alt="Tidy Class 7 study desk with open plant cell notebook, wooden prism, brass protractor, compass, and pencils"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-10 bg-gradient-to-br from-blue-50 via-white to-emerald-50 text-center">
                <BookOpen className="w-12 h-12 text-blue-600 mb-3" />
                <p className="font-display text-lg font-bold text-slate-900">Class 7 Study Workspace</p>
                <p className="text-sm text-slate-600 mt-1">Upload chapters or pick a subject below to begin.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4-column Study Summary Strip */}
      <section aria-label="Study progress summary" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Quizzes Completed</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {stats.totalQuizzesTaken}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.savedQuizCount} saved in your library
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Questions Answered</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {stats.questionsAnswered}
          </p>
          <p className="mt-1 text-xs text-slate-500">Across Class 7 chapters</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Average Accuracy</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {stats.totalQuizzesTaken > 0 ? `${stats.averageScore}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.totalQuizzesTaken > 0 ? 'All completed attempts' : 'Finish a quiz to track'}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Best Answer Streak</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {stats.bestStreak}
          </p>
          <p className="mt-1 text-xs text-slate-500">Correct answers in a row</p>
        </div>
      </section>

      {/* All Class 7 Subjects Grid */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              All Class 7 Subjects
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Choose a subject to generate a custom AI quiz tailored to your upcoming exam chapter.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenCreate('topic')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Custom chapter quiz
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SUBJECTS.map((subject) => {
            const imgFailed = failedSubjectImgs[subject.id];
            return (
              <div
                key={subject.id}
                className="group bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col hover:border-slate-300 transition-colors"
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-100">
                  {subject.image && !imgFailed ? (
                    <img
                      src={subject.image}
                      alt={`${subject.label} study illustration`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedSubjectImgs((prev) => ({ ...prev, [subject.id]: true }))
                      }
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  ) : (
                    <SubjectInlineArt subjectId={subject.id} />
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      {subject.label}
                    </h3>
                    <span className="text-xs font-medium text-slate-500">
                      {subject.chapters.length} topics
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed flex-1">
                    {subject.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => onCreateWithSubject(subject.id, subject.chapters[0])}
                    className="mt-4 w-full py-2.5 px-3 rounded-lg text-sm font-semibold border border-slate-200 text-slate-800 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    Make {subject.shortLabel} Quiz
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Starter Quizzes Section */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Ready-to-Play Exam Packs
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Jump straight into a Class 7 practice quiz—no upload required.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto max-w-full">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'science', label: 'Science' },
                { id: 'mathematics', label: 'Maths' },
                { id: 'english', label: 'English' },
                { id: 'history', label: 'History' },
                { id: 'geography', label: 'Geography' },
                { id: 'computer', label: 'Computers' },
              ] as Array<{ id: 'all' | SubjectId; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubjectFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  subjectFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredQuizzes.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <p className="text-base font-semibold text-slate-900">
              No saved quizzes in this subject yet
            </p>
            <p className="text-sm text-slate-600 mt-1">
              Generate one from a chapter name or upload your class notes.
            </p>
            <button
              type="button"
              onClick={() => onOpenCreate('topic')}
              className="mt-4 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              Create Quiz
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredQuizzes.map((quiz) => {
              const meta = getSubjectMeta(quiz.subject);
              return (
                <article
                  key={quiz.id}
                  className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-300 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{quiz.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{quiz.questions.length} questions</span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-slate-900 mt-2">
                      {quiz.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1.5">{quiz.topic}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500 truncate">{quiz.sourceLabel}</span>
                    <button
                      type="button"
                      onClick={() => onStartQuiz(quiz)}
                      className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Start Quiz
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Diagram Lab Spotlight */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 space-y-4">
          <p className="text-sm font-medium text-blue-700">Interactive Diagram Lab</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Learn visually with editable layered SVG diagrams
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Toggle individual diagram layers, reorder parts, edit label text live, restyle colors, or switch to Label Quiz mode to hide names and test yourself before the exam.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onOpenDiagram(diagrams[0])}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Diagram Lab
            </button>
          </div>
        </div>
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {diagrams.slice(0, 3).map((diagram) => {
            const meta = getSubjectMeta(diagram.subject);
            return (
              <button
                key={diagram.id}
                type="button"
                onClick={() => onOpenDiagram(diagram)}
                className="text-left p-4 rounded-xl border border-slate-200 hover:border-blue-400 bg-slate-50/70 hover:bg-white transition-colors cursor-pointer"
              >
                <p className={`text-xs font-semibold ${meta.textClass}`}>{meta.shortLabel}</p>
                <p className="font-display text-sm font-bold text-slate-900 mt-1">
                  {diagram.title}
                </p>
                <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{diagram.description}</p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
