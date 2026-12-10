import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Grid3X3,
  Layers,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { LabProps } from '../types/course';

type MemoryTab = 'struct-padding' | '2d-array' | 'c-string';
type FieldType = 'char' | 'short' | 'int' | 'void*' | 'double';

interface StructField {
  uid: number;
  type: FieldType;
  name: string;
}

const FIELD_META: Record<FieldType, { size: number; align: number; defaultName: string }> = {
  char: { size: 1, align: 1, defaultName: 'c' },
  short: { size: 2, align: 2, defaultName: 's' },
  int: { size: 4, align: 4, defaultName: 'i' },
  'void*': { size: 8, align: 8, defaultName: 'ptr' },
  double: { size: 8, align: 8, defaultName: 'd' },
};

interface ByteCell {
  offset: number;
  kind: 'data' | 'padding' | 'tail-padding';
  label: string;
  fieldType?: FieldType;
}

interface ComputedLayout {
  fieldOffsets: { field: StructField; offset: number; size: number; align: number; paddingBefore: number }[];
  cells: ByteCell[];
  totalSize: number;
  dataBytes: number;
  paddingBytes: number;
  maxAlign: number;
}

const ADJACENT_SECRET = ['G', 'E', 'H', 'E', 'I', 'M', '\0'];

export const MemoryLayoutLab: React.FC<LabProps> = ({ initialTab, compact }) => {
  const validTab = (t?: string): MemoryTab => {
    if (t === '2d-array' || t === 'c-string') return t;
    return 'struct-padding';
  };

  const [activeTab, setActiveTab] = useState<MemoryTab>(() => validTab(initialTab));

  useEffect(() => {
    if (initialTab) setActiveTab(validTab(initialTab));
  }, [initialTab]);

  // --- Tab 1: Struct Padding ---
  const [nextUid, setNextUid] = useState<number>(4);
  const [fields, setFields] = useState<StructField[]>([
    { uid: 1, type: 'char', name: 'c' },
    { uid: 2, type: 'int', name: 'i' },
    { uid: 3, type: 'double', name: 'd' },
  ]);

  const layout: ComputedLayout = useMemo(() => {
    let cursor = 0;
    let maxAlign = 1;
    let dataBytes = 0;
    const cells: ByteCell[] = [];
    const fieldOffsets: ComputedLayout['fieldOffsets'] = [];

    for (const f of fields) {
      const meta = FIELD_META[f.type];
      if (meta.align > maxAlign) maxAlign = meta.align;
      const alignedOffset = Math.ceil(cursor / meta.align) * meta.align;
      const padCount = alignedOffset - cursor;

      for (let p = 0; p < padCount; p++) {
        cells.push({ offset: cursor + p, kind: 'padding', label: 'PAD' });
      }
      for (let b = 0; b < meta.size; b++) {
        cells.push({
          offset: alignedOffset + b,
          kind: 'data',
          label: b === 0 ? f.name : `${f.name}+${b}`,
          fieldType: f.type,
        });
      }

      fieldOffsets.push({
        field: f,
        offset: alignedOffset,
        size: meta.size,
        align: meta.align,
        paddingBefore: padCount,
      });

      cursor = alignedOffset + meta.size;
      dataBytes += meta.size;
    }

    const totalSize = fields.length === 0 ? 0 : Math.ceil(cursor / maxAlign) * maxAlign;
    for (let t = cursor; t < totalSize; t++) {
      cells.push({ offset: t, kind: 'tail-padding', label: 'TAIL' });
    }

    return {
      fieldOffsets,
      cells,
      totalSize,
      dataBytes,
      paddingBytes: totalSize - dataBytes,
      maxAlign,
    };
  }, [fields]);

  const addField = (type: FieldType) => {
    const base = FIELD_META[type].defaultName;
    const count = fields.filter((f) => f.type === type).length;
    const name = count === 0 ? base : `${base}${count + 1}`;
    setFields((prev) => [...prev, { uid: nextUid, type, name }]);
    setNextUid((u) => u + 1);
  };

  const moveField = (idx: number, dir: -1 | 1) => {
    setFields((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[idx];
      copy[idx] = copy[target];
      copy[target] = temp;
      return copy;
    });
  };

  const removeField = (uid: number) => {
    setFields((prev) => prev.filter((f) => f.uid !== uid));
  };

  const sortOptimal = () => {
    setFields((prev) =>
      [...prev].sort((a, b) => {
        const diffAlign = FIELD_META[b.type].align - FIELD_META[a.type].align;
        if (diffAlign !== 0) return diffAlign;
        return FIELD_META[b.type].size - FIELD_META[a.type].size;
      })
    );
  };

  const loadStructPreset = (preset: 'classic' | 'bad' | 'mixed') => {
    if (preset === 'classic') {
      setFields([
        { uid: 101, type: 'char', name: 'c' },
        { uid: 102, type: 'int', name: 'i' },
        { uid: 103, type: 'double', name: 'd' },
      ]);
      setNextUid(110);
    } else if (preset === 'bad') {
      setFields([
        { uid: 201, type: 'char', name: 'a' },
        { uid: 202, type: 'double', name: 'd' },
        { uid: 203, type: 'char', name: 'b' },
      ]);
      setNextUid(210);
    } else {
      setFields([
        { uid: 301, type: 'char', name: 'flag' },
        { uid: 302, type: 'int', name: 'id' },
        { uid: 303, type: 'short', name: 'port' },
        { uid: 304, type: 'void*', name: 'next' },
      ]);
      setNextUid(310);
    }
  };

  // --- Tab 2: 2D Array C vs Java (10x5) ---
  const ROWS = 10;
  const COLS = 5;
  const [selCell, setSelCell] = useState<{ i: number; j: number }>({ i: 3, j: 2 });

  const cBaseAddr = 0x1000;
  const cLinearIndex = selCell.i * COLS + selCell.j;
  const cByteOffset = cLinearIndex * 4;
  const cCellAddr = cBaseAddr + cByteOffset;

  const javaRowAddresses = [
    0x3a00, 0x3a80, 0x3b40, 0x4120, 0x4200,
    0x4310, 0x4480, 0x4550, 0x4700, 0x4920,
  ];
  const javaOuterBase = 0x2000;
  const javaOuterRefAddr = javaOuterBase + 16 + selCell.i * 8; // +Header
  const javaRowBase = javaRowAddresses[selCell.i];
  const javaElemAddr = javaRowBase + 16 + selCell.j * 4;

  // --- Tab 3: C-String \0 Inspector ---
  const BUF_LEN = 10;
  const [bufChars, setBufChars] = useState<string[]>([
    'H', 'a', 'l', 'l', 'o', '\0', 'x', 'y', 'z', '\0',
  ]);
  const [selectedCharIdx, setSelectedCharIdx] = useState<number>(5);

  const firstNullIndex = bufChars.indexOf('\0');
  const hasNullTerminator = firstNullIndex !== -1;

  const overreadChars = useMemo(() => {
    if (hasNullTerminator) return [] as string[];
    const extra: string[] = [];
    for (const ch of ADJACENT_SECRET) {
      if (ch === '\0') break;
      extra.push(ch);
    }
    return extra;
  }, [hasNullTerminator]);

  const effectiveStrlen = hasNullTerminator ? firstNullIndex : BUF_LEN + overreadChars.length;
  const printedString = hasNullTerminator
    ? bufChars.slice(0, firstNullIndex).join('')
    : bufChars.join('') + overreadChars.join('');

  const loadStringPreset = (preset: 'hallo' | 'early-null' | 'no-null') => {
    if (preset === 'hallo') {
      setBufChars(['H', 'a', 'l', 'l', 'o', '\0', 'x', 'y', 'z', '\0']);
      setSelectedCharIdx(5);
    } else if (preset === 'early-null') {
      setBufChars(['H', 'a', '\0', 'l', 'o', '\0', 'x', 'y', 'z', '\0']);
      setSelectedCharIdx(2);
    } else {
      setBufChars(['P', 'r', 'o', 'g', '3', '-', 'T', 'e', 's', 't']);
      setSelectedCharIdx(9);
    }
  };

  const setCharAt = (idx: number, val: string) => {
    setBufChars((prev) => {
      const next = [...prev];
      if (val === '\\0' || val === '\0' || val === '') {
        next[idx] = '\0';
      } else {
        next[idx] = val.slice(0, 1);
      }
      return next;
    });
  };

  const formatCharDisplay = (ch: string) => (ch === '\0' ? '\\0' : ch === ' ' ? '␣' : ch);
  const formatHexByte = (ch: string) => {
    const code = ch === '\0' ? 0 : ch.charCodeAt(0);
    return '0x' + code.toString(16).toUpperCase().padStart(2, '0');
  };

  return (
    <section className="lab-shell" aria-label="Speicherlayout & Alignment Labor">
      <div className="lab-header">
        <div className="lab-title-group">
          <div className="lab-title">
            <Layers size={18} style={{ color: 'var(--accent)' }} />
            Speicherlayout-, Padding- &amp; String-Labor
          </div>
          {!compact && (
            <div className="lab-subtitle">
              Wie C <code className="inline-code">struct</code>-Felder ausrichtet, warum C-2D-Arrays kompakt im RAM liegen und was bei fehlendem <code className="inline-code">\0</code> passiert.
            </div>
          )}
        </div>
        <span className="badge badge-accent">Kapitel 3</span>
      </div>

      <div className="lab-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'struct-padding'}
          className={`lab-tab ${activeTab === 'struct-padding' ? 'active' : ''}`}
          onClick={() => setActiveTab('struct-padding')}
        >
          Struct-Padding-Baukasten
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === '2d-array'}
          className={`lab-tab ${activeTab === '2d-array' ? 'active' : ''}`}
          onClick={() => setActiveTab('2d-array')}
        >
          2D-Array: C vs. Java
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'c-string'}
          className={`lab-tab ${activeTab === 'c-string' ? 'active' : ''}`}
          onClick={() => setActiveTab('c-string')}
        >
          C-String \0-Inspektor
        </button>
      </div>

      <div className="lab-body">
        {activeTab === 'struct-padding' && (
          <>
            <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
              <div className="lab-controls">
                <button type="button" className="btn btn-sm" onClick={() => loadStructPreset('classic')}>
                  Preset: char, int, double (16 B)
                </button>
                <button type="button" className="btn btn-sm" onClick={() => loadStructPreset('bad')}>
                  Preset: char, double, char (24 B)
                </button>
                <button type="button" className="btn btn-sm" onClick={() => loadStructPreset('mixed')}>
                  Preset: char, int, short, void*
                </button>
              </div>
              <button type="button" className="btn btn-sm btn-primary" onClick={sortOptimal}>
                <Sparkles size={14} /> Optimal sortieren
              </button>
            </div>

            <div className="lab-grid-2">
              {/* Left: Builder & C Code */}
              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  Feld hinzufügen
                </div>
                <div className="lab-controls">
                  {(['char', 'short', 'int', 'void*', 'double'] as FieldType[]).map((t) => (
                    <button key={t} type="button" className="btn btn-sm" onClick={() => addField(t)}>
                      <Plus size={13} /> {t} ({FIELD_META[t].size}B)
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {fields.length === 0 && (
                    <div className="lab-status-banner info">Keine Felder vorhanden. Füge oben Typen hinzu.</div>
                  )}
                  {layout.fieldOffsets.map((entry, idx) => (
                    <div
                      key={entry.field.uid}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        padding: '0.45rem 0.65rem',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-subtle)',
                        background: 'var(--bg-surface)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <code className="inline-code">
                          {entry.field.type} {entry.field.name};
                        </code>
                        <span className="badge badge-accent">Offset +{entry.offset}</span>
                        <span className="badge">{entry.size}B (Align {entry.align})</span>
                        {entry.paddingBefore > 0 && (
                          <span className="badge badge-warning">+{entry.paddingBefore}B Pad davor</span>
                        )}
                      </div>
                      <div className="lab-controls" style={{ gap: '0.25rem' }}>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: '28px', height: '28px' }}
                          aria-label={`${entry.field.name} nach oben`}
                          disabled={idx === 0}
                          onClick={() => moveField(idx, -1)}
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: '28px', height: '28px' }}
                          aria-label={`${entry.field.name} nach unten`}
                          disabled={idx === fields.length - 1}
                          onClick={() => moveField(idx, 1)}
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: '28px', height: '28px', color: 'var(--danger)' }}
                          aria-label={`${entry.field.name} löschen`}
                          onClick={() => removeField(entry.field.uid)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <pre className="lab-mono-box" style={{ margin: 0 }}>{`struct mystruct {
${layout.fieldOffsets
  .map(
    (e) =>
      `    ${e.field.type.padEnd(6)} ${e.field.name};  // Offset ${e.offset}, ${e.size}B${
        e.paddingBefore > 0 ? ` (${e.paddingBefore}B Padding davor)` : ''
      }`
  )
  .join('\n')}
};
// sizeof(struct mystruct) == ${layout.totalSize} Bytes`}</pre>
              </div>

              {/* Right: 8-Byte Grid & Metrics */}
              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                    Byte-Raster (8 Bytes pro Zeile)
                  </span>
                  <div className="lab-controls">
                    <span className="badge badge-accent">sizeof = {layout.totalSize} B</span>
                    <span className="badge badge-success">Daten: {layout.dataBytes} B</span>
                    <span className={`badge ${layout.paddingBytes > 0 ? 'badge-warning' : 'badge-success'}`}>
                      Padding: {layout.paddingBytes} B
                    </span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, minmax(0, 1fr))', gap: '0.32rem' }}>
                  {layout.cells.map((cell) => (
                    <div
                      key={cell.offset}
                      className={`lab-byte-cell ${cell.kind === 'data' ? 'data' : 'padding'}`}
                      title={
                        cell.kind === 'data'
                          ? `Offset +${cell.offset}: Nutzdaten (${cell.label})`
                          : cell.kind === 'tail-padding'
                          ? `Offset +${cell.offset}: Tail-Padding für Array-Alignment (${layout.maxAlign}B)`
                          : `Offset +${cell.offset}: Alignment-Padding`
                      }
                    >
                      <span style={{ fontSize: '0.64rem', opacity: 0.72 }}>+{cell.offset}</span>
                      <span style={{ fontWeight: 700, fontSize: '0.72rem' }}>{cell.label}</span>
                    </div>
                  ))}
                </div>

                <div className={`lab-status-banner ${layout.paddingBytes > 0 ? 'warning' : 'success'}`} style={{ fontSize: '0.83rem' }}>
                  <strong>Alignment-Regel:</strong> Jedes Feld startet auf einem Vielfachen seines Alignments (z. B. <code className="inline-code">int</code> auf % 4, <code className="inline-code">double</code>/<code className="inline-code">void*</code> auf % 8). Am Ende wird auf ein Vielfaches des größten Alignments (<code className="inline-code">{layout.maxAlign}</code>) aufgerundet.
                  {layout.totalSize > 0 && (
                    <> Verschnitt: <strong>{Math.round((layout.paddingBytes / layout.totalSize) * 100)}%</strong>.</>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === '2d-array' && (
          <>
            <div className="lab-status-banner info" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
              <span>
                Klicke eine Zelle <code className="inline-code">arr[i][j]</code> im <strong>10×5-Raster</strong> an (Übung 3):
              </span>
              <span className="badge badge-accent">
                Ausgewählt: arr[{selCell.i}][{selCell.j}]
              </span>
            </div>

            <div className="lab-panel" style={{ overflowX: 'auto' }}>
              <div style={{ display: 'grid', gridTemplateColumns: `auto repeat(${COLS}, minmax(48px, 1fr))`, gap: '0.28rem', minWidth: '340px' }}>
                <div />
                {Array.from({ length: COLS }, (_, j) => (
                  <div key={j} style={{ textAlign: 'center', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                    j={j}
                  </div>
                ))}
                {Array.from({ length: ROWS }, (_, i) => (
                  <React.Fragment key={i}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: '0.4rem', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                      i={i}
                    </div>
                    {Array.from({ length: COLS }, (_, j) => {
                      const active = selCell.i === i && selCell.j === j;
                      const sameRow = selCell.i === i;
                      return (
                        <button
                          key={`${i}-${j}`}
                          type="button"
                          onClick={() => setSelCell({ i, j })}
                          style={{
                            padding: '0.32rem 0.2rem',
                            borderRadius: '5px',
                            border: `1px solid ${active ? 'var(--accent)' : sameRow ? 'var(--accent-border)' : 'var(--border-subtle)'}`,
                            background: active ? 'var(--accent)' : sameRow ? 'var(--accent-soft)' : 'var(--bg-surface)',
                            color: active ? 'var(--text-inverse)' : 'var(--text-primary)',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.72rem',
                            fontWeight: active ? 700 : 500,
                          }}
                        >
                          [{i}][{j}]
                        </button>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="lab-grid-2">
              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>C: <code className="inline-code">int arr[10][5]</code></span>
                  <span className="badge badge-success">200 Bytes (1 Block)</span>
                </div>
                <pre className="lab-mono-box" style={{ margin: 0 }}>{`Basisadresse   = 0x${cBaseAddr.toString(16).toUpperCase()}
Linearer Index = i * Spalten + j
               = ${selCell.i} * ${COLS} + ${selCell.j} = ${cLinearIndex}
Byte-Offset    = ${cLinearIndex} * sizeof(int) = ${cLinearIndex} * 4 = ${cByteOffset} B
Adresse        = 0x${cBaseAddr.toString(16).toUpperCase()} + ${cByteOffset} = 0x${cCellAddr.toString(16).toUpperCase()}`}</pre>
                <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                  <strong>Row-Major:</strong> Alle 50 <code className="inline-code">int</code>-Werte liegen direkt hintereinander (<code className="inline-code">10 × 5 × 4 = 200 Bytes</code>, kein Header, nur <strong>1 Speicherzugriff</strong>).
                </div>
              </div>

              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Java: <code className="inline-code">int[][] arr = new int[10][5]</code></span>
                  <span className="badge badge-warning">280 Bytes + 11 Header</span>
                </div>
                <pre className="lab-mono-box" style={{ margin: 0 }}>{`1) Aeusseres Array (10 * 8B Refs = 80B + Header):
   arr[${selCell.i}] @ 0x${javaOuterRefAddr.toString(16).toUpperCase()}  -->  Zeilen-Objekt 0x${javaRowBase.toString(16).toUpperCase()}
2) Inneres Array (10 * 20B = 200B + 10 Header):
   zeile[${selCell.j}] @ 0x${javaRowBase.toString(16).toUpperCase()} + 16 + ${selCell.j}*4 = 0x${javaElemAddr.toString(16).toUpperCase()}`}</pre>
                <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                  <strong>Doppelte Dereferenzierung (Jagged Array):</strong> <code className="inline-code">80 B</code> (Referenzen) + <code className="inline-code">200 B</code> (Daten) = <code className="inline-code">280 Bytes</code> + 11 Objekt-Header (verteilt im Heap).
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'c-string' && (
          <>
            <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
              <div className="lab-controls">
                <button type="button" className="btn btn-sm" onClick={() => loadStringPreset('hallo')}>
                  Preset: &quot;Hallo\0&quot;
                </button>
                <button type="button" className="btn btn-sm" onClick={() => loadStringPreset('early-null')}>
                  \0 vorverlegen (Index 2)
                </button>
                <button type="button" className="btn btn-sm" onClick={() => loadStringPreset('no-null')}>
                  \0 entfernen (Buffer-Overread!)
                </button>
              </div>
              <div className="lab-controls">
                <span className="badge badge-accent">sizeof(buf) = {BUF_LEN} B</span>
                <span className={`badge ${hasNullTerminator ? 'badge-success' : 'badge-danger'}`}>
                  strlen(buf) = {effectiveStrlen}{!hasNullTerminator ? ' (UB!)' : ''}
                </span>
              </div>
            </div>

            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Klicke auf eine Zelle in <code className="inline-code">char buf[{BUF_LEN}]</code>, um Zeichen oder <code className="inline-code">\0</code> zu bearbeiten. Rechts daneben liegt ungeschützt eine benachbarte Stack-Variable <code className="inline-code">secret[]</code>:
              </div>

              {/* Memory cells: buf[0..9] + adjacent secret[] */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'stretch' }}>
                {bufChars.map((ch, idx) => {
                  const isBeforeNull = !hasNullTerminator || idx < firstNullIndex;
                  const isNull = ch === '\0' && idx === firstNullIndex;
                  const isSelected = selectedCharIdx === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedCharIdx(idx)}
                      style={{
                        minWidth: '54px',
                        padding: '0.4rem 0.35rem',
                        borderRadius: 'var(--radius-sm)',
                        border: `2px solid ${
                          isSelected
                            ? 'var(--accent)'
                            : isNull
                            ? 'var(--success)'
                            : isBeforeNull
                            ? 'var(--accent-border)'
                            : 'var(--border-subtle)'
                        }`,
                        background: isNull
                          ? 'var(--success-soft)'
                          : isBeforeNull
                          ? 'var(--accent-soft)'
                          : 'var(--bg-surface)',
                        opacity: hasNullTerminator && idx > firstNullIndex ? 0.55 : 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.15rem',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      <span style={{ fontSize: '0.66rem', color: 'var(--text-secondary)' }}>buf[{idx}]</span>
                      <span style={{ fontSize: '0.98rem', fontWeight: 700, color: isNull ? 'var(--success)' : 'var(--text-primary)' }}>
                        {formatCharDisplay(ch)}
                      </span>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>{formatHexByte(ch)}</span>
                    </button>
                  );
                })}

                {/* Adjacent Memory */}
                {ADJACENT_SECRET.map((ch, idx) => (
                  <div
                    key={`adj-${idx}`}
                    style={{
                      minWidth: '52px',
                      padding: '0.4rem 0.35rem',
                      borderRadius: 'var(--radius-sm)',
                      border: `2px dashed ${!hasNullTerminator ? 'var(--danger)' : 'var(--border-subtle)'}`,
                      background: !hasNullTerminator ? 'var(--danger-soft)' : 'var(--bg-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.15rem',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    <span style={{ fontSize: '0.64rem', color: !hasNullTerminator ? 'var(--danger)' : 'var(--text-secondary)' }}>
                      sec[{idx}]
                    </span>
                    <span style={{ fontSize: '0.95rem', fontWeight: 700, color: !hasNullTerminator ? 'var(--danger)' : 'var(--text-secondary)' }}>
                      {formatCharDisplay(ch)}
                    </span>
                    <span style={{ fontSize: '0.64rem', color: 'var(--text-secondary)' }}>{formatHexByte(ch)}</span>
                  </div>
                ))}
              </div>

              {/* Editor for selected cell */}
              <div className="lab-controls" style={{ paddingTop: '0.25rem' }}>
                <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  Zelle <code className="inline-code">buf[{selectedCharIdx}]</code> ändern:
                </span>
                <input
                  type="text"
                  maxLength={2}
                  className="input"
                  style={{ width: '90px', padding: '0.32rem 0.55rem', fontFamily: 'var(--font-mono)' }}
                  value={bufChars[selectedCharIdx] === '\0' ? '\\0' : bufChars[selectedCharIdx]}
                  onChange={(e) => setCharAt(selectedCharIdx, e.target.value)}
                />
                <button type="button" className="btn btn-sm" onClick={() => setCharAt(selectedCharIdx, '\0')}>
                  Auf \0 setzen
                </button>
                <button type="button" className="btn btn-sm" onClick={() => setCharAt(selectedCharIdx, 'X')}>
                  Auf &apos;X&apos; setzen
                </button>
              </div>
            </div>

            <div className="lab-grid-2">
              <pre className="lab-mono-box" style={{ margin: 0 }}>{`printf("Ausgabe: %s\\n", buf);
// -> Ausgabe: "${printedString}"
// sizeof(buf) = ${BUF_LEN} (Compile-Zeit-Arraygröße)
// strlen(buf) = ${effectiveStrlen} (Laufzeit-Suche bis '\\0')`}</pre>

              {!hasNullTerminator ? (
                <div className="lab-status-banner danger">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
                    <AlertTriangle size={17} />
                    Buffer-Overread! Kein \0 in buf[0..9] gefunden!
                  </div>
                  <div style={{ marginTop: '0.35rem', fontSize: '0.84rem' }}>
                    <code className="inline-code">strlen</code> und <code className="inline-code">printf(&quot;%s&quot;)</code> lesen über das Array-Ende hinaus in den Nachbarspeicher (<code className="inline-code">&quot;{overreadChars.join('')}&quot;</code>) – klassische Sicherheitslücke (Undefined Behavior)!
                  </div>
                </div>
              ) : (
                <div className="lab-status-banner success" style={{ fontSize: '0.84rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}>
                    <Grid3X3 size={16} />
                    Null-Terminator gefunden an Index {firstNullIndex}
                  </div>
                  <div style={{ marginTop: '0.35rem' }}>
                    Alles nach dem ersten <code className="inline-code">\0</code> (Index {firstNullIndex + 1}..{BUF_LEN - 1}) wird von String-Funktionen ignoriert, zählt aber weiterhin zu <code className="inline-code">sizeof(buf) == {BUF_LEN}</code>.
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
};
