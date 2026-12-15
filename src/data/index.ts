import {
  Chapter,
  ExerciseItem,
  Flashcard,
  GlossaryEntry,
  LearningPath,
  Lesson,
  QuizQuestion,
} from '../types/course';
import { ch1Uebersetzung } from './chapters/ch1-uebersetzung';
import { ch2Kontrollstrukturen } from './chapters/ch2-kontrollstrukturen';
import { ch3Datenorganisation } from './chapters/ch3-datenorganisation';
import { ch4Zeiger } from './chapters/ch4-zeiger';
import { ch5Funktionen } from './chapters/ch5-funktionen';
import { ch6EinAusgabe } from './chapters/ch6-ein-ausgabe';
import { ch7Datenstrukturen } from './chapters/ch7-datenstrukturen';
import { ch8VonCZuCpp } from './chapters/ch8-von-c-zu-cpp';
import { ch9KlassenObjekte } from './chapters/ch9-klassen-objekte';
import {
  part1Exercises,
  part1Flashcards,
  part1Glossary,
} from './extras/part1-extras';
import {
  learningPaths as part2LearningPaths,
  part2Exercises,
  part2Flashcards,
  part2Glossary,
} from './extras/part2-extras';
import {
  part3Exercises,
  part3Flashcards,
  part3Glossary,
  part3LearningPaths,
} from './extras/part3-extras';

export const chapters: Chapter[] = [
  ch1Uebersetzung,
  ch2Kontrollstrukturen,
  ch3Datenorganisation,
  ch4Zeiger,
  ch5Funktionen,
  ch6EinAusgabe,
  ch7Datenstrukturen,
  ch8VonCZuCpp,
  ch9KlassenObjekte,
];

export const learningPaths: LearningPath[] = [...part2LearningPaths, ...part3LearningPaths];
export const allExercises: ExerciseItem[] = [...part1Exercises, ...part2Exercises, ...part3Exercises];
export const allFlashcards: Flashcard[] = [...part1Flashcards, ...part2Flashcards, ...part3Flashcards];
export const allGlossaryEntries: GlossaryEntry[] = [...part1Glossary, ...part2Glossary, ...part3Glossary];

export const allLessons: Lesson[] = chapters.flatMap((c) => c.lessons);

export const allQuizQuestions: QuizQuestion[] = allLessons.flatMap((l) => l.quiz);

export function getChapterById(chapterId: string): Chapter | undefined {
  return chapters.find((c) => c.id === chapterId);
}

export function getLessonById(lessonId: string): Lesson | undefined {
  return allLessons.find((l) => l.id === lessonId);
}

export function getAdjacentLessons(lessonId: string): { prev?: Lesson; next?: Lesson } {
  const idx = allLessons.findIndex((l) => l.id === lessonId);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? allLessons[idx - 1] : undefined,
    next: idx < allLessons.length - 1 ? allLessons[idx + 1] : undefined,
  };
}
