import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  SkipBack,
  SkipForward,
  Terminal,
} from 'lucide-react';
import type { LabProps } from '../types/course';

type TabId = 'printf' | 'scanf';
type Specifier = 'd' | 'f' | 'x' | 's' | 'c' | 'zu';

interface ValueOption {
  id: string;
  label: string;
  cExpr: string;
  kind: 'int' | 'double' | 'string' | 'char' | 'size_t' | 'negative';
  raw: number | string;
}

const VALUE_OPTIONS: ValueOption[] = [
  { id: 'pos-int', label: '42 (int)', cExpr: '42', kind: 'int', raw: 42 },
  { id: 'neg-int', label: '-42 (int)', cExpr: '-42', kind: 'negative', raw: -42 },
  { id: 'dbl', label: '3.14159 (double)', cExpr: '3.14159', kind: 'double', raw: 3.14159 },
  { id: 'str', label: '"Prog3" (const char*)', cExpr: '"Prog3"', kind: 'string', raw: 'Prog3' },
  { id: 'chr', label: "'A' (char, ASCII 65)", cExpr: "'A'", kind: 'char', raw: 'A' },
  { id: 'sizet', label: 'sizeof(int) → 4 (size_t)', cExpr: 'sizeof(int)', kind: 'size_t', raw: 4 },
];

const DEFAULT_VALUE_FOR_SPEC: Record<Specifier, string> = {
  d: 'pos-int',
  f: 'dbl',
  x: 'pos-int',
  s: 'str',
  c: 'chr',
  zu: 'sizet',
};

interface PrintfResult {
  formatToken: string;
  outputChars: { ch: string; role: 'pad-space' | 'pad-zero' | 'sign' | 'value' }[];
  warnings: string[];
  typeConflict: string | null;
}

function formatPrintf(
  spec: Specifier,
  flags: { minus: boolean; plus: boolean; zero: boolean; space: boolean },
  width: number,
  precision: number, // -1 = omitted
  val: ValueOption
): PrintfResult {
  const warnings: string[] = [];
  let typeConflict: string | null = null;

  // Build format token
  let flagStr = '';
  if (flags.minus) flagStr += '-';
  if (flags.plus) flagStr += '+';
  if (flags.space && !flags.plus) flagStr += ' ';
  if (flags.zero && !flags.minus) flagStr += '0';
  const widthStr = width > 0 ? String(width) : '';
  const precStr = precision >= 0 ? `.${precision}` : '';
  const formatToken = `%${flagStr}${widthStr}${precStr}${spec}`;

  // Flag interaction warnings
  if (flags.minus && flags.zero) {
    warnings.push('Flag "-" überschreibt Flag "0" (Linksbündig hat kein führendes Null-Padding).');
  }
  if (flags.plus && flags.space) {
    warnings.push('Flag "+" überschreibt Leerzeichen-Flag " ".');
  }
  if ((spec === 's' || spec === 'c') && (flags.plus || flags.space || flags.zero)) {
    warnings.push(`Flags "+", " " und "0" sind für %${spec} in C undefiniert bzw. wirkungslos.`);
  }
  if ((spec === 'x' || spec === 'zu') && (flags.plus || flags.space)) {
    warnings.push(`Vorzeichen-Flags ("+", " ") gelten nur für vorzeichenbehaftete Typen, nicht für %${spec}.`);
  }
  if ((spec === 'd' || spec === 'x' || spec === 'zu') && precision >= 0 && flags.zero) {
    warnings.push(`Bei %${spec} mit expliziter Präzision (.${precision}) wird das Flag "0" ignoriert.`);
  }
  if (spec === 'c' && precision >= 0) {
    warnings.push('Präzision (.N) ist für %c in C nicht definiert.');
  }

  // Type conflict checks
  if (spec === 'd' || spec === 'x') {
    if (val.kind === 'double') {
      typeConflict = `Typkonflikt (UB): %${spec} erwartet int, übergeben wurde double (${val.cExpr})!`;
    } else if (val.kind === 'string') {
      typeConflict = `Typkonflikt (UB): %${spec} erwartet int, übergeben wurde const char* (${val.cExpr}) — druckt Adress-Bits statt Text!`;
    } else if (val.kind === 'size_t') {
      warnings.push(`Hinweis: Für size_t immer %zu statt %${spec} verwenden (Portabilität 32/64-Bit).`);
    } else if (val.kind === 'char') {
      warnings.push(`Hinweis: char 'A' wird via Default Argument Promotion zu int (65) — in C gültig.`);
    }
  } else if (spec === 'f') {
    if (val.kind !== 'double') {
      typeConflict = `Typkonflikt (UB): %f erwartet double, übergeben wurde ${val.kind} (${val.cExpr})!`;
    }
  } else if (spec === 's') {
    if (val.kind !== 'string') {
      typeConflict = `Typkonflikt / Absturzgefahr (UB): %s erwartet const char* (Adresse eines Strings), ${val.cExpr} wird als Speicheradresse dereferenziert → Segfault!`;
    }
  } else if (spec === 'c') {
    if (val.kind === 'string' || val.kind === 'double') {
      typeConflict = `Typkonflikt: %c erwartet int (Zeichencode), übergeben wurde ${val.cExpr}.`;
    }
  } else if (spec === 'zu') {
    if (val.kind === 'negative') {
      typeConflict =
        'Achtung: Negativer int (-42) als %zu (vorzeichenlos) führt zu Zweierkomplement-Wrap-Around (z. B. 18446744073709551574 auf 64-Bit)!';
    } else if (val.kind === 'double' || val.kind === 'string') {
      typeConflict = `Typkonflikt (UB): %zu erwartet size_t, übergeben wurde ${val.cExpr}.`;
    }
  }

  if (typeConflict) {
    return {
      formatToken,
      outputChars: [
        { ch: '?', role: 'value' },
        { ch: 'U', role: 'value' },
        { ch: 'B', role: 'value' },
        { ch: '!', role: 'value' },
      ],
      warnings,
      typeConflict,
    };
  }

  // Compute formatted parts (sign + body)
  let sign = '';
  let body = '';

  if (spec === 'd') {
    const num = val.kind === 'char' ? 65 : Number(val.raw);
    if (num < 0) sign = '-';
    else if (flags.plus) sign = '+';
    else if (flags.space) sign = ' ';
    const absStr = Math.abs(num).toString(10);
    if (precision === 0 && num === 0) {
      body = '';
    } else if (precision > absStr.length) {
      body = '0'.repeat(precision - absStr.length) + absStr;
    } else {
      body = absStr;
    }
  } else if (spec === 'x') {
    const num = val.kind === 'char' ? 65 : Number(val.raw);
    const unsigned32 = num >>> 0;
    const hexStr = unsigned32.toString(16);
    if (precision === 0 && unsigned32 === 0) {
      body = '';
    } else if (precision > hexStr.length) {
      body = '0'.repeat(precision - hexStr.length) + hexStr;
    } else {
      body = hexStr;
    }
  } else if (spec === 'zu') {
    const num = val.kind === 'char' ? 65 : Number(val.raw);
    const decStr = Math.max(0, Math.trunc(num)).toString(10);
    if (precision > decStr.length) {
      body = '0'.repeat(precision - decStr.length) + decStr;
    } else {
      body = decStr;
    }
  } else if (spec === 'f') {
    const num = Number(val.raw);
    if (num < 0) sign = '-';
    else if (flags.plus) sign = '+';
    else if (flags.space) sign = ' ';
    const effPrec = precision >= 0 ? precision : 6;
    body = Math.abs(num).toFixed(effPrec);
  } else if (spec === 's') {
    const str = String(val.raw);
    body = precision >= 0 ? str.slice(0, precision) : str;
  } else if (spec === 'c') {
    if (val.kind === 'char') body = String(val.raw);
    else {
      const code = Number(val.raw);
      body = code >= 32 && code <= 126 ? String.fromCharCode(code) : '?';
    }
  }

  const totalContentLen = sign.length + body.length;
  const padLen = Math.max(0, width - totalContentLen);

  const canZeroPad =
    flags.zero &&
    !flags.minus &&
    (spec === 'f' || ((spec === 'd' || spec === 'x' || spec === 'zu') && precision < 0));

  const cells: PrintfResult['outputChars'] = [];
  const pushSign = () => {
    for (const ch of sign) cells.push({ ch, role: 'sign' });
  };
  const pushBody = () => {
    for (const ch of body) cells.push({ ch, role: 'value' });
  };

  if (flags.minus) {
    pushSign();
    pushBody();
    for (let i = 0; i < padLen; i++) cells.push({ ch: ' ', role: 'pad-space' });
  } else if (canZeroPad) {
    pushSign();
    for (let i = 0; i < padLen; i++) cells.push({ ch: '0', role: 'pad-zero' });
    pushBody();
  } else {
    for (let i = 0; i < padLen; i++) cells.push({ ch: ' ', role: 'pad-space' });
    pushSign();
    pushBody();
  }

  return { formatToken, outputChars: cells, warnings, typeConflict: null };
}

// ---------- SCANF SIMULATOR ----------
type ScanfPresetId = 'classic' | 'leading-ws' | 'invalid-int';
type ScanfStrategy = 'naive' | 'fgets-raw' | 'flush-fgets';

interface ScanfPreset {
  id: ScanfPresetId;
  label: string;
  buffer: string[]; // individual char tokens like '4', '2', '\\n'
}

const SCANF_PRESETS: ScanfPreset[] = [
  {
    id: 'classic',
    label: '"42\\nMax Mustermann\\n"',
    buffer: ['4', '2', '\\n', 'M', 'a', 'x', ' ', 'M', 'u', 's', 't', 'e', 'r', '\\n'],
  },
  {
    id: 'leading-ws',
    label: '"  17\\nAnna\\n"',
    buffer: [' ', ' ', '1', '7', '\\n', 'A', 'n', 'n', 'a', '\\n'],
  },
  {
    id: 'invalid-int',
    label: '"abc\\nMax\\n"',
    buffer: ['a', 'b', 'c', '\\n', 'M', 'a', 'x', '\\n'],
  },
];

interface ScanfStep {
  title: string;
  code: string;
  cursor: number;
  alter: string;
  name: string;
  retVal: string;
  status: 'info' | 'warning' | 'danger' | 'success';
  explanation: string;
}

function buildScanfSteps(preset: ScanfPreset, strategy: ScanfStrategy): ScanfStep[] {
  const buf = preset.buffer;
  // Find first non-space
  let idx = 0;
  while (idx < buf.length && (buf[idx] === ' ' || buf[idx] === '\\n')) idx++;

  // Step 0: initial
  const steps: ScanfStep[] = [
    {
      title: 'Ausgangszustand von stdin',
      code: '// Eingabe wurde mit Enter bestätigt',
      cursor: 0,
      alter: 'unbestimmt',
      name: '""',
      retVal: '—',
      status: 'info',
      explanation: `Der stdin-Puffer enthält ${buf.length} Zeichen inkl. '\\n'. Der Lesezeiger steht am Anfang (Index 0).`,
    },
  ];

  // Step 1: scanf("%d", &alter)
  const digitsStart = idx;
  let digitsEnd = digitsStart;
  while (digitsEnd < buf.length && /^[0-9]$/.test(buf[digitsEnd])) digitsEnd++;

  const validInt = digitsEnd > digitsStart;
  const parsedAlter = validInt ? buf.slice(digitsStart, digitsEnd).join('') : 'unverändert';

  if (!validInt) {
    steps.push({
      title: 'scanf("%d", &alter) schlägt fehl!',
      code: 'int ret1 = scanf("%d", &alter);',
      cursor: digitsStart,
      alter: 'unverändert',
      name: '""',
      retVal: '0 (Fehler!)',
      status: 'danger',
      explanation: `Bei Index ${digitsStart} steht '${buf[digitsStart]}' statt einer Ziffer! scanf bricht ab, gibt 0 zurück und lässt '${buf[digitsStart]}' im Puffer liegen.`,
    });
    steps.push({
      title: 'Nachfolgendes Lesen liest Restmüll',
      code:
        strategy === 'naive'
          ? 'int ret2 = scanf("%40[^\\n]", name);'
          : 'fgets(name, sizeof(name), stdin);',
      cursor: buf.indexOf('\\n') + 1,
      alter: 'unverändert',
      name: `"${buf.slice(digitsStart, buf.indexOf('\\n')).join('')}"`,
      retVal: '1 (aber falscher Inhalt!)',
      status: 'danger',
      explanation:
        'Weil der Rückgabewert ret1 == 0 ignoriert wurde, liest der zweite Aufruf das fehlerhafte "abc" in name! Deshalb IMMER Rückgabewert prüfen und Puffer leeren.',
    });
    return steps;
  }

  steps.push({
    title: 'scanf("%d", &alter) liest nur die Ziffern',
    code: 'int ret1 = scanf("%d", &alter);',
    cursor: digitsEnd,
    alter: parsedAlter,
    name: 'unverändert',
    retVal: '1',
    status: 'warning',
    explanation: `%d überspringt führenden Whitespace, liest "${parsedAlter}" und STOPPT genau vor '${buf[digitsEnd]}'! Das '\\n' bleibt im stdin-Puffer liegen.`,
  });

  if (strategy === 'naive') {
    steps.push({
      title: 'Falle: scanf("%40[^\\n]", name) scheitert!',
      code: 'int ret2 = scanf("%40[^\\n]", name);',
      cursor: digitsEnd,
      alter: parsedAlter,
      name: 'unbestimmt!',
      retVal: '0 (gescheitert!)',
      status: 'danger',
      explanation:
        'Das Scanset %[^\\n] liest alles AUSSER \\n. Da der Lesezeiger direkt auf \\n steht, liest es 0 Zeichen und bricht mit Rückgabewert 0 ab!',
    });
    return steps;
  }

  if (strategy === 'fgets-raw') {
    const afterNl = digitsEnd + 1;
    steps.push({
      title: 'Falle: fgets() direkt nach scanf() liest nur "\\n"!',
      code: 'fgets(name, sizeof(name), stdin);',
      cursor: afterNl,
      alter: parsedAlter,
      name: '"\\n" (nur Zeilenumbruch!)',
      retVal: 'name (nicht NULL)',
      status: 'danger',
      explanation:
        'fgets() liest bis einschließlich zum nächsten \\n. Da noch das \\n vom vorherigen scanf im Puffer liegt, liefert fgets sofort einen leeren String ("\\n")!',
    });
    return steps;
  }

  // strategy === 'flush-fgets'
  const nlPos = buf.indexOf('\\n', digitsEnd);
  const afterFlush = nlPos >= 0 ? nlPos + 1 : buf.length;
  steps.push({
    title: 'puffer_leeren() verwirft bis einschließlich \\n',
    code: 'int c; while ((c = getchar()) != \'\\n\' && c != EOF);',
    cursor: afterFlush,
    alter: parsedAlter,
    name: '""',
    retVal: '—',
    status: 'info',
    explanation:
      'getchar() konsumiert das liegengebliebene \\n (und eventuelle Restzeichen der Zeile). Danach steht der Puffer sauber am Anfang der nächsten Zeile.',
  });

  const restName = buf.slice(afterFlush, buf.length - 1).join('');
  steps.push({
    title: 'fgets() liest vollständige Zeile sauber ein!',
    code: 'fgets(name, sizeof(name), stdin); // danach \\n entfernen',
    cursor: buf.length,
    alter: parsedAlter,
    name: `"${restName}"`,
    retVal: 'name (Erfolg)',
    status: 'success',
    explanation: `fgets() liest "${restName}" samt Leerzeichen sauber bis zum Zeilenende. Puffer ist komplett leer!`,
  });

  return steps;
}

export const FormatIOLab: React.FC<LabProps> = ({ initialTab, compact }) => {
  const validTab = (t?: string): TabId => (t === 'scanf' ? 'scanf' : 'printf');
  const [activeTab, setActiveTab] = useState<TabId>(validTab(initialTab));

  useEffect(() => {
    if (initialTab) setActiveTab(validTab(initialTab));
  }, [initialTab]);

  // printf state
  const [spec, setSpec] = useState<Specifier>('f');
  const [flags, setFlags] = useState({ minus: false, plus: true, zero: true, space: false });
  const [width, setWidth] = useState(8);
  const [precision, setPrecision] = useState(2);
  const [valueId, setValueId] = useState<string>('dbl');

  const selectedValue = useMemo(
    () => VALUE_OPTIONS.find((v) => v.id === valueId) ?? VALUE_OPTIONS[0],
    [valueId]
  );

  const printfRes = useMemo(
    () => formatPrintf(spec, flags, width, precision, selectedValue),
    [spec, flags, width, precision, selectedValue]
  );

  const handleSpecChange = (nextSpec: Specifier) => {
    setSpec(nextSpec);
    setValueId(DEFAULT_VALUE_FOR_SPEC[nextSpec]);
    if (nextSpec === 'f') setPrecision(2);
    else if (nextSpec === 'c') setPrecision(-1);
  };

  // scanf state
  const [presetId, setPresetId] = useState<ScanfPresetId>('classic');
  const [strategy, setStrategy] = useState<ScanfStrategy>('naive');
  const [scanfStepIdx, setScanfStepIdx] = useState(0);

  const preset = SCANF_PRESETS.find((p) => p.id === presetId) ?? SCANF_PRESETS[0];
  const scanfSteps = useMemo(() => buildScanfSteps(preset, strategy), [preset, strategy]);
  const activeScanfStep = scanfSteps[Math.min(scanfStepIdx, scanfSteps.length - 1)];

  return (
    <div className="lab-shell">
      <div className="lab-header">
        <div className="lab-title-group">
          <div className="lab-title">
            <Terminal size={18} style={{ color: 'var(--accent)' }} />
            <span>Labor 6: Formatierte Ein- &amp; Ausgabe (printf / scanf)</span>
          </div>
          {!compact && (
            <div className="lab-subtitle">
              Format-Spezifizierer mit Feldbreite/Flags und stdin-Puffer-Simulation gegen die
              Newline-Falle
            </div>
          )}
        </div>
        <span className="badge badge-accent">Kapitel 6</span>
      </div>

      <div className="lab-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'printf'}
          className={`lab-tab ${activeTab === 'printf' ? 'active' : ''}`}
          onClick={() => setActiveTab('printf')}
        >
          printf-Werkbank
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'scanf'}
          className={`lab-tab ${activeTab === 'scanf' ? 'active' : ''}`}
          onClick={() => setActiveTab('scanf')}
        >
          scanf &amp; stdin-Puffer
        </button>
      </div>

      <div className="lab-body">
        {activeTab === 'printf' && (
          <>
            <div className="lab-grid-2">
              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                    1. Konversionszeichen (Typ)
                  </div>
                  <div className="pill-row">
                    {(['d', 'f', 'x', 's', 'c', 'zu'] as Specifier[]).map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`filter-pill ${spec === s ? 'active' : ''}`}
                        onClick={() => handleSpecChange(s)}
                      >
                        %{s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                    2. Flags
                  </div>
                  <div className="pill-row">
                    {(
                      [
                        ['minus', '- (linksbündig)'],
                        ['plus', '+ (Vorzeichen)'],
                        ['zero', '0 (Null-Padding)'],
                        ['space', "' ' (Leerzeichen)"],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        className={`filter-pill ${flags[key] ? 'active' : ''}`}
                        onClick={() => setFlags((prev) => ({ ...prev, [key]: !prev[key] }))}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lab-grid-2">
                  <div>
                    <label
                      htmlFor="printf-width"
                      style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.25rem' }}
                    >
                      3. Feldbreite: {width === 0 ? 'aus' : width}
                    </label>
                    <input
                      id="printf-width"
                      type="range"
                      min={0}
                      max={14}
                      value={width}
                      onChange={(e) => setWidth(Number(e.target.value))}
                      style={{ width: '100%' }}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="printf-prec"
                      style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.25rem' }}
                    >
                      4. Präzision: {precision < 0 ? 'Standard' : `.${precision}`}
                    </label>
                    <input
                      id="printf-prec"
                      type="range"
                      min={-1}
                      max={6}
                      value={precision}
                      onChange={(e) => setPrecision(Number(e.target.value))}
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                    5. Übergebener Wert (auch Typkonflikte testbar!)
                  </div>
                  <div className="pill-row">
                    {VALUE_OPTIONS.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        className={`filter-pill ${valueId === v.id ? 'active' : ''}`}
                        onClick={() => setValueId(v.id)}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-tertiary)' }}>
                      Format-Token
                    </div>
                    <code
                      style={{
                        fontSize: '1.3rem',
                        fontWeight: 700,
                        color: 'var(--accent)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      {printfRes.formatToken}
                    </code>
                  </div>
                  <span className="badge">
                    Rückgabewert: {printfRes.typeConflict ? 'UB' : printfRes.outputChars.length} Zeichen
                  </span>
                </div>

                <pre className="lab-mono-box" style={{ margin: 0 }}>
                  {`printf("${printfRes.formatToken}", ${selectedValue.cExpr});`}
                </pre>

                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                    Zeichen-für-Zeichen-Ausgabe (␣ = sichtbares Leerzeichen)
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                    {printfRes.outputChars.map((cell, i) => {
                      const bg =
                        cell.role === 'pad-space'
                          ? 'var(--bg-subtle)'
                          : cell.role === 'pad-zero'
                            ? 'var(--warning-soft)'
                            : cell.role === 'sign'
                              ? 'var(--purple-soft)'
                              : 'var(--accent-soft)';
                      const border =
                        cell.role === 'pad-space'
                          ? 'var(--border-strong)'
                          : cell.role === 'pad-zero'
                            ? 'var(--warning-border)'
                            : cell.role === 'sign'
                              ? 'var(--purple-border)'
                              : 'var(--accent-border)';
                      return (
                        <div
                          key={i}
                          style={{
                            minWidth: '30px',
                            padding: '0.35rem 0.25rem',
                            borderRadius: '6px',
                            border: `1px solid ${border}`,
                            background: bg,
                            textAlign: 'center',
                            fontFamily: 'var(--font-mono)',
                          }}
                        >
                          <div style={{ fontSize: '0.96rem', fontWeight: 700 }}>
                            {cell.ch === ' ' ? '␣' : cell.ch}
                          </div>
                          <div style={{ fontSize: '0.62rem', color: 'var(--text-tertiary)' }}>
                            {i}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {printfRes.typeConflict && (
                  <div className="lab-status-banner danger" style={{ display: 'flex', gap: '0.5rem' }}>
                    <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>{printfRes.typeConflict}</div>
                  </div>
                )}

                {printfRes.warnings.map((w, idx) => (
                  <div key={idx} className="lab-status-banner warning">
                    {w}
                  </div>
                ))}

                {!printfRes.typeConflict && printfRes.warnings.length === 0 && (
                  <div className="lab-status-banner success" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <CheckCircle2 size={16} />
                    <span>Typ und Format-Spezifizierer passen sauber zusammen.</span>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {activeTab === 'scanf' && (
          <>
            <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
              <div className="pill-row">
                {SCANF_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`filter-pill ${presetId === p.id ? 'active' : ''}`}
                    onClick={() => {
                      setPresetId(p.id);
                      setScanfStepIdx(0);
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="lab-controls">
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={scanfStepIdx === 0}
                  onClick={() => setScanfStepIdx((s) => Math.max(0, s - 1))}
                >
                  <SkipBack size={14} /> Zurück
                </button>
                <span className="badge">
                  Schritt {scanfStepIdx + 1} / {scanfSteps.length}
                </span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={scanfStepIdx >= scanfSteps.length - 1}
                  onClick={() =>
                    setScanfStepIdx((s) => Math.min(scanfSteps.length - 1, s + 1))
                  }
                >
                  Vor <SkipForward size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setScanfStepIdx(0)}
                >
                  <RotateCcw size={14} /> Reset
                </button>
              </div>
            </div>

            <div className="pill-row">
              <button
                type="button"
                className={`filter-pill ${strategy === 'naive' ? 'active' : ''}`}
                onClick={() => {
                  setStrategy('naive');
                  setScanfStepIdx(0);
                }}
              >
                Naiv: scanf("%40[^\n]", name)
              </button>
              <button
                type="button"
                className={`filter-pill ${strategy === 'fgets-raw' ? 'active' : ''}`}
                onClick={() => {
                  setStrategy('fgets-raw');
                  setScanfStepIdx(0);
                }}
              >
                Ohne Puffer-Leeren: fgets() direkt
              </button>
              <button
                type="button"
                className={`filter-pill ${strategy === 'flush-fgets' ? 'active' : ''}`}
                onClick={() => {
                  setStrategy('flush-fgets');
                  setScanfStepIdx(0);
                }}
              >
                Lösung: puffer_leeren() + fgets()
              </button>
            </div>

            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.88rem' }}>stdin-Eingabepuffer (Byte-Band)</strong>
                <span className="badge">Cursor bei Index {activeScanfStep.cursor}</span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                {preset.buffer.map((ch, idx) => {
                  const consumed = idx < activeScanfStep.cursor;
                  const isCursor = idx === activeScanfStep.cursor;
                  const isNewline = ch === '\\n';
                  return (
                    <div
                      key={idx}
                      style={{
                        minWidth: '34px',
                        padding: '0.38rem 0.25rem',
                        borderRadius: '6px',
                        border: `2px solid ${
                          isCursor
                            ? 'var(--danger)'
                            : isNewline && !consumed
                              ? 'var(--warning-border)'
                              : 'var(--border-subtle)'
                        }`,
                        background: consumed
                          ? 'var(--bg-subtle)'
                          : isCursor
                            ? 'var(--danger-soft)'
                            : isNewline
                              ? 'var(--warning-soft)'
                              : 'var(--bg-surface)',
                        opacity: consumed ? 0.45 : 1,
                        textAlign: 'center',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>
                        {ch === ' ' ? '␣' : ch}
                      </div>
                      <div style={{ fontSize: '0.62rem', color: isCursor ? 'var(--danger)' : 'var(--text-tertiary)' }}>
                        {isCursor ? '▲' : idx}
                      </div>
                    </div>
                  );
                })}
                <div
                  style={{
                    minWidth: '40px',
                    padding: '0.38rem 0.3rem',
                    borderRadius: '6px',
                    border: `2px solid ${
                      activeScanfStep.cursor >= preset.buffer.length
                        ? 'var(--success)'
                        : 'var(--border-subtle)'
                    }`,
                    background: 'var(--bg-subtle)',
                    textAlign: 'center',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.75rem',
                  }}
                >
                  <div>EOF</div>
                  <div style={{ fontSize: '0.62rem' }}>
                    {activeScanfStep.cursor >= preset.buffer.length ? '▲' : '—'}
                  </div>
                </div>
              </div>

              <pre className="lab-mono-box" style={{ margin: 0 }}>
                {activeScanfStep.code}
              </pre>

              <div className="lab-grid-3">
                <div className="lab-panel" style={{ padding: '0.65rem 0.8rem' }}>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-tertiary)' }}>int alter</div>
                  <code style={{ fontWeight: 700, fontSize: '0.95rem' }}>{activeScanfStep.alter}</code>
                </div>
                <div className="lab-panel" style={{ padding: '0.65rem 0.8rem' }}>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-tertiary)' }}>char name[41]</div>
                  <code style={{ fontWeight: 700, fontSize: '0.95rem' }}>{activeScanfStep.name}</code>
                </div>
                <div className="lab-panel" style={{ padding: '0.65rem 0.8rem' }}>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-tertiary)' }}>Rückgabewert</div>
                  <code style={{ fontWeight: 700, fontSize: '0.95rem' }}>{activeScanfStep.retVal}</code>
                </div>
              </div>

              <div className={`lab-status-banner ${activeScanfStep.status}`}>
                <strong>{activeScanfStep.title}:</strong> {activeScanfStep.explanation}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
