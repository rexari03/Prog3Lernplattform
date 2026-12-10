import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  Cpu,
  HardDrive,
  Lock,
  Plus,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { LabProps } from '../types/course';

type PointerTab = 'arithmetic' | 'const-rules' | 'heap';
type PtrType = 'char*' | 'int*' | 'double*';

const RAM_SIZE = 24;
const BASE_ADDR = 0x1000;
const INITIAL_RAM: number[] = [
  0x2a, 0x00, 0x00, 0x00, // int 42
  0x64, 0x00, 0x00, 0x00, // int 100
  0xff, 0x00, 0x00, 0x00, // int 255
  0x0a, 0x00, 0x00, 0x00, // int 10
  0x14, 0x00, 0x00, 0x00, // int 20
  0x1e, 0x00, 0x00, 0x00, // int 30
];

interface HeapBlock {
  id: number;
  addr: number;
  value: number | null;
  freed: boolean;
  leaked: boolean;
}

export const PointerMemoryLab: React.FC<LabProps> = ({ initialTab, compact }) => {
  const validTab = (t?: string): PointerTab => {
    if (t === 'const-rules' || t === 'heap') return t;
    return 'arithmetic';
  };

  const [activeTab, setActiveTab] = useState<PointerTab>(() => validTab(initialTab));

  useEffect(() => {
    if (initialTab) setActiveTab(validTab(initialTab));
  }, [initialTab]);

  // --- Tab 1: Pointer Arithmetic ---
  const [ptrType, setPtrType] = useState<PtrType>('int*');
  const [elemIndex, setElemIndex] = useState<number>(0);
  const [offsetI, setOffsetI] = useState<number>(2);

  const stride = ptrType === 'char*' ? 1 : ptrType === 'int*' ? 4 : 8;
  const maxIndex = Math.floor(RAM_SIZE / stride) - 1;

  useEffect(() => {
    setElemIndex((idx) => Math.min(idx, maxIndex));
  }, [maxIndex]);

  const bytePos = elemIndex * stride;
  const currentAddr = BASE_ADDR + bytePos;
  const previewIndex = elemIndex + offsetI;
  const previewBytePos = previewIndex * stride;
  const previewValid = previewBytePos >= 0 && previewBytePos + stride <= RAM_SIZE;

  const readDereferenced = (startByte: number): string => {
    if (startByte < 0 || startByte + stride > RAM_SIZE) return 'Out-of-Bounds!';
    if (ptrType === 'char*') {
      const b = INITIAL_RAM[startByte];
      const ch = b >= 32 && b <= 126 ? ` ('${String.fromCharCode(b)}')` : '';
      return `${b}${ch}`;
    }
    if (ptrType === 'int*') {
      const val =
        INITIAL_RAM[startByte] |
        (INITIAL_RAM[startByte + 1] << 8) |
        (INITIAL_RAM[startByte + 2] << 16) |
        (INITIAL_RAM[startByte + 3] << 24);
      return `${val}`;
    }
    // double*
    const bytes = INITIAL_RAM.slice(startByte, startByte + 8)
      .map((x) => x.toString(16).toUpperCase().padStart(2, '0'))
      .join(' ');
    return `8B-Double [${bytes}]`;
  };

  // --- Tab 2: const-Pointer Declarator ---
  const [constLeft, setConstLeft] = useState<boolean>(true);
  const [constRight, setConstRight] = useState<boolean>(false);
  const [varA, setVarA] = useState<number>(10);
  const [varB] = useState<number>(20);
  const [pointsTo, setPointsTo] = useState<'a' | 'b'>('a');
  const [constFeedback, setConstFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const declarationStr = useMemo(() => {
    if (!constLeft && !constRight) return 'int *p = &a;';
    if (constLeft && !constRight) return 'const int *p = &a;';
    if (!constLeft && constRight) return 'int * const p = &a;';
    return 'const int * const p = &a;';
  }, [constLeft, constRight]);

  const reverseReading = useMemo(() => {
    const ptrPart = constRight ? 'p ist ein konstanter Zeiger' : 'p ist ein (veränderlicher) Zeiger';
    const targetPart = constLeft ? 'auf ein konstantes int' : 'auf ein veränderliches int';
    return `${ptrPart} ${targetPart}.`;
  }, [constLeft, constRight]);

  const testModifyValue = () => {
    if (constLeft) {
      setConstFeedback({
        ok: false,
        msg: "Compilerfehler: error: assignment of read-only location '*p' (weil const links vom * steht!).",
      });
    } else {
      if (pointsTo === 'a') setVarA(99);
      setConstFeedback({
        ok: true,
        msg: `*p = 99; erfolgreich ausgeführt! (${pointsTo === 'a' ? 'a ist jetzt 99' : 'b wurde simuliert auf 99 gesetzt'}).`,
      });
    }
  };

  const testRebindPointer = () => {
    if (constRight) {
      setConstFeedback({
        ok: false,
        msg: "Compilerfehler: error: assignment of read-only variable 'p' (weil const rechts vom * steht!).",
      });
    } else {
      setPointsTo((prev) => (prev === 'a' ? 'b' : 'a'));
      setConstFeedback({
        ok: true,
        msg: `p = &${pointsTo === 'a' ? 'b' : 'a'}; kompiliert und biegt p um!`,
      });
    }
  };

  // --- Tab 3: Stack & Heap Simulator ---
  const [blocks, setBlocks] = useState<HeapBlock[]>([]);
  const [nextBlockId, setNextBlockId] = useState<number>(1);
  const [ptrState, setPtrState] = useState<'uninit' | 'null' | 'valid' | 'dangling'>('null');
  const [activeBlockId, setActiveBlockId] = useState<number | null>(null);
  const [assignVal, setAssignVal] = useState<number>(42);
  const [heapAlert, setHeapAlert] = useState<{ kind: 'info' | 'success' | 'warning' | 'danger'; title: string; detail: string }>({
    kind: 'info',
    title: 'Bereit: int *p = NULL;',
    detail: 'Allokiere Heap-Speicher mit malloc, weise einen Wert zu und teste free(p) vs. free0(&p).',
  });
  const [heapLog, setHeapLog] = useState<string[]>(['int *p = NULL;']);

  const activeBlock = blocks.find((b) => b.id === activeBlockId) ?? null;

  const pushLog = (line: string) => setHeapLog((prev) => [...prev.slice(-5), line]);

  const handleMalloc = () => {
    const newId = nextBlockId;
    const addr = 0x6000 + (newId - 1) * 0x20;
    let leakedOld = false;

    setBlocks((prev) => {
      const updated = prev.map((b) => {
        if (b.id === activeBlockId && !b.freed) {
          leakedOld = true;
          return { ...b, leaked: true };
        }
        return b;
      });
      return [...updated, { id: newId, addr, value: null, freed: false, leaked: false }];
    });
    setNextBlockId((n) => n + 1);
    setActiveBlockId(newId);
    setPtrState('valid');
    pushLog(`p = malloc(sizeof(int)); // -> 0x${addr.toString(16).toUpperCase()}`);

    if (leakedOld) {
      setHeapAlert({
        kind: 'danger',
        title: 'MEMORY LEAK erzeugt!',
        detail: 'p zeigte noch auf einen nicht freigegebenen Heap-Block! Durch das erneute malloc ging seine einzige Adresse verloren.',
      });
    } else {
      setHeapAlert({
        kind: 'success',
        title: `Heap-Block 0x${addr.toString(16).toUpperCase()} allokiert`,
        detail: 'p auf dem Stack zeigt nun auf 4 Bytes im Heap (Inhalt noch uninitialisiert).',
      });
    }
  };

  const handleWriteDeref = () => {
    if (ptrState === 'null') {
      pushLog(`*p = ${assignVal}; // CRASH: NULL-Pointer!`);
      setHeapAlert({
        kind: 'danger',
        title: 'Segmentation Fault (SIGSEGV)!',
        detail: 'Dereferenzierung eines NULL-Pointers (*p) stürzt ab. Immer vorher if (p != NULL) prüfen!',
      });
      return;
    }
    if (ptrState === 'dangling' || !activeBlock || activeBlock.freed) {
      pushLog(`*p = ${assignVal}; // UB: Use-After-Free!`);
      setHeapAlert({
        kind: 'danger',
        title: 'Use-After-Free (Undefined Behavior)!',
        detail: 'p ist ein Dangling Pointer auf bereits freigegebenen Speicher! Schreiben zerstört ggf. andere Heap-Daten.',
      });
      return;
    }
    setBlocks((prev) => prev.map((b) => (b.id === activeBlock.id ? { ...b, value: assignVal } : b)));
    pushLog(`*p = ${assignVal};`);
    setHeapAlert({
      kind: 'success',
      title: `Wert ${assignVal} in Heap 0x${activeBlock.addr.toString(16).toUpperCase()} geschrieben`,
      detail: 'Gültiger Schreibzugriff über den Zeiger p.',
    });
  };

  const handleFree = (safeZero: boolean) => {
    if (ptrState === 'null') {
      pushLog(safeZero ? 'free0(&p); // p war NULL -> sicherer No-Op' : 'free(p); // free(NULL) ist sicherer No-Op');
      setHeapAlert({
        kind: 'info',
        title: 'free(NULL) ist in C definiert als No-Op',
        detail: 'Es passiert nichts – genau deshalb verhindert p = NULL einen Double Free!',
      });
      return;
    }
    if (ptrState === 'dangling' || !activeBlock || activeBlock.freed) {
      pushLog('free(p); // FEHLER: DOUBLE FREE!');
      setHeapAlert({
        kind: 'danger',
        title: 'DOUBLE FREE erkannt! Absturz / Heap Corruption!',
        detail: 'Der Block wurde bereits freigegeben, aber p zeigte als Dangling Pointer noch dorthin. Ein zweites free(p) zerstört die Heap-Verwaltung.',
      });
      return;
    }

    const freedAddr = activeBlock.addr;
    setBlocks((prev) => prev.map((b) => (b.id === activeBlock.id ? { ...b, freed: true } : b)));

    if (safeZero) {
      setPtrState('null');
      setActiveBlockId(null);
      pushLog(`free0(&p); // 0x${freedAddr.toString(16).toUpperCase()} frei & p = NULL`);
      setHeapAlert({
        kind: 'success',
        title: 'Best Practice: free0(&p) ausgeführt',
        detail: 'Der Heap-Block wurde freigegeben UND p sofort auf NULL gesetzt. Kein Dangling Pointer, kein Double Free möglich!',
      });
    } else {
      setPtrState('dangling');
      pushLog(`free(p); // 0x${freedAddr.toString(16).toUpperCase()} frei, p bleibt Dangling!`);
      setHeapAlert({
        kind: 'warning',
        title: 'Dangling Pointer entstanden!',
        detail: `Der Speicher 0x${freedAddr.toString(16).toUpperCase()} gehört wieder dem System, aber p hält noch die alte Adresse. Setze jetzt p = NULL; (oder nutze free0(&p))!`,
      });
    }
  };

  const handleSetNull = () => {
    const hadValidBlock = ptrState === 'valid' && activeBlock && !activeBlock.freed;
    if (hadValidBlock) {
      setBlocks((prev) => prev.map((b) => (b.id === activeBlock.id ? { ...b, leaked: true } : b)));
      setHeapAlert({
        kind: 'danger',
        title: 'MEMORY LEAK durch p = NULL vor free!',
        detail: 'Du hast p auf NULL gesetzt, bevor free(p) aufgerufen wurde – der Heap-Block ist nun unerreichbar!',
      });
    } else {
      setHeapAlert({
        kind: 'success',
        title: 'p = NULL gesetzt',
        detail: 'Dangling Pointer entschärft. Ein versehentliches free(p) ist nun harmlos.',
      });
    }
    setPtrState('null');
    setActiveBlockId(null);
    pushLog('p = NULL;');
  };

  const resetHeapSim = () => {
    setBlocks([]);
    setNextBlockId(1);
    setPtrState('null');
    setActiveBlockId(null);
    setHeapLog(['int *p = NULL;']);
    setHeapAlert({
      kind: 'info',
      title: 'Zurückgesetzt: int *p = NULL;',
      detail: 'Allokiere Heap-Speicher mit malloc, weise einen Wert zu und teste free(p) vs. free0(&p).',
    });
  };

  const leakCount = blocks.filter((b) => b.leaked && !b.freed).length;

  return (
    <section className="lab-shell" aria-label="Zeiger- & Speicher-Labor">
      <div className="lab-header">
        <div className="lab-title-group">
          <div className="lab-title">
            <Cpu size={18} style={{ color: 'var(--accent)' }} />
            Zeiger-Arithmetik, const-Regeln &amp; Heap-Labor
          </div>
          {!compact && (
            <div className="lab-subtitle">
              Skalierte Pointer-Schritte (<code className="inline-code">p + i</code>), die Rückwärts-Lese-Regel für <code className="inline-code">const</code> und typische Heap-Fehler live erleben.
            </div>
          )}
        </div>
        <span className="badge badge-accent">Kapitel 4</span>
      </div>

      <div className="lab-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'arithmetic'}
          className={`lab-tab ${activeTab === 'arithmetic' ? 'active' : ''}`}
          onClick={() => setActiveTab('arithmetic')}
        >
          Zeiger-Arithmetik
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'const-rules'}
          className={`lab-tab ${activeTab === 'const-rules' ? 'active' : ''}`}
          onClick={() => setActiveTab('const-rules')}
        >
          const-Zeiger-Regeln
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'heap'}
          className={`lab-tab ${activeTab === 'heap' ? 'active' : ''}`}
          onClick={() => setActiveTab('heap')}
        >
          Stack &amp; Heap (malloc / free)
        </button>
      </div>

      <div className="lab-body">
        {activeTab === 'arithmetic' && (
          <>
            <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
              <div className="lab-controls">
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Zeigertyp:</span>
                {(['char*', 'int*', 'double*'] as PtrType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`filter-pill ${ptrType === t ? 'active' : ''}`}
                    onClick={() => setPtrType(t)}
                  >
                    {t} p ({t === 'char*' ? '+1 B' : t === 'int*' ? '+4 B' : '+8 B'})
                  </button>
                ))}
              </div>
              <div className="lab-controls">
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={elemIndex <= 0}
                  onClick={() => setElemIndex((i) => Math.max(0, i - 1))}
                >
                  p--
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  disabled={elemIndex >= maxIndex}
                  onClick={() => setElemIndex((i) => Math.min(maxIndex, i + 1))}
                >
                  p++
                </button>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}>
                  <span>i =</span>
                  <input
                    type="number"
                    min={-4}
                    max={8}
                    className="input"
                    style={{ width: '64px', padding: '0.28rem 0.45rem' }}
                    value={offsetI}
                    onChange={(e) => setOffsetI(Number(e.target.value) || 0)}
                  />
                </label>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={!previewValid}
                  onClick={() => previewValid && setElemIndex(previewIndex)}
                >
                  p = p + ({offsetI})
                </button>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => setElemIndex(0)}>
                  <RotateCcw size={14} /> Reset
                </button>
              </div>
            </div>

            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  RAM-Raster (24 Bytes ab 0x1000)
                </span>
                <div className="lab-controls">
                  <span className="badge badge-accent">p = 0x{currentAddr.toString(16).toUpperCase()}</span>
                  <span className="badge">Schrittweite: +{stride} Byte{stride > 1 ? 's' : ''}</span>
                  <span className="badge badge-success">*p = {readDereferenced(bytePos)}</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(66px, 1fr))', gap: '0.35rem' }}>
                {INITIAL_RAM.map((val, bIdx) => {
                  const inCurrent = bIdx >= bytePos && bIdx < bytePos + stride;
                  const inPreview =
                    previewValid && offsetI !== 0 && bIdx >= previewBytePos && bIdx < previewBytePos + stride;
                  return (
                    <div
                      key={bIdx}
                      className={`lab-byte-cell ${inCurrent ? 'data' : ''}`}
                      style={{
                        borderColor: inCurrent
                          ? 'var(--accent)'
                          : inPreview
                          ? 'var(--warning)'
                          : 'var(--border-subtle)',
                        background: inCurrent
                          ? 'var(--accent-soft)'
                          : inPreview
                          ? 'var(--warning-soft)'
                          : 'var(--bg-surface)',
                      }}
                    >
                      <span style={{ fontSize: '0.62rem', color: 'var(--text-secondary)' }}>
                        0x{(BASE_ADDR + bIdx).toString(16).toUpperCase()}
                      </span>
                      <span style={{ fontWeight: 700 }}>
                        0x{val.toString(16).toUpperCase().padStart(2, '0')}
                      </span>
                      {bIdx === bytePos && (
                        <span style={{ fontSize: '0.62rem', fontWeight: 700, color: 'var(--accent)' }}>p</span>
                      )}
                      {inPreview && bIdx === previewBytePos && (
                        <span style={{ fontSize: '0.62rem', fontWeight: 700, color: 'var(--warning)' }}>
                          p{offsetI >= 0 ? `+${offsetI}` : offsetI}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <pre className="lab-mono-box" style={{ margin: 0 }}>{`Basisadresse  : 0x${BASE_ADDR.toString(16).toUpperCase()}
Aktuell p     : 0x${currentAddr.toString(16).toUpperCase()} (Element-Index ${elemIndex}, Offset +${bytePos} Bytes)
Schrittweite  : sizeof(${ptrType.replace('*', '')}) = ${stride} Byte${stride > 1 ? 's' : ''}
p + (${offsetI})       : 0x${currentAddr.toString(16).toUpperCase()} + (${offsetI}) * ${stride} = 0x${(BASE_ADDR + previewBytePos).toString(16).toUpperCase()} ${previewValid ? `(Wert: ${readDereferenced(previewBytePos)})` : '(außerhalb RAM!)'}`}</pre>
          </>
        )}

        {activeTab === 'const-rules' && (
          <>
            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
                <div className="lab-controls">
                  <button
                    type="button"
                    className={`filter-pill ${constLeft ? 'active' : ''}`}
                    onClick={() => { setConstLeft((v) => !v); setConstFeedback(null); }}
                  >
                    <Lock size={13} style={{ display: 'inline', marginRight: '0.3rem', verticalAlign: '-2px' }} />
                    const links vom * (schützt *p)
                  </button>
                  <button
                    type="button"
                    className={`filter-pill ${constRight ? 'active' : ''}`}
                    onClick={() => { setConstRight((v) => !v); setConstFeedback(null); }}
                  >
                    <Lock size={13} style={{ display: 'inline', marginRight: '0.3rem', verticalAlign: '-2px' }} />
                    const rechts vom * (schützt p)
                  </button>
                </div>
                <span className="badge badge-purple">Rückwärts-Lese-Regel</span>
              </div>

              <div className="lab-mono-box" style={{ fontSize: '1.05rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <span>{declarationStr}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--code-muted)' }}>
                  // {reverseReading}
                </span>
              </div>

              {/* All 4 Variants Quick Overview */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.5rem' }}>
                {[
                  { l: false, r: false, code: 'int *p', desc: '*p änderbar, p umbiegbar' },
                  { l: true, r: false, code: 'const int *p', desc: '*p gesperrt, p umbiegbar' },
                  { l: false, r: true, code: 'int * const p', desc: '*p änderbar, p gesperrt' },
                  { l: true, r: true, code: 'const int * const p', desc: 'beides gesperrt' },
                ].map((item) => {
                  const active = item.l === constLeft && item.r === constRight;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => { setConstLeft(item.l); setConstRight(item.r); setConstFeedback(null); }}
                      style={{
                        textAlign: 'left',
                        padding: '0.6rem 0.75rem',
                        borderRadius: 'var(--radius-sm)',
                        border: `1px solid ${active ? 'var(--accent)' : 'var(--border-subtle)'}`,
                        background: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      }}
                    >
                      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.83rem', color: 'var(--text-primary)' }}>
                        {item.code}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                        {item.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lab-grid-2">
              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Live-Check der Operationen</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', padding: '0.55rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', background: 'var(--bg-surface)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      {!constLeft ? <CheckCircle2 size={16} style={{ color: 'var(--success)' }} /> : <XCircle size={16} style={{ color: 'var(--danger)' }} />}
                      <code className="inline-code">*p = 99;</code>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        ({!constLeft ? 'erlaubt' : 'Compilerfehler'})
                      </span>
                    </div>
                    <button type="button" className="btn btn-sm" onClick={testModifyValue}>Testen</button>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', padding: '0.55rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', background: 'var(--bg-surface)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      {!constRight ? <CheckCircle2 size={16} style={{ color: 'var(--success)' }} /> : <XCircle size={16} style={{ color: 'var(--danger)' }} />}
                      <code className="inline-code">p = &amp;{pointsTo === 'a' ? 'b' : 'a'};</code>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        ({!constRight ? 'erlaubt' : 'Compilerfehler'})
                      </span>
                    </div>
                    <button type="button" className="btn btn-sm" onClick={testRebindPointer}>Testen</button>
                  </div>
                </div>

                {constFeedback && (
                  <div className={`lab-status-banner ${constFeedback.ok ? 'success' : 'danger'}`} style={{ fontSize: '0.82rem' }}>
                    {constFeedback.msg}
                  </div>
                )}
              </div>

              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Aktueller Speicherzustand</div>
                <pre className="lab-mono-box" style={{ margin: 0 }}>{`int a = ${varA};   // @ 0x7FF0 ${pointsTo === 'a' ? '<-- p zeigt hierhin' : ''}
int b = ${varB};   // @ 0x7FF4 ${pointsTo === 'b' ? '<-- p zeigt hierhin' : ''}
p     = ${pointsTo === 'a' ? '0x7FF0 (&a)' : '0x7FF4 (&b)'}
*p    = ${pointsTo === 'a' ? varA : varB}`}</pre>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Merksatz: Lies die Deklaration vom Namen <code className="inline-code">p</code> aus nach links. <code className="inline-code">const int *p</code> und <code className="inline-code">int const *p</code> sind identisch!
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'heap' && (
          <>
            <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
              <div className="lab-controls">
                <button type="button" className="btn btn-sm btn-primary" onClick={handleMalloc}>
                  <Plus size={14} /> p = malloc(sizeof(int));
                </button>
                <div className="lab-controls" style={{ gap: '0.3rem' }}>
                  <input
                    type="number"
                    className="input"
                    style={{ width: '68px', padding: '0.3rem 0.45rem' }}
                    value={assignVal}
                    onChange={(e) => setAssignVal(Number(e.target.value) || 0)}
                  />
                  <button type="button" className="btn btn-sm" onClick={handleWriteDeref}>
                    *p = {assignVal};
                  </button>
                </div>
                <button type="button" className="btn btn-sm" onClick={() => handleFree(false)}>
                  <Trash2 size={14} /> free(p);
                </button>
                <button type="button" className="btn btn-sm" onClick={handleSetNull}>
                  p = NULL;
                </button>
                <button type="button" className="btn btn-sm btn-success" onClick={() => handleFree(true)}>
                  free0(&amp;p);
                </button>
              </div>
              <button type="button" className="btn btn-sm btn-ghost" onClick={resetHeapSim}>
                <RotateCcw size={14} /> Reset
              </button>
            </div>

            <div className={`lab-status-banner ${heapAlert.kind}`}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
                {heapAlert.kind === 'danger' || heapAlert.kind === 'warning' ? (
                  <AlertTriangle size={16} />
                ) : (
                  <CheckCircle2 size={16} />
                )}
                {heapAlert.title}
              </div>
              <div style={{ marginTop: '0.25rem', fontSize: '0.84rem' }}>{heapAlert.detail}</div>
            </div>

            <div className="lab-grid-2">
              {/* Stack */}
              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                    <ArrowLeftRight size={15} style={{ display: 'inline', marginRight: '0.35rem', verticalAlign: '-2px' }} />
                    Stack (main)
                  </span>
                  <span className={`badge ${ptrState === 'valid' ? 'badge-success' : ptrState === 'dangling' ? 'badge-danger' : ''}`}>
                    {ptrState === 'null' ? 'NULL' : ptrState === 'valid' ? 'Gültig' : 'Dangling Pointer!'}
                  </span>
                </div>

                <div
                  style={{
                    padding: '0.85rem',
                    borderRadius: 'var(--radius-md)',
                    border: `2px solid ${
                      ptrState === 'dangling'
                        ? 'var(--danger)'
                        : ptrState === 'valid'
                        ? 'var(--success)'
                        : 'var(--border-strong)'
                    }`,
                    background:
                      ptrState === 'dangling'
                        ? 'var(--danger-soft)'
                        : ptrState === 'valid'
                        ? 'var(--success-soft)'
                        : 'var(--bg-surface)',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>int *p @ Stack 0x7FFC</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: '0.2rem' }}>
                    {ptrState === 'null'
                      ? 'NULL (0x0)'
                      : activeBlock
                      ? `0x${activeBlock.addr.toString(16).toUpperCase()}${ptrState === 'dangling' ? ' (FREIGEGEBEN!)' : ''}`
                      : 'NULL'}
                  </div>
                </div>

                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  Letzte Anweisungen
                </div>
                <pre className="lab-mono-box" style={{ margin: 0 }}>{heapLog.join('\n')}</pre>
              </div>

              {/* Heap */}
              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                    <HardDrive size={15} style={{ display: 'inline', marginRight: '0.35rem', verticalAlign: '-2px' }} />
                    Heap-Blöcke ({blocks.length})
                  </span>
                  {leakCount > 0 && <span className="badge badge-danger">{leakCount} Memory Leak(s)</span>}
                </div>

                {blocks.length === 0 ? (
                  <div className="lab-status-banner info" style={{ fontSize: '0.84rem' }}>
                    Noch kein Heap-Speicher allokiert. Klicke auf <code className="inline-code">p = malloc(sizeof(int));</code>.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {blocks.map((b) => {
                      const isPointedByP = activeBlockId === b.id;
                      return (
                        <div
                          key={b.id}
                          style={{
                            padding: '0.65rem 0.85rem',
                            borderRadius: 'var(--radius-sm)',
                            border: `1px solid ${
                              b.leaked
                                ? 'var(--danger)'
                                : b.freed
                                ? 'var(--border-subtle)'
                                : 'var(--success)'
                            }`,
                            background: b.leaked
                              ? 'var(--danger-soft)'
                              : b.freed
                              ? 'var(--bg-subtle)'
                              : 'var(--success-soft)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.83rem',
                            opacity: b.freed && !isPointedByP ? 0.65 : 1,
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 700 }}>
                              Block #{b.id} @ 0x{b.addr.toString(16).toUpperCase()} (4B)
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                              Wert: {b.freed ? '<freigegeben>' : b.value === null ? '<uninitialisiert>' : b.value}
                            </div>
                          </div>
                          <div className="lab-controls">
                            {isPointedByP && !b.freed && <span className="badge badge-success">← p</span>}
                            {isPointedByP && b.freed && <span className="badge badge-danger">← p (Dangling!)</span>}
                            {b.leaked && <span className="badge badge-danger">MEMORY LEAK</span>}
                            {b.freed && !isPointedByP && <span className="badge">FREI</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
