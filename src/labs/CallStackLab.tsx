import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Layers,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Database,
  Code2,
} from 'lucide-react';
import type { LabProps } from '../types/course';

type TabId = 'swap-stack' | 'callbacks' | 'storage';
type SwapMode = 'value' | 'pointer';
type ComparatorId = 'cmp_asc' | 'cmp_desc' | 'cmp_abs';
type StorageKind = 'auto' | 'static-local' | 'static-global' | 'extern';

interface StackVar {
  name: string;
  type: string;
  address: string;
  value: string;
  changed?: boolean;
  pointsTo?: 'a' | 'b';
}

interface StackFrame {
  fn: string;
  active?: boolean;
  popped?: boolean;
  vars: StackVar[];
}

interface SwapStep {
  line: number;
  title: string;
  description: string;
  status: 'info' | 'warning' | 'success' | 'danger';
  frames: StackFrame[];
  arrowTarget?: { from: 'px' | 'py'; to: 'a' | 'b'; writing?: boolean }[];
}

const SWAP_VALUE_CODE = [
  'void swap_by_value(int x, int y) {',
  '    int tmp = x;',
  '    x = y;',
  '    y = tmp;',
  '}',
  '',
  'int main(void) {',
  '    int a = 5, b = 9;',
  '    swap_by_value(a, b);',
  '    return 0; // a=5, b=9',
  '}',
];

const SWAP_POINTER_CODE = [
  'void swap_by_pointer(int* px, int* py) {',
  '    int tmp = *px;',
  '    *px = *py;',
  '    *py = tmp;',
  '}',
  '',
  'int main(void) {',
  '    int a = 5, b = 9;',
  '    swap_by_pointer(&a, &b);',
  '    return 0; // a=9, b=5',
  '}',
];

const VALUE_STEPS: SwapStep[] = [
  {
    line: 8,
    title: 'Variablen in main() angelegt',
    description:
      'Im Stack-Frame von main() liegen a (0x7ffd0100) = 5 und b (0x7ffd0104) = 9.',
    status: 'info',
    frames: [
      {
        fn: 'main()',
        active: true,
        vars: [
          { name: 'a', type: 'int', address: '0x7ffd0100', value: '5' },
          { name: 'b', type: 'int', address: '0x7ffd0104', value: '9' },
        ],
      },
    ],
  },
  {
    line: 9,
    title: 'Aufruf swap_by_value(a, b)',
    description:
      'Call-by-Value: Die Werte 5 und 9 werden in neue Parameter-Kopien x und y im Stack-Frame von swap_by_value kopiert. Andere Adressen!',
    status: 'info',
    frames: [
      {
        fn: 'main()',
        vars: [
          { name: 'a', type: 'int', address: '0x7ffd0100', value: '5' },
          { name: 'b', type: 'int', address: '0x7ffd0104', value: '9' },
        ],
      },
      {
        fn: 'swap_by_value(x, y)',
        active: true,
        vars: [
          { name: 'x', type: 'int', address: '0x7ffd00c0', value: '5', changed: true },
          { name: 'y', type: 'int', address: '0x7ffd00c4', value: '9', changed: true },
          { name: 'tmp', type: 'int', address: '0x7ffd00c8', value: '?' },
        ],
      },
    ],
  },
  {
    line: 2,
    title: 'int tmp = x;',
    description: 'tmp sichert den Wert von x (5). Die Originale a und b bleiben unberührt.',
    status: 'info',
    frames: [
      {
        fn: 'main()',
        vars: [
          { name: 'a', type: 'int', address: '0x7ffd0100', value: '5' },
          { name: 'b', type: 'int', address: '0x7ffd0104', value: '9' },
        ],
      },
      {
        fn: 'swap_by_value(x, y)',
        active: true,
        vars: [
          { name: 'x', type: 'int', address: '0x7ffd00c0', value: '5' },
          { name: 'y', type: 'int', address: '0x7ffd00c4', value: '9' },
          { name: 'tmp', type: 'int', address: '0x7ffd00c8', value: '5', changed: true },
        ],
      },
    ],
  },
  {
    line: 3,
    title: 'x = y;',
    description: 'Nur die lokale Kopie x (0x7ffd00c0) wird auf 9 gesetzt.',
    status: 'warning',
    frames: [
      {
        fn: 'main()',
        vars: [
          { name: 'a', type: 'int', address: '0x7ffd0100', value: '5' },
          { name: 'b', type: 'int', address: '0x7ffd0104', value: '9' },
        ],
      },
      {
        fn: 'swap_by_value(x, y)',
        active: true,
        vars: [
          { name: 'x', type: 'int', address: '0x7ffd00c0', value: '9', changed: true },
          { name: 'y', type: 'int', address: '0x7ffd00c4', value: '9' },
          { name: 'tmp', type: 'int', address: '0x7ffd00c8', value: '5' },
        ],
      },
    ],
  },
  {
    line: 4,
    title: 'y = tmp;',
    description:
      'Lokale Kopie y wird auf 5 gesetzt. Innerhalb von swap_by_value sind x=9 und y=5 getauscht — aber main() merkt davon nichts.',
    status: 'warning',
    frames: [
      {
        fn: 'main()',
        vars: [
          { name: 'a', type: 'int', address: '0x7ffd0100', value: '5' },
          { name: 'b', type: 'int', address: '0x7ffd0104', value: '9' },
        ],
      },
      {
        fn: 'swap_by_value(x, y)',
        active: true,
        vars: [
          { name: 'x', type: 'int', address: '0x7ffd00c0', value: '9' },
          { name: 'y', type: 'int', address: '0x7ffd00c4', value: '5', changed: true },
          { name: 'tmp', type: 'int', address: '0x7ffd00c8', value: '5' },
        ],
      },
    ],
  },
  {
    line: 10,
    title: 'Rückkehr nach main() — Tausch gescheitert!',
    description:
      'Der Stack-Frame von swap_by_value wird abgebaut (pop). a ist immer noch 5, b ist immer noch 9.',
    status: 'danger',
    frames: [
      {
        fn: 'main()',
        active: true,
        vars: [
          { name: 'a', type: 'int', address: '0x7ffd0100', value: '5' },
          { name: 'b', type: 'int', address: '0x7ffd0104', value: '9' },
        ],
      },
      {
        fn: 'swap_by_value(x, y) [abgebaut]',
        popped: true,
        vars: [
          { name: 'x', type: 'int', address: '0x7ffd00c0', value: '9' },
          { name: 'y', type: 'int', address: '0x7ffd00c4', value: '5' },
          { name: 'tmp', type: 'int', address: '0x7ffd00c8', value: '5' },
        ],
      },
    ],
  },
];

const POINTER_STEPS: SwapStep[] = [
  {
    line: 8,
    title: 'Variablen in main() angelegt',
    description:
      'Im Stack-Frame von main() liegen a (0x7ffd0100) = 5 und b (0x7ffd0104) = 9.',
    status: 'info',
    frames: [
      {
        fn: 'main()',
        active: true,
        vars: [
          { name: 'a', type: 'int', address: '0x7ffd0100', value: '5' },
          { name: 'b', type: 'int', address: '0x7ffd0104', value: '9' },
        ],
      },
    ],
  },
  {
    line: 9,
    title: 'Aufruf swap_by_pointer(&a, &b)',
    description:
      'Es werden die Adressen &a (0x7ffd0100) und &b (0x7ffd0104) übergeben. px und py zeigen direkt auf a und b in main().',
    status: 'info',
    frames: [
      {
        fn: 'main()',
        vars: [
          { name: 'a', type: 'int', address: '0x7ffd0100', value: '5' },
          { name: 'b', type: 'int', address: '0x7ffd0104', value: '9' },
        ],
      },
      {
        fn: 'swap_by_pointer(px, py)',
        active: true,
        vars: [
          { name: 'px', type: 'int*', address: '0x7ffd00c0', value: '0x7ffd0100', pointsTo: 'a', changed: true },
          { name: 'py', type: 'int*', address: '0x7ffd00c4', value: '0x7ffd0104', pointsTo: 'b', changed: true },
          { name: 'tmp', type: 'int', address: '0x7ffd00c8', value: '?' },
        ],
      },
    ],
  },
  {
    line: 2,
    title: 'int tmp = *px;',
    description:
      'Dereferenzierung *px liest an Adresse 0x7ffd0100 (= a = 5) und speichert 5 in tmp.',
    status: 'info',
    frames: [
      {
        fn: 'main()',
        vars: [
          { name: 'a', type: 'int', address: '0x7ffd0100', value: '5' },
          { name: 'b', type: 'int', address: '0x7ffd0104', value: '9' },
        ],
      },
      {
        fn: 'swap_by_pointer(px, py)',
        active: true,
        vars: [
          { name: 'px', type: 'int*', address: '0x7ffd00c0', value: '0x7ffd0100', pointsTo: 'a' },
          { name: 'py', type: 'int*', address: '0x7ffd00c4', value: '0x7ffd0104', pointsTo: 'b' },
          { name: 'tmp', type: 'int', address: '0x7ffd00c8', value: '5', changed: true },
        ],
      },
    ],
  },
  {
    line: 3,
    title: '*px = *py;',
    description:
      '*py liest 9 aus b (0x7ffd0104) und schreibt 9 direkt in die Speicherstelle von a (0x7ffd0100) in main()!',
    status: 'success',
    frames: [
      {
        fn: 'main()',
        vars: [
          { name: 'a', type: 'int', address: '0x7ffd0100', value: '9', changed: true },
          { name: 'b', type: 'int', address: '0x7ffd0104', value: '9' },
        ],
      },
      {
        fn: 'swap_by_pointer(px, py)',
        active: true,
        vars: [
          { name: 'px', type: 'int*', address: '0x7ffd00c0', value: '0x7ffd0100', pointsTo: 'a' },
          { name: 'py', type: 'int*', address: '0x7ffd00c4', value: '0x7ffd0104', pointsTo: 'b' },
          { name: 'tmp', type: 'int', address: '0x7ffd00c8', value: '5' },
        ],
      },
    ],
  },
  {
    line: 4,
    title: '*py = tmp;',
    description:
      'tmp (5) wird über *py direkt in b (0x7ffd0104) in main() geschrieben. Jetzt gilt a=9 und b=5.',
    status: 'success',
    frames: [
      {
        fn: 'main()',
        vars: [
          { name: 'a', type: 'int', address: '0x7ffd0100', value: '9' },
          { name: 'b', type: 'int', address: '0x7ffd0104', value: '5', changed: true },
        ],
      },
      {
        fn: 'swap_by_pointer(px, py)',
        active: true,
        vars: [
          { name: 'px', type: 'int*', address: '0x7ffd00c0', value: '0x7ffd0100', pointsTo: 'a' },
          { name: 'py', type: 'int*', address: '0x7ffd00c4', value: '0x7ffd0104', pointsTo: 'b' },
          { name: 'tmp', type: 'int', address: '0x7ffd00c8', value: '5' },
        ],
      },
    ],
  },
  {
    line: 10,
    title: 'Rückkehr nach main() — Tausch erfolgreich!',
    description:
      'Der Stack-Frame von swap_by_pointer wird abgebaut, aber die Änderungen an den Zieladressen in main() bleiben erhalten: a=9, b=5.',
    status: 'success',
    frames: [
      {
        fn: 'main()',
        active: true,
        vars: [
          { name: 'a', type: 'int', address: '0x7ffd0100', value: '9', changed: true },
          { name: 'b', type: 'int', address: '0x7ffd0104', value: '5', changed: true },
        ],
      },
      {
        fn: 'swap_by_pointer(px, py) [abgebaut]',
        popped: true,
        vars: [
          { name: 'px', type: 'int*', address: '0x7ffd00c0', value: '0x7ffd0100' },
          { name: 'py', type: 'int*', address: '0x7ffd00c4', value: '0x7ffd0104' },
          { name: 'tmp', type: 'int', address: '0x7ffd00c8', value: '5' },
        ],
      },
    ],
  },
];

interface QsortStep {
  array: number[];
  i: number;
  j: number;
  va: number;
  vb: number;
  cmpResult: number;
  swapped: boolean;
  reason: string;
}

function evalComparator(cmp: ComparatorId, a: number, b: number): { res: number; reason: string } {
  if (cmp === 'cmp_asc') {
    const res = a > b ? 1 : a < b ? -1 : 0;
    return {
      res,
      reason: `va (${a}) ${a < b ? '<' : a > b ? '>' : '=='} vb (${b}) → Rückgabe ${res}`,
    };
  }
  if (cmp === 'cmp_desc') {
    const res = b > a ? 1 : b < a ? -1 : 0;
    return {
      res,
      reason: `vb (${b}) ${b < a ? '<' : b > a ? '>' : '=='} va (${a}) → Rückgabe ${res}`,
    };
  }
  const aa = Math.abs(a);
  const ab = Math.abs(b);
  const res = aa > ab ? 1 : aa < ab ? -1 : a > b ? 1 : a < b ? -1 : 0;
  return {
    res,
    reason: `|${a}|=${aa} vs |${b}|=${ab} → Rückgabe ${res}`,
  };
}

function buildSortTrace(initial: number[], cmp: ComparatorId): QsortStep[] {
  const arr = [...initial];
  const steps: QsortStep[] = [];
  for (let i = 0; i < arr.length - 1; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      const va = arr[i];
      const vb = arr[j];
      const { res, reason } = evalComparator(cmp, va, vb);
      let swapped = false;
      if (res > 0) {
        arr[i] = vb;
        arr[j] = va;
        swapped = true;
      }
      steps.push({
        array: [...arr],
        i,
        j,
        va,
        vb,
        cmpResult: res,
        swapped,
        reason,
      });
    }
  }
  return steps;
}

const COMPARATOR_SNIPPETS: Record<ComparatorId, { label: string; code: string; desc: string }> = {
  cmp_asc: {
    label: 'cmp_asc (aufsteigend)',
    desc: 'Gibt <0 zurück, wenn *a < *b, 0 bei Gleichheit, >0 wenn *a > *b (überlaufsicher ohne Subtraktion!).',
    code: `int cmp_asc(const void* a, const void* b) {
    int va = *(const int*)a;
    int vb = *(const int*)b;
    return (va > vb) - (va < vb);
}`,
  },
  cmp_desc: {
    label: 'cmp_desc (absteigend)',
    desc: 'Dreht die Vergleichsrichtung um: Größere Werte stehen weiter vorne.',
    code: `int cmp_desc(const void* a, const void* b) {
    int va = *(const int*)a;
    int vb = *(const int*)b;
    return (vb > va) - (vb < va);
}`,
  },
  cmp_abs: {
    label: 'cmp_abs (nach Betrag)',
    desc: 'Vergleicht |va| und |vb|; bei gleichem Betrag entscheidet das Vorzeichen.',
    code: `int cmp_abs(const void* a, const void* b) {
    int va = *(const int*)a;
    int vb = *(const int*)b;
    int aa = va < 0 ? -va : va;
    int ab = vb < 0 ? -vb : vb;
    if (aa != ab) return (aa > ab) - (aa < ab);
    return (va > vb) - (va < vb);
}`,
  },
};

const STORAGE_INFO: Record<
  StorageKind,
  {
    title: string;
    keyword: string;
    segment: string;
    lifetime: string;
    scope: string;
    defaultInit: string;
    snippet: string;
    note: string;
  }
> = {
  auto: {
    title: 'auto (lokale Variable)',
    keyword: 'int x = 0; (auto implizit)',
    segment: 'Stack',
    lifetime: 'Nur während des Block-/Funktionsaufrufs',
    scope: 'Block-lokal (keine Linkage)',
    defaultInit: 'Unbestimmt (Garbage!)',
    snippet: `void f(void) {
    int x = 0; // liegt auf dem Stack
    x++;
} // x wird beim return zerstört`,
    note: 'Standard für alle lokalen Variablen in C. Jedes Betreten der Funktion legt x neu an.',
  },
  'static-local': {
    title: 'static lokal',
    keyword: 'static int count = 0;',
    segment: '.bss (bei 0) / .data (sonst)',
    lifetime: 'Gesamte Programmlaufzeit',
    scope: 'Nur innerhalb der Funktion sichtbar',
    defaultInit: 'Automatisch 0',
    snippet: `void zaehle(void) {
    static int count = 0; // einmalig vor main()
    count++;
    printf("count = %d\\n", count);
}`,
    note: 'Kombiniert dauerhafte Lebensdauer mit lokaler Sichtbarkeit — ideal für Zähler oder Zustände ohne globale Verschmutzung.',
  },
  'static-global': {
    title: 'static global (Internal Linkage)',
    keyword: 'static int modul_id = 42;',
    segment: '.data / .bss',
    lifetime: 'Gesamte Programmlaufzeit',
    scope: 'Nur in dieser .c-Datei sichtbar',
    defaultInit: 'Automatisch 0',
    snippet: `// datei_a.c
static int geheim = 42; // privat für datei_a.c!
static void hilfsfn(void) { /* nicht exportiert */ }`,
    note: 'Wichtig für saubere Modularisierung in C: verhindert Namenskollisionen beim Linken über mehrere .c-Dateien.',
  },
  extern: {
    title: 'extern (External Linkage)',
    keyword: 'extern int g_config;',
    segment: '.data / .bss (in definierender .c-Datei)',
    lifetime: 'Gesamte Programmlaufzeit',
    scope: 'Programmweit über mehrere Übersetzungseinheiten',
    defaultInit: 'Automatisch 0 (bei Definition)',
    snippet: `// config.h
extern int g_config; // NUR Deklaration (kein Speicher!)

// config.c
int g_config = 1;    // Definition (reserviert Speicher)`,
    note: 'extern deklariert eine anderswo definierte globale Variable — sonst meldet der Linker "multiple definition".',
  },
};

const PRESET_ARRAYS = [
  [-12, 7, -3, 25, 0, -8],
  [42, -5, 19, -30, 8, -19],
  [3, 1, -4, 1, 5, -9],
];

export const CallStackLab: React.FC<LabProps> = ({ initialTab, compact }) => {
  const validTab = (t?: string): TabId =>
    t === 'callbacks' || t === 'storage' || t === 'swap-stack' ? t : 'swap-stack';

  const [activeTab, setActiveTab] = useState<TabId>(validTab(initialTab));

  useEffect(() => {
    if (initialTab) setActiveTab(validTab(initialTab));
  }, [initialTab]);

  // Tab 1: Swap Stack
  const [swapMode, setSwapMode] = useState<SwapMode>('value');
  const [swapStepIdx, setSwapStepIdx] = useState(0);

  const swapSteps = swapMode === 'value' ? VALUE_STEPS : POINTER_STEPS;
  const currentSwapStep = swapSteps[Math.min(swapStepIdx, swapSteps.length - 1)];
  const swapCode = swapMode === 'value' ? SWAP_VALUE_CODE : SWAP_POINTER_CODE;

  const handleModeSwitch = (mode: SwapMode) => {
    setSwapMode(mode);
    setSwapStepIdx(0);
  };

  // Tab 2: qsort Callbacks
  const [presetIdx, setPresetIdx] = useState(0);
  const [cmpId, setCmpId] = useState<ComparatorId>('cmp_asc');
  const [sortStepIdx, setSortStepIdx] = useState(-1); // -1 = initial state

  const baseArray = PRESET_ARRAYS[presetIdx];
  const sortTrace = useMemo(() => buildSortTrace(baseArray, cmpId), [baseArray, cmpId]);
  const activeSortStep = sortStepIdx >= 0 ? sortTrace[sortStepIdx] : null;
  const displayedArray = activeSortStep ? activeSortStep.array : baseArray;

  // Tab 3: Storage classes
  const [selectedStorage, setSelectedStorage] = useState<StorageKind>('static-local');
  const [callHistory, setCallHistory] = useState<
    { callNo: number; autoVal: number; staticVal: number }[]
  >([]);

  const handleSimulateCall = () => {
    setCallHistory((prev) => {
      const nextNo = prev.length + 1;
      return [...prev, { callNo: nextNo, autoVal: 1, staticVal: nextNo }];
    });
  };

  return (
    <div className="lab-shell">
      <div className="lab-header">
        <div className="lab-title-group">
          <div className="lab-title">
            <Layers size={18} style={{ color: 'var(--accent)' }} />
            <span>Labor 5: Call-Stack, Callbacks &amp; Speicherklassen</span>
          </div>
          {!compact && (
            <div className="lab-subtitle">
              Stack-Frames bei Call-by-Value vs. Call-by-Pointer, Funktionszeiger mit qsort und
              Lebensdauer von Variablen
            </div>
          )}
        </div>
        <span className="badge badge-accent">Kapitel 5</span>
      </div>

      <div className="lab-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'swap-stack'}
          className={`lab-tab ${activeTab === 'swap-stack' ? 'active' : ''}`}
          onClick={() => setActiveTab('swap-stack')}
        >
          Call-Stack &amp; Swap
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'callbacks'}
          className={`lab-tab ${activeTab === 'callbacks' ? 'active' : ''}`}
          onClick={() => setActiveTab('callbacks')}
        >
          qsort-Callbacks
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'storage'}
          className={`lab-tab ${activeTab === 'storage' ? 'active' : ''}`}
          onClick={() => setActiveTab('storage')}
        >
          Speicherklassen
        </button>
      </div>

      <div className="lab-body">
        {activeTab === 'swap-stack' && (
          <>
            <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
              <div className="pill-row">
                <button
                  type="button"
                  className={`filter-pill ${swapMode === 'value' ? 'active' : ''}`}
                  onClick={() => handleModeSwitch('value')}
                >
                  swap_by_value(a, b) — scheitert
                </button>
                <button
                  type="button"
                  className={`filter-pill ${swapMode === 'pointer' ? 'active' : ''}`}
                  onClick={() => handleModeSwitch('pointer')}
                >
                  swap_by_pointer(&amp;a, &amp;b) — funktioniert
                </button>
              </div>

              <div className="lab-controls">
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={swapStepIdx === 0}
                  onClick={() => setSwapStepIdx((s) => Math.max(0, s - 1))}
                >
                  <SkipBack size={14} /> Zurück
                </button>
                <span className="badge">
                  Schritt {swapStepIdx + 1} / {swapSteps.length}
                </span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={swapStepIdx >= swapSteps.length - 1}
                  onClick={() => setSwapStepIdx((s) => Math.min(swapSteps.length - 1, s + 1))}
                >
                  Vor <SkipForward size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setSwapStepIdx(0)}
                  title="Zurücksetzen"
                >
                  <RotateCcw size={14} /> Reset
                </button>
              </div>
            </div>

            <div className={`lab-status-banner ${currentSwapStep.status}`}>
              <strong>{currentSwapStep.title}:</strong> {currentSwapStep.description}
            </div>

            <div className="lab-grid-2">
              <div className="lab-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="code-block-header">
                  <span className="code-block-title">
                    <Code2 size={14} />
                    {swapMode === 'value' ? 'swap_value.c' : 'swap_pointer.c'}
                  </span>
                  <span className="code-lang-pill">C99</span>
                </div>
                <pre className="code-pre" style={{ margin: 0, padding: '0.75rem 0' }}>
                  {swapCode.map((lineText, idx) => {
                    const lineNo = idx + 1;
                    const isHighlighted = lineNo === currentSwapStep.line;
                    return (
                      <div
                        key={lineNo}
                        className={`code-line ${isHighlighted ? 'highlighted' : ''}`}
                      >
                        <span className="code-line-num">{lineNo}</span>
                        <span className="code-line-content">{lineText || ' '}</span>
                      </div>
                    );
                  })}
                </pre>
              </div>

              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '0.9rem' }}>Call-Stack (Adressen absteigend)</strong>
                  <span className="badge">Stack wächst nach unten</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {currentSwapStep.frames.map((frame) => (
                    <div
                      key={frame.fn}
                      style={{
                        borderWidth: '1.5px',
                        borderStyle: frame.popped ? 'dashed' : 'solid',
                        borderColor: frame.popped
                          ? 'var(--border-subtle)'
                          : frame.active
                            ? 'var(--accent)'
                            : 'var(--border-strong)',
                        borderRadius: 'var(--radius-md)',
                        background: frame.popped
                          ? 'var(--bg-subtle)'
                          : frame.active
                            ? 'var(--accent-soft)'
                            : 'var(--bg-surface)',
                        padding: '0.75rem',
                        opacity: frame.popped ? 0.55 : 1,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '0.5rem',
                        }}
                      >
                        <code style={{ fontWeight: 700, fontSize: '0.84rem' }}>{frame.fn}</code>
                        {frame.active && !frame.popped && (
                          <span className="badge badge-accent">aktiv</span>
                        )}
                        {frame.popped && <span className="badge badge-danger">freigegeben</span>}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        {frame.vars.map((v) => (
                          <div
                            key={v.name}
                            style={{
                              display: 'grid',
                              gridTemplateColumns: '76px 1fr auto',
                              alignItems: 'center',
                              gap: '0.5rem',
                              padding: '0.42rem 0.6rem',
                              borderRadius: 'var(--radius-sm)',
                              background: v.changed ? 'var(--warning-soft)' : 'var(--bg-elevated)',
                              border: `1px solid ${
                                v.changed ? 'var(--warning-border)' : 'var(--border-subtle)'
                              }`,
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.8rem',
                            }}
                          >
                            <span style={{ color: 'var(--text-tertiary)', fontSize: '0.72rem' }}>
                              {v.address}
                            </span>
                            <span>
                              <span style={{ color: 'var(--text-secondary)' }}>{v.type} </span>
                              <strong style={{ color: 'var(--text-primary)' }}>{v.name}</strong>
                            </span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                              <strong
                                style={{
                                  color: v.pointsTo ? 'var(--accent)' : 'var(--text-primary)',
                                }}
                              >
                                {v.value}
                              </strong>
                              {v.pointsTo && !frame.popped && (
                                <span
                                  className="badge badge-accent"
                                  style={{ fontSize: '0.68rem', padding: '0.08rem 0.4rem' }}
                                >
                                  <ArrowRight size={11} /> main.{v.pointsTo}
                                </span>
                              )}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {swapMode === 'pointer' && currentSwapStep.frames.length > 1 && !currentSwapStep.frames[1].popped && (
                  <div
                    style={{
                      padding: '0.6rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border-subtle)',
                      fontSize: '0.8rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <strong>Zeiger-Auflösung:</strong>{' '}
                    <code>*px</code> dereferenziert <code>0x7ffd0100</code> (= <code>main.a</code>),{' '}
                    <code>*py</code> dereferenziert <code>0x7ffd0104</code> (= <code>main.b</code>).
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {activeTab === 'callbacks' && (
          <>
            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    Funktionszeiger-Signatur von <code>qsort</code>:
                  </div>
                  <code className="inline-code" style={{ fontSize: '0.86rem' }}>
                    void qsort(void *base, size_t nmemb, size_t size, int (*cmp)(const void*, const void*));
                  </code>
                </div>
                <div className="pill-row">
                  {PRESET_ARRAYS.map((arr, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`filter-pill ${presetIdx === idx ? 'active' : ''}`}
                      onClick={() => {
                        setPresetIdx(idx);
                        setSortStepIdx(-1);
                      }}
                    >
                      Array {idx + 1}: [{arr.slice(0, 3).join(', ')}, …]
                    </button>
                  ))}
                </div>
              </div>

              <div className="pill-row">
                {(Object.keys(COMPARATOR_SNIPPETS) as ComparatorId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    className={`filter-pill ${cmpId === id ? 'active' : ''}`}
                    onClick={() => {
                      setCmpId(id);
                      setSortStepIdx(-1);
                    }}
                  >
                    {COMPARATOR_SNIPPETS[id].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lab-grid-2">
              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
                  <strong>Array-Zustand (int arr[6])</strong>
                  <div className="lab-controls">
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={sortStepIdx < 0}
                      onClick={() => setSortStepIdx((s) => Math.max(-1, s - 1))}
                    >
                      <SkipBack size={14} /> Zurück
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={sortStepIdx >= sortTrace.length - 1}
                      onClick={() =>
                        setSortStepIdx((s) => Math.min(sortTrace.length - 1, s + 1))
                      }
                    >
                      Nächster Vergleich <SkipForward size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      disabled={sortStepIdx >= sortTrace.length - 1}
                      onClick={() => setSortStepIdx(sortTrace.length - 1)}
                    >
                      <Play size={14} /> Fertig sortieren
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setSortStepIdx(-1)}
                    >
                      <RotateCcw size={14} /> Reset
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${displayedArray.length}, minmax(0, 1fr))`,
                    gap: '0.45rem',
                  }}
                >
                  {displayedArray.map((val, idx) => {
                    const isA = activeSortStep?.i === idx;
                    const isB = activeSortStep?.j === idx;
                    const borderColor =
                      isA || isB
                        ? activeSortStep?.swapped
                          ? 'var(--success)'
                          : 'var(--accent)'
                        : 'var(--border-subtle)';
                    const bg =
                      isA || isB
                        ? activeSortStep?.swapped
                          ? 'var(--success-soft)'
                          : 'var(--accent-soft)'
                        : 'var(--bg-surface)';
                    return (
                      <div
                        key={idx}
                        style={{
                          border: `2px solid ${borderColor}`,
                          borderRadius: 'var(--radius-sm)',
                          background: bg,
                          padding: '0.55rem 0.25rem',
                          textAlign: 'center',
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>
                          [{idx}]
                        </div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{val}</div>
                        <div style={{ fontSize: '0.68rem', minHeight: '1rem', color: 'var(--accent)' }}>
                          {isA ? '*(int*)a' : isB ? '*(int*)b' : ''}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {activeSortStep ? (
                  <div
                    className={`lab-status-banner ${
                      activeSortStep.swapped ? 'success' : 'info'
                    }`}
                  >
                    <div>
                      <strong>
                        Vergleich {sortStepIdx + 1} / {sortTrace.length}:
                      </strong>{' '}
                      <code>
                        {cmpId}(&amp;arr[{activeSortStep.i}], &amp;arr[{activeSortStep.j}])
                      </code>
                    </div>
                    <div style={{ marginTop: '0.3rem' }}>{activeSortStep.reason}</div>
                    <div style={{ marginTop: '0.25rem', fontWeight: 600 }}>
                      {activeSortStep.swapped
                        ? 'Ergebnis > 0 → Elemente wurden getauscht!'
                        : 'Ergebnis ≤ 0 → Reihenfolge bleibt unverändert.'}
                    </div>
                  </div>
                ) : (
                  <div className="lab-status-banner info">
                    Klicke auf <strong>Nächster Vergleich</strong>, um den Callback{' '}
                    <code>{cmpId}</code> Schritt für Schritt beim Sortieren zu beobachten.
                  </div>
                )}
              </div>

              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <strong>Ausgewählter Comparator</strong>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {COMPARATOR_SNIPPETS[cmpId].desc}
                </p>
                <pre className="lab-mono-box" style={{ margin: 0 }}>
                  {COMPARATOR_SNIPPETS[cmpId].code}
                </pre>
                <pre className="lab-mono-box" style={{ margin: 0 }}>
                  {`// Aufruf in main():\nqsort(arr, 6, sizeof(int), ${cmpId});`}
                </pre>
              </div>
            </div>
          </>
        )}

        {activeTab === 'storage' && (
          <>
            <div className="pill-row">
              {(Object.keys(STORAGE_INFO) as StorageKind[]).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  className={`filter-pill ${selectedStorage === kind ? 'active' : ''}`}
                  onClick={() => setSelectedStorage(kind)}
                >
                  {STORAGE_INFO[kind].title}
                </button>
              ))}
            </div>

            <div className="lab-grid-2">
              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Database size={16} style={{ color: 'var(--accent)' }} />
                  <strong>{STORAGE_INFO[selectedStorage].title}</strong>
                </div>
                <table className="data-table">
                  <tbody>
                    <tr>
                      <th>Deklaration</th>
                      <td>
                        <code>{STORAGE_INFO[selectedStorage].keyword}</code>
                      </td>
                    </tr>
                    <tr>
                      <th>Speicherbereich</th>
                      <td>
                        <span className="badge badge-accent">
                          {STORAGE_INFO[selectedStorage].segment}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <th>Lebensdauer</th>
                      <td>{STORAGE_INFO[selectedStorage].lifetime}</td>
                    </tr>
                    <tr>
                      <th>Sichtbarkeit / Linkage</th>
                      <td>{STORAGE_INFO[selectedStorage].scope}</td>
                    </tr>
                    <tr>
                      <th>Ohne Initializer</th>
                      <td>{STORAGE_INFO[selectedStorage].defaultInit}</td>
                    </tr>
                  </tbody>
                </table>
                <div className="lab-status-banner info">{STORAGE_INFO[selectedStorage].note}</div>
                <pre className="lab-mono-box" style={{ margin: 0 }}>
                  {STORAGE_INFO[selectedStorage].snippet}
                </pre>
              </div>

              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
                  <strong>Live-Zähler: auto vs. static lokal</strong>
                  <div className="lab-controls">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={handleSimulateCall}
                    >
                      <Play size={14} /> zaehle() aufrufen
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setCallHistory([])}
                      disabled={callHistory.length === 0}
                    >
                      <RotateCcw size={14} /> Reset
                    </button>
                  </div>
                </div>

                <pre className="lab-mono-box" style={{ margin: 0 }}>
                  {`void zaehle(void) {
    int lokal = 0;         // auto (Stack)
    static int count = 0;  // static (.bss/.data)
    lokal++;
    count++;
    printf("lokal=%d, count=%d\\n", lokal, count);
}`}
                </pre>

                <div className="lab-grid-2">
                  <div
                    style={{
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-surface)',
                    }}
                  >
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-tertiary)' }}>
                      Stack: <code>int lokal</code>
                    </div>
                    <div style={{ fontSize: '1.35rem', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                      {callHistory.length > 0 ? callHistory[callHistory.length - 1].autoVal : '—'}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      Wird bei jedem Aufruf neu auf 0 gesetzt
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--success-border)',
                      background: 'var(--success-soft)',
                    }}
                  >
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      .bss: <code>static int count</code>
                    </div>
                    <div
                      style={{
                        fontSize: '1.35rem',
                        fontWeight: 700,
                        fontFamily: 'var(--font-mono)',
                        color: 'var(--success)',
                      }}
                    >
                      {callHistory.length > 0 ? callHistory[callHistory.length - 1].staticVal : 0}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      Überlebt alle Funktionsenden im .bss-Segment
                    </div>
                  </div>
                </div>

                {callHistory.length > 0 && (
                  <div className="lab-mono-box" style={{ maxHeight: '135px', overflowY: 'auto' }}>
                    {callHistory.map((item) => (
                      <div key={item.callNo}>
                        Aufruf #{item.callNo}: lokal={item.autoVal}, count={item.staticVal}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
