import { useCallback, useEffect, useState } from 'react';

export interface QuizAnswerRecord {
  selectedIndex: number;
  isCorrect: boolean;
}

export interface ProgressState {
  completedLessons: string[];
  quizAnswers: Record<string, QuizAnswerRecord>;
  completedExercises: string[];
  flashcardBoxes: Record<string, number>;
  lastVisitedLessonId?: string;
}

const STORAGE_KEY = 'prog3-lernplattform-progress-v1';

const DEFAULT_STATE: ProgressState = {
  completedLessons: [],
  quizAnswers: {},
  completedExercises: [],
  flashcardBoxes: {},
};

function loadProgress(): ProgressState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      quizAnswers: parsed.quizAnswers && typeof parsed.quizAnswers === 'object' ? parsed.quizAnswers : {},
      completedExercises: Array.isArray(parsed.completedExercises) ? parsed.completedExercises : [],
      flashcardBoxes:
        parsed.flashcardBoxes && typeof parsed.flashcardBoxes === 'object' ? parsed.flashcardBoxes : {},
      lastVisitedLessonId:
        typeof parsed.lastVisitedLessonId === 'string' ? parsed.lastVisitedLessonId : undefined,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(loadProgress);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const toggleLessonComplete = useCallback((lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.completedLessons.includes(lessonId);
      return {
        ...prev,
        completedLessons: exists
          ? prev.completedLessons.filter((id) => id !== lessonId)
          : [...prev.completedLessons, lessonId],
      };
    });
  }, []);

  const markLessonComplete = useCallback((lessonId: string) => {
    setProgress((prev) => {
      if (prev.completedLessons.includes(lessonId)) return prev;
      return {
        ...prev,
        completedLessons: [...prev.completedLessons, lessonId],
      };
    });
  }, []);

  const isLessonComplete = useCallback(
    (lessonId: string) => progress.completedLessons.includes(lessonId),
    [progress.completedLessons]
  );

  const recordQuizAnswer = useCallback((questionId: string, selectedIndex: number, isCorrect: boolean) => {
    setProgress((prev) => ({
      ...prev,
      quizAnswers: {
        ...prev.quizAnswers,
        [questionId]: { selectedIndex, isCorrect },
      },
    }));
  }, []);

  const toggleExerciseComplete = useCallback((exerciseId: string) => {
    setProgress((prev) => {
      const exists = prev.completedExercises.includes(exerciseId);
      return {
        ...prev,
        completedExercises: exists
          ? prev.completedExercises.filter((id) => id !== exerciseId)
          : [...prev.completedExercises, exerciseId],
      };
    });
  }, []);

  const setFlashcardBox = useCallback((cardId: string, box: number) => {
    setProgress((prev) => ({
      ...prev,
      flashcardBoxes: {
        ...prev.flashcardBoxes,
        [cardId]: Math.max(1, Math.min(3, box)),
      },
    }));
  }, []);

  const setLastVisitedLesson = useCallback((lessonId: string) => {
    setProgress((prev) => {
      if (prev.lastVisitedLessonId === lessonId) return prev;
      return {
        ...prev,
        lastVisitedLessonId: lessonId,
      };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_STATE);
  }, []);

  return {
    progress,
    toggleLessonComplete,
    markLessonComplete,
    isLessonComplete,
    recordQuizAnswer,
    toggleExerciseComplete,
    setFlashcardBox,
    setLastVisitedLesson,
    resetProgress,
  };
}
