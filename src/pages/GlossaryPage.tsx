import React, { useMemo, useState } from 'react';
import { ArrowRight, BookMarked, FileSpreadsheet, Search } from 'lucide-react';
import { allGlossaryEntries } from '../data';
import { GlossaryEntry } from '../types/course';
import { RichText } from '../components/RichText';
import { CodeBlock } from '../components/CodeBlock';

interface GlossaryPageProps {
  onNavigate: (path: string) => void;
}

const CATEGORIES: Array<'Alle' | GlossaryEntry['category']> = [
  'Alle',
  'C-Grundlagen',
  'Speicher & Zeiger',
  'Funktionen & Module',
  'Ein-/Ausgabe',
  'Datenstrukturen',
  'C++',
  'Werkzeuge',
];

type CheatSheetTab = 'printf-scanf' | 'const-ptr' | 'storage' | 'c-vs-cpp' | 'cpp-oop' | 'gcc-make';

export const GlossaryPage: React.FC<GlossaryPageProps> = ({ onNavigate }) => {
  const [mainTab, setMainTab] = useState<'glossary' | 'cheatsheets'>('glossary');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'Alle' | GlossaryEntry['category']>('Alle');
  const [cheatTab, setCheatTab] = useState<CheatSheetTab>('printf-scanf');

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allGlossaryEntries
      .filter((e) => {
        if (category !== 'Alle' && e.category !== category) return false;
        if (!q) return true;
        return (
          e.term.toLowerCase().includes(q) ||
          e.shortDef.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.term.localeCompare(b.term, 'de'));
  }, [query, category]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div className="page-eyebrow">
          <BookMarked size={14} />
          <span>Nachschlagewerk</span>
        </div>
        <h1 className="page-title">Glossar &amp; Klausur-Spickzettel</h1>
        <p className="page-subtitle">
          Durchsuche alle Fachbegriffe aus Prog3 oder nutze die kompakten Spickzettel-Tabellen
          für printf/scanf, const-Zeiger, Speicherklassen, C vs. C++, C++ OOP &amp; Dreier-Regel sowie GCC/Make.
        </p>
      </div>

      <div className="tab-bar">
        <button
          type="button"
          className={`tab-btn${mainTab === 'glossary' ? ' active' : ''}`}
          onClick={() => setMainTab('glossary')}
        >
          Fachbegriffe ({allGlossaryEntries.length})
        </button>
        <button
          type="button"
          className={`tab-btn${mainTab === 'cheatsheets' ? ' active' : ''}`}
          onClick={() => setMainTab('cheatsheets')}
        >
          Spickzettel-Tabellen (6)
        </button>
      </div>

      {mainTab === 'glossary' && (
        <>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ position: 'relative' }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: '0.8rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-tertiary)',
                }}
              />
              <input
                type="text"
                className="input"
                style={{ paddingLeft: '2.35rem' }}
                placeholder="Begriff oder Definition filtern..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="pill-row">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-pill${category === cat ? ' active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2">
            {filteredEntries.map((entry) => (
              <article
                key={entry.id}
                className="card"
                style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.75rem' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <h2 style={{ fontSize: '1.06rem' }}>{entry.term}</h2>
                    <span className="badge">{entry.category}</span>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                    <RichText text={entry.shortDef} />
                  </p>
                  {entry.example && (
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.8rem',
                        padding: '0.5rem 0.7rem',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--code-bg)',
                        color: 'var(--code-text)',
                        overflowX: 'auto',
                      }}
                    >
                      {entry.example}
                    </div>
                  )}
                </div>

                {entry.relatedLessonId && (
                  <div>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onNavigate(`/lektion/${entry.relatedLessonId}`)}
                    >
                      <span>Zur Lektion</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </>
      )}

      {mainTab === 'cheatsheets' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="pill-row">
            {(
              [
                { id: 'printf-scanf', label: 'printf / scanf' },
                { id: 'const-ptr', label: 'const-Zeiger' },
                { id: 'storage', label: 'Speicherklassen' },
                { id: 'c-vs-cpp', label: 'C vs. C++' },
                { id: 'cpp-oop', label: 'C++ OOP & Dreier-Regel' },
                { id: 'gcc-make', label: 'GCC & Make' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                className={`filter-pill${cheatTab === t.id ? ' active' : ''}`}
                onClick={() => setCheatTab(t.id)}
              >
                <FileSpreadsheet size={13} style={{ marginRight: '0.3rem', verticalAlign: '-2px' }} />
                {t.label}
              </button>
            ))}
          </div>

          {cheatTab === 'printf-scanf' && (
            <div className="table-card">
              <div className="table-title">Formatbezeichner für printf &amp; scanf</div>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Bezeichner</th>
                      <th>Datentyp (printf)</th>
                      <th>Datentyp (scanf)</th>
                      <th>Hinweis / Klausurfalle</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><code className="inline-code">%d</code> / <code className="inline-code">%i</code></td>
                      <td><code className="inline-code">int</code></td>
                      <td><code className="inline-code">int*</code></td>
                      <td>Bei scanf Adressoperator <code className="inline-code">&amp;x</code> nicht vergessen!</td>
                    </tr>
                    <tr>
                      <td><code className="inline-code">%u</code></td>
                      <td><code className="inline-code">unsigned int</code></td>
                      <td><code className="inline-code">unsigned int*</code></td>
                      <td>Negative Zahlen werden als großer positiver Wert interpretiert.</td>
                    </tr>
                    <tr>
                      <td><code className="inline-code">%zu</code></td>
                      <td><code className="inline-code">size_t</code></td>
                      <td><code className="inline-code">size_t*</code></td>
                      <td>Pflicht für <code className="inline-code">sizeof(...)</code> und <code className="inline-code">strlen(...)</code>!</td>
                    </tr>
                    <tr>
                      <td><code className="inline-code">%f</code> / <code className="inline-code">%lf</code></td>
                      <td><code className="inline-code">float</code> &amp; <code className="inline-code">double</code></td>
                      <td><code className="inline-code">%f</code> → <code className="inline-code">float*</code>, <code className="inline-code">%lf</code> → <code className="inline-code">double*</code></td>
                      <td>In <code className="inline-code">scanf</code> muss <code className="inline-code">%lf</code> für <code className="inline-code">double</code> stehen!</td>
                    </tr>
                    <tr>
                      <td><code className="inline-code">%c</code></td>
                      <td><code className="inline-code">char</code> (als int)</td>
                      <td><code className="inline-code">char*</code></td>
                      <td><code className="inline-code">%c</code> überspringt KEIN führendes Whitespace! Nutze <code className="inline-code">" %c"</code>.</td>
                    </tr>
                    <tr>
                      <td><code className="inline-code">%s</code></td>
                      <td><code className="inline-code">const char*</code></td>
                      <td><code className="inline-code">char*</code></td>
                      <td>In <code className="inline-code">scanf</code> IMMER Längenbegrenzung nutzen, z. B. <code className="inline-code">%31s</code> für <code className="inline-code">char[32]</code>!</td>
                    </tr>
                    <tr>
                      <td><code className="inline-code">%p</code></td>
                      <td><code className="inline-code">void*</code></td>
                      <td>—</td>
                      <td>Zeiger explizit nach <code className="inline-code">(void*)ptr</code> casten.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {cheatTab === 'const-ptr' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="table-card">
                <div className="table-title">Die Rückwärts-Lese-Regel für const und Zeiger</div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Deklaration</th>
                        <th>Zielwert änderbar (<code className="inline-code">*p = ...</code>)?</th>
                        <th>Zeiger änderbar (<code className="inline-code">p = ...</code>)?</th>
                        <th>Bedeutung (von rechts nach links)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><code className="inline-code">int *p</code></td>
                        <td>Ja</td>
                        <td>Ja</td>
                        <td>Zeiger auf veränderbaren <code className="inline-code">int</code></td>
                      </tr>
                      <tr>
                        <td><code className="inline-code">const int *p</code> (oder <code className="inline-code">int const *p</code>)</td>
                        <td>Nein</td>
                        <td>Ja</td>
                        <td>Zeiger auf konstanten <code className="inline-code">int</code></td>
                      </tr>
                      <tr>
                        <td><code className="inline-code">int * const p</code></td>
                        <td>Ja</td>
                        <td>Nein</td>
                        <td>Konstanter Zeiger auf veränderbaren <code className="inline-code">int</code> (muss initialisiert werden)</td>
                      </tr>
                      <tr>
                        <td><code className="inline-code">const int * const p</code></td>
                        <td>Nein</td>
                        <td>Nein</td>
                        <td>Konstanter Zeiger auf konstanten <code className="inline-code">int</code></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {cheatTab === 'storage' && (
            <div className="table-card">
              <div className="table-title">Speicherklassen &amp; Lebensdauer in C</div>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Deklaration</th>
                      <th>Sichtbarkeit / Linkage</th>
                      <th>Lebensdauer</th>
                      <th>Speicherbereich</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><code className="inline-code">int x;</code> (lokal, <code className="inline-code">auto</code>)</td>
                      <td>Nur Block / Funktion</td>
                      <td>Bis Blockende</td>
                      <td>Stack (uninitialisiert = Müll!)</td>
                    </tr>
                    <tr>
                      <td><code className="inline-code">static int x;</code> (lokal)</td>
                      <td>Nur Block / Funktion</td>
                      <td>Gesamte Laufzeit</td>
                      <td>Data / BSS (Default: 0)</td>
                    </tr>
                    <tr>
                      <td><code className="inline-code">int g;</code> (global)</td>
                      <td>Programmweit (External Linkage)</td>
                      <td>Gesamte Laufzeit</td>
                      <td>Data / BSS (Default: 0)</td>
                    </tr>
                    <tr>
                      <td><code className="inline-code">static int g;</code> (global)</td>
                      <td>Nur diese <code className="inline-code">.c</code>-Datei (Internal Linkage)</td>
                      <td>Gesamte Laufzeit</td>
                      <td>Data / BSS (Default: 0)</td>
                    </tr>
                    <tr>
                      <td><code className="inline-code">extern int g;</code></td>
                      <td>Verweist auf globale Variable aus anderem Modul</td>
                      <td>Gesamte Laufzeit</td>
                      <td>Kein eigener Speicher (nur Deklaration)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {cheatTab === 'c-vs-cpp' && (
            <div className="table-card">
              <div className="table-title">Wichtigste Unterschiede C vs. C++ in Prog3</div>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Konzept</th>
                      <th>C (C99/C11)</th>
                      <th>C++ (C++17/C++20)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Nullzeiger</td>
                      <td><code className="inline-code">NULL</code> (oft <code className="inline-code">(void*)0</code>)</td>
                      <td><code className="inline-code">nullptr</code> (typsicher: <code className="inline-code">std::nullptr_t</code>)</td>
                    </tr>
                    <tr>
                      <td>Header</td>
                      <td><code className="inline-code">&lt;stdio.h&gt;</code>, <code className="inline-code">&lt;stdlib.h&gt;</code></td>
                      <td><code className="inline-code">&lt;iostream&gt;</code>, <code className="inline-code">&lt;cstdio&gt;</code>, <code className="inline-code">&lt;cstdlib&gt;</code></td>
                    </tr>
                    <tr>
                      <td>Heap-Speicher</td>
                      <td><code className="inline-code">malloc(n * sizeof(T))</code> / <code className="inline-code">free(p)</code></td>
                      <td><code className="inline-code">new T</code> / <code className="inline-code">delete p</code>, <code className="inline-code">new T[n]</code> / <code className="inline-code">delete[] p</code></td>
                    </tr>
                    <tr>
                      <td>Call-by-Reference</td>
                      <td>Simuliert über Zeiger (<code className="inline-code">int *p</code>)</td>
                      <td>Echte Referenzen (<code className="inline-code">int&amp; r</code>, <code className="inline-code">const T&amp;</code>)</td>
                    </tr>
                    <tr>
                      <td>Leere Parameterliste</td>
                      <td><code className="inline-code">void f(void)</code> vs. <code className="inline-code">void f()</code> (beliebig viele!)</td>
                      <td><code className="inline-code">void f()</code> bedeutet 0 Parameter</td>
                    </tr>
                    <tr>
                      <td>Funktionsüberladung</td>
                      <td>Nicht erlaubt (eindeutige Namen nötig)</td>
                      <td>Erlaubt (Name Mangling anhand Parametertypen)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {cheatTab === 'cpp-oop' && (
            <div className="table-card">
              <div className="table-title">C++ OOP, Dreier-Regel, Streams &amp; Exceptions</div>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Thema</th>
                      <th>Wichtigste Regeln</th>
                      <th>Klausurfalle</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Sichtbarkeit &amp; Header</strong></td>
                      <td>In <code className="inline-code">class</code> Standard <code className="inline-code">private</code>; <code className="inline-code">.h</code> enthält alle Attribute + Köpfe; <code className="inline-code">.cpp</code> definiert via <code className="inline-code">Klasse::...</code>.</td>
                      <td>Semikolon nach <code className="inline-code">class &#123;...&#125;;</code> und <code className="inline-code">#include "Klasse.h"</code> in <code className="inline-code">.cpp</code> nicht vergessen.</td>
                    </tr>
                    <tr>
                      <td><strong>Komposition &amp; Init.-Liste</strong></td>
                      <td>Erst Attribut-Objekte (in Klassendeklarations-Reihenfolge!), dann Rumpf; Destruktion exakt umgekehrt.</td>
                      <td><code className="inline-code">const</code>- und <code className="inline-code">&amp;</code>-Attribute MÜSSEN in der Initialisierungsliste stehen.</td>
                    </tr>
                    <tr>
                      <td><strong>const-Methoden</strong></td>
                      <td><code className="inline-code">const</code> hinter Parameterliste in <code className="inline-code">.h</code> &amp; <code className="inline-code">.cpp</code>; <code className="inline-code">this</code> hat Typ <code className="inline-code">const C*</code>.</td>
                      <td>Auf <code className="inline-code">const T&amp;</code> kompilieren NUR <code className="inline-code">const</code>-Methoden; <code className="inline-code">C* get() const &#123; return this; &#125;</code> ist ungültig!</td>
                    </tr>
                    <tr>
                      <td><strong>Dreier-Regel</strong></td>
                      <td>Copy-Konstruktor (<code className="inline-code">T(const T&amp;)</code>), Destruktor (<code className="inline-code">~T()</code>) &amp; <code className="inline-code">T&amp; operator=(const T&amp;)</code>.</td>
                      <td>In <code className="inline-code">operator=</code>: <code className="inline-code">if (this == &amp;other) return *this;</code> vor <code className="inline-code">delete[]</code>!</td>
                    </tr>
                    <tr>
                      <td><strong>I/O-Operatoren &amp; friend</strong></td>
                      <td><code className="inline-code">&lt;&lt;</code> / <code className="inline-code">&gt;&gt;</code> als globale Funktionen (<code className="inline-code">ostream&amp;</code>/<code className="inline-code">istream&amp;</code> zurückgeben); <code className="inline-code">friend</code> nur sparsam.</td>
                      <td>Bei <code className="inline-code">operator&gt;&gt;</code> ist Zielobjekt NICHT <code className="inline-code">const</code> (<code className="inline-code">Vektor&amp;</code>).</td>
                    </tr>
                    <tr>
                      <td><strong>Exceptions &amp; Streams</strong></td>
                      <td>Stack-Objekt werfen, <code className="inline-code">catch(...)</code> fängt alles; kein <code className="inline-code">finally</code> (Destruktoren räumen auf); <code className="inline-code">fail()</code>/<code className="inline-code">clear()</code>.</td>
                      <td>Fehlende <code className="inline-code">throw(...)</code>-Angabe am Kopf erlaubt in C++ <strong>jede</strong> Exception (umgekehrt zu Java!).</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {cheatTab === 'gcc-make' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="table-card">
                <div className="table-title">GCC-Flags &amp; Übersetzungsstufen</div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Flag</th>
                        <th>Bedeutung</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><code className="inline-code">-E</code></td>
                        <td>Stoppt nach Präprozessor (Ausgabe: expandierter C-Code / <code className="inline-code">.i</code>)</td>
                      </tr>
                      <tr>
                        <td><code className="inline-code">-S</code></td>
                        <td>Stoppt nach Compiler (Ausgabe: Assembler <code className="inline-code">.s</code>)</td>
                      </tr>
                      <tr>
                        <td><code className="inline-code">-c</code></td>
                        <td>Stoppt nach Assembler (Ausgabe: Objektdatei <code className="inline-code">.o</code>, kein Linken)</td>
                      </tr>
                      <tr>
                        <td><code className="inline-code">-Wall -Wextra -Werror</code></td>
                        <td>Alle wichtigen Warnungen aktivieren und als Fehler behandeln</td>
                      </tr>
                      <tr>
                        <td><code className="inline-code">-g</code></td>
                        <td>Debug-Symbole für <code className="inline-code">gdb</code> / <code className="inline-code">valgrind</code> einbetten</td>
                      </tr>
                      <tr>
                        <td><code className="inline-code">-fsanitize=address,undefined</code></td>
                        <td>AddressSanitizer + UndefinedBehaviorSanitizer zur Laufzeit</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <CodeBlock
                language="makefile"
                title="Muster-Makefile für Prog3"
                code={`CC = gcc
CFLAGS = -std=c11 -Wall -Wextra -g

app: main.o list.o
\t$(CC) $(CFLAGS) -o $@ $^

main.o: main.c list.h
\t$(CC) $(CFLAGS) -c $< -o $@

list.o: list.c list.h
\t$(CC) $(CFLAGS) -c $< -o $@

.PHONY: clean
clean:
\trm -f *.o app`}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
