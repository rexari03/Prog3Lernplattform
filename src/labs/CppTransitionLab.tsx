import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, CheckCircle2, XCircle, AlertTriangle, Sparkles } from 'lucide-react';
import type { LabProps } from '../types/course';

type TabId = 'diff' | 'references' | 'overload';

interface DiffTopic {
  id: string;
  title: string;
  cCode: string;
  cppCode: string;
  highlights: string[];
  trap: string;
}

const DIFF_TOPICS: DiffTopic[] = [
  {
    id: 'io',
    title: '1. Konsolen-I/O',
    cCode: `#include <stdio.h>

int alter = 0;
printf("Alter: ");
if (scanf("%d", &alter) == 1) {
    printf("Alter = %d\\n", alter);
}`,
    cppCode: `#include <iostream>

int alter = 0;
std::cout << "Alter: ";
if (std::cin >> alter) {
    std::cout << "Alter = " << alter << '\\n';
}`,
    highlights: [
      'Typsicher: cout/cin brauchen keine Format-Strings (%d, %zu) → keine UB-Typkonflikte.',
      'std::cin >> alter benötigt keinen Adressoperator (&) dank Referenzen.',
      '\\n ist schneller als std::endl (endl erzwingt zusätzlich einen Buffer-Flush).',
    ],
    trap: 'std::cin >> string liest wie scanf("%s") nur bis zum ersten Whitespace! Für ganze Zeilen std::getline(std::cin, s) nutzen.',
  },
  {
    id: 'memory',
    title: '2. Speicher (malloc vs. new)',
    cCode: `#include <stdlib.h>

int* p = malloc(sizeof(int));
int* arr = malloc(5 * sizeof(int));
if (!p || !arr) { /* Fehler */ }
*p = 42;
free(p);
free(arr);`,
    cppCode: `int* p = new int(42);
int* arr = new int[5]{1, 2, 3, 4, 5};
// Im modernen C++ besser: std::vector<int>
delete p;
delete[] arr; // [] ist Pflicht!`,
    highlights: [
      'new berechnet sizeof(T) selbst, ist typsicher (kein void*) und ruft Konstruktoren auf.',
      'delete ruft den Destruktor auf und gibt den Speicher frei (delete nullptr ist sicher).',
      'Für Arrays in C++ bevorzugt std::vector / std::array statt rohem new[] nutzen.',
    ],
    trap: 'new[] darf NIEMALS mit einfachem delete (ohne []) oder free() freigegeben werden → Undefined Behavior!',
  },
  {
    id: 'swap',
    title: '3. Zeiger- vs. Referenz-Swap',
    cCode: `void swap(int* a, int* b) {
    int tmp = *a;
    *a = *b;
    *b = tmp;
}
// Aufruf:
swap(&x, &y);`,
    cppCode: `void swap(int& a, int& b) {
    int tmp = a;
    a = b;
    b = tmp;
}
// Aufruf (oder std::swap):
swap(x, y);`,
    highlights: [
      'Referenz int& ist ein Alias für die Originalvariable — kein NULL, keine Neuzuweisung.',
      'Aufruf swap(x, y) braucht kein & und im Rumpf kein * zur Dereferenzierung.',
      'Große Objekte übergibt man lesend per const T& (keine Kopie, keine Änderung).',
    ],
    trap: 'Eine Referenz muss bei der Definition initialisiert werden und kann niemals NULL sein.',
  },
  {
    id: 'loops',
    title: '4. Schleifen & range-for',
    cCode: `int arr[] = {10, 20, 30};
size_t n = sizeof(arr) / sizeof(arr[0]);
for (size_t i = 0; i < n; i++) {
    printf("%d ", arr[i]);
}`,
    cppCode: `#include <vector>
std::vector<int> v{10, 20, 30};
for (const auto& elem : v) {
    std::cout << elem << ' ';
}
// Zum Ändern: for (auto& elem : v)`,
    highlights: [
      'Kein Index-Off-by-One-Fehler bei range-based for.',
      'const auto& vermeidet unnötige Kopien bei std::string oder Objekten.',
      'auto& erlaubt direktes Verändern der Elemente im Container.',
    ],
    trap: 'for (auto elem : vec) arbeitet auf einer KOPIE! Änderungen an elem verändern vec nicht.',
  },
  {
    id: 'narrowing',
    title: '5. Initialisierung & Narrowing {}',
    cCode: `int a = 3.9;   // stillschweigend 3!
int b = 100000;
char c = b;    // stillschweigend abgeschnitten!`,
    cppCode: `int a{3};      // OK
// int bad{3.9}; // COMPILER-FEHLER: Narrowing!
int ok = static_cast<int>(3.9); // explizit`,
    highlights: [
      'Geschweifte Initialisierung T x{wert} (Uniform Initialization) verbietet Informationsverlust (Narrowing).',
      'int x{}; initialisiert garantiert mit 0 (kein unbestimmter Stack-Müll).',
      'Explizite C++-Casts wie static_cast<int>(...) machen Absichten sichtbar.',
    ],
    trap: 'C-Casts (int)x umgehen Typprüfungen zu aggressiv — in C++ static_cast<T>(x) verwenden.',
  },
  {
    id: 'headers',
    title: '6. Header & Namespaces',
    cCode: `#include <stdio.h>
#include <stdlib.h>

// Alle Symbole liegen im globalen Namespace
// Namenskollisionen über static begrenzt`,
    cppCode: `#include <iostream>
#include <cstdio> // C-Header als c... in std::

namespace prog3 {
    void log(const char* msg);
}
// Zugriff: prog3::log("ok");`,
    highlights: [
      'C-Standardheader heißen in C++ <c...> (<cstdio>, <cstdlib>, <cstring>) und legen Namen in std:: ab.',
      'Namespaces verhindern Namenskollisionen sauber ohne globale Präfix-Orgien.',
      'Qualified Lookup (std::cout, std::vector) hält Code eindeutig lesbar.',
    ],
    trap: 'using namespace std; NIEMALS in eine .h/.hpp-Header-Datei schreiben — es verschmutzt jede einbindende Datei!',
  },
];

// ---------- TAB 2: REFERENCES TESTER ----------
type RefParamId = 'lval-ref' | 'const-ref' | 'ptr';
type RefArgId = 'mut-x' | 'const-cx' | 'literal-42' | 'expr-x1';

interface RefParam {
  id: RefParamId;
  label: string;
  sig: string;
}

interface RefArg {
  id: RefArgId;
  label: string;
  decl: string;
  callExprForRef: string;
  callExprForPtr: string;
  category: string;
}

const REF_PARAMS: RefParam[] = [
  { id: 'lval-ref', label: 'int& r', sig: 'void f(int& r)' },
  { id: 'const-ref', label: 'const int& cr', sig: 'void f(const int& cr)' },
  { id: 'ptr', label: 'int* p', sig: 'void f(int* p)' },
];

const REF_ARGS: RefArg[] = [
  {
    id: 'mut-x',
    label: 'int x = 10',
    decl: 'int x = 10; // Adresse 0x7ffd0100',
    callExprForRef: 'f(x)',
    callExprForPtr: 'f(&x)',
    category: 'Veränderbares Lvalue',
  },
  {
    id: 'const-cx',
    label: 'const int cx = 20',
    decl: 'const int cx = 20; // Adresse 0x7ffd0104',
    callExprForRef: 'f(cx)',
    callExprForPtr: 'f(&cx)',
    category: 'Konstantes Lvalue (const)',
  },
  {
    id: 'literal-42',
    label: '42 (Literal)',
    decl: '// Literal 42 (kein Speicherplatz / Rvalue)',
    callExprForRef: 'f(42)',
    callExprForPtr: 'f(&42)',
    category: 'Prvalue / Rvalue',
  },
  {
    id: 'expr-x1',
    label: 'x + 1 (Ausdruck)',
    decl: '// Temporärwert (x + 1) → Rvalue',
    callExprForRef: 'f(x + 1)',
    callExprForPtr: 'f(&(x + 1))',
    category: 'Temporärer Rvalue',
  },
];

interface RefEval {
  compiles: boolean;
  aliasNote: string;
  reason: string;
}

function evaluateRefBinding(param: RefParamId, arg: RefArgId): RefEval {
  if (param === 'lval-ref') {
    if (arg === 'mut-x') {
      return {
        compiles: true,
        aliasNote: 'r ist ein direkter Alias auf x (gleiche Adresse 0x7ffd0100). r = 99 ändert x!',
        reason: 'Eine nicht-const Lvalue-Referenz (int&) bindet genau an veränderbare Lvalues.',
      };
    }
    if (arg === 'const-cx') {
      return {
        compiles: false,
        aliasNote: 'Keine Bindung möglich (const-Verletzung).',
        reason:
          'Compiler-Fehler: int& r könnte den Wert verändern, aber cx ist const! Das Abwerfen von const ist verboten.',
      };
    }
    return {
      compiles: false,
      aliasNote: 'Keine Bindung an Rvalue möglich.',
      reason:
        'Compiler-Fehler: Eine nicht-const Referenz (int&) kann nicht an ein Literal/Temporärobjekt (Rvalue) binden — eine Änderung am Rvalue ergäbe keinen Sinn.',
    };
  }

  if (param === 'const-ref') {
    if (arg === 'mut-x') {
      return {
        compiles: true,
        aliasNote: 'cr ist ein schreibgeschützter Alias auf x (0x7ffd0100). cr lesen OK, cr = 5 verboten.',
        reason: 'const int& darf problemlos auf ein nicht-const Lvalue binden (schränkt Rechte nur ein).',
      };
    }
    if (arg === 'const-cx') {
      return {
        compiles: true,
        aliasNote: 'cr teilt die Adresse 0x7ffd0104 mit cx (keine Kopie nötig!).',
        reason: 'const int& passt exakt auf const int cx.',
      };
    }
    return {
      compiles: true,
      aliasNote:
        'Compiler erzeugt anonymes Temporärobjekt int __tmp = ... (0x7ffd00e0) und verlängert dessen Lebensdauer bis zum Ende von cr!',
      reason:
        'Wichtige C++-Regel: const T& darf an Rvalues (Literale & Ausdrücke) binden, weil über const keine Modifikation möglich ist.',
    };
  }

  // param === 'ptr'
  if (arg === 'mut-x') {
    return {
      compiles: true,
      aliasNote: 'p speichert die Adresse &x (0x7ffd0100). *p greift auf x zu.',
      reason: '&x hat Typ int* und passt exakt zu int* p.',
    };
  }
  if (arg === 'const-cx') {
    return {
      compiles: false,
      aliasNote: 'Keine Konvertierung von const int* nach int*.',
      reason:
        'Compiler-Fehler: &cx hat den Typ const int*. Zuweisung an int* p würde const umgehen (hierfür wäre const int* p nötig).',
    };
  }
  return {
    compiles: false,
    aliasNote: 'Adressoperator & nicht anwendbar.',
    reason:
      'Compiler-Fehler: Der Adressoperator & verlangt ein Lvalue! Auf Literale (42) oder Temporärwerte (x + 1) kann man keinen Zeiger bilden.',
  };
}

// ---------- TAB 3: OVERLOAD RESOLVER ----------
interface OverloadCall {
  id: string;
  callCode: string;
  argType: string;
  status: 'exact' | 'promotion' | 'ambiguity';
  winner: string;
  output: string;
  summary: string;
  candidates: {
    sig: string;
    rank: 'Exakter Match' | 'Promotion' | 'Standardkonvertierung' | 'Kein Match';
    note: string;
    chosen?: boolean;
  }[];
}

const OVERLOAD_CALLS: OverloadCall[] = [
  {
    id: 'int42',
    callCode: 'print(42);',
    argType: 'int',
    status: 'exact',
    winner: 'void print(int x)',
    output: 'int: 42',
    summary: '42 ist ein int-Literal → direkter Exakter Match auf void print(int).',
    candidates: [
      { sig: 'void print(int)', rank: 'Exakter Match', note: 'int → int', chosen: true },
      { sig: 'void print(double)', rank: 'Standardkonvertierung', note: 'int → double' },
      { sig: 'void print(const char*)', rank: 'Kein Match', note: 'int ≠ const char*' },
    ],
  },
  {
    id: 'dbl314',
    callCode: 'print(3.14);',
    argType: 'double',
    status: 'exact',
    winner: 'void print(double x)',
    output: 'double: 3.14',
    summary: '3.14 (ohne Suffix) ist vom Typ double → Exakter Match auf void print(double).',
    candidates: [
      { sig: 'void print(int)', rank: 'Standardkonvertierung', note: 'double → int (Narrowing!)' },
      { sig: 'void print(double)', rank: 'Exakter Match', note: 'double → double', chosen: true },
      { sig: 'void print(const char*)', rank: 'Kein Match', note: 'double ≠ const char*' },
    ],
  },
  {
    id: 'flt314f',
    callCode: 'print(3.14f);',
    argType: 'float',
    status: 'promotion',
    winner: 'void print(double x)',
    output: 'double: 3.14',
    summary:
      'Für float gibt es keinen exakten Overload. Floating-Point-Promotion (float → double) schlägt Standardkonvertierung (float → int)!',
    candidates: [
      { sig: 'void print(int)', rank: 'Standardkonvertierung', note: 'float → int (Verlust)' },
      {
        sig: 'void print(double)',
        rank: 'Promotion',
        note: 'float → double (verlustfreie Promotion!)',
        chosen: true,
      },
      { sig: 'void print(const char*)', rank: 'Kein Match', note: 'float ≠ const char*' },
    ],
  },
  {
    id: 'charA',
    callCode: "print('A');",
    argType: 'char',
    status: 'promotion',
    winner: 'void print(int x)',
    output: 'int: 65',
    summary:
      "In C++ hat 'A' den Typ char. Da kein print(char) existiert, gewinnt Integral Promotion (char → int) vor Konvertierung nach double → druckt 65!",
    candidates: [
      {
        sig: 'void print(int)',
        rank: 'Promotion',
        note: 'Integral Promotion: char → int (65)',
        chosen: true,
      },
      { sig: 'void print(double)', rank: 'Standardkonvertierung', note: 'char → double' },
      { sig: 'void print(const char*)', rank: 'Kein Match', note: 'char ≠ const char*' },
    ],
  },
  {
    id: 'strProg3',
    callCode: 'print("Prog3");',
    argType: 'const char[6]',
    status: 'exact',
    winner: 'void print(const char* s)',
    output: 'str: Prog3',
    summary:
      'String-Literal "Prog3" (const char[6]) zerfällt via Array-to-Pointer Decay exakt zu const char*.',
    candidates: [
      { sig: 'void print(int)', rank: 'Kein Match', note: 'Pointer nicht implizit int' },
      { sig: 'void print(double)', rank: 'Kein Match', note: 'Pointer nicht implizit double' },
      {
        sig: 'void print(const char*)',
        rank: 'Exakter Match',
        note: 'Array-to-Pointer Decay → const char*',
        chosen: true,
      },
    ],
  },
  {
    id: 'nullMacro',
    callCode: 'print(NULL);',
    argType: '0 / 0L (Makro NULL)',
    status: 'ambiguity',
    winner: 'Falle: Mehrdeutig oder int statt Zeiger!',
    output: 'Compiler-Fehler (ambiguous) bzw. int: 0',
    summary:
      'NULL ist in C++ nur eine Ganzzahl-Konstante (0 oder 0L), kein echter Zeiger! Bei 0L sind int, double und const char* allesamt Standardkonvertierungen → Ambiguity-Fehler; bei 0 wird unerwartet print(int) statt print(const char*) gerufen!',
    candidates: [
      {
        sig: 'void print(int)',
        rank: 'Standardkonvertierung',
        note: 'Bei 0L: long → int (oder Exakt bei 0 — Überraschung!)',
      },
      {
        sig: 'void print(double)',
        rank: 'Standardkonvertierung',
        note: '0/0L → double (gleichrangig bei 0L!)',
      },
      {
        sig: 'void print(const char*)',
        rank: 'Standardkonvertierung',
        note: 'Null-Pointer-Konversion (gleichrangig bei 0L!)',
      },
    ],
  },
  {
    id: 'nullptrVal',
    callCode: 'print(nullptr);',
    argType: 'std::nullptr_t',
    status: 'exact',
    winner: 'void print(const char* s)',
    output: 'str: (null)',
    summary:
      'nullptr hat den eigenen Typ std::nullptr_t und konvertiert NUR zu Zeigern — niemals zu int oder double. Eindeutig und typsicher!',
    candidates: [
      { sig: 'void print(int)', rank: 'Kein Match', note: 'nullptr konvertiert nie zu int' },
      { sig: 'void print(double)', rank: 'Kein Match', note: 'nullptr konvertiert nie zu double' },
      {
        sig: 'void print(const char*)',
        rank: 'Standardkonvertierung',
        note: 'Einziger gültiger Zeiger-Overload!',
        chosen: true,
      },
    ],
  },
];

export const CppTransitionLab: React.FC<LabProps> = ({ initialTab, compact }) => {
  const validTab = (t?: string): TabId =>
    t === 'references' || t === 'overload' || t === 'diff' ? t : 'diff';

  const [activeTab, setActiveTab] = useState<TabId>(validTab(initialTab));

  useEffect(() => {
    if (initialTab) setActiveTab(validTab(initialTab));
  }, [initialTab]);

  // Tab 1 state
  const [topicIdx, setTopicIdx] = useState(0);
  const currentTopic = DIFF_TOPICS[topicIdx];

  // Tab 2 state
  const [refParamId, setRefParamId] = useState<RefParamId>('const-ref');
  const [refArgId, setRefArgId] = useState<RefArgId>('literal-42');

  const selectedParam = REF_PARAMS.find((p) => p.id === refParamId) ?? REF_PARAMS[0];
  const selectedArg = REF_ARGS.find((a) => a.id === refArgId) ?? REF_ARGS[0];
  const refEval = useMemo(
    () => evaluateRefBinding(refParamId, refArgId),
    [refParamId, refArgId]
  );

  // Tab 3 state
  const [callId, setCallId] = useState<string>('flt314f');
  const selectedCall = OVERLOAD_CALLS.find((c) => c.id === callId) ?? OVERLOAD_CALLS[0];

  return (
    <div className="lab-shell">
      <div className="lab-header">
        <div className="lab-title-group">
          <div className="lab-title">
            <ArrowLeftRight size={18} style={{ color: 'var(--accent)' }} />
            <span>Labor 8: Von C zu C++ — Vergleich, Referenzen &amp; Überladung</span>
          </div>
          {!compact && (
            <div className="lab-subtitle">
              6 C→C++ Kernthemen im direkten Vergleich, const T&amp;-Bindungstester und
              Overload-Resolution inkl. NULL vs. nullptr
            </div>
          )}
        </div>
        <span className="badge badge-purple">Kapitel 8</span>
      </div>

      <div className="lab-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'diff'}
          className={`lab-tab ${activeTab === 'diff' ? 'active' : ''}`}
          onClick={() => setActiveTab('diff')}
        >
          C → C++ Vergleichsstudio
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'references'}
          className={`lab-tab ${activeTab === 'references' ? 'active' : ''}`}
          onClick={() => setActiveTab('references')}
        >
          Referenz- &amp; const T&amp;-Tester
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'overload'}
          className={`lab-tab ${activeTab === 'overload' ? 'active' : ''}`}
          onClick={() => setActiveTab('overload')}
        >
          Overload-Resolver
        </button>
      </div>

      <div className="lab-body">
        {activeTab === 'diff' && (
          <>
            <div className="pill-row">
              {DIFF_TOPICS.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  className={`filter-pill ${topicIdx === idx ? 'active' : ''}`}
                  onClick={() => setTopicIdx(idx)}
                >
                  {t.title}
                </button>
              ))}
            </div>

            <div className="lab-grid-2">
              <div className="lab-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="code-block-header">
                  <span className="code-block-title">C (C99)</span>
                  <span className="code-lang-pill">C</span>
                </div>
                <pre className="lab-mono-box" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
                  {currentTopic.cCode}
                </pre>
              </div>

              <div className="lab-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="code-block-header">
                  <span className="code-block-title">C++ (C++17)</span>
                  <span className="code-lang-pill">C++</span>
                </div>
                <pre className="lab-mono-box" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
                  {currentTopic.cppCode}
                </pre>
              </div>
            </div>

            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <strong>Wesentliche Unterschiede:</strong>
              <ul className="lesson-list" style={{ margin: 0 }}>
                {currentTopic.highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
              <div className="lab-status-banner warning" style={{ marginTop: '0.35rem' }}>
                <strong>Klausurfalle:</strong> {currentTopic.trap}
              </div>
            </div>
          </>
        )}

        {activeTab === 'references' && (
          <>
            <div className="lab-grid-2">
              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    1. Zielparameter der Funktion f(...)
                  </div>
                  <div className="pill-row">
                    {REF_PARAMS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className={`filter-pill ${refParamId === p.id ? 'active' : ''}`}
                        onClick={() => setRefParamId(p.id)}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    2. Übergebenes Argument
                  </div>
                  <div className="pill-row">
                    {REF_ARGS.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        className={`filter-pill ${refArgId === a.id ? 'active' : ''}`}
                        onClick={() => setRefArgId(a.id)}
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                </div>

                <pre className="lab-mono-box" style={{ margin: 0 }}>
                  {`${selectedParam.sig} { /* ... */ }\n\n${selectedArg.decl}\n${
                    refParamId === 'ptr' ? selectedArg.callExprForPtr : selectedArg.callExprForRef
                  }; // Kategorie: ${selectedArg.category}`}
                </pre>
              </div>

              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>Compiler-Urteil</strong>
                  {refEval.compiles ? (
                    <span className="badge badge-success">
                      <CheckCircle2 size={13} /> Kompiliert
                    </span>
                  ) : (
                    <span className="badge badge-danger">
                      <XCircle size={13} /> Compiler-Fehler
                    </span>
                  )}
                </div>

                <div className={`lab-status-banner ${refEval.compiles ? 'success' : 'danger'}`}>
                  {refEval.reason}
                </div>

                <div
                  style={{
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    background: 'var(--bg-surface)',
                    fontSize: '0.85rem',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', marginBottom: '0.25rem' }}>
                    Adress- &amp; Alias-Beziehung
                  </div>
                  <div>{refEval.aliasNote}</div>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'overload' && (
          <>
            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Überladene Kandidaten in C++:
              </div>
              <pre className="lab-mono-box" style={{ margin: 0 }}>
                {`void print(int x);          // #1\nvoid print(double x);       // #2\nvoid print(const char* s);  // #3`}
              </pre>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Funktionsaufruf auswählen:
              </div>
              <div className="pill-row">
                {OVERLOAD_CALLS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`filter-pill ${callId === c.id ? 'active' : ''}`}
                    onClick={() => setCallId(c.id)}
                  >
                    {c.callCode}
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`lab-status-banner ${
                selectedCall.status === 'ambiguity'
                  ? 'danger'
                  : selectedCall.status === 'promotion'
                    ? 'info'
                    : 'success'
              }`}
              style={{ display: 'flex', gap: '0.55rem', alignItems: 'flex-start' }}
            >
              {selectedCall.status === 'ambiguity' ? (
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              ) : (
                <Sparkles size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              )}
              <div>
                <div>
                  <strong>{selectedCall.callCode}</strong> (Argumenttyp:{' '}
                  <code>{selectedCall.argType}</code>) → <strong>{selectedCall.winner}</strong>
                </div>
                <div style={{ marginTop: '0.25rem' }}>{selectedCall.summary}</div>
                <div style={{ marginTop: '0.25rem', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
                  Ausgabe: <code>{selectedCall.output}</code>
                </div>
              </div>
            </div>

            <div className="lab-panel" style={{ padding: 0, overflow: 'hidden' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Kandidat</th>
                    <th>Konversions-Rang</th>
                    <th>Begründung</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedCall.candidates.map((cand) => (
                    <tr key={cand.sig}>
                      <td>
                        <code>{cand.sig}</code>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            cand.rank === 'Exakter Match'
                              ? 'badge-success'
                              : cand.rank === 'Promotion'
                                ? 'badge-accent'
                                : cand.rank === 'Standardkonvertierung'
                                  ? 'badge-warning'
                                  : ''
                          }`}
                        >
                          {cand.rank}
                        </span>
                      </td>
                      <td>{cand.note}</td>
                      <td>
                        {cand.chosen ? (
                          <span className="badge badge-success">Gewählt</span>
                        ) : (
                          <span style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem' }}>—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
