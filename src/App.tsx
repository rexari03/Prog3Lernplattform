import React, { useEffect, useState } from 'react';
import { useTheme } from './hooks/useTheme';
import { useRouter } from './hooks/useRouter';
import { useProgress } from './hooks/useProgress';
import { Layout } from './components/Layout';
import { SearchModal } from './components/SearchModal';
import { DashboardPage } from './pages/DashboardPage';
import { ChapterPage } from './pages/ChapterPage';
import { LessonPage } from './pages/LessonPage';
import { LearningPathsPage } from './pages/LearningPathsPage';
import { LabsHubPage } from './pages/LabsHubPage';
import { ExercisesPage } from './pages/ExercisesPage';
import { ExamTrainerPage } from './pages/ExamTrainerPage';
import { GlossaryPage } from './pages/GlossaryPage';

export const App: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { route, navigate } = useRouter();
  const {
    progress,
    toggleLessonComplete,
    recordQuizAnswer,
    toggleExerciseComplete,
    setFlashcardBox,
    setLastVisitedLesson,
  } = useProgress();
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const renderPage = () => {
    switch (route.page) {
      case 'dashboard':
        return <DashboardPage progress={progress} onNavigate={navigate} />;
      case 'chapter':
        return <ChapterPage chapterId={route.chapterId} progress={progress} onNavigate={navigate} />;
      case 'lesson':
        return (
          <LessonPage
            lessonId={route.lessonId}
            progress={progress}
            onToggleComplete={toggleLessonComplete}
            onRecordQuizAnswer={recordQuizAnswer}
            onSetLastVisited={setLastVisitedLesson}
            onNavigate={navigate}
          />
        );
      case 'learning-paths':
        return <LearningPathsPage progress={progress} onNavigate={navigate} />;
      case 'labs':
        return <LabsHubPage labId={route.labId} onNavigate={navigate} />;
      case 'exercises':
        return (
          <ExercisesPage
            progress={progress}
            onToggleExerciseComplete={toggleExerciseComplete}
          />
        );
      case 'exam-trainer':
        return (
          <ExamTrainerPage
            progress={progress}
            onRecordQuizAnswer={recordQuizAnswer}
            onSetFlashcardBox={setFlashcardBox}
          />
        );
      case 'glossary':
        return <GlossaryPage onNavigate={navigate} />;
    }
  };

  const routeKey = JSON.stringify(route);

  return (
    <>
      <Layout
        route={route}
        onNavigate={navigate}
        completedLessons={progress.completedLessons}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenSearch={() => setSearchOpen(true)}
      >
        <div key={routeKey} className="page-stage">
          {renderPage()}
        </div>
      </Layout>

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
      />
    </>
  );
};

export default App;
