import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  RotateCcw,
  ShieldCheck,
  SkipForward,
  XCircle,
} from 'lucide-react';
import type { LabProps } from '../types/course';

type TabId = 'lifecycle' | 'rule-of-three' | 'const-methods';
type QuizScenarioId = 'q10-1' | 'q10-2' | 'q10-3' | 'q10-4' | 'q10-5';
type RuleScenarioId = 'copy-init' | 'assign' | 'self-assign';

interface TraceObject {
  name: string;
  location: 'Stack' | 'Heap';
  state: string;
  child?: string;
  status: 'active' | 'destroyed';
}

interface LifecycleStep {
  activeLine: number;
  eventTitle: string;
  detail: string;
  outputTokens: string[];
  objects: TraceObject[];
}

interface QuizScenario {
  id: QuizScenarioId;
  label: string;
  subtitle: string;
  code: string[];
  steps: LifecycleStep[];
}

const QUIZ_SCENARIOS: QuizScenario[] = [
  {
    id: 'q10-1',
    label: 'Quiz 10.1 (Heap + Stack)',
    subtitle: 'new X{8}, lokales X a{}, a.i++, delete p',
    code: [
      'void aufgabe() {',
      '    X* p { new X {8} };',
      '    X a {};',
      '    a.i++;',
      '    delete p;',
      '}',
    ],
    steps: [
      {
        activeLine: 1,
        eventTitle: 'Eintritt in aufgabe()',
        detail: 'Stack-Frame wird angelegt. Noch wurden keine Objekte konstruiert.',
        outputTokens: [],
        objects: [],
      },
      {
        activeLine: 2,
        eventTitle: 'new X {8} allokiert Heap-Objekt',
        detail: 'Speicher wird auf dem Heap reserviert, danach läuft X(int pi) mit pi = 8 -> Ausgabe +8.',
        outputTokens: ['+8'],
        objects: [{ name: '*p (via p)', location: 'Heap', state: 'i = 8', status: 'active' }],
      },
      {
        activeLine: 3,
        eventTitle: 'X a {} ruft Standard-Konstruktor auf',
        detail: 'Lokales Stack-Objekt a wird mit X() konstruiert (i = 0) -> Ausgabe S0.',
        outputTokens: ['+8', 'S0'],
        objects: [
          { name: '*p (via p)', location: 'Heap', state: 'i = 8', status: 'active' },
          { name: 'a', location: 'Stack', state: 'i = 0', status: 'active' },
        ],
      },
      {
        activeLine: 4,
        eventTitle: 'Mutator a.i++',
        detail: 'Das Feld a.i wird von 0 auf 1 erhöht. Keine Konsolenausgabe.',
        outputTokens: ['+8', 'S0'],
        objects: [
          { name: '*p (via p)', location: 'Heap', state: 'i = 8', status: 'active' },
          { name: 'a', location: 'Stack', state: 'i = 1', status: 'active' },
        ],
      },
      {
        activeLine: 5,
        eventTitle: 'delete p gibt Heap-Objekt frei',
        detail: 'delete ruft zuerst ~X() auf *p auf (-8) und gibt danach den Heap-Speicher frei.',
        outputTokens: ['+8', 'S0', '-8'],
        objects: [
          { name: '*p (via p)', location: 'Heap', state: 'i = 8 (gelöscht)', status: 'destroyed' },
          { name: 'a', location: 'Stack', state: 'i = 1', status: 'active' },
        ],
      },
      {
        activeLine: 6,
        eventTitle: 'Funktionsende zerstört Stack-Objekt a',
        detail: 'Beim Verlassen von aufgabe() läuft automatisch ~X() für a (mit i = 1) -> Ausgabe -1.',
        outputTokens: ['+8', 'S0', '-8', '-1'],
        objects: [
          { name: '*p (via p)', location: 'Heap', state: 'gelöscht', status: 'destroyed' },
          { name: 'a', location: 'Stack', state: 'i = 1 (destruiert)', status: 'destroyed' },
        ],
      },
    ],
  },
  {
    id: 'q10-2',
    label: 'Quiz 10.2 (Block-Lebensdauer)',
    subtitle: 'Lokales Objekt im if-Block vs. danach',
    code: [
      'void aufgabe() {',
      '    if (true) {',
      '        X f;',
      '    }',
      '    X b {4};',
      '}',
    ],
    steps: [
      {
        activeLine: 2,
        eventTitle: 'Eintritt in den if-Block',
        detail: 'Der innere Scope wird betreten.',
        outputTokens: [],
        objects: [],
      },
      {
        activeLine: 3,
        eventTitle: 'X f wird per Standard-Konstruktor erzeugt',
        detail: 'f entsteht auf dem Stack im if-Scope -> X() gibt S0 aus.',
        outputTokens: ['S0'],
        objects: [{ name: 'f (if-Block)', location: 'Stack', state: 'i = 0', status: 'active' }],
      },
      {
        activeLine: 4,
        eventTitle: 'Blockende } destruiert f sofort!',
        detail: 'Noch BEVOR b konstruiert wird, verlässt f seinen Scope: ~X() gibt -0 aus.',
        outputTokens: ['S0', '-0'],
        objects: [{ name: 'f (if-Block)', location: 'Stack', state: 'i = 0 (destruiert)', status: 'destroyed' }],
      },
      {
        activeLine: 5,
        eventTitle: 'X b {4} konstruiert b',
        detail: 'b wird über X(int pi) mit 4 initialisiert -> +4.',
        outputTokens: ['S0', '-0', '+4'],
        objects: [{ name: 'b', location: 'Stack', state: 'i = 4', status: 'active' }],
      },
      {
        activeLine: 6,
        eventTitle: 'Funktionsende destruiert b',
        detail: 'Am Ende von aufgabe() läuft ~X() für b -> -4.',
        outputTokens: ['S0', '-0', '+4', '-4'],
        objects: [{ name: 'b', location: 'Stack', state: 'i = 4 (destruiert)', status: 'destroyed' }],
      },
    ],
  },
  {
    id: 'q10-3',
    label: 'Quiz 10.3 (Schleife & Copy)',
    subtitle: 'Copy-Konstruktor X b {a} in while-Schleife',
    code: [
      'void aufgabe() {',
      '    X a {3};',
      '    while (a.i >= 3) {',
      '        X b {a};',
      '        a.i--;',
      '    }',
      '}',
    ],
    steps: [
      {
        activeLine: 2,
        eventTitle: 'X a {3} konstruiert a',
        detail: 'X(int pi) setzt a.i = 3 -> +3.',
        outputTokens: ['+3'],
        objects: [{ name: 'a', location: 'Stack', state: 'i = 3', status: 'active' }],
      },
      {
        activeLine: 4,
        eventTitle: 'X b {a} ruft Copy-Konstruktor auf',
        detail: 'b wird als Kopie von a (i = 3) initialisiert -> X(const X&) gibt C3 aus.',
        outputTokens: ['+3', 'C3'],
        objects: [
          { name: 'a', location: 'Stack', state: 'i = 3', status: 'active' },
          { name: 'b (Schleife)', location: 'Stack', state: 'i = 3', status: 'active' },
        ],
      },
      {
        activeLine: 5,
        eventTitle: 'a.i-- verringert a.i auf 2',
        detail: 'b ist eine unabhängige Kopie: b.i bleibt 3, während a.i auf 2 fällt.',
        outputTokens: ['+3', 'C3'],
        objects: [
          { name: 'a', location: 'Stack', state: 'i = 2', status: 'active' },
          { name: 'b (Schleife)', location: 'Stack', state: 'i = 3', status: 'active' },
        ],
      },
      {
        activeLine: 6,
        eventTitle: 'Ende des while-Durchlaufs destruiert b',
        detail: 'Jeder Schleifendurchlauf baut seine lokalen Variablen ab: ~X() für b gibt -3 aus; Bedingung a.i >= 3 ist nun false.',
        outputTokens: ['+3', 'C3', '-3'],
        objects: [
          { name: 'a', location: 'Stack', state: 'i = 2', status: 'active' },
          { name: 'b (Schleife)', location: 'Stack', state: 'i = 3 (destruiert)', status: 'destroyed' },
        ],
      },
      {
        activeLine: 7,
        eventTitle: 'Funktionsende destruiert a',
        detail: '~X() für a läuft mit aktuellem Wert i = 2 -> -2.',
        outputTokens: ['+3', 'C3', '-3', '-2'],
        objects: [{ name: 'a', location: 'Stack', state: 'i = 2 (destruiert)', status: 'destroyed' }],
      },
    ],
  },
  {
    id: 'q10-4',
    label: 'Quiz 10.4 (Zuweisung =)',
    subtitle: 'd = a ist Zuweisung, KEIN Copy-Konstruktor',
    code: [
      'void aufgabe() {',
      '    X a {3};',
      '    for (int k = 7; k < 8; k++) {',
      '        X d {k};',
      '        d = a;',
      '    }',
      '}',
    ],
    steps: [
      {
        activeLine: 2,
        eventTitle: 'X a {3} konstruiert a',
        detail: 'X(int pi) setzt a.i = 3 -> +3.',
        outputTokens: ['+3'],
        objects: [{ name: 'a', location: 'Stack', state: 'i = 3', status: 'active' }],
      },
      {
        activeLine: 4,
        eventTitle: 'X d {k} konstruiert d mit k = 7',
        detail: 'X(int pi) setzt d.i = 7 -> +7.',
        outputTokens: ['+3', '+7'],
        objects: [
          { name: 'a', location: 'Stack', state: 'i = 3', status: 'active' },
          { name: 'd (for-Block)', location: 'Stack', state: 'i = 7', status: 'active' },
        ],
      },
      {
        activeLine: 5,
        eventTitle: 'd = a ruft operator= auf (keine Konstruktion!)',
        detail: 'Weil d bereits existiert, läuft der Standard-Zuweisungsoperator (kein C3!): d.i wird von 7 auf 3 überschrieben.',
        outputTokens: ['+3', '+7'],
        objects: [
          { name: 'a', location: 'Stack', state: 'i = 3', status: 'active' },
          { name: 'd (for-Block)', location: 'Stack', state: 'i = 3 (überschrieben)', status: 'active' },
        ],
      },
      {
        activeLine: 6,
        eventTitle: 'Schleifenende destruiert d',
        detail: 'd stirbt am Blockende mit neuem Wert i = 3 -> -3.',
        outputTokens: ['+3', '+7', '-3'],
        objects: [
          { name: 'a', location: 'Stack', state: 'i = 3', status: 'active' },
          { name: 'd (for-Block)', location: 'Stack', state: 'i = 3 (destruiert)', status: 'destroyed' },
        ],
      },
      {
        activeLine: 7,
        eventTitle: 'Funktionsende destruiert a',
        detail: 'a stirbt zuletzt mit i = 3 -> -3.',
        outputTokens: ['+3', '+7', '-3', '-3'],
        objects: [{ name: 'a', location: 'Stack', state: 'i = 3 (destruiert)', status: 'destroyed' }],
      },
    ],
  },
  {
    id: 'q10-5',
    label: 'Quiz 10.5 (Komposition)',
    subtitle: 'Y enthält physisch eingebettetes Attribut X x',
    code: [
      'void aufgabe() {',
      '    Y f {};',
      '    if (true) {',
      '        Y g {f};',
      '        g.i = 9; f.i = 7;',
      '    }',
      '}',
    ],
    steps: [
      {
        activeLine: 2,
        eventTitle: 'Y f {} — zuerst Attribut f.x, dann Rumpf Y()',
        detail: 'Bei Komposition konstruiert C++ zuerst alle Attribut-Objekte (XS), danach den Rumpf von Y() (YS0).',
        outputTokens: ['XS', 'YS0'],
        objects: [{ name: 'f (Y)', location: 'Stack', state: 'i = 0', child: 'f.x (X)', status: 'active' }],
      },
      {
        activeLine: 4,
        eventTitle: 'Y g {f} — erst Copy von g.x, dann Rumpf Y(const Y&)',
        detail: 'Initialisierungsliste : x {y.x}, i {y.i} konstruiert g.x via Copy-Konstruktor (XC), dann läuft Rumpf (YC0).',
        outputTokens: ['XS', 'YS0', 'XC', 'YC0'],
        objects: [
          { name: 'f (Y)', location: 'Stack', state: 'i = 0', child: 'f.x (X)', status: 'active' },
          { name: 'g (Y)', location: 'Stack', state: 'i = 0', child: 'g.x (X)', status: 'active' },
        ],
      },
      {
        activeLine: 5,
        eventTitle: 'g.i = 9 und f.i = 7',
        detail: 'Beide Objekte werden unabhängig geändert.',
        outputTokens: ['XS', 'YS0', 'XC', 'YC0'],
        objects: [
          { name: 'f (Y)', location: 'Stack', state: 'i = 7', child: 'f.x (X)', status: 'active' },
          { name: 'g (Y)', location: 'Stack', state: 'i = 9', child: 'g.x (X)', status: 'active' },
        ],
      },
      {
        activeLine: 6,
        eventTitle: 'if-Ende destruiert g: erst ~Y(), dann ~X()!',
        detail: 'Destruktion verläuft exakt umgekehrt: Erst Rumpf ~Y() (Y-9), danach eingebettetes Attribut g.x (X-).',
        outputTokens: ['XS', 'YS0', 'XC', 'YC0', 'Y-9', 'X-'],
        objects: [
          { name: 'f (Y)', location: 'Stack', state: 'i = 7', child: 'f.x (X)', status: 'active' },
          { name: 'g (Y)', location: 'Stack', state: 'i = 9 (destruiert)', child: 'g.x (destruiert)', status: 'destroyed' },
        ],
      },
      {
        activeLine: 7,
        eventTitle: 'Funktionsende destruiert f: erst ~Y(), dann ~X()',
        detail: 'Zuletzt läuft ~Y() auf f (Y-7) und danach ~X() auf f.x (X-).',
        outputTokens: ['XS', 'YS0', 'XC', 'YC0', 'Y-9', 'X-', 'Y-7', 'X-'],
        objects: [
          { name: 'f (Y)', location: 'Stack', state: 'i = 7 (destruiert)', child: 'f.x (destruiert)', status: 'destroyed' },
        ],
      },
    ],
  },
];

interface HeapBlock {
  addr: string;
  values: string;
  status: 'valid' | 'leaked' | 'freed' | 'double-freed';
  owners: string[];
}

interface RuleStep {
  title: string;
  codeLine: string;
  explanation: string;
  stackVars: Array<{ name: string; ptr: string; status: 'ok' | 'dangling' | 'null' }>;
  heapBlocks: HeapBlock[];
  hazard?: string;
}

function buildRuleSteps(
  scenario: RuleScenarioId,
  ruleOfThree: boolean,
  selfGuard: boolean
): RuleStep[] {
  if (scenario === 'copy-init') {
    if (!ruleOfThree) {
      return [
        {
          title: '1. Ausgangszustand: Vektor a {};',
          codeLine: 'Vektor a {}; // elems = new double[3]{1, 2, 3}',
          explanation: 'Konstruktor von a reserviert Block 0x6000 auf dem Heap.',
          stackVars: [{ name: 'a.elems', ptr: '0x6000', status: 'ok' }],
          heapBlocks: [{ addr: '0x6000', values: '[1.0, 2.0, 3.0]', status: 'valid', owners: ['a'] }],
        },
        {
          title: '2. Flache Kopie: Vektor b {a};',
          codeLine: 'Vektor b {a}; // Standard-Copy-Konstruktor kopiert nur Adresse!',
          explanation: 'Ohne eigenen Copy-Konstruktor wird nur der Zeiger a.elems bitweise kopiert — b zeigt auf denselben Block 0x6000.',
          stackVars: [
            { name: 'a.elems', ptr: '0x6000', status: 'ok' },
            { name: 'b.elems', ptr: '0x6000', status: 'ok' },
          ],
          heapBlocks: [{ addr: '0x6000', values: '[1.0, 2.0, 3.0]', status: 'valid', owners: ['a', 'b (Aliasing!)'] }],
          hazard: 'Aliasing: b[0] = 99 ändert auch a[0]!',
        },
        {
          title: '3. Blockende: ~Vektor() für b läuft',
          codeLine: '~Vektor() für b -> delete[] b.elems; (0x6000)',
          explanation: 'b wird destruiert und gibt 0x6000 frei. a.elems zeigt ab sofort auf bereits freigegebenen Speicher!',
          stackVars: [
            { name: 'a.elems', ptr: '0x6000', status: 'dangling' },
            { name: 'b.elems', ptr: '0x6000 (tot)', status: 'dangling' },
          ],
          heapBlocks: [{ addr: '0x6000', values: 'FREIGEGEBEN', status: 'freed', owners: [] }],
          hazard: 'Dangling Pointer: a.elems zeigt ins Leere!',
        },
        {
          title: '4. Blockende: ~Vektor() für a -> DOUBLE FREE!',
          codeLine: '~Vektor() für a -> delete[] a.elems; (nochmals 0x6000!)',
          explanation: 'Auch a versucht beim Zerstören 0x6000 freizugeben — Programmabsturz durch Double Free (Undefined Behavior).',
          stackVars: [
            { name: 'a.elems', ptr: '0x6000', status: 'dangling' },
            { name: 'b.elems', ptr: '0x6000', status: 'dangling' },
          ],
          heapBlocks: [{ addr: '0x6000', values: 'DOUBLE FREE CRASH', status: 'double-freed', owners: [] }],
          hazard: 'Double Free: 0x6000 wurde zweimal mit delete[] freigegeben!',
        },
      ];
    }
    return [
      {
        title: '1. Ausgangszustand: Vektor a {};',
        codeLine: 'Vektor a {}; // elems = new double[3]{1, 2, 3}',
        explanation: 'Konstruktor von a reserviert Block 0x6000 auf dem Heap.',
        stackVars: [{ name: 'a.elems', ptr: '0x6000', status: 'ok' }],
        heapBlocks: [{ addr: '0x6000', values: '[1.0, 2.0, 3.0]', status: 'valid', owners: ['a'] }],
      },
      {
        title: '2. Eigener Copy-Konstruktor: Vektor b {a};',
        codeLine: 'Vektor::Vektor(const Vektor& v) { elems = nullptr; *this = v; }',
        explanation: 'Eigener Copy-Konstruktor (Dreier-Regel) allokiert über operator= einen eigenen Block 0x6040 und kopiert die Werte tief.',
        stackVars: [
          { name: 'a.elems', ptr: '0x6000', status: 'ok' },
          { name: 'b.elems', ptr: '0x6040', status: 'ok' },
        ],
        heapBlocks: [
          { addr: '0x6000', values: '[1.0, 2.0, 3.0]', status: 'valid', owners: ['a'] },
          { addr: '0x6040', values: '[1.0, 2.0, 3.0]', status: 'valid', owners: ['b'] },
        ],
      },
      {
        title: '3. Blockende: ~Vektor() für b, dann für a',
        codeLine: 'delete[] 0x6040 (b), danach delete[] 0x6000 (a)',
        explanation: 'Jedes Objekt gibt exakt seinen eigenen Heap-Block genau einmal frei — kein Aliasing, kein Leak, kein Double Free.',
        stackVars: [
          { name: 'a.elems', ptr: 'freigegeben', status: 'null' },
          { name: 'b.elems', ptr: 'freigegeben', status: 'null' },
        ],
        heapBlocks: [
          { addr: '0x6000', values: 'sauber frei', status: 'freed', owners: [] },
          { addr: '0x6040', values: 'sauber frei', status: 'freed', owners: [] },
        ],
      },
    ];
  }

  if (scenario === 'assign') {
    if (!ruleOfThree) {
      return [
        {
          title: '1. Zwei bestehende Vektoren a und b',
          codeLine: 'Vektor a {};  Vektor b {};',
          explanation: 'Beide Objekte besitzen eigene Heap-Blöcke (0x6000 und 0x6040).',
          stackVars: [
            { name: 'a.elems', ptr: '0x6000', status: 'ok' },
            { name: 'b.elems', ptr: '0x6040', status: 'ok' },
          ],
          heapBlocks: [
            { addr: '0x6000', values: '[1.0, 2.0, 3.0]', status: 'valid', owners: ['a'] },
            { addr: '0x6040', values: '[4.0, 5.0, 6.0]', status: 'valid', owners: ['b'] },
          ],
        },
        {
          title: '2. Flache Standardzuweisung: b = a;',
          codeLine: 'b.elems = a.elems; // alter Zeiger 0x6040 geht verloren!',
          explanation: 'b.elems wird einfach mit 0x6000 überschrieben. Niemand kennt mehr die Adresse 0x6040 -> Memory Leak!',
          stackVars: [
            { name: 'a.elems', ptr: '0x6000', status: 'ok' },
            { name: 'b.elems', ptr: '0x6000', status: 'ok' },
          ],
          heapBlocks: [
            { addr: '0x6000', values: '[1.0, 2.0, 3.0]', status: 'valid', owners: ['a', 'b'] },
            { addr: '0x6040', values: '[4.0, 5.0, 6.0] (VERWAIST)', status: 'leaked', owners: [] },
          ],
          hazard: 'Memory Leak (0x6040) + Aliasing auf 0x6000!',
        },
        {
          title: '3. Funktionsende: Double Free auf 0x6000',
          codeLine: '~Vektor() b (delete[] 0x6000) -> ~Vektor() a (delete[] 0x6000)',
          explanation: '0x6040 bleibt für immer geleakt und 0x6000 wird zweimal gelöscht (Crash).',
          stackVars: [
            { name: 'a.elems', ptr: '0x6000', status: 'dangling' },
            { name: 'b.elems', ptr: '0x6000', status: 'dangling' },
          ],
          heapBlocks: [
            { addr: '0x6000', values: 'DOUBLE FREE CRASH', status: 'double-freed', owners: [] },
            { addr: '0x6040', values: 'MEMORY LEAK', status: 'leaked', owners: [] },
          ],
          hazard: 'Memory Leak UND Double Free!',
        },
      ];
    }
    return [
      {
        title: '1. Zwei bestehende Vektoren a und b',
        codeLine: 'Vektor a {};  Vektor b {};',
        explanation: 'a besitzt 0x6000, b besitzt 0x6040.',
        stackVars: [
          { name: 'a.elems', ptr: '0x6000', status: 'ok' },
          { name: 'b.elems', ptr: '0x6040', status: 'ok' },
        ],
        heapBlocks: [
          { addr: '0x6000', values: '[1.0, 2.0, 3.0]', status: 'valid', owners: ['a'] },
          { addr: '0x6040', values: '[4.0, 5.0, 6.0]', status: 'valid', owners: ['b'] },
        ],
      },
      {
        title: '2. b = a: Altes freigeben, neuen Block anlegen & tief kopieren',
        codeLine: 'delete[] b.elems; b.elems = new double[N]; copy(a -> b);',
        explanation: 'operator= gibt zuerst 0x6040 sauber frei, allokiert 0x6080 für b, kopiert alle Werte aus 0x6000 und liefert *this als Vektor&.',
        stackVars: [
          { name: 'a.elems', ptr: '0x6000', status: 'ok' },
          { name: 'b.elems', ptr: '0x6080', status: 'ok' },
        ],
        heapBlocks: [
          { addr: '0x6000', values: '[1.0, 2.0, 3.0]', status: 'valid', owners: ['a'] },
          { addr: '0x6040', values: 'sauber frei', status: 'freed', owners: [] },
          { addr: '0x6080', values: '[1.0, 2.0, 3.0]', status: 'valid', owners: ['b'] },
        ],
      },
      {
        title: '3. Funktionsende: Beide Destruktoren sauber',
        codeLine: '~Vektor() b (0x6080) -> ~Vektor() a (0x6000)',
        explanation: 'Kein Leak, kein Double Free.',
        stackVars: [
          { name: 'a.elems', ptr: 'freigegeben', status: 'null' },
          { name: 'b.elems', ptr: 'freigegeben', status: 'null' },
        ],
        heapBlocks: [
          { addr: '0x6000', values: 'sauber frei', status: 'freed', owners: [] },
          { addr: '0x6080', values: 'sauber frei', status: 'freed', owners: [] },
        ],
      },
    ];
  }

  // self-assign
  if (!ruleOfThree || !selfGuard) {
    return [
      {
        title: '1. Ausgangszustand: Vektor a {};',
        codeLine: 'Vektor a {}; // elems = 0x6000',
        explanation: 'a besitzt den Heap-Block 0x6000.',
        stackVars: [{ name: 'a.elems', ptr: '0x6000', status: 'ok' }],
        heapBlocks: [{ addr: '0x6000', values: '[1.0, 2.0, 3.0]', status: 'valid', owners: ['a'] }],
      },
      {
        title: '2. a = a ohne if (this == &other) -> delete[] elems!',
        codeLine: 'delete[] elems; // löscht 0x6000 — auch other.elems ist zerstört!',
        explanation:
          ruleOfThree
            ? 'Da this und &other identisch sind, löscht delete[] elems die Daten von other gleich mit!'
            : 'Ohne eigenen operator= wird 0x6000 zwar nur flach zugewiesen, aber bei einem naiven operator= ohne Selbstzuweisungstest löscht delete[] elems sofort den eigenen Speicher!',
        stackVars: [{ name: 'a.elems (= other.elems)', ptr: '0x6000 (gelöscht!)', status: 'dangling' }],
        heapBlocks: [{ addr: '0x6000', values: 'ZERSTÖRT VOR KOPIE!', status: 'freed', owners: [] }],
        hazard: 'Use-after-free: Die nachfolgende Schleife liest aus gelöschtem Speicher!',
      },
    ];
  }

  return [
    {
      title: '1. Ausgangszustand: Vektor a {};',
      codeLine: 'Vektor a {}; // elems = 0x6000',
      explanation: 'a besitzt den Heap-Block 0x6000.',
      stackVars: [{ name: 'a.elems', ptr: '0x6000', status: 'ok' }],
      heapBlocks: [{ addr: '0x6000', values: '[1.0, 2.0, 3.0]', status: 'valid', owners: ['a'] }],
    },
    {
      title: '2. a = a mit if (this == &other) return *this;',
      codeLine: 'if (this == &other) return *this; // Sofortiger sicherer Ausstieg!',
      explanation: 'Die Adressprüfung erkennt Selbstzuweisung und gibt *this unverändert zurück — 0x6000 bleibt vollständig intakt.',
      stackVars: [{ name: 'a.elems', ptr: '0x6000', status: 'ok' }],
      heapBlocks: [{ addr: '0x6000', values: '[1.0, 2.0, 3.0]', status: 'valid', owners: ['a'] }],
    },
  ];
}

interface ConstCheckCase {
  id: string;
  label: string;
  objectDecl: string;
  methodSig: string;
  thisType: string;
  compiles: boolean;
  diagnostic: string;
  explanation: string;
}

const CONST_CHECK_CASES: ConstCheckCase[] = [
  {
    id: 'const-obj-const-method',
    label: 'const Ort& old -> old.getBreite() const',
    objectDecl: 'const Ort& old',
    methodSig: 'double getBreite() const',
    thisType: 'const Ort*',
    compiles: true,
    diagnostic: 'OK — Beobachtermethode garantiert Unveränderlichkeit.',
    explanation: 'Auf einem const-Objekt oder einer const-Referenz dürfen alle als const markierten Methoden aufgerufen werden.',
  },
  {
    id: 'const-obj-nonconst-method',
    label: 'const Ort& old -> old.getBreite() (ohne const)',
    objectDecl: 'const Ort& old',
    methodSig: 'double getBreite()',
    thisType: 'Ort* (verlangt!) vs. const Ort* (vorhanden)',
    compiles: false,
    diagnostic: "error: no matching function for call to 'Ort::getBreite() const' (discards qualifiers)",
    explanation: 'Ohne const hinter der Parameterliste erwartet die Methode einen nicht-konstanten this-Zeiger (Ort*). Das lehnt der Compiler für const Ort& ab.',
  },
  {
    id: 'mut-obj-const-method',
    label: 'Ort hannover -> hannover.toString() const',
    objectDecl: 'Ort hannover',
    methodSig: 'string toString() const',
    thisType: 'const Ort* (implizit eingeschränkt)',
    compiles: true,
    diagnostic: 'OK — Schreibrechte dürfen beim Aufruf jederzeit auf const eingeschränkt werden.',
    explanation: 'Auf veränderlichen Objekten sind sowohl const- als auch nicht-const-Methoden erlaubt.',
  },
  {
    id: 'quiz-10-7-a',
    label: 'Quiz 10.7 A: A* get() const { return this; }',
    objectDecl: 'class A (const-Methode)',
    methodSig: 'A* get() const { return this; }',
    thisType: 'const A*',
    compiles: false,
    diagnostic: "error: invalid conversion from 'const A*' to 'A*'",
    explanation: 'In einer const-Methode ist this vom Typ const A*. Den konstanten Zeiger als A* zurückzugeben würde erlauben, das konstante Objekt über den Rückgabewert zu verändern!',
  },
  {
    id: 'quiz-10-7-d',
    label: 'Quiz 10.7 D: const D* get() { return this; }',
    objectDecl: 'class D (nicht-const Methode)',
    methodSig: 'const D* get() { return this; }',
    thisType: 'D* -> als const D* zurückgegeben',
    compiles: true,
    diagnostic: 'OK — Einschränken von D* auf const D* ist immer zulässig.',
    explanation: 'Zugriffsrechte beim Rückgabewert einzuschränken (strenger zu machen) ist typsicher und jederzeit erlaubt.',
  },
  {
    id: 'friend-stream-yes',
    label: 'operator<< mit friend-Deklaration',
    objectDecl: 'class Vektor { friend ostream& operator<<(...); private: double* elems; };',
    methodSig: 'ostream& operator<<(ostream& out, const Vektor& v)',
    thisType: 'Kein this (globale Funktion mit friend-Zugriff)',
    compiles: true,
    diagnostic: 'OK — v.elems ist dank friend lesbar; Verkettung über ostream& klappt.',
    explanation: 'Globale Funktionen haben keinen this-Zeiger; friend hebt den private-Schutz gezielt für diese Funktion auf.',
  },
  {
    id: 'friend-stream-no',
    label: 'operator<< OHNE friend-Deklaration',
    objectDecl: 'class Vektor { private: double* elems; };',
    methodSig: 'ostream& operator<<(ostream& out, const Vektor& v)',
    thisType: 'Kein this (globale Funktion ohne friend)',
    compiles: false,
    diagnostic: "error: 'double* Vektor::elems' is private within this context",
    explanation: 'Ohne friend-Deklaration oder öffentliche Getter darf die globale Funktion nicht auf v.elems zugreifen.',
  },
];

export const CppOopLifecycleLab: React.FC<LabProps> = ({ initialTab }) => {
  const [tab, setTab] = useState<TabId>(
    initialTab === 'rule-of-three' || initialTab === 'const-methods' ? initialTab : 'lifecycle'
  );

  // Lifecycle Tracer State
  const [quizId, setQuizId] = useState<QuizScenarioId>('q10-1');
  const [stepIdx, setStepIdx] = useState(0);

  // Rule of Three State
  const [ruleScenario, setRuleScenario] = useState<RuleScenarioId>('copy-init');
  const [useRuleOfThree, setUseRuleOfThree] = useState(false);
  const [useSelfGuard, setUseSelfGuard] = useState(true);
  const [ruleStepIdx, setRuleStepIdx] = useState(0);

  // Const & Friend Checker State
  const [constCaseId, setConstCaseId] = useState<string>(CONST_CHECK_CASES[0].id);

  useEffect(() => {
    if (initialTab === 'lifecycle' || initialTab === 'rule-of-three' || initialTab === 'const-methods') {
      setTab(initialTab);
    }
  }, [initialTab]);

  const activeScenario = QUIZ_SCENARIOS.find((s) => s.id === quizId) || QUIZ_SCENARIOS[0];
  const safeStepIdx = Math.min(stepIdx, activeScenario.steps.length - 1);
  const currentStep = activeScenario.steps[safeStepIdx];

  const ruleSteps = buildRuleSteps(ruleScenario, useRuleOfThree, useSelfGuard);
  const safeRuleStepIdx = Math.min(ruleStepIdx, ruleSteps.length - 1);
  const currentRuleStep = ruleSteps[safeRuleStepIdx];

  const activeConstCase =
    CONST_CHECK_CASES.find((c) => c.id === constCaseId) || CONST_CHECK_CASES[0];

  const handleSelectQuiz = (id: QuizScenarioId) => {
    setQuizId(id);
    setStepIdx(0);
  };

  return (
    <div className="lab-container">
      <div className="lab-header">
        <div className="lab-title-group">
          <h3 className="lab-title">C++ OOP-, Lebenszyklus- &amp; Dreier-Regel-Labor</h3>
          <p className="lab-subtitle">
            Konstruktion/Destruktion (Quiz 10.1–10.5), flache vs. tiefe Kopie und{' '}
            <code className="inline-code">const</code>/<code className="inline-code">this</code>/
            <code className="inline-code">friend</code>-Prüfer.
          </p>
        </div>
      </div>
      <div className="lab-tabs">
        <button
          type="button"
          className={`lab-tab${tab === 'lifecycle' ? ' active' : ''}`}
          onClick={() => setTab('lifecycle')}
        >
          <Layers size={15} />
          <span>Lebenszyklus-Tracer</span>
        </button>
        <button
          type="button"
          className={`lab-tab${tab === 'rule-of-three' ? ' active' : ''}`}
          onClick={() => setTab('rule-of-three')}
        >
          <Box size={15} />
          <span>Dreier-Regel &amp; Heap</span>
        </button>
        <button
          type="button"
          className={`lab-tab${tab === 'const-methods' ? ' active' : ''}`}
          onClick={() => setTab('const-methods')}
        >
          <ShieldCheck size={15} />
          <span>const, this &amp; friend</span>
        </button>
      </div>

      {tab === 'lifecycle' && (
        <div key="lifecycle" className="lab-body lab-tab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="pill-row">
            {QUIZ_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                className={`filter-pill${quizId === sc.id ? ' active' : ''}`}
                onClick={() => handleSelectQuiz(sc.id)}
              >
                {sc.label}
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.6rem',
              padding: '0.7rem 0.9rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-subtle)',
              borderWidth: '1px',
              borderStyle: 'solid',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>{activeScenario.label}:</strong>{' '}
              {activeScenario.subtitle}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-sm"
                disabled={safeStepIdx === 0}
                onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
              >
                <ChevronLeft size={14} />
                <span>Zurück</span>
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={safeStepIdx >= activeScenario.steps.length - 1}
                onClick={() =>
                  setStepIdx((s) => Math.min(activeScenario.steps.length - 1, s + 1))
                }
              >
                <span>Schritt vor</span>
                <ChevronRight size={14} />
              </button>
              <button
                type="button"
                className="btn btn-sm"
                disabled={safeStepIdx >= activeScenario.steps.length - 1}
                onClick={() => setStepIdx(activeScenario.steps.length - 1)}
              >
                <SkipForward size={14} />
                <span>Bis Ende</span>
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStepIdx(0)}>
                <RotateCcw size={14} />
                <span>Reset</span>
              </button>
              <span className="badge" style={{ fontFamily: 'var(--font-mono)' }}>
                Schritt {safeStepIdx + 1} / {activeScenario.steps.length}
              </span>
            </div>
          </div>

          <div className="grid-2" style={{ alignItems: 'start' }}>
            {/* Code Panel */}
            <div
              style={{
                background: 'var(--code-bg)',
                color: 'var(--code-text)',
                borderRadius: 'var(--radius-md)',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: 'var(--code-border)',
                padding: '0.85rem 0',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.84rem',
                overflowX: 'auto',
              }}
            >
              {activeScenario.code.map((line, i) => {
                const lineNum = i + 1;
                const isActive = lineNum === currentStep.activeLine;
                return (
                  <div
                    key={lineNum}
                    style={{
                      display: 'flex',
                      gap: '0.85rem',
                      padding: '0.2rem 0.9rem',
                      background: isActive ? 'var(--code-line-highlight)' : 'transparent',
                      borderLeft: isActive ? '3px solid var(--accent)' : '3px solid transparent',
                    }}
                  >
                    <span style={{ color: 'var(--code-muted)', userSelect: 'none', minWidth: '1.3rem' }}>
                      {lineNum}
                    </span>
                    <span style={{ whiteSpace: 'pre' }}>{line}</span>
                  </div>
                );
              })}
            </div>

            {/* Live Objects & Output */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div
                style={{
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-subtle)',
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  borderColor: 'var(--accent-border)',
                }}
              >
                <strong style={{ fontSize: '0.94rem', color: 'var(--text-primary)' }}>
                  {currentStep.eventTitle}
                </strong>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>
                  {currentStep.detail}
                </p>
              </div>

              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  Aktive &amp; destruierte Objekte
                </div>
                {currentStep.objects.length === 0 ? (
                  <div
                    style={{
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-elevated)',
                      borderWidth: '1px',
                      borderStyle: 'dashed',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-tertiary)',
                      fontSize: '0.84rem',
                    }}
                  >
                    Noch keine Objekte im Speicher.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {currentStep.objects.map((obj) => (
                      <div
                        key={obj.name}
                        style={{
                          padding: '0.6rem 0.8rem',
                          borderRadius: 'var(--radius-sm)',
                          background: obj.status === 'destroyed' ? 'var(--bg-subtle)' : 'var(--bg-elevated)',
                          borderWidth: '1px',
                          borderStyle: obj.status === 'destroyed' ? 'dashed' : 'solid',
                          borderColor: obj.status === 'destroyed' ? 'var(--danger-border)' : 'var(--border-strong)',
                          opacity: obj.status === 'destroyed' ? 0.72 : 1,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.25rem',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                          <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '0.86rem' }}>
                            {obj.name}
                          </strong>
                          <span className={`badge ${obj.location === 'Heap' ? 'badge-warning' : 'badge-accent'}`}>
                            {obj.location}
                          </span>
                        </div>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {obj.state}
                        </span>
                        {obj.child && (
                          <div
                            style={{
                              marginTop: '0.25rem',
                              padding: '0.3rem 0.55rem',
                              borderRadius: 'var(--radius-sm)',
                              background: 'var(--bg-canvas)',
                              borderWidth: '1px',
                              borderStyle: 'solid',
                              borderColor: 'var(--border-subtle)',
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.78rem',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            Eingebettetes Attribut: {obj.child}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  Konsolenausgabe (cout)
                </div>
                <div
                  style={{
                    padding: '0.7rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--code-bg)',
                    color: 'var(--code-text)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.9rem',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.45rem',
                    minHeight: '42px',
                    alignItems: 'center',
                  }}
                >
                  {currentStep.outputTokens.length === 0 ? (
                    <span style={{ color: 'var(--code-muted)', fontSize: '0.82rem' }}>(noch leer)</span>
                  ) : (
                    currentStep.outputTokens.map((tok, i) => {
                      const isDestruct = tok.includes('-');
                      const isCopy = tok.includes('C');
                      return (
                        <span
                          key={`${tok}-${i}`}
                          className="token-pop"
                          style={{
                            padding: '0.15rem 0.45rem',
                            borderRadius: '4px',
                            background: isDestruct
                              ? 'rgba(248, 113, 113, 0.2)'
                              : isCopy
                                ? 'rgba(251, 191, 36, 0.2)'
                                : 'rgba(52, 211, 153, 0.2)',
                            color: isDestruct ? '#fca5a5' : isCopy ? '#fde68a' : '#6ee7b7',
                            fontWeight: 700,
                          }}
                        >
                          {tok}
                        </span>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'rule-of-three' && (
        <div key="rule-of-three" className="lab-body lab-tab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="pill-row">
              <button
                type="button"
                className={`filter-pill${ruleScenario === 'copy-init' ? ' active' : ''}`}
                onClick={() => {
                  setRuleScenario('copy-init');
                  setRuleStepIdx(0);
                }}
              >
                Kopie: Vektor b &#123;a&#125;;
              </button>
              <button
                type="button"
                className={`filter-pill${ruleScenario === 'assign' ? ' active' : ''}`}
                onClick={() => {
                  setRuleScenario('assign');
                  setRuleStepIdx(0);
                }}
              >
                Zuweisung: b = a;
              </button>
              <button
                type="button"
                className={`filter-pill${ruleScenario === 'self-assign' ? ' active' : ''}`}
                onClick={() => {
                  setRuleScenario('self-assign');
                  setRuleStepIdx(0);
                }}
              >
                Selbstzuweisung: a = a;
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <button
                type="button"
                className={`btn btn-sm ${!useRuleOfThree ? 'btn-primary' : ''}`}
                onClick={() => {
                  setUseRuleOfThree(false);
                  setRuleStepIdx(0);
                }}
              >
                Flache Standard-Kopie (Bug)
              </button>
              <button
                type="button"
                className={`btn btn-sm ${useRuleOfThree ? 'btn-success' : ''}`}
                onClick={() => {
                  setUseRuleOfThree(true);
                  setRuleStepIdx(0);
                }}
              >
                Dreier-Regel (Tiefe Kopie)
              </button>
            </div>
          </div>

          {ruleScenario === 'self-assign' && useRuleOfThree && (
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.86rem',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={useSelfGuard}
                onChange={(e) => {
                  setUseSelfGuard(e.target.checked);
                  setRuleStepIdx(0);
                }}
              />
              <span>
                Selbstzuweisungsschutz <code className="inline-code">if (this == &amp;other) return *this;</code> aktiv
              </span>
            </label>
          )}

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.7rem 0.9rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-subtle)',
              borderWidth: '1px',
              borderStyle: 'solid',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <code className="inline-code" style={{ fontSize: '0.84rem' }}>
              {currentRuleStep.codeLine}
            </code>
            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn-sm"
                disabled={safeRuleStepIdx === 0}
                onClick={() => setRuleStepIdx((s) => Math.max(0, s - 1))}
              >
                <ChevronLeft size={14} />
                <span>Zurück</span>
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={safeRuleStepIdx >= ruleSteps.length - 1}
                onClick={() => setRuleStepIdx((s) => Math.min(ruleSteps.length - 1, s + 1))}
              >
                <span>Schritt vor</span>
                <ChevronRight size={14} />
              </button>
              <span className="badge" style={{ fontFamily: 'var(--font-mono)' }}>
                {safeRuleStepIdx + 1} / {ruleSteps.length}
              </span>
            </div>
          </div>

          <div
            style={{
              padding: '0.85rem',
              borderRadius: 'var(--radius-md)',
              background: currentRuleStep.hazard ? 'var(--danger-soft)' : 'var(--bg-subtle)',
              borderWidth: '1px',
              borderStyle: 'solid',
              borderColor: currentRuleStep.hazard ? 'var(--danger-border)' : 'var(--border-subtle)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
              {currentRuleStep.hazard ? (
                <AlertTriangle size={17} style={{ color: 'var(--danger)' }} />
              ) : (
                <CheckCircle2 size={17} style={{ color: 'var(--success)' }} />
              )}
              <span>{currentRuleStep.title}</span>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
              {currentRuleStep.explanation}
            </p>
            {currentRuleStep.hazard && (
              <div style={{ marginTop: '0.45rem', fontSize: '0.84rem', fontWeight: 700, color: 'var(--danger)' }}>
                Gefahr: {currentRuleStep.hazard}
              </div>
            )}
          </div>

          <div className="grid-2">
            <div
              style={{
                padding: '0.85rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-elevated)',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: 'var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.55rem',
              }}
            >
              <strong style={{ fontSize: '0.86rem' }}>Stack (Vektor-Zeiger elems)</strong>
              {currentRuleStep.stackVars.map((v) => (
                <div
                  key={v.name}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.5rem 0.7rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-subtle)',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: v.status === 'dangling' ? 'var(--danger-border)' : 'var(--border-subtle)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.82rem',
                  }}
                >
                  <span>{v.name}</span>
                  <span style={{ color: v.status === 'dangling' ? 'var(--danger)' : 'var(--accent)', fontWeight: 700 }}>
                    -&gt; {v.ptr}
                  </span>
                </div>
              ))}
            </div>

            <div
              style={{
                padding: '0.85rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-elevated)',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: 'var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.55rem',
              }}
            >
              <strong style={{ fontSize: '0.86rem' }}>Heap (new double[N])</strong>
              {currentRuleStep.heapBlocks.map((b) => {
                const isErr = b.status === 'leaked' || b.status === 'double-freed';
                return (
                  <div
                    key={b.addr}
                    style={{
                      padding: '0.55rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      background: isErr
                        ? 'var(--danger-soft)'
                        : b.status === 'freed'
                          ? 'var(--bg-subtle)'
                          : 'var(--success-soft)',
                      borderWidth: '1px',
                      borderStyle: b.status === 'freed' ? 'dashed' : 'solid',
                      borderColor: isErr
                        ? 'var(--danger-border)'
                        : b.status === 'freed'
                          ? 'var(--border-subtle)'
                          : 'var(--success-border)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.2rem',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.8rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <strong>{b.addr}</strong>
                      <span>{b.owners.length > 0 ? `Besitzer: ${b.owners.join(', ')}` : b.status.toUpperCase()}</span>
                    </div>
                    <span style={{ color: 'var(--text-secondary)' }}>{b.values}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'const-methods' && (
        <div key="const-methods" className="lab-body lab-tab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Wähle einen Vorlesungs-Prüffall, um den Typ von <code className="inline-code">this</code>, die{' '}
            <code className="inline-code">const</code>-Verträglichkeit und die <code className="inline-code">friend</code>-Regel zu testen:
          </div>

          <div className="pill-row">
            {CONST_CHECK_CASES.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`filter-pill${constCaseId === c.id ? ' active' : ''}`}
                onClick={() => setConstCaseId(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div
            style={{
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              background: activeConstCase.compiles ? 'var(--success-soft)' : 'var(--danger-soft)',
              borderWidth: '1px',
              borderStyle: 'solid',
              borderColor: activeConstCase.compiles ? 'var(--success-border)' : 'var(--danger-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.65rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '1rem' }}>
              {activeConstCase.compiles ? (
                <>
                  <CheckCircle2 size={20} style={{ color: 'var(--success)' }} />
                  <span style={{ color: 'var(--success)' }}>Kompiliert fehlerfrei</span>
                </>
              ) : (
                <>
                  <XCircle size={20} style={{ color: 'var(--danger)' }} />
                  <span style={{ color: 'var(--danger)' }}>Compilerfehler!</span>
                </>
              )}
            </div>

            <div className="grid-2">
              <div
                style={{
                  padding: '0.65rem 0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-surface)',
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 700 }}>
                  Kontext / Objekt
                </div>
                <code className="inline-code" style={{ fontSize: '0.82rem', marginTop: '0.25rem', display: 'inline-block' }}>
                  {activeConstCase.objectDecl}
                </code>
              </div>

              <div
                style={{
                  padding: '0.65rem 0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-surface)',
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 700 }}>
                  Typ von this
                </div>
                <code className="inline-code" style={{ fontSize: '0.82rem', marginTop: '0.25rem', display: 'inline-block' }}>
                  {activeConstCase.thisType}
                </code>
              </div>
            </div>

            <div
              style={{
                padding: '0.65rem 0.85rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--code-bg)',
                color: activeConstCase.compiles ? '#6ee7b7' : '#fca5a5',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.82rem',
              }}
            >
              {activeConstCase.diagnostic}
            </div>

            <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{activeConstCase.explanation}</p>
          </div>
        </div>
      )}
    </div>
  );
};
