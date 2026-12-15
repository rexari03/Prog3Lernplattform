import React from 'react';
import { LabId, LabProps } from '../types/course';
import { CompilationPipelineLab } from './CompilationPipelineLab';
import { ControlFlowLab } from './ControlFlowLab';
import { MemoryLayoutLab } from './MemoryLayoutLab';
import { PointerMemoryLab } from './PointerMemoryLab';
import { CallStackLab } from './CallStackLab';
import { FormatIOLab } from './FormatIOLab';
import { LinkedListLab } from './LinkedListLab';
import { CppTransitionLab } from './CppTransitionLab';
import { CppOopLifecycleLab } from './CppOopLifecycleLab';

export interface LabMeta {
  id: LabId;
  chapterNumber: number;
  chapterId: string;
  title: string;
  subtitle: string;
  topics: string[];
  defaultTab: string;
}

export const LAB_METADATA: LabMeta[] = [
  {
    id: 'compilation-pipeline',
    chapterNumber: 1,
    chapterId: 'ch1-uebersetzung',
    title: 'GCC-Pipeline & Makefile-Studio',
    subtitle: 'Präprozessor (.i), Compiler (.s), Assembler (.o), Linker & inkrementelle Builds',
    topics: ['-E / -S / -c Flags', 'Makro-Expansion', 'Makefile-Abhängigkeiten'],
    defaultTab: 'pipeline',
  },
  {
    id: 'control-flow',
    chapterNumber: 2,
    chapterId: 'ch2-kontrollstrukturen',
    title: 'Kontrollfluss & Short-Circuit-Labor',
    subtitle: 'Kurzschlussauswertung, switch-Fallthrough und C-Wahrheitswerte',
    topics: ['&& / || Stepper', 'switch ohne break', 'if (x = 0) Falle'],
    defaultTab: 'short-circuit',
  },
  {
    id: 'memory-layout',
    chapterNumber: 3,
    chapterId: 'ch3-datenorganisation',
    title: 'Speicherlayout & Struct-Padding-Labor',
    subtitle: 'Alignment, Padding-Bytes, Row-Major 2D-Arrays und Nullterminator-Inspektor',
    topics: ['sizeof(struct)', '2D-Array vs. Java', '\\0 & Buffer-Overread'],
    defaultTab: 'struct-padding',
  },
  {
    id: 'pointer-memory',
    chapterNumber: 4,
    chapterId: 'ch4-zeiger',
    title: 'Zeiger- & Heap-Speicher-Labor',
    subtitle: 'Adressarithmetik, const-Leseregel und malloc/free-Fehleranalyse',
    topics: ['p++ Schrittweite', 'const-Zeiger-Regel', 'Leaks & Dangling Pointer'],
    defaultTab: 'arithmetic',
  },
  {
    id: 'call-stack',
    chapterNumber: 5,
    chapterId: 'ch5-funktionen',
    title: 'Call-Stack, Callbacks & Speicherklassen',
    subtitle: 'Call-by-Value vs. Zeiger-Swap, qsort-Funktionszeiger und static/extern',
    topics: ['Stack-Frames', 'qsort Comparator', 'auto / static / extern'],
    defaultTab: 'swap-stack',
  },
  {
    id: 'format-io',
    chapterNumber: 6,
    chapterId: 'ch6-ein-ausgabe',
    title: 'Format-I/O & stdin-Puffer-Labor',
    subtitle: 'printf-Formatstring-Werkbank und interaktiver stdin-Puffer-Debugger',
    topics: ['Flags & Präzision', 'scanf \\n-Falle', 'fgets / puffer_leeren'],
    defaultTab: 'printf',
  },
  {
    id: 'linked-list',
    chapterNumber: 7,
    chapterId: 'ch7-datenstrukturen',
    title: 'Verkettete-Listen-Visualizer',
    subtitle: 'Heap-Knoten, sortiertes Einfügen (Aufgabe 8.1) und Zeigerreihenfolge-Falle',
    topics: ['prev/curr Einfügen', 'Knoten entfernen', 'Abgetrennte Liste'],
    defaultTab: 'operations',
  },
  {
    id: 'cpp-transition',
    chapterNumber: 8,
    chapterId: 'ch8-von-c-zu-cpp',
    title: 'C → C++ Transitions-Studio',
    subtitle: 'Side-by-Side Diff, Referenz-Bindungstester und Overload-Resolver',
    topics: ['C vs. C++ Diff', 'T& vs. const T&', 'Overload-Resolution'],
    defaultTab: 'diff',
  },
  {
    id: 'cpp-oop-lifecycle',
    chapterNumber: 9,
    chapterId: 'ch9-klassen-objekte',
    title: 'C++ OOP- & Dreier-Regel-Labor',
    subtitle: 'Lebenszyklus-Tracer (Quiz 10.1–10.5), Dreier-Regel-Heap und const/this/friend-Prüfer',
    topics: ['Konstruktion/Destruktion', 'Dreier-Regel', 'const & friend'],
    defaultTab: 'lifecycle',
  },
];

export const LAB_COMPONENTS: Record<LabId, React.FC<LabProps>> = {
  'compilation-pipeline': CompilationPipelineLab,
  'control-flow': ControlFlowLab,
  'memory-layout': MemoryLayoutLab,
  'pointer-memory': PointerMemoryLab,
  'call-stack': CallStackLab,
  'format-io': FormatIOLab,
  'linked-list': LinkedListLab,
  'cpp-transition': CppTransitionLab,
  'cpp-oop-lifecycle': CppOopLifecycleLab,
};

export function getLabMeta(labId: LabId): LabMeta | undefined {
  return LAB_METADATA.find((m) => m.id === labId);
}
