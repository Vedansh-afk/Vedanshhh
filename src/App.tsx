import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { CreateQuizView } from './components/CreateQuizView';
import { QuizPlayerView } from './components/QuizPlayerView';
import { ResultsView } from './components/ResultsView';
import { DiagramLabView } from './components/DiagramLabView';
import { LibraryView } from './components/LibraryView';
import { STARTER_QUIZZES } from './data/starterQuizzes';
import { STARTER_DIAGRAMS } from './data/starterDiagrams';
import type {
  AppView,
  Quiz,
  QuizAttempt,
  StudyDiagram,
  SubjectId,
} from './types';
import { buildRetryMissedQuiz, computeStudyStats } from './utils/quizLogic';
import {
  loadAttempts,
  loadSavedDiagrams,
  loadSavedQuizzes,
  saveAttempts,
  saveDiagrams,
  saveQuizzes,
} from './utils/storage';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [savedQuizzes, setSavedQuizzes] = useState<Quiz[]>(() => loadSavedQuizzes());
  const [attempts, setAttempts] = useState<QuizAttempt[]>(() => loadAttempts());
  const [savedDiagrams, setSavedDiagrams] = useState<StudyDiagram[]>(() => loadSavedDiagrams());

  const [createConfig, setCreateConfig] = useState<{
    mode: 'topic' | 'upload' | 'notes';
    subject: SubjectId;
    topic: string;
  }>({ mode: 'topic', subject: 'science', topic: '' });

  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [lastAttempt, setLastAttempt] = useState<QuizAttempt | null>(null);
  const [activeDiagramId, setActiveDiagramId] = useState<string | undefined>(undefined);

  useEffect(() => {
    saveQuizzes(savedQuizzes);
  }, [savedQuizzes]);

  useEffect(() => {
    saveAttempts(attempts);
  }, [attempts]);

  useEffect(() => {
    saveDiagrams(savedDiagrams);
  }, [savedDiagrams]);

  // Support ?autostart=1 shortcut straight into the first starter quiz
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      setActiveQuiz(STARTER_QUIZZES[0]);
      setActiveView('play');
    }
  }, []);

  const allQuizzes = useMemo(
    () => [...savedQuizzes, ...STARTER_QUIZZES],
    [savedQuizzes]
  );

  const allDiagrams = useMemo(
    () => [...savedDiagrams, ...STARTER_DIAGRAMS],
    [savedDiagrams]
  );

  const stats = useMemo(
    () => computeStudyStats(attempts, savedQuizzes.length),
    [attempts, savedQuizzes.length]
  );

  const navigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCreate = (
    mode: 'topic' | 'upload' | 'notes' = 'topic',
    subject: SubjectId = 'science',
    topic = ''
  ) => {
    setCreateConfig({ mode, subject, topic });
    navigate('create');
  };

  const handleStartQuiz = (quiz: Quiz) => {
    setActiveQuiz(quiz);
    setLastAttempt(null);
    navigate('play');
  };

  const handleQuizCreated = (quiz: Quiz, linkedDiagram?: StudyDiagram) => {
    setSavedQuizzes((prev) => [quiz, ...prev]);
    if (linkedDiagram) {
      setSavedDiagrams((prev) => [linkedDiagram, ...prev]);
      setActiveDiagramId(linkedDiagram.id);
    }
    handleStartQuiz(quiz);
  };

  const handleQuizComplete = (attempt: QuizAttempt) => {
    setAttempts((prev) => [attempt, ...prev]);
    setLastAttempt(attempt);
    navigate('results');
  };

  const handleRetryMissed = () => {
    if (!activeQuiz || !lastAttempt) return;
    const retryQuiz = buildRetryMissedQuiz(activeQuiz, lastAttempt.missedQuestionIds);
    if (retryQuiz) {
      handleStartQuiz(retryQuiz);
    }
  };

  const handleDeleteQuiz = (quizId: string) => {
    setSavedQuizzes((prev) => prev.filter((q) => q.id !== quizId));
  };

  const handleSaveDiagram = (diagram: StudyDiagram) => {
    setSavedDiagrams((prev) => {
      const exists = prev.some((d) => d.id === diagram.id);
      if (exists) {
        return prev.map((d) => (d.id === diagram.id ? diagram : d));
      }
      return [diagram, ...prev];
    });
  };

  const handleDeleteDiagram = (diagramId: string) => {
    setSavedDiagrams((prev) => prev.filter((d) => d.id !== diagramId));
  };

  const handleOpenDiagram = (diagram?: StudyDiagram) => {
    setActiveDiagramId(diagram?.id ?? allDiagrams[0]?.id);
    navigate('diagram');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FC] text-slate-900">
      <Header activeView={activeView} onNavigate={navigate} />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            quizzes={allQuizzes}
            diagrams={allDiagrams}
            stats={stats}
            onStartQuiz={handleStartQuiz}
            onCreateWithSubject={(subject, chapter) => handleOpenCreate('topic', subject, chapter ?? '')}
            onOpenCreate={(mode) => handleOpenCreate(mode)}
            onOpenDiagram={handleOpenDiagram}
          />
        )}

        {activeView === 'create' && (
          <CreateQuizView
            initialMode={createConfig.mode}
            initialSubject={createConfig.subject}
            initialTopic={createConfig.topic}
            onQuizCreated={handleQuizCreated}
            onCancel={() => navigate('home')}
          />
        )}

        {activeView === 'play' && activeQuiz && (
          <QuizPlayerView
            quiz={activeQuiz}
            onComplete={handleQuizComplete}
            onExit={() => navigate('home')}
          />
        )}

        {activeView === 'results' && activeQuiz && lastAttempt && (
          <ResultsView
            quiz={activeQuiz}
            attempt={lastAttempt}
            onRetryAll={() => handleStartQuiz(activeQuiz)}
            onRetryMissed={handleRetryMissed}
            onOpenDiagramLab={() => handleOpenDiagram()}
            onBackHome={() => navigate('home')}
          />
        )}

        {activeView === 'diagram' && (
          <DiagramLabView
            diagrams={allDiagrams}
            initialDiagramId={activeDiagramId}
            onSaveDiagram={handleSaveDiagram}
          />
        )}

        {activeView === 'library' && (
          <LibraryView
            savedQuizzes={savedQuizzes}
            starterQuizzes={STARTER_QUIZZES}
            attempts={attempts}
            diagrams={allDiagrams}
            onStartQuiz={handleStartQuiz}
            onDeleteQuiz={handleDeleteQuiz}
            onOpenDiagram={handleOpenDiagram}
            onDeleteDiagram={handleDeleteDiagram}
            onCreateNew={() => handleOpenCreate('upload')}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>vedanshhh quizzerr · Interactive Class 7 exam practice across every subject</p>
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => navigate('home')} className="hover:text-slate-900 cursor-pointer">
              Subjects
            </button>
            <button type="button" onClick={() => navigate('create')} className="hover:text-slate-900 cursor-pointer">
              Create Quiz
            </button>
            <button type="button" onClick={() => navigate('diagram')} className="hover:text-slate-900 cursor-pointer">
              Diagram Lab
            </button>
            <button type="button" onClick={() => navigate('library')} className="hover:text-slate-900 cursor-pointer">
              My Quizzes
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
