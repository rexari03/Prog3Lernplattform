import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  FileCode2,
  FolderGit2,
  Layers,
  Play,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import type { LabProps } from '../types/course';

type PipelineTab = 'pipeline' | 'makefile';
type StopStage = 'full' | 'E' | 'S' | 'c';
type InspectStage = 'source' | 'preprocess' | 'compile' | 'assemble' | 'link';

interface SourceFileId {
  id: 'main.c' | 'list.c' | 'list.h';
  label: string;
  role: string;
}

const MAKE_SOURCES: SourceFileId[] = [
  { id: 'main.c', label: 'main.c', role: 'Einstiegspunkt, nutzt #include "list.h"' },
  { id: 'list.c', label: 'list.c', role: 'Implementierung, nutzt #include "list.h"' },
  { id: 'list.h', label: 'list.h', role: 'Header mit struct Node & Prototypen' },
];

export const CompilationPipelineLab: React.FC<LabProps> = ({ initialTab, compact }) => {
  const validTab = (t?: string): PipelineTab =>
    t === 'makefile' ? 'makefile' : 'pipeline';

  const [activeTab, setActiveTab] = useState<PipelineTab>(() => validTab(initialTab));

  useEffect(() => {
    if (initialTab) {
      setActiveTab(validTab(initialTab));
    }
  }, [initialTab]);

  // --- Tab 1: GCC Pipeline State ---
  const [stopStage, setStopStage] = useState<StopStage>('full');
  const [flagWall, setFlagWall] = useState(true);
  const [flagDebug, setFlagDebug] = useState(true);
  const [flagO2, setFlagO2] = useState(false);
  const [selectedStage, setSelectedStage] = useState<InspectStage>('source');

  const maxReachedOrder = useMemo(() => {
    if (stopStage === 'E') return 1;
    if (stopStage === 'S') return 2;
    if (stopStage === 'c') return 3;
    return 4;
  }, [stopStage]);

  useEffect(() => {
    const orderMap: Record<InspectStage, number> = {
      source: 0,
      preprocess: 1,
      compile: 2,
      assemble: 3,
      link: 4,
    };
    if (orderMap[selectedStage] > maxReachedOrder) {
      const fallback: Record<number, InspectStage> = {
        1: 'preprocess',
        2: 'compile',
        3: 'assemble',
        4: 'link',
      };
      setSelectedStage(fallback[maxReachedOrder] ?? 'source');
    }
  }, [maxReachedOrder, selectedStage]);

  const gccCommand = useMemo(() => {
    const parts = ['gcc'];
    if (flagWall) parts.push('-Wall -Wextra');
    if (flagDebug) parts.push('-g');
    if (flagO2) parts.push('-O2');
    if (stopStage === 'E') parts.push('-E main.c -o main.i');
    else if (stopStage === 'S') parts.push('-S main.c -o main.s');
    else if (stopStage === 'c') parts.push('-c main.c -o main.o');
    else parts.push('main.c -o app');
    return parts.join(' ');
  }, [flagWall, flagDebug, flagO2, stopStage]);

  const pipelineStages: {
    id: InspectStage;
    order: number;
    stepLabel: string;
    tool: string;
    output: string;
    flagHint: string;
  }[] = [
    {
      id: 'source',
      order: 0,
      stepLabel: 'Quellcode',
      tool: 'Editor',
      output: 'main.c + math_utils.h',
      flagHint: 'Eingabe',
    },
    {
      id: 'preprocess',
      order: 1,
      stepLabel: '1. Präprozessor',
      tool: 'cpp',
      output: 'main.i',
      flagHint: '-E',
    },
    {
      id: 'compile',
      order: 2,
      stepLabel: '2. Compiler',
      tool: 'cc1',
      output: 'main.s',
      flagHint: '-S',
    },
    {
      id: 'assemble',
      order: 3,
      stepLabel: '3. Assembler',
      tool: 'as',
      output: 'main.o',
      flagHint: '-c',
    },
    {
      id: 'link',
      order: 4,
      stepLabel: '4. Linker',
      tool: 'ld',
      output: './app',
      flagHint: 'Standard',
    },
  ];

  const handleStopToggle = (flag: Exclude<StopStage, 'full'>) => {
    setStopStage((prev) => (prev === flag ? 'full' : flag));
  };

  const renderPipelinePreview = () => {
    if (selectedStage === 'source') {
      return (
        <div className="lab-grid-2">
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>
              math_utils.h
            </div>
            <pre className="lab-mono-box" style={{ margin: 0 }}>{`#ifndef MATH_UTILS_H
#define MATH_UTILS_H

#define PI 3.14159
#define SQUARE(x) ((x) * (x))

#endif`}</pre>
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>
              main.c
            </div>
            <pre className="lab-mono-box" style={{ margin: 0 }}>{`#include <stdio.h>
#include "math_utils.h"

/* Berechnet die Kreisflaeche */
int main(void) {
    int r = 3;
    int ungenutzt = 42; // Test fuer -Wall
    double flaeche = PI * SQUARE(r + 1);
    printf("Flaeche: %.2f\\n", flaeche);
    return 0;
}`}</pre>
          </div>
        </div>
      );
    }

    if (selectedStage === 'preprocess') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          <div className="lab-status-banner info">
            <strong>Präprozessor-Ergebnis (main.i):</strong> Alle <code className="inline-code">#include</code>-Dateien wurden einkopiert, Kommentare entfernt und Makros (<code className="inline-code">PI</code>, <code className="inline-code">SQUARE(r + 1)</code>) textuell ersetzt. Noch keine Syntaxprüfung!
          </div>
          <pre className="lab-mono-box" style={{ margin: 0 }}>{`/* ... ~800 Zeilen aus <stdio.h> (u.a. int printf(const char *fmt, ...);) ... */
# 1 "math_utils.h" 1
# 1 "main.c" 2

int main(void) {
    int r = 3;
    int ungenutzt = 42;
    double flaeche = 3.14159 * (((r + 1)) * ((r + 1)));
    printf("Flaeche: %.2f\\n", flaeche);
    return 0;
}`}</pre>
        </div>
      );
    }

    if (selectedStage === 'compile') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          {flagWall ? (
            <div className="lab-status-banner warning">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
                <AlertTriangle size={16} />
                Compiler-Warnung durch <code className="inline-code">-Wall -Wextra</code> erkannt:
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', marginTop: '0.35rem' }}>
                main.c:7:9: warning: unused variable &apos;ungenutzt&apos; [-Wunused-variable]
              </div>
            </div>
          ) : (
            <div className="lab-status-banner info">
              Ohne <code className="inline-code">-Wall -Wextra</code> übersetzt der Compiler stillschweigend – die ungenutzte Variable fällt nicht auf.
            </div>
          )}

          <pre className="lab-mono-box" style={{ margin: 0 }}>
            {flagO2
              ? `; Optimierter Assembly-Auszug (-O2 aktiv${flagDebug ? ', mit -g Debug-Infos' : ''})
${flagDebug ? '.file 1 "main.c"\n.loc 1 8 5\n' : ''}main:
    subq    $8, %rsp
    movsd   .LC_50_26544(%rip), %xmm0   ; Constant Folding: 3.14159 * 16 direkt vorberechnet!
    leaq    .LC_FMT(%rip), %rdi          ; "Flaeche: %.2f\\n"
    movl    $1, %eax                     ; 1 XMM-Register fuer varargs
    call    printf@PLT                   ; Noch unaufgeloestes Symbol
    xorl    %eax, %eax                   ; return 0
    addq    $8, %rsp
    ret`
              : `; Unoptimierter Assembly-Auszug (-O0 Standard${flagDebug ? ', mit -g DWARF-Debug-Infos' : ''})
${flagDebug ? '.file 1 "main.c"\n.loc 1 5 1\n' : ''}main:
    pushq   %rbp
    movq    %rsp, %rbp
    subq    $32, %rsp
${flagDebug ? '    .loc 1 6 9\n' : ''}    movl    $3, -4(%rbp)                 ; int r = 3 auf Stack
    movl    $42, -8(%rbp)                ; int ungenutzt = 42 auf Stack
${flagDebug ? '    .loc 1 8 12\n' : ''}    movl    -4(%rbp), %eax               ; r laden
    addl    $1, %eax                     ; r + 1
    imull   %eax, %eax                   ; ((r + 1) * (r + 1)) zur Laufzeit
    cvtsi2sd %eax, %xmm0                 ; int -> double
    mulsd   .LC_PI(%rip), %xmm0          ; * 3.14159
    movsd   %xmm0, -16(%rbp)             ; flaeche speichern
    leaq    .LC_FMT(%rip), %rdi
    call    printf                       ; externes Symbol (noch unbekannte Adresse)
    movl    $0, %eax
    leave
    ret`}
          </pre>
        </div>
      );
    }

    if (selectedStage === 'assemble') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div className="lab-status-banner info">
            <strong>Objektdatei <code className="inline-code">main.o</code> (ELF-Format):</strong> Enthält bereits echten Maschinencode in der <code className="inline-code">.text</code>-Sektion, aber externe Aufrufe wie <code className="inline-code">printf</code> sind noch als <strong>U (Undefined)</strong> markiert.
          </div>
          <div className="lab-grid-2">
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>
                Symboltabelle (nm main.o)
              </div>
              <pre className="lab-mono-box" style={{ margin: 0 }}>{`0000000000000000 T main
                 U printf
0000000000000000 r .LC_FMT ("Flaeche: %.2f\\n")`}</pre>
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>
                Objdump / Maschinencode-Auszug
              </div>
              <pre className="lab-mono-box" style={{ margin: 0 }}>{`0000000000000000 <main>:
  0: 55              push   %rbp
  1: 48 89 e5        mov    %rsp,%rbp
  ...
 2e: e8 00 00 00 00  call   33 <main+0x33>  ; R_X86_64_PLT32 printf-0x4
 ...${flagDebug ? '\n[Sektion .debug_info vorhanden (-g)]' : '\n[Keine .debug_info Sektion]'}`}</pre>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div className="lab-status-banner success">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
            <CheckCircle2 size={16} />
            Linker (ld) erfolgreich: Executable <code className="inline-code">./app</code> erzeugt!
          </div>
          <div style={{ marginTop: '0.3rem' }}>
            Alle offenen Symbole (<code className="inline-code">U printf</code>) wurden mit der C-Standardbibliothek (<code className="inline-code">libc</code>) und dem Startup-Code (<code className="inline-code">crt1.o</code>) verknüpft.
          </div>
        </div>
        <div className="lab-grid-2">
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>
              Aufgelöste Referenzen
            </div>
            <pre className="lab-mono-box" style={{ margin: 0 }}>{`main.o        -> .text: main() @ 0x401136
libc.so.6     -> printf() aufgeloest @ PLT
crt1.o        -> _start ruft main() auf`}</pre>
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>
              Ausführung: ./app
            </div>
            <pre className="lab-mono-box" style={{ margin: 0 }}>{`$ ./app
Flaeche: 50.27
$ echo $?
0`}</pre>
          </div>
        </div>
      </div>
    );
  };

  // --- Tab 2: Makefile Dependency Graph State ---
  const [timestamps, setTimestamps] = useState({
    'main.c': 1,
    'list.c': 1,
    'list.h': 1,
    'main.o': 2,
    'list.o': 2,
    app: 3,
  });
  const [modifiedFiles, setModifiedFiles] = useState<Record<'main.c' | 'list.c' | 'list.h', boolean>>({
    'main.c': false,
    'list.c': false,
    'list.h': false,
  });
  const [makeLog, setMakeLog] = useState<string[]>([
    '$ make',
    "make: Für das Ziel »app« ist nichts zu tun (alle Targets aktuell).",
  ]);
  const [lastCompiledTargets, setLastCompiledTargets] = useState<{
    mainO: 'cached' | 'rebuilt';
    listO: 'cached' | 'rebuilt';
    app: 'cached' | 'rebuilt';
  }>({ mainO: 'cached', listO: 'cached', app: 'cached' });

  const toggleModifiedFile = (file: 'main.c' | 'list.c' | 'list.h') => {
    setModifiedFiles((prev) => {
      const next = !prev[file];
      setTimestamps((ts) => ({
        ...ts,
        [file]: next ? Math.max(ts['main.o'], ts['list.o'], ts.app) + 1 : 1,
      }));
      return { ...prev, [file]: next };
    });
  };

  const applyMakePreset = (preset: 'main' | 'header' | 'clean') => {
    if (preset === 'clean') {
      setModifiedFiles({ 'main.c': false, 'list.c': false, 'list.h': false });
      setTimestamps({ 'main.c': 1, 'list.c': 1, 'list.h': 1, 'main.o': 2, 'list.o': 2, app: 3 });
      setLastCompiledTargets({ mainO: 'cached', listO: 'cached', app: 'cached' });
      setMakeLog(['$ make clean && make', 'Alles sauber zurückgesetzt. Alle Targets aktuell (t_src=1 < t_obj=2 < t_app=3).']);
      return;
    }
    if (preset === 'main') {
      setModifiedFiles({ 'main.c': true, 'list.c': false, 'list.h': false });
      setTimestamps((ts) => ({ ...ts, 'main.c': ts.app + 2, 'list.c': 1, 'list.h': 1 }));
    } else {
      setModifiedFiles({ 'main.c': false, 'list.c': false, 'list.h': true });
      setTimestamps((ts) => ({ ...ts, 'main.c': 1, 'list.c': 1, 'list.h': ts.app + 2 }));
    }
  };

  const runMake = () => {
    const tMainC = timestamps['main.c'];
    const tListC = timestamps['list.c'];
    const tListH = timestamps['list.h'];
    let tMainO = timestamps['main.o'];
    let tListO = timestamps['list.o'];
    let tApp = timestamps.app;

    const rebuildMainO = tMainC > tMainO || tListH > tMainO;
    const rebuildListO = tListC > tListO || tListH > tListO;

    const logs: string[] = ['$ make'];
    let nextTick = Math.max(tMainC, tListC, tListH, tMainO, tListO, tApp) + 1;

    if (rebuildMainO) {
      logs.push('gcc -Wall -Wextra -g -c main.c -o main.o   # neu kompiliert');
      tMainO = nextTick++;
    } else {
      logs.push('# main.o ist aktuell (gecacht)');
    }

    if (rebuildListO) {
      logs.push('gcc -Wall -Wextra -g -c list.c -o list.o   # neu kompiliert');
      tListO = nextTick++;
    } else {
      logs.push('# list.o ist aktuell (gecacht)');
    }

    const rebuildApp = rebuildMainO || rebuildListO || tMainO > tApp || tListO > tApp;
    if (rebuildApp) {
      logs.push('gcc -Wall -Wextra -g -o app main.o list.o  # neu gelinkt');
      tApp = nextTick++;
    } else {
      logs.push("make: Für das Ziel »app« ist nichts zu tun.");
    }

    setTimestamps({
      'main.c': tMainC,
      'list.c': tListC,
      'list.h': tListH,
      'main.o': tMainO,
      'list.o': tListO,
      app: tApp,
    });
    setModifiedFiles({ 'main.c': false, 'list.c': false, 'list.h': false });
    setLastCompiledTargets({
      mainO: rebuildMainO ? 'rebuilt' : 'cached',
      listO: rebuildListO ? 'rebuilt' : 'cached',
      app: rebuildApp ? 'rebuilt' : 'cached',
    });
    setMakeLog(logs);
  };

  const mainOOutdated = timestamps['main.c'] > timestamps['main.o'] || timestamps['list.h'] > timestamps['main.o'];
  const listOOutdated = timestamps['list.c'] > timestamps['list.o'] || timestamps['list.h'] > timestamps['list.o'];
  const appOutdated = mainOOutdated || listOOutdated || timestamps['main.o'] > timestamps.app || timestamps['list.o'] > timestamps.app;

  return (
    <section className="lab-shell" aria-label="Kompilierungspipeline & Makefile Labor">
      <div className="lab-header">
        <div className="lab-title-group">
          <div className="lab-title">
            <Cpu size={18} style={{ color: 'var(--accent)' }} />
            GCC-Pipeline &amp; Makefile-Labor
          </div>
          {!compact && (
            <div className="lab-subtitle">
              Verstehe alle 4 Übersetzungsstufen von <code className="inline-code">.c</code> zum Executable sowie inkrementelle Builds mit <code className="inline-code">make</code>.
            </div>
          )}
        </div>
        <span className="badge badge-accent">Kapitel 1</span>
      </div>

      <div className="lab-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'pipeline'}
          className={`lab-tab ${activeTab === 'pipeline' ? 'active' : ''}`}
          onClick={() => setActiveTab('pipeline')}
        >
          4-Stufen GCC-Pipeline
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'makefile'}
          className={`lab-tab ${activeTab === 'makefile' ? 'active' : ''}`}
          onClick={() => setActiveTab('makefile')}
        >
          Makefile-Abhängigkeitsgraph
        </button>
      </div>

      <div className="lab-body">
        {activeTab === 'pipeline' ? (
          <>
            {/* Flags & Command */}
            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                    Endstation (Stopp-Flag wählen)
                  </div>
                  <div className="lab-controls">
                    <button
                      type="button"
                      className={`filter-pill ${stopStage === 'E' ? 'active' : ''}`}
                      onClick={() => handleStopToggle('E')}
                    >
                      -E (nur Präprozessor)
                    </button>
                    <button
                      type="button"
                      className={`filter-pill ${stopStage === 'S' ? 'active' : ''}`}
                      onClick={() => handleStopToggle('S')}
                    >
                      -S (bis Assembly)
                    </button>
                    <button
                      type="button"
                      className={`filter-pill ${stopStage === 'c' ? 'active' : ''}`}
                      onClick={() => handleStopToggle('c')}
                    >
                      -c (bis Objektdatei)
                    </button>
                    <button
                      type="button"
                      className={`filter-pill ${stopStage === 'full' ? 'active' : ''}`}
                      onClick={() => setStopStage('full')}
                    >
                      Vollständig (Linker)
                    </button>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                    Compiler-Optionen
                  </div>
                  <div className="lab-controls">
                    <button
                      type="button"
                      className={`filter-pill ${flagWall ? 'active' : ''}`}
                      onClick={() => setFlagWall((v) => !v)}
                    >
                      -Wall -Wextra
                    </button>
                    <button
                      type="button"
                      className={`filter-pill ${flagDebug ? 'active' : ''}`}
                      onClick={() => setFlagDebug((v) => !v)}
                    >
                      -g (Debug)
                    </button>
                    <button
                      type="button"
                      className={`filter-pill ${flagO2 ? 'active' : ''}`}
                      onClick={() => setFlagO2((v) => !v)}
                    >
                      -O2 (Optimierung)
                    </button>
                  </div>
                </div>
              </div>

              <div className="lab-mono-box" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Terminal size={15} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                <span>$ {gccCommand}</span>
              </div>
            </div>

            {/* Interactive Stage Stepper */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: '0.55rem' }}>
              {pipelineStages.map((stage) => {
                const isSkipped = stage.order > maxReachedOrder;
                const isEnd = stage.order === maxReachedOrder;
                const isSelected = selectedStage === stage.id;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    disabled={isSkipped}
                    onClick={() => setSelectedStage(stage.id)}
                    style={{
                      textAlign: 'left',
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-md)',
                      border: `1px solid ${
                        isSelected
                          ? 'var(--accent)'
                          : isEnd
                          ? 'var(--success-border)'
                          : 'var(--border-subtle)'
                      }`,
                      background: isSelected
                        ? 'var(--accent-soft)'
                        : isSkipped
                        ? 'var(--bg-subtle)'
                        : 'var(--bg-elevated)',
                      opacity: isSkipped ? 0.45 : 1,
                      cursor: isSkipped ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.25rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.3rem' }}>
                      <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {stage.stepLabel}
                      </span>
                      {isEnd && <span className="badge badge-success">Endstation</span>}
                      {isSkipped && <span className="badge">Übersprungen</span>}
                    </div>
                    <div style={{ fontSize: '0.76rem', fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>
                      {stage.output}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                      Tool: {stage.tool} ({stage.flagHint})
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Preview */}
            <div className="lab-panel">{renderPipelinePreview()}</div>
          </>
        ) : (
          <>
            {/* Makefile Tab */}
            <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
              <div className="lab-controls">
                <button type="button" className="btn btn-sm" onClick={() => applyMakePreset('main')}>
                  Szenario: nur main.c ändern
                </button>
                <button type="button" className="btn btn-sm" onClick={() => applyMakePreset('header')}>
                  Szenario: Header list.h ändern
                </button>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => applyMakePreset('clean')}>
                  <RotateCcw size={14} /> Zurücksetzen
                </button>
              </div>
              <button type="button" className="btn btn-primary btn-sm" onClick={runMake}>
                <Play size={14} /> make ausführen
              </button>
            </div>

            {/* Dependency Graph Visual */}
            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Klicke links auf eine Quell-/Headerdatei, um sie als <strong>geändert</strong> zu markieren, und starte dann <code className="inline-code">make ausführen</code>:
              </div>

              <div className="lab-grid-3" style={{ alignItems: 'center' }}>
                {/* Column 1: Sources & Headers */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                    1. Quell- &amp; Headerdateien
                  </div>
                  {MAKE_SOURCES.map((src) => {
                    const isDirty = modifiedFiles[src.id];
                    return (
                      <button
                        key={src.id}
                        type="button"
                        onClick={() => toggleModifiedFile(src.id)}
                        style={{
                          textAlign: 'left',
                          padding: '0.65rem 0.8rem',
                          borderRadius: 'var(--radius-md)',
                          border: `1px solid ${isDirty ? 'var(--warning)' : 'var(--border-subtle)'}`,
                          background: isDirty ? 'var(--warning-soft)' : 'var(--bg-surface)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.2rem',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                            <FileCode2 size={14} style={{ display: 'inline', marginRight: '0.35rem', verticalAlign: '-2px' }} />
                            {src.label}
                          </span>
                          <span className={`badge ${isDirty ? 'badge-warning' : ''}`}>
                            {isDirty ? 'geändert' : `t=${timestamps[src.id]}`}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{src.role}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Column 2: Object files */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                    2. Objektdateien (.o)
                  </div>

                  <div
                    style={{
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-md)',
                      border: `1px solid ${
                        mainOOutdated
                          ? 'var(--warning)'
                          : lastCompiledTargets.mainO === 'rebuilt'
                          ? 'var(--success)'
                          : 'var(--border-subtle)'
                      }`,
                      background: mainOOutdated
                        ? 'var(--warning-soft)'
                        : lastCompiledTargets.mainO === 'rebuilt'
                        ? 'var(--success-soft)'
                        : 'var(--bg-surface)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>main.o</span>
                      <span className={`badge ${mainOOutdated ? 'badge-warning' : lastCompiledTargets.mainO === 'rebuilt' ? 'badge-success' : ''}`}>
                        {mainOOutdated ? 'veraltet → neu bauen' : lastCompiledTargets.mainO === 'rebuilt' ? 'neu kompiliert' : 'gecacht'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      hängt ab von: <code className="inline-code">main.c</code>, <code className="inline-code">list.h</code> (t={timestamps['main.o']})
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-md)',
                      border: `1px solid ${
                        listOOutdated
                          ? 'var(--warning)'
                          : lastCompiledTargets.listO === 'rebuilt'
                          ? 'var(--success)'
                          : 'var(--border-subtle)'
                      }`,
                      background: listOOutdated
                        ? 'var(--warning-soft)'
                        : lastCompiledTargets.listO === 'rebuilt'
                        ? 'var(--success-soft)'
                        : 'var(--bg-surface)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>list.o</span>
                      <span className={`badge ${listOOutdated ? 'badge-warning' : lastCompiledTargets.listO === 'rebuilt' ? 'badge-success' : ''}`}>
                        {listOOutdated ? 'veraltet → neu bauen' : lastCompiledTargets.listO === 'rebuilt' ? 'neu kompiliert' : 'gecacht'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      hängt ab von: <code className="inline-code">list.c</code>, <code className="inline-code">list.h</code> (t={timestamps['list.o']})
                    </div>
                  </div>
                </div>

                {/* Column 3: Final Executable */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                    3. Ziel-Programm
                  </div>
                  <div
                    style={{
                      padding: '0.9rem',
                      borderRadius: 'var(--radius-md)',
                      border: `1px solid ${
                        appOutdated
                          ? 'var(--warning)'
                          : lastCompiledTargets.app === 'rebuilt'
                          ? 'var(--success)'
                          : 'var(--border-subtle)'
                      }`,
                      background: appOutdated
                        ? 'var(--warning-soft)'
                        : lastCompiledTargets.app === 'rebuilt'
                        ? 'var(--success-soft)'
                        : 'var(--bg-surface)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.95rem' }}>
                        <FolderGit2 size={15} style={{ display: 'inline', marginRight: '0.35rem', verticalAlign: '-2px' }} />
                        app
                      </span>
                      <span className={`badge ${appOutdated ? 'badge-warning' : lastCompiledTargets.app === 'rebuilt' ? 'badge-success' : ''}`}>
                        {appOutdated ? 'neu linken' : lastCompiledTargets.app === 'rebuilt' ? 'neu gelinkt' : 'aktuell'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      hängt ab von: <code className="inline-code">main.o</code>, <code className="inline-code">list.o</code> (t={timestamps.app})
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lab-grid-2">
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>
                  <Layers size={14} style={{ display: 'inline', marginRight: '0.35rem', verticalAlign: '-2px' }} />
                  Makefile
                </div>
                <pre className="lab-mono-box" style={{ margin: 0 }}>{`CC = gcc
CFLAGS = -Wall -Wextra -g

app: main.o list.o
\t$(CC) $(CFLAGS) -o app main.o list.o

main.o: main.c list.h
\t$(CC) $(CFLAGS) -c main.c -o main.o

list.o: list.c list.h
\t$(CC) $(CFLAGS) -c list.c -o list.o`}</pre>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  Ausgabe von <code className="inline-code">make</code>
                </div>
                <pre className="lab-mono-box" style={{ margin: 0, flex: 1 }}>
                  {makeLog.join('\n')}
                </pre>
                <div className="lab-status-banner info" style={{ fontSize: '0.82rem' }}>
                  <strong>Warum invalidiert <code className="inline-code">list.h</code> beide <code className="inline-code">.o</code>-Dateien?</strong>{' '}
                  Weil der Präprozessor den Inhalt von <code className="inline-code">list.h</code> sowohl in <code className="inline-code">main.c</code> als auch in <code className="inline-code">list.c</code> einkopiert (z. B. geändertes <code className="inline-code">struct</code>-Layout). Würde nur eine <code className="inline-code">.o</code>-Datei neu gebaut, gäbe es inkonsistente Speicherlayouts!
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
