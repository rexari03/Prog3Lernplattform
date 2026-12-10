import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  GitBranch,
  Play,
  RotateCcw,
  SkipForward,
  XCircle,
} from 'lucide-react';
import type { LabProps } from '../types/course';

type ControlTab = 'short-circuit' | 'switch' | 'truthiness';
type ShortCircuitPresetId = 'div-zero' | 'side-effect' | 'null-ptr';

interface ShortCircuitEval {
  leftExpr: string;
  op: '&&' | '||';
  rightExpr: string;
  leftBool: boolean;
  leftDetail: string;
  shortCircuited: boolean;
  rightBool: boolean | null;
  rightDetail: string;
  finalResult: 0 | 1;
  sideEffectNote: string;
  afterB?: number;
}

export const ControlFlowLab: React.FC<LabProps> = ({ initialTab, compact }) => {
  const validTab = (t?: string): ControlTab => {
    if (t === 'switch' || t === 'truthiness') return t;
    return 'short-circuit';
  };

  const [activeTab, setActiveTab] = useState<ControlTab>(() => validTab(initialTab));

  useEffect(() => {
    if (initialTab) setActiveTab(validTab(initialTab));
  }, [initialTab]);

  // --- Tab 1: Short-Circuit Evaluator ---
  const [presetId, setPresetId] = useState<ShortCircuitPresetId>('div-zero');
  const [scX, setScX] = useState<number>(0);
  const [scA, setScA] = useState<number>(1);
  const [scB, setScB] = useState<number>(5);
  const [ptrValid, setPtrValid] = useState<boolean>(false);
  const [ptrVal, setPtrVal] = useState<number>(42);
  const [scStep, setScStep] = useState<number>(0); // 0=start, 1=left evaluated, 2=decision/right

  const scEval: ShortCircuitEval = useMemo(() => {
    if (presetId === 'div-zero') {
      const leftBool = scX !== 0;
      const shortCircuited = !leftBool;
      const rightBool = shortCircuited ? null : 10 / scX > 2;
      const finalResult: 0 | 1 = leftBool && rightBool ? 1 : 0;
      return {
        leftExpr: 'x != 0',
        op: '&&',
        rightExpr: '10 / x > 2',
        leftBool,
        leftDetail: `${scX} != 0 → ${leftBool ? '1 (wahr)' : '0 (falsch)'}`,
        shortCircuited,
        rightBool,
        rightDetail: shortCircuited
          ? 'ÜBERSPRUNGEN! Verhindert Division durch 0 (Undefined Behavior).'
          : `10 / ${scX} = ${(10 / scX).toFixed(2)} > 2 → ${rightBool ? '1 (wahr)' : '0 (falsch)'}`,
        finalResult,
        sideEffectNote: shortCircuited
          ? 'Bei && bricht C sofort ab, sobald der linke Operand 0 (falsch) ist.'
          : 'Da links wahr war, musste der rechte Teil ausgewertet werden.',
      };
    }

    if (presetId === 'side-effect') {
      const leftBool = scA === 1;
      const shortCircuited = leftBool;
      const nextB = shortCircuited ? scB : scB + 1;
      const rightBool = shortCircuited ? null : nextB > 5;
      const finalResult: 0 | 1 = leftBool || Boolean(rightBool) ? 1 : 0;
      return {
        leftExpr: 'a == 1',
        op: '||',
        rightExpr: '++b > 5',
        leftBool,
        leftDetail: `${scA} == 1 → ${leftBool ? '1 (wahr)' : '0 (falsch)'}`,
        shortCircuited,
        rightBool,
        rightDetail: shortCircuited
          ? `ÜBERSPRUNGEN! ++b wird NICHT ausgeführt (b bleibt ${scB}).`
          : `++b erhöht b auf ${nextB}; ${nextB} > 5 → ${rightBool ? '1 (wahr)' : '0 (falsch)'}`,
        finalResult,
        sideEffectNote: shortCircuited
          ? 'Klausurfalle: Seiteneffekte (++, Funktionsaufrufe) rechts von || entfallen, wenn links wahr ist!'
          : `Links war falsch (0), daher wurde ++b ausgeführt: b ist jetzt ${nextB}.`,
        afterB: nextB,
      };
    }

    const leftBool = ptrValid;
    const shortCircuited = !leftBool;
    const rightBool = shortCircuited ? null : ptrVal === 42;
    const finalResult: 0 | 1 = leftBool && Boolean(rightBool) ? 1 : 0;
    return {
      leftExpr: 'ptr != NULL',
      op: '&&',
      rightExpr: '*ptr == 42',
      leftBool,
      leftDetail: `${ptrValid ? '0x6000' : 'NULL'} != NULL → ${leftBool ? '1 (wahr)' : '0 (falsch)'}`,
      shortCircuited,
      rightBool,
      rightDetail: shortCircuited
        ? 'ÜBERSPRUNGEN! Verhindert Null-Pointer-Dereferenzierung (*NULL → Segfault).'
        : `*ptr (${ptrVal}) == 42 → ${rightBool ? '1 (wahr)' : '0 (falsch)'}`,
      finalResult,
      sideEffectNote: shortCircuited
        ? 'Standardmuster in C: Erst auf != NULL prüfen, dann dereferenzieren!'
        : 'Da ptr gültig ist, wird *ptr sicher gelesen.',
    };
  }, [presetId, scX, scA, scB, ptrValid, ptrVal]);

  const selectPreset = (id: ShortCircuitPresetId) => {
    setPresetId(id);
    setScStep(0);
  };

  // --- Tab 2: switch/case Fallthrough Stepper ---
  const [switchInput, setSwitchInput] = useState<number>(1);
  const [breaks, setBreaks] = useState<{ c1: boolean; c2: boolean; c3: boolean }>({
    c1: false,
    c2: true,
    c3: true,
  });
  const [switchTraceIdx, setSwitchTraceIdx] = useState<number>(0);

  interface SwitchStep {
    line: number;
    label: string;
    output?: string;
    fallthrough?: boolean;
  }

  const switchTrace: SwitchStep[] = useMemo(() => {
    const steps: SwitchStep[] = [{ line: 1, label: `switch (${switchInput}) prüft Sprungziel` }];
    let startIdx = 3; // default
    if (switchInput === 1) startIdx = 0;
    else if (switchInput === 2) startIdx = 1;
    else if (switchInput === 3) startIdx = 2;

    if (startIdx === 0) {
      steps.push({ line: 2, label: 'Treffer: case 1:' });
      steps.push({ line: 3, label: 'Führe printf("A ") aus', output: 'A ' });
      if (breaks.c1) {
        steps.push({ line: 4, label: 'break; → verlässt switch' });
        return steps;
      }
      steps.push({ line: 5, label: 'Kein break! Fallthrough in case 2:', fallthrough: true });
    }
    if (startIdx <= 1) {
      if (startIdx === 1) steps.push({ line: 5, label: 'Treffer: case 2:' });
      steps.push({ line: 6, label: 'Führe printf("B ") aus', output: 'B ' });
      if (breaks.c2) {
        steps.push({ line: 7, label: 'break; → verlässt switch' });
        return steps;
      }
      steps.push({ line: 8, label: 'Kein break! Fallthrough in case 3:', fallthrough: true });
    }
    if (startIdx <= 2) {
      if (startIdx === 2) steps.push({ line: 8, label: 'Treffer: case 3:' });
      steps.push({ line: 9, label: 'Führe printf("C ") aus', output: 'C ' });
      if (breaks.c3) {
        steps.push({ line: 10, label: 'break; → verlässt switch' });
        return steps;
      }
      steps.push({ line: 11, label: 'Kein break! Fallthrough in default:', fallthrough: true });
    }
    if (startIdx === 3) {
      steps.push({ line: 11, label: 'Kein case passt → default:' });
    }
    steps.push({ line: 12, label: 'Führe printf("DEF") aus', output: 'DEF' });
    steps.push({ line: 13, label: 'Ende von switch' });
    return steps;
  }, [switchInput, breaks]);

  useEffect(() => {
    setSwitchTraceIdx(0);
  }, [switchInput, breaks]);

  const currentSwitchStep = switchTrace[Math.min(switchTraceIdx, switchTrace.length - 1)];
  const consoleOutputSoFar = switchTrace
    .slice(0, switchTraceIdx + 1)
    .map((s) => s.output ?? '')
    .join('');
  const hadFallthrough = switchTrace.slice(0, switchTraceIdx + 1).some((s) => s.fallthrough);

  const switchCodeLines = [
    `switch (x) {                         // x = ${switchInput}`,
    `    case 1:`,
    `        printf("A ");`,
    breaks.c1 ? `        break;` : `        /* kein break! -> Fallthrough */`,
    `    case 2:`,
    `        printf("B ");`,
    breaks.c2 ? `        break;` : `        /* kein break! -> Fallthrough */`,
    `    case 3:`,
    `        printf("C ");`,
    breaks.c3 ? `        break;` : `        /* kein break! -> Fallthrough */`,
    `    default:`,
    `        printf("DEF");`,
    `}`,
  ];

  // --- Tab 3: Truthiness & = vs == ---
  const [truthVal, setTruthVal] = useState<number>(-1);
  const [trapInitialX, setTrapInitialX] = useState<number>(5);
  const [trapTargetVal, setTrapTargetVal] = useState<number>(0);
  const [trapOperator, setTrapOperator] = useState<'=' | '=='>('=');

  const trapExprResult = trapOperator === '==' ? (trapInitialX === trapTargetVal ? 1 : 0) : trapTargetVal;
  const trapAfterX = trapOperator === '=' ? trapTargetVal : trapInitialX;
  const trapEntersIf = trapExprResult !== 0;

  return (
    <section className="lab-shell" aria-label="Kontrollstrukturen & Auswertungs-Labor">
      <div className="lab-header">
        <div className="lab-title-group">
          <div className="lab-title">
            <GitBranch size={18} style={{ color: 'var(--accent)' }} />
            Kontrollfluss- &amp; Logik-Labor
          </div>
          {!compact && (
            <div className="lab-subtitle">
              Short-Circuit-Auswertung, <code className="inline-code">switch/case</code>-Fallthrough und Wahrheitswerte (<code className="inline-code">0</code> vs. <code className="inline-code">!= 0</code>) interaktiv testen.
            </div>
          )}
        </div>
        <span className="badge badge-accent">Kapitel 2</span>
      </div>

      <div className="lab-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'short-circuit'}
          className={`lab-tab ${activeTab === 'short-circuit' ? 'active' : ''}`}
          onClick={() => setActiveTab('short-circuit')}
        >
          Short-Circuit (&amp;&amp; / ||)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'switch'}
          className={`lab-tab ${activeTab === 'switch' ? 'active' : ''}`}
          onClick={() => setActiveTab('switch')}
        >
          switch / Fallthrough
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'truthiness'}
          className={`lab-tab ${activeTab === 'truthiness' ? 'active' : ''}`}
          onClick={() => setActiveTab('truthiness')}
        >
          Truthiness &amp; if (x = 0)
        </button>
      </div>

      <div className="lab-body">
        {activeTab === 'short-circuit' && (
          <>
            <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
              <div className="lab-controls">
                <button
                  type="button"
                  className={`filter-pill ${presetId === 'div-zero' ? 'active' : ''}`}
                  onClick={() => selectPreset('div-zero')}
                >
                  x != 0 &amp;&amp; 10 / x &gt; 2
                </button>
                <button
                  type="button"
                  className={`filter-pill ${presetId === 'side-effect' ? 'active' : ''}`}
                  onClick={() => selectPreset('side-effect')}
                >
                  a == 1 || ++b &gt; 5
                </button>
                <button
                  type="button"
                  className={`filter-pill ${presetId === 'null-ptr' ? 'active' : ''}`}
                  onClick={() => selectPreset('null-ptr')}
                >
                  ptr != NULL &amp;&amp; *ptr == 42
                </button>
              </div>
              <div className="lab-controls">
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  disabled={scStep >= 2}
                  onClick={() => setScStep((s) => Math.min(2, s + 1))}
                >
                  <SkipForward size={14} /> Schritt ({scStep}/2)
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={scStep >= 2}
                  onClick={() => setScStep(2)}
                >
                  <Play size={14} /> Komplett
                </button>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => setScStep(0)}>
                  <RotateCcw size={14} /> Reset
                </button>
              </div>
            </div>

            {/* Editable variables */}
            <div className="lab-panel lab-controls">
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Variablen:</span>
              {presetId === 'div-zero' && (
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                  <code className="inline-code">int x =</code>
                  <input
                    type="number"
                    className="input"
                    style={{ width: '80px', padding: '0.3rem 0.5rem' }}
                    value={scX}
                    onChange={(e) => {
                      setScX(Number(e.target.value) || 0);
                      setScStep(0);
                    }}
                  />
                  <button type="button" className="btn btn-sm" onClick={() => { setScX(0); setScStep(0); }}>x = 0</button>
                  <button type="button" className="btn btn-sm" onClick={() => { setScX(2); setScStep(0); }}>x = 2</button>
                  <button type="button" className="btn btn-sm" onClick={() => { setScX(10); setScStep(0); }}>x = 10</button>
                </label>
              )}
              {presetId === 'side-effect' && (
                <div className="lab-controls">
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}>
                    <code className="inline-code">int a =</code>
                    <input
                      type="number"
                      className="input"
                      style={{ width: '72px', padding: '0.3rem 0.5rem' }}
                      value={scA}
                      onChange={(e) => {
                        setScA(Number(e.target.value) || 0);
                        setScStep(0);
                      }}
                    />
                  </label>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}>
                    <code className="inline-code">int b =</code>
                    <input
                      type="number"
                      className="input"
                      style={{ width: '72px', padding: '0.3rem 0.5rem' }}
                      value={scB}
                      onChange={(e) => {
                        setScB(Number(e.target.value) || 0);
                        setScStep(0);
                      }}
                    />
                  </label>
                  <button type="button" className="btn btn-sm" onClick={() => { setScA(1); setScB(5); setScStep(0); }}>
                    a=1, b=5 (Short-Circuit)
                  </button>
                  <button type="button" className="btn btn-sm" onClick={() => { setScA(0); setScB(5); setScStep(0); }}>
                    a=0, b=5 (++b läuft!)
                  </button>
                </div>
              )}
              {presetId === 'null-ptr' && (
                <div className="lab-controls">
                  <button
                    type="button"
                    className={`filter-pill ${!ptrValid ? 'active' : ''}`}
                    onClick={() => { setPtrValid(false); setScStep(0); }}
                  >
                    ptr = NULL
                  </button>
                  <button
                    type="button"
                    className={`filter-pill ${ptrValid ? 'active' : ''}`}
                    onClick={() => { setPtrValid(true); setScStep(0); }}
                  >
                    ptr = &amp;val (0x6000)
                  </button>
                  {ptrValid && (
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}>
                      <code className="inline-code">val =</code>
                      <input
                        type="number"
                        className="input"
                        style={{ width: '76px', padding: '0.3rem 0.5rem' }}
                        value={ptrVal}
                        onChange={(e) => { setPtrVal(Number(e.target.value) || 0); setScStep(0); }}
                      />
                    </label>
                  )}
                </div>
              )}
            </div>

            {/* Step Cards */}
            <div className="lab-grid-3">
              <div
                className="lab-panel"
                style={{
                  borderColor: scStep >= 1 ? (scEval.leftBool ? 'var(--success)' : 'var(--danger)') : 'var(--border-subtle)',
                  background: scStep >= 1 ? (scEval.leftBool ? 'var(--success-soft)' : 'var(--danger-soft)') : 'var(--bg-elevated)',
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Schritt 1: Linker Operand</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', fontWeight: 700, margin: '0.35rem 0' }}>
                  {scEval.leftExpr}
                </div>
                <div style={{ fontSize: '0.83rem' }}>
                  {scStep >= 1 ? scEval.leftDetail : 'Noch nicht ausgewertet...'}
                </div>
              </div>

              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Operator</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent)', margin: '0.2rem 0' }}>
                  {scEval.op}
                </div>
                {scStep >= 1 && (
                  <span className={`badge ${scEval.shortCircuited ? 'badge-warning' : 'badge-accent'}`}>
                    {scEval.shortCircuited ? 'Short-Circuit: Abbruch!' : 'Rechte Seite nötig'}
                  </span>
                )}
              </div>

              <div
                className="lab-panel"
                style={{
                  borderColor:
                    scStep < 2
                      ? 'var(--border-subtle)'
                      : scEval.shortCircuited
                      ? 'var(--warning)'
                      : scEval.rightBool
                      ? 'var(--success)'
                      : 'var(--danger)',
                  background:
                    scStep < 2
                      ? 'var(--bg-elevated)'
                      : scEval.shortCircuited
                      ? 'var(--warning-soft)'
                      : scEval.rightBool
                      ? 'var(--success-soft)'
                      : 'var(--danger-soft)',
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Schritt 2: Rechter Operand</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', fontWeight: 700, margin: '0.35rem 0', textDecoration: scStep >= 2 && scEval.shortCircuited ? 'line-through' : 'none' }}>
                  {scEval.rightExpr}
                </div>
                <div style={{ fontSize: '0.83rem' }}>
                  {scStep >= 2 ? scEval.rightDetail : 'Wartet auf Schritt 2...'}
                </div>
              </div>
            </div>

            {scStep >= 2 && (
              <div className={`lab-status-banner ${scEval.shortCircuited ? 'warning' : 'success'}`}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  <span>
                    <strong>Gesamtergebnis in C:</strong> <code className="inline-code">{scEval.finalResult}</code> ({scEval.finalResult === 1 ? 'WAHR' : 'FALSCH'})
                    {presetId === 'side-effect' && (
                      <> · Nachher: <code className="inline-code">b == {scEval.afterB}</code></>
                    )}
                  </span>
                  <span className="badge badge-accent">Links-nach-Rechts-Garantie</span>
                </div>
                <div style={{ marginTop: '0.35rem', fontSize: '0.84rem' }}>{scEval.sideEffectNote}</div>
              </div>
            )}
          </>
        )}

        {activeTab === 'switch' && (
          <>
            <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
              <div className="lab-controls">
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Wert für x:</span>
                {[1, 2, 3, 99].map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={`filter-pill ${switchInput === v ? 'active' : ''}`}
                    onClick={() => setSwitchInput(v)}
                  >
                    x = {v} {v === 99 ? '(default)' : ''}
                  </button>
                ))}
              </div>
              <div className="lab-controls">
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setBreaks({ c1: false, c2: false, c3: false })}
                >
                  Alle breaks entfernen
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setBreaks({ c1: true, c2: true, c3: true })}
                >
                  Alle breaks setzen
                </button>
              </div>
            </div>

            <div className="lab-grid-2">
              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                    C-Code &amp; break-Schalter
                  </span>
                  <div className="lab-controls">
                    <label style={{ fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={breaks.c1} onChange={(e) => setBreaks((b) => ({ ...b, c1: e.target.checked }))} />
                      break 1
                    </label>
                    <label style={{ fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={breaks.c2} onChange={(e) => setBreaks((b) => ({ ...b, c2: e.target.checked }))} />
                      break 2
                    </label>
                    <label style={{ fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={breaks.c3} onChange={(e) => setBreaks((b) => ({ ...b, c3: e.target.checked }))} />
                      break 3
                    </label>
                  </div>
                </div>

                <div className="lab-mono-box" style={{ padding: '0.55rem 0' }}>
                  {switchCodeLines.map((line, idx) => {
                    const lineNum = idx + 1;
                    const isCurrent = currentSwitchStep?.line === lineNum;
                    return (
                      <div
                        key={lineNum}
                        style={{
                          display: 'flex',
                          gap: '0.7rem',
                          padding: '0.14rem 0.85rem',
                          background: isCurrent ? 'var(--code-line-highlight)' : 'transparent',
                          borderLeft: isCurrent ? '3px solid var(--accent)' : '3px solid transparent',
                        }}
                      >
                        <span style={{ color: 'var(--code-muted)', width: '1.3rem', textAlign: 'right', userSelect: 'none' }}>
                          {lineNum}
                        </span>
                        <span style={{ whiteSpace: 'pre' }}>{line}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                    Stepper ({switchTraceIdx + 1} / {switchTrace.length})
                  </span>
                  <div className="lab-controls">
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      disabled={switchTraceIdx >= switchTrace.length - 1}
                      onClick={() => setSwitchTraceIdx((i) => Math.min(switchTrace.length - 1, i + 1))}
                    >
                      <SkipForward size={14} /> Weiter
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={switchTraceIdx >= switchTrace.length - 1}
                      onClick={() => setSwitchTraceIdx(switchTrace.length - 1)}
                    >
                      <Play size={14} /> Ende
                    </button>
                    <button type="button" className="btn btn-sm btn-ghost" onClick={() => setSwitchTraceIdx(0)}>
                      <RotateCcw size={14} /> Reset
                    </button>
                  </div>
                </div>

                <div className={`lab-status-banner ${currentSwitchStep?.fallthrough ? 'warning' : 'info'}`}>
                  <strong>Aktueller Schritt:</strong> {currentSwitchStep?.label}
                </div>

                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    Live-Konsolenausgabe
                  </div>
                  <pre className="lab-mono-box" style={{ margin: 0, minHeight: '64px' }}>
                    {consoleOutputSoFar || '(noch keine Ausgabe)'}
                  </pre>
                </div>

                {hadFallthrough && (
                  <div className="lab-status-banner warning" style={{ fontSize: '0.83rem' }}>
                    <strong>Fallthrough erkannt:</strong> In C ist <code className="inline-code">case</code> nur eine Sprungmarke, kein Block mit automatischem Ende! Fehlt <code className="inline-code">break;</code>, läuft die CPU direkt in die Anweisungen des nächsten <code className="inline-code">case</code> weiter.
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {activeTab === 'truthiness' && (
          <div className="lab-grid-2">
            {/* Truthiness 0 vs != 0 */}
            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                Wahrheitswerte in C: <code className="inline-code">0</code> vs. <code className="inline-code">!= 0</code>
              </div>
              <div className="lab-controls">
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                  <code className="inline-code">int v =</code>
                  <input
                    type="number"
                    className="input"
                    style={{ width: '90px', padding: '0.32rem 0.55rem' }}
                    value={truthVal}
                    onChange={(e) => setTruthVal(Number(e.target.value) || 0)}
                  />
                </label>
                {[0, 1, -1, 42, -99].map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={`filter-pill ${truthVal === v ? 'active' : ''}`}
                    onClick={() => setTruthVal(v)}
                  >
                    {v}
                  </button>
                ))}
              </div>

              <div className={`lab-status-banner ${truthVal !== 0 ? 'success' : 'danger'}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
                  {truthVal !== 0 ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
                  <code className="inline-code">if ({truthVal})</code> ist {truthVal !== 0 ? 'WAHR (true)' : 'FALSCH (false)'}!
                </div>
                <div style={{ marginTop: '0.4rem', fontSize: '0.84rem' }}>
                  {truthVal < 0
                    ? `Wichtig: Auch negative Zahlen wie ${truthVal} sind ungleich 0 und damit in C WAHR!`
                    : truthVal === 0
                    ? 'Nur exakt 0 (bzw. 0.0, NULL, \'\\0\') gilt in C als FALSCH.'
                    : `Jeder Wert != 0 (hier ${truthVal}) gilt in C als WAHR.`}
                </div>
              </div>

              <pre className="lab-mono-box" style={{ margin: 0 }}>{`v   = ${truthVal}
!v  = ${truthVal === 0 ? 1 : 0}    // logische Negation liefert immer 0 oder 1
!!v = ${truthVal === 0 ? 0 : 1}    // doppelte Negation normalisiert auf 0/1`}</pre>
            </div>

            {/* Exam trap if (x = 0) vs if (x == 0) */}
            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                Klausurfalle: <code className="inline-code">if (x = 0)</code> vs. <code className="inline-code">if (x == 0)</code>
              </div>

              <div className="lab-controls">
                <button
                  type="button"
                  className={`filter-pill ${trapOperator === '=' ? 'active' : ''}`}
                  onClick={() => setTrapOperator('=')}
                >
                  Falle: if (x = {trapTargetVal}) [Zuweisung]
                </button>
                <button
                  type="button"
                  className={`filter-pill ${trapOperator === '==' ? 'active' : ''}`}
                  onClick={() => setTrapOperator('==')}
                >
                  Korrekt: if (x == {trapTargetVal}) [Vergleich]
                </button>
              </div>

              <div className="lab-controls">
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Startwert x:</span>
                {[0, 5].map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={`filter-pill ${trapInitialX === v ? 'active' : ''}`}
                    onClick={() => setTrapInitialX(v)}
                  >
                    x = {v}
                  </button>
                ))}
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginLeft: '0.4rem' }}>Rechte Seite:</span>
                {[0, 5].map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={`filter-pill ${trapTargetVal === v ? 'active' : ''}`}
                    onClick={() => setTrapTargetVal(v)}
                  >
                    {v}
                  </button>
                ))}
              </div>

              <pre className="lab-mono-box" style={{ margin: 0 }}>{`int x = ${trapInitialX};
if (x ${trapOperator} ${trapTargetVal}) {
    // if-Zweig ${trapEntersIf ? '<-- WIRD AUSGEFÜHRT' : ''}
} else {
    // else-Zweig ${!trapEntersIf ? '<-- WIRD AUSGEFÜHRT' : ''}
}`}</pre>

              <div className={`lab-status-banner ${trapOperator === '=' ? 'warning' : 'success'}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
                  {trapOperator === '=' ? <AlertTriangle size={16} /> : <ArrowRight size={16} />}
                  Ausdruckswert: <code className="inline-code">{trapExprResult}</code> · Neues <code className="inline-code">x</code>: <code className="inline-code">{trapAfterX}</code>
                </div>
                <div style={{ marginTop: '0.35rem', fontSize: '0.83rem' }}>
                  {trapOperator === '=' ? (
                    <>
                      <strong>Achtung:</strong> <code className="inline-code">x = {trapTargetVal}</code> überschreibt <code className="inline-code">x</code> mit <code className="inline-code">{trapTargetVal}</code> und liefert genau diesen Wert als Ergebnis für das <code className="inline-code">if</code>!
                      {trapTargetVal === 0
                        ? ' Da 0 falsch ist, wird der if-Zweig NIE betreten!'
                        : ` Da ${trapTargetVal} != 0 wahr ist, wird der if-Zweig IMMER betreten!`}
                      {' '}Schutz: <code className="inline-code">-Wall</code> warnt davor, oder Yoda-Condition <code className="inline-code">{trapTargetVal} == x</code>.
                    </>
                  ) : (
                    <>
                      Sauberer Vergleich: <code className="inline-code">x</code> bleibt unverändert (<code className="inline-code">{trapAfterX}</code>) und es wird geprüft, ob <code className="inline-code">{trapInitialX} == {trapTargetVal}</code> gilt.
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
