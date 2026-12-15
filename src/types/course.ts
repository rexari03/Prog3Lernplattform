export type LabId =
  | 'compilation-pipeline'
  | 'control-flow'
  | 'memory-layout'
  | 'pointer-memory'
  | 'call-stack'
  | 'format-io'
  | 'linked-list'
  | 'cpp-transition'
  | 'cpp-oop-lifecycle';

export type CalloutVariant = 'info' | 'warning' | 'tip' | 'exam-trap' | 'comparison';

export type ContentBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'bullets'; title?: string; items: string[] }
  | { type: 'ordered'; title?: string; items: string[] }
  | {
      type: 'code';
      language: 'c' | 'cpp' | 'makefile' | 'bash' | 'text';
      title?: string;
      code: string;
      caption?: string;
      highlightLines?: number[];
    }
  | {
      type: 'callout';
      variant: CalloutVariant;
      title: string;
      body: string;
      code?: string;
    }
  | {
      type: 'table';
      title?: string;
      headers: string[];
      rows: string[][];
      caption?: string;
    }
  | {
      type: 'diagram';
      title?: string;
      ascii: string;
      caption?: string;
    }
  | {
      type: 'comparison';
      leftTitle: string;
      leftCode?: string;
      leftPoints: string[];
      rightTitle: string;
      rightCode?: string;
      rightPoints: string[];
    }
  | {
      type: 'lab';
      labId: LabId;
      initialTab?: string;
      title?: string;
      intro?: string;
    };

export interface LessonSection {
  id: string;
  heading: string;
  blocks: ContentBlock[];
}

export interface QuizQuestion {
  id: string;
  chapterId: string;
  lessonId?: string;
  type: 'single-choice' | 'code-output' | 'true-false';
  question: string;
  code?: string;
  language?: 'c' | 'cpp';
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'basis' | 'klausur' | 'vertiefung';
}

export interface Lesson {
  id: string;
  chapterId: string;
  number: string;
  title: string;
  subtitle: string;
  readingTimeMin: number;
  tags: string[];
  summary: string;
  sections: LessonSection[];
  keyTakeaways: string[];
  relatedLessonIds: string[];
  labId?: LabId;
  quiz: QuizQuestion[];
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  accentColor: string;
  iconName: string;
  lectureRef?: string;
  learningGoals: string[];
  labId: LabId;
  labTitle: string;
  labDescription: string;
  lessons: Lesson[];
}

export interface LearningPath {
  id: string;
  title: string;
  description: string;
  accentColor: string;
  lessonIds: string[];
  connectionNote: string;
}

export interface ExerciseItem {
  id: string;
  sheetTitle: string;
  taskNumber: string;
  title: string;
  chapterId: string;
  difficulty: 'basis' | 'klausur' | 'vertiefung';
  prompt: string;
  starterCode?: string;
  buggyCode?: string;
  hints: string[];
  solutionCode?: string;
  solutionLanguage?: 'c' | 'cpp';
  explanationPoints: string[];
}

export interface Flashcard {
  id: string;
  chapterId: string;
  front: string;
  code?: string;
  back: string;
  tag: string;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  category:
    | 'C-Grundlagen'
    | 'Speicher & Zeiger'
    | 'Funktionen & Module'
    | 'Ein-/Ausgabe'
    | 'Datenstrukturen'
    | 'C++'
    | 'Werkzeuge';
  chapterId: string;
  shortDef: string;
  example?: string;
  relatedLessonId?: string;
}

export interface LabProps {
  initialTab?: string;
  compact?: boolean;
}
