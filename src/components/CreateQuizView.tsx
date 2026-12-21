import { useRef, useState } from 'react';
import {
  AlertCircle,
  FileText,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import type {
  Difficulty,
  QuestionStyle,
  Quiz,
  StudyDiagram,
  SubjectId,
} from '../types';
import { formatFileSize } from '../utils/quizLogic';

type CreateMode = 'topic' | 'upload' | 'notes';

interface CreateQuizViewProps {
  initialMode?: CreateMode;
  initialSubject?: SubjectId;
  initialTopic?: string;
  onQuizCreated: (quiz: Quiz, linkedDiagram?: StudyDiagram) => void;
  onCancel: () => void;
}

const ACCEPTED_EXT_LABEL = 'PDF, PNG, JPG, WebP, TXT, or MD (max 10 MB)';

export function CreateQuizView({
  initialMode = 'topic',
  initialSubject = 'science',
  initialTopic = '',
  onQuizCreated,
  onCancel,
}: CreateQuizViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<CreateMode>(initialMode);
  const [subject, setSubject] = useState<'auto' | SubjectId>(
    initialMode === 'upload' ? 'auto' : initialSubject
  );
  const [topic, setTopic] = useState(initialTopic);
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [questionCount, setQuestionCount] = useState<number>(8);
  const [questionStyle, setQuestionStyle] = useState<QuestionStyle>('mixed');
  const [includeDiagram, setIncludeDiagram] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  const selectedSubjectMeta =
    subject === 'auto' ? null : SUBJECTS.find((s) => s.id === subject) ?? null;

  const validateAndSetFile = (candidate: File | null) => {
    setError('');
    if (!candidate) return;
    if (candidate.size > 10 * 1024 * 1024) {
      setError('That file is larger than 10 MB. Please choose a smaller PDF, image, or text file.');
      return;
    }
    const lowerName = candidate.name.toLowerCase();
    const okExt =
      lowerName.endsWith('.pdf') ||
      lowerName.endsWith('.png') ||
      lowerName.endsWith('.jpg') ||
      lowerName.endsWith('.jpeg') ||
      lowerName.endsWith('.webp') ||
      lowerName.endsWith('.txt') ||
      lowerName.endsWith('.md') ||
      lowerName.endsWith('.csv');
    if (!okExt && !candidate.type.startsWith('image/') && candidate.type !== 'application/pdf') {
      setError(`Unsupported file format. Please upload a ${ACCEPTED_EXT_LABEL}.`);
      return;
    }
    setFile(candidate);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'upload' && !file) {
      setError('Please upload a PDF, textbook photo, or notes file first.');
      return;
    }
    if (mode === 'topic' && !topic.trim()) {
      setError('Please enter a chapter or topic name to generate your quiz.');
      return;
    }
    if (mode === 'notes' && notes.trim().length < 20) {
      setError('Please paste at least a couple of sentences of study notes.');
      return;
    }

    setIsLoading(true);
    setStatusMessage(
      file ? `Reading ${file.name} and building your quiz…` : 'Writing Class 7 exam questions…'
    );

    try {
      const formData = new FormData();
      formData.append('subject', subject);
      formData.append('topic', topic.trim());
      formData.append('notes', mode === 'notes' ? notes.trim() : '');
      formData.append('difficulty', difficulty);
      formData.append('questionCount', String(questionCount));
      formData.append('questionStyle', questionStyle);
      if (file && mode === 'upload') {
        formData.append('file', file);
      }

      const res = await fetch('/api/quiz/generate', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate your quiz. Please try again.');
      }

      const createdQuiz: Quiz = data.quiz;
      let createdDiagram: StudyDiagram | undefined;

      if (includeDiagram) {
        setStatusMessage('Also drawing your editable layered SVG diagram…');
        try {
          const diagRes = await fetch('/api/diagram/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              subject: createdQuiz.subject,
              topic: createdQuiz.topic,
              labelCount: 6,
            }),
          });
          if (diagRes.ok) {
            const diagData = await diagRes.json();
            createdDiagram = diagData.diagram;
          }
        } catch {
          // Quiz still succeeded; proceed without blocking the user
        }
      }

      onQuizCreated(createdQuiz, createdDiagram);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong while generating your quiz.'
      );
    } finally {
      setIsLoading(false);
      setStatusMessage('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          Create a Class 7 AI Quiz
        </h1>
        <p className="text-base text-slate-600 mt-2">
          Start from any school subject and chapter, upload a PDF or page photo, or paste your class notes.
        </p>
      </div>

      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Quiz source mode"
        className="inline-flex p-1 bg-slate-100 rounded-xl mb-6 max-w-full overflow-x-auto"
      >
        {(
          [
            { id: 'topic', label: 'From Topic & Subject' },
            { id: 'upload', label: 'Upload PDF / File' },
            { id: 'notes', label: 'Paste Notes' },
          ] as Array<{ id: CreateMode; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={mode === tab.id}
            onClick={() => {
              setMode(tab.id);
              setError('');
              if (tab.id === 'upload') setSubject('auto');
              else if (subject === 'auto') setSubject('science');
            }}
            className={`px-4 py-2 text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              mode === tab.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-7"
        noValidate
      >
        {/* Source Panel */}
        {mode === 'upload' && (
          <div className="space-y-3">
            <label htmlFor="quiz-file-input" className="block text-sm font-semibold text-slate-900">
              Upload your PDF, textbook photo, or notes file
            </label>
            <input
              ref={fileInputRef}
              id="quiz-file-input"
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.csv,application/pdf,image/png,image/jpeg,image/webp,text/plain"
              className="sr-only"
              onChange={(e) => validateAndSetFile(e.target.files?.[0] ?? null)}
            />

            {!file ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  validateAndSetFile(e.dataTransfer.files?.[0] ?? null);
                }}
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                  isDragging
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-300 bg-slate-50/60 hover:border-slate-400'
                }`}
              >
                <Upload className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-900">
                  Drag and drop your study file here
                </p>
                <p className="text-xs text-slate-500 mt-1">{ACCEPTED_EXT_LABEL}</p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 px-4 py-2 text-sm font-semibold text-blue-700 bg-white border border-blue-200 hover:bg-blue-50 rounded-lg cursor-pointer"
                >
                  Browse Files
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-4 p-4 rounded-xl border border-emerald-200 bg-emerald-50/70">
                <div className="flex items-center gap-3 min-w-0">
                  {file.type.startsWith('image/') ? (
                    <ImageIcon className="w-6 h-6 text-emerald-700 shrink-0" />
                  ) : (
                    <FileText className="w-6 h-6 text-emerald-700 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{file.name}</p>
                    <p className="text-xs text-slate-600">
                      {formatFileSize(file.size)} · Ready to analyze
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => {
                    setFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-white border border-rose-200 hover:bg-rose-50 rounded-lg shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            )}
          </div>
        )}

        {mode === 'notes' && (
          <div className="space-y-2">
            <label htmlFor="quiz-notes-input" className="block text-sm font-semibold text-slate-900">
              Paste your chapter notes or summary
            </label>
            <textarea
              id="quiz-notes-input"
              rows={6}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Paste bullet points, definitions, dates, or formulas from your Class 7 notebook here..."
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none resize-y"
            />
            <p className="text-xs text-slate-500 tabular-nums">{notes.length} characters</p>
          </div>
        )}

        {/* Subject & Topic */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label htmlFor="quiz-subject-select" className="block text-sm font-semibold text-slate-900">
              Subject
            </label>
            <select
              id="quiz-subject-select"
              value={subject}
              onChange={(e) => setSubject(e.target.value as 'auto' | SubjectId)}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
            >
              {mode === 'upload' && <option value="auto">Auto-detect from file</option>}
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="quiz-topic-input" className="block text-sm font-semibold text-slate-900">
              {mode === 'upload' ? 'Focus topic (optional)' : 'Chapter or topic name'}
            </label>
            <input
              id="quiz-topic-input"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={
                selectedSubjectMeta
                  ? `e.g., ${selectedSubjectMeta.chapters[0]}`
                  : 'e.g., Heat & Temperature'
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
            />
          </div>
        </div>

        {/* Quick chapter suggestions when a subject is selected */}
        {mode === 'topic' && selectedSubjectMeta && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500">
              Popular {selectedSubjectMeta.label} chapters
            </p>
            <div className="flex flex-wrap gap-2">
              {selectedSubjectMeta.chapters.map((chapter) => (
                <button
                  key={chapter}
                  type="button"
                  onClick={() => setTopic(chapter)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    topic === chapter
                      ? 'bg-blue-50 border-blue-400 text-blue-700'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {chapter}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quiz Settings */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2 border-t border-slate-100">
          <div className="space-y-2">
            <label htmlFor="quiz-difficulty" className="block text-sm font-semibold text-slate-900">
              Difficulty
            </label>
            <select
              id="quiz-difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 outline-none"
            >
              <option value="easy">Easy (Warm-up)</option>
              <option value="medium">Medium (Exam Standard)</option>
              <option value="challenge">Challenge (Harder)</option>
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="quiz-count" className="block text-sm font-semibold text-slate-900">
              Number of questions
            </label>
            <select
              id="quiz-count"
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 outline-none tabular-nums"
            >
              <option value={5}>5 questions</option>
              <option value={8}>8 questions</option>
              <option value={10}>10 questions</option>
              <option value={12}>12 questions</option>
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="quiz-style" className="block text-sm font-semibold text-slate-900">
              Question style
            </label>
            <select
              id="quiz-style"
              value={questionStyle}
              onChange={(e) => setQuestionStyle(e.target.value as QuestionStyle)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 outline-none"
            >
              <option value="mixed">Mixed (Recommended)</option>
              <option value="mcq">Multiple Choice only</option>
              <option value="true-false">True or False only</option>
              <option value="fill-blank">Fill in the Blank only</option>
            </select>
          </div>
        </div>

        {/* Optional Editable Diagram Toggle */}
        <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer">
          <input
            type="checkbox"
            checked={includeDiagram}
            onChange={(e) => setIncludeDiagram(e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          <div>
            <span className="text-sm font-semibold text-slate-900 block">
              Also generate an editable layered SVG diagram
            </span>
            <span className="text-xs text-slate-600">
              Saves a matching multi-layer study diagram in Diagram Lab that you can toggle, relabel, and recolor.
            </span>
          </div>
        </label>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-wait"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {statusMessage || 'Generating…'}
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Quiz
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
