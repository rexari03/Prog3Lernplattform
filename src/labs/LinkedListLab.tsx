import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  GitBranch,
  Play,
  Plus,
  RotateCcw,
  Search,
  SkipBack,
  SkipForward,
  Trash2,
} from 'lucide-react';
import type { LabProps } from '../types/course';

type TabId = 'operations' | 'wrong-order';
type OpKind = 'search' | 'push-front' | 'insert-sorted' | 'remove';

interface HeapNode {
  id: string;
  addr: string;
  wert: number;
  nextId: string | null;
  status?: 'normal' | 'new' | 'freed' | 'found' | 'leaked';
}

interface ListStep {
  line: number;
  title: string;
  description: string;
  bannerType: 'info' | 'success' | 'warning' | 'danger';
  nodes: HeapNode[];
  headId: string | null;
  currId: string | null;
  prevId: string | null;
  neuId: string | null;
  finalNodes: HeapNode[];
  finalHeadId: string | null;
}

const OP_CODE: Record<OpKind, { title: string; lines: string[] }> = {
  search: {
    title: 'find_node(Node* head, int key)',
    lines: [
      'Node* curr = head;',
      'while (curr != NULL) {',
      '    if (curr->wert == key) return curr;',
      '    curr = curr->next;',
      '}',
      'return NULL; // nicht gefunden',
    ],
  },
  'push-front': {
    title: 'push_front(Node** head, int val)',
    lines: [
      'Node* neu = malloc(sizeof(Node));',
      'neu->wert = val;',
      'neu->next = *head;',
      '*head = neu;',
    ],
  },
  'insert-sorted': {
    title: 'Aufgabe 8.1: insert_sorted(Node* head, int val)',
    lines: [
      'Node* neu = malloc(sizeof(Node)); neu->wert = val;',
      'Node* prev = NULL; Node* curr = head;',
      'while (curr != NULL && curr->wert < val) {',
      '    prev = curr; curr = curr->next;',
      '}',
      'neu->next = curr;',
      'if (prev == NULL) return neu; // neuer head',
      'prev->next = neu; return head;',
    ],
  },
  remove: {
    title: 'remove_node(Node* head, int key)',
    lines: [
      'Node* prev = NULL; Node* curr = head;',
      'while (curr != NULL && curr->wert != key) {',
      '    prev = curr; curr = curr->next;',
      '}',
      'if (curr == NULL) return head; // nicht gefunden',
      'if (prev == NULL) head = curr->next;',
      'else prev->next = curr->next;',
      'free(curr); return head;',
    ],
  },
};

const INITIAL_LIST: { nodes: HeapNode[]; headId: string } = {
  headId: 'n1',
  nodes: [
    { id: 'n1', addr: '0x600010', wert: 10, nextId: 'n2' },
    { id: 'n2', addr: '0x600030', wert: 25, nextId: 'n3' },
    { id: 'n3', addr: '0x600050', wert: 40, nextId: null },
  ],
};

function cloneNodes(nodes: HeapNode[]): HeapNode[] {
  return nodes.map((n) => ({ ...n, status: 'normal' }));
}

function getOrderedChain(nodes: HeapNode[], headId: string | null): HeapNode[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const result: HeapNode[] = [];
  const seen = new Set<string>();
  let curr = headId;
  while (curr && !seen.has(curr)) {
    seen.add(curr);
    const node = byId.get(curr);
    if (!node) break;
    result.push(node);
    curr = node.nextId;
  }
  return result;
}

function buildOperationSteps(
  op: OpKind,
  val: number,
  nodes: HeapNode[],
  headId: string | null,
  allocSeq: number
): ListStep[] {
  const chain = getOrderedChain(nodes, headId);
  const newId = `n_dyn_${allocSeq}`;
  const newAddr = `0x6000${(70 + allocSeq * 20).toString(16)}`;

  if (op === 'search') {
    const steps: ListStep[] = [
      {
        line: 1,
        title: `Suche nach ${val} gestartet`,
        description: `curr wird auf head (${headId ? chain[0].addr : 'NULL'}) gesetzt.`,
        bannerType: 'info',
        nodes: cloneNodes(chain),
        headId,
        currId: headId,
        prevId: null,
        neuId: null,
        finalNodes: cloneNodes(chain),
        finalHeadId: headId,
      },
    ];
    for (let i = 0; i < chain.length; i++) {
      const node = chain[i];
      steps.push({
        line: 3,
        title: `Prüfe Knoten ${node.addr} (wert = ${node.wert})`,
        description:
          node.wert === val
            ? `Treffer! curr->wert (${node.wert}) == ${val}. Zeiger ${node.addr} wird zurückgegeben.`
            : `${node.wert} != ${val} → weiter zum nächsten Knoten.`,
        bannerType: node.wert === val ? 'success' : 'info',
        nodes: chain.map((n) => ({
          ...n,
          status: n.id === node.id && n.wert === val ? 'found' : 'normal',
        })),
        headId,
        currId: node.id,
        prevId: null,
        neuId: null,
        finalNodes: cloneNodes(chain),
        finalHeadId: headId,
      });
      if (node.wert === val) return steps;
      steps.push({
        line: 4,
        title: 'curr = curr->next;',
        description: node.nextId
          ? `curr wandert weiter zu ${chain[i + 1].addr}.`
          : 'curr->next ist NULL — Listenende erreicht.',
        bannerType: 'info',
        nodes: cloneNodes(chain),
        headId,
        currId: node.nextId,
        prevId: null,
        neuId: null,
        finalNodes: cloneNodes(chain),
        finalHeadId: headId,
      });
    }
    steps.push({
      line: 6,
      title: `Wert ${val} nicht gefunden`,
      description: 'while (curr != NULL) endet, Rückgabe NULL.',
      bannerType: 'warning',
      nodes: cloneNodes(chain),
      headId,
      currId: null,
      prevId: null,
      neuId: null,
      finalNodes: cloneNodes(chain),
      finalHeadId: headId,
    });
    return steps;
  }

  if (op === 'push-front') {
    const neuNode: HeapNode = {
      id: newId,
      addr: newAddr,
      wert: val,
      nextId: null,
      status: 'new',
    };
    const linkedNeu: HeapNode = { ...neuNode, nextId: headId };
    const finalChain = [linkedNeu, ...cloneNodes(chain)];
    return [
      {
        line: 2,
        title: `Neuen Knoten ${newAddr} auf dem Heap allokiert`,
        description: `malloc(sizeof(Node)) liefert ${newAddr}, neu->wert = ${val}. Noch nicht eingehängt.`,
        bannerType: 'info',
        nodes: [...cloneNodes(chain), neuNode],
        headId,
        currId: null,
        prevId: null,
        neuId: newId,
        finalNodes: finalChain,
        finalHeadId: newId,
      },
      {
        line: 3,
        title: 'neu->next = *head;',
        description: `neu->next zeigt jetzt auf den bisherigen Listenkopf (${
          headId ? chain[0].addr : 'NULL'
        }).`,
        bannerType: 'info',
        nodes: [linkedNeu, ...cloneNodes(chain)],
        headId,
        currId: null,
        prevId: null,
        neuId: newId,
        finalNodes: finalChain,
        finalHeadId: newId,
      },
      {
        line: 4,
        title: '*head = neu; — Vorne eingefügt!',
        description: `*head wird auf ${newAddr} aktualisiert. Keine Knoten gingen verloren.`,
        bannerType: 'success',
        nodes: finalChain,
        headId: newId,
        currId: null,
        prevId: null,
        neuId: newId,
        finalNodes: finalChain,
        finalHeadId: newId,
      },
    ];
  }

  if (op === 'insert-sorted') {
    const neuNode: HeapNode = {
      id: newId,
      addr: newAddr,
      wert: val,
      nextId: null,
      status: 'new',
    };
    const steps: ListStep[] = [
      {
        line: 1,
        title: `Knoten ${newAddr} (wert=${val}) allokiert`,
        description: `Neuer Knoten für sortiertes Einfügen (Aufgabe 8.1) auf dem Heap angelegt.`,
        bannerType: 'info',
        nodes: [...cloneNodes(chain), neuNode],
        headId,
        currId: null,
        prevId: null,
        neuId: newId,
        finalNodes: cloneNodes(chain),
        finalHeadId: headId,
      },
      {
        line: 2,
        title: 'prev = NULL; curr = head;',
        description: `Wir starten mit dem Zwei-Zeiger-Lauf: prev = NULL, curr = ${
          headId ? chain[0].addr : 'NULL'
        }.`,
        bannerType: 'info',
        nodes: [...cloneNodes(chain), neuNode],
        headId,
        currId: headId,
        prevId: null,
        neuId: newId,
        finalNodes: cloneNodes(chain),
        finalHeadId: headId,
      },
    ];

    let prevIdx = -1;
    let currIdx = 0;
    while (currIdx < chain.length && chain[currIdx].wert < val) {
      const c = chain[currIdx];
      steps.push({
        line: 4,
        title: `curr->wert (${c.wert}) < ${val} → weiter`,
        description: `prev rückt auf ${c.addr} vor, curr rückt auf ${
          currIdx + 1 < chain.length ? chain[currIdx + 1].addr : 'NULL'
        } vor.`,
        bannerType: 'info',
        nodes: [...cloneNodes(chain), neuNode],
        headId,
        currId: currIdx + 1 < chain.length ? chain[currIdx + 1].id : null,
        prevId: c.id,
        neuId: newId,
        finalNodes: cloneNodes(chain),
        finalHeadId: headId,
      });
      prevIdx = currIdx;
      currIdx++;
    }

    const targetCurrId = currIdx < chain.length ? chain[currIdx].id : null;
    const prevNode = prevIdx >= 0 ? chain[prevIdx] : null;
    const linkedNeu: HeapNode = { ...neuNode, nextId: targetCurrId };

    // Build final ordered list
    const finalList: HeapNode[] = [];
    for (let i = 0; i < chain.length; i++) {
      if (i === currIdx) finalList.push(linkedNeu);
      const copy = { ...chain[i], status: 'normal' as const };
      if (prevNode && copy.id === prevNode.id) copy.nextId = newId;
      finalList.push(copy);
    }
    if (currIdx === chain.length) finalList.push(linkedNeu);
    const finalHead = prevNode === null ? newId : headId;

    steps.push({
      line: 6,
      title: 'neu->next = curr;',
      description: `neu->next wird auf curr (${
        targetCurrId ? chain[currIdx].addr : 'NULL'
      }) gesetzt, bevor prev->next umgehängt wird.`,
      bannerType: 'info',
      nodes: [...cloneNodes(chain), linkedNeu],
      headId,
      currId: targetCurrId,
      prevId: prevNode ? prevNode.id : null,
      neuId: newId,
      finalNodes: finalList,
      finalHeadId: finalHead,
    });

    if (prevNode === null) {
      steps.push({
        line: 7,
        title: 'prev == NULL → neuer Listenkopf!',
        description: `${val} ist kleiner/gleich dem bisherigen Kopf (oder Liste war leer). return neu (${newAddr}).`,
        bannerType: 'success',
        nodes: finalList,
        headId: newId,
        currId: targetCurrId,
        prevId: null,
        neuId: newId,
        finalNodes: finalList,
        finalHeadId: newId,
      });
    } else {
      steps.push({
        line: 8,
        title: 'prev->next = neu; — Sortiert eingehängt!',
        description: `prev (${prevNode.addr}) zeigt nun auf ${newAddr}, und ${newAddr} zeigt auf ${
          targetCurrId ? chain[currIdx].addr : 'NULL'
        }.`,
        bannerType: 'success',
        nodes: finalList,
        headId: finalHead,
        currId: targetCurrId,
        prevId: prevNode.id,
        neuId: newId,
        finalNodes: finalList,
        finalHeadId: finalHead,
      });
    }

    // Back-patch finalNodes on earlier steps
    return steps.map((s) => ({ ...s, finalNodes: finalList, finalHeadId: finalHead }));
  }

  // remove
  const steps: ListStep[] = [
    {
      line: 1,
      title: `Entfernen von ${val} gestartet`,
      description: `prev = NULL, curr = head (${headId ? chain[0].addr : 'NULL'}).`,
      bannerType: 'info',
      nodes: cloneNodes(chain),
      headId,
      currId: headId,
      prevId: null,
      neuId: null,
      finalNodes: cloneNodes(chain),
      finalHeadId: headId,
    },
  ];

  let prevIdx = -1;
  let currIdx = 0;
  while (currIdx < chain.length && chain[currIdx].wert !== val) {
    const c = chain[currIdx];
    steps.push({
      line: 3,
      title: `curr->wert (${c.wert}) != ${val}`,
      description: `prev = ${c.addr}, curr = ${
        currIdx + 1 < chain.length ? chain[currIdx + 1].addr : 'NULL'
      }.`,
      bannerType: 'info',
      nodes: cloneNodes(chain),
      headId,
      currId: currIdx + 1 < chain.length ? chain[currIdx + 1].id : null,
      prevId: c.id,
      neuId: null,
      finalNodes: cloneNodes(chain),
      finalHeadId: headId,
    });
    prevIdx = currIdx;
    currIdx++;
  }

  if (currIdx >= chain.length) {
    steps.push({
      line: 5,
      title: `Knoten ${val} nicht vorhanden`,
      description: 'curr == NULL — Liste bleibt unverändert.',
      bannerType: 'warning',
      nodes: cloneNodes(chain),
      headId,
      currId: null,
      prevId: prevIdx >= 0 ? chain[prevIdx].id : null,
      neuId: null,
      finalNodes: cloneNodes(chain),
      finalHeadId: headId,
    });
    return steps;
  }

  const target = chain[currIdx];
  const afterId = target.nextId;
  const prevNode = prevIdx >= 0 ? chain[prevIdx] : null;
  const finalList = cloneNodes(chain)
    .filter((n) => n.id !== target.id)
    .map((n) => (prevNode && n.id === prevNode.id ? { ...n, nextId: afterId } : n));
  const finalHead = prevNode === null ? afterId : headId;

  const relinkNodes = cloneNodes(chain).map((n) => {
    if (n.id === target.id) return { ...n, status: 'freed' as const };
    if (prevNode && n.id === prevNode.id) return { ...n, nextId: afterId };
    return n;
  });

  steps.push({
    line: prevNode === null ? 6 : 7,
    title:
      prevNode === null
        ? 'Anfangsknoten aushängen: head = curr->next;'
        : `Knoten überbrücken: prev->next = curr->next;`,
    description:
      prevNode === null
        ? `head springt über ${target.addr} direkt auf ${afterId ? chain[currIdx + 1].addr : 'NULL'}.`
        : `${prevNode.addr}->next zeigt jetzt direkt auf ${
            afterId ? chain[currIdx + 1].addr : 'NULL'
          }.`,
    bannerType: 'warning',
    nodes: relinkNodes,
    headId: finalHead,
    currId: target.id,
    prevId: prevNode ? prevNode.id : null,
    neuId: null,
    finalNodes: finalList,
    finalHeadId: finalHead,
  });

  steps.push({
    line: 8,
    title: `free(curr); (${target.addr}) freigegeben`,
    description: `Speicher von ${target.addr} (wert=${target.wert}) sauber mit free() freigegeben — kein Memory Leak!`,
    bannerType: 'success',
    nodes: finalList,
    headId: finalHead,
    currId: null,
    prevId: prevNode ? prevNode.id : null,
    neuId: null,
    finalNodes: finalList,
    finalHeadId: finalHead,
  });

  return steps.map((s) => ({ ...s, finalNodes: finalList, finalHeadId: finalHead }));
}

// ---------- WRONG ORDER TRAP ----------
interface TrapStep {
  line: number;
  title: string;
  description: string;
  status: 'info' | 'success' | 'danger';
  headTarget: 'old' | 'neu';
  neuNext: 'null' | 'old' | 'self';
  leaked: boolean;
  selfLoop: boolean;
}

const TRAP_CORRECT_CODE = [
  'Node* neu = malloc(sizeof(Node));',
  'neu->wert = 5;',
  'neu->next = head;  // 1. Zuerst Restliste sichern!',
  'head = neu;        // 2. Erst dann head umsetzen',
];

const TRAP_WRONG_CODE = [
  'Node* neu = malloc(sizeof(Node));',
  'neu->wert = 5;',
  'head = neu;        // FEHLER: Alter head geht verloren!',
  'neu->next = head;  // FATAL: neu->next zeigt auf neu!',
];

const TRAP_CORRECT_STEPS: TrapStep[] = [
  {
    line: 2,
    title: 'Neuer Knoten neu (wert=5) allokiert',
    description: 'head zeigt auf 0x600010 (10 -> 20 -> 30). neu liegt bei 0x600090.',
    status: 'info',
    headTarget: 'old',
    neuNext: 'null',
    leaked: false,
    selfLoop: false,
  },
  {
    line: 3,
    title: 'neu->next = head; (Restliste gesichert!)',
    description: 'neu->next speichert 0x600010. Beide Zeiger (head und neu->next) kennen noch den Rest der Liste.',
    status: 'info',
    headTarget: 'old',
    neuNext: 'old',
    leaked: false,
    selfLoop: false,
  },
  {
    line: 4,
    title: 'head = neu; — Sauber vorne eingehängt!',
    description: 'head zeigt jetzt auf 0x600090 (5) → 0x600010 (10) → 20 → 30 → NULL.',
    status: 'success',
    headTarget: 'neu',
    neuNext: 'old',
    leaked: false,
    selfLoop: false,
  },
];

const TRAP_WRONG_STEPS: TrapStep[] = [
  {
    line: 2,
    title: 'Neuer Knoten neu (wert=5) allokiert',
    description: 'head zeigt noch auf 0x600010 (10 -> 20 -> 30). neu liegt bei 0x600090.',
    status: 'info',
    headTarget: 'old',
    neuNext: 'null',
    leaked: false,
    selfLoop: false,
  },
  {
    line: 3,
    title: 'head = neu; — Restliste abgetrennt (Memory Leak!)',
    description:
      'Der Zeiger auf 0x600010 wurde überschrieben, ohne ihn vorher zu sichern! Die Knoten 10, 20, 30 sind für immer verloren.',
    status: 'danger',
    headTarget: 'neu',
    neuNext: 'null',
    leaked: true,
    selfLoop: false,
  },
  {
    line: 4,
    title: 'neu->next = head; — Selbstreferenz & Endlosschleife!',
    description:
      'Weil head bereits auf neu (0x600090) zeigt, setzt neu->next = head den Zeiger auf sich selbst! Jede while (curr != NULL)-Schleife hängt endlos.',
    status: 'danger',
    headTarget: 'neu',
    neuNext: 'self',
    leaked: true,
    selfLoop: true,
  },
];

export const LinkedListLab: React.FC<LabProps> = ({ initialTab, compact }) => {
  const validTab = (t?: string): TabId =>
    t === 'wrong-order' ? 'wrong-order' : 'operations';

  const [activeTab, setActiveTab] = useState<TabId>(validTab(initialTab));

  useEffect(() => {
    if (initialTab) setActiveTab(validTab(initialTab));
  }, [initialTab]);

  // Tab 1: Operations
  const [nodes, setNodes] = useState<HeapNode[]>(INITIAL_LIST.nodes);
  const [headId, setHeadId] = useState<string | null>(INITIAL_LIST.headId);
  const [allocSeq, setAllocSeq] = useState(1);
  const [inputVal, setInputVal] = useState<string>('18');

  const [activeOp, setActiveOp] = useState<OpKind | null>(null);
  const [opSteps, setOpSteps] = useState<ListStep[]>([]);
  const [opStepIdx, setOpStepIdx] = useState(0);

  const currentStep = activeOp ? opSteps[opStepIdx] : null;
  const displayedHeadId = currentStep ? currentStep.headId : headId;
  const displayedNodes = currentStep ? currentStep.nodes : nodes;

  const orderedNodes = useMemo(
    () => getOrderedChain(displayedNodes, displayedHeadId),
    [displayedNodes, displayedHeadId]
  );

  // Also capture unlinked nodes (like freshly allocated `neu` or `freed` node during stepping)
  const floatingNodes = useMemo(() => {
    const inChain = new Set(orderedNodes.map((n) => n.id));
    return displayedNodes.filter((n) => !inChain.has(n.id));
  }, [displayedNodes, orderedNodes]);

  const startOperation = (op: OpKind) => {
    const parsed = Number.parseInt(inputVal, 10);
    const safeVal = Number.isNaN(parsed) ? 18 : parsed;
    const steps = buildOperationSteps(op, safeVal, nodes, headId, allocSeq);
    setActiveOp(op);
    setOpSteps(steps);
    setOpStepIdx(0);
  };

  const commitOperation = () => {
    if (opSteps.length === 0) return;
    const last = opSteps[opSteps.length - 1];
    setNodes(last.finalNodes);
    setHeadId(last.finalHeadId);
    setAllocSeq((s) => s + 1);
    setActiveOp(null);
    setOpSteps([]);
    setOpStepIdx(0);
  };

  const handleStepForward = () => {
    if (opStepIdx < opSteps.length - 1) {
      setOpStepIdx((i) => i + 1);
    } else {
      commitOperation();
    }
  };

  const handleResetList = () => {
    setNodes(INITIAL_LIST.nodes);
    setHeadId(INITIAL_LIST.headId);
    setAllocSeq(1);
    setActiveOp(null);
    setOpSteps([]);
    setOpStepIdx(0);
  };

  // Tab 2: Wrong order
  const [trapMode, setTrapMode] = useState<'wrong' | 'correct'>('wrong');
  const [trapStepIdx, setTrapStepIdx] = useState(0);

  const trapSteps = trapMode === 'wrong' ? TRAP_WRONG_STEPS : TRAP_CORRECT_STEPS;
  const trapCode = trapMode === 'wrong' ? TRAP_WRONG_CODE : TRAP_CORRECT_CODE;
  const currentTrap = trapSteps[trapStepIdx];

  return (
    <div className="lab-shell">
      <div className="lab-header">
        <div className="lab-title-group">
          <div className="lab-title">
            <GitBranch size={18} style={{ color: 'var(--accent)' }} />
            <span>Labor 7: Einfach verkettete Listen &amp; Zeiger-Reihenfolge</span>
          </div>
          {!compact && (
            <div className="lab-subtitle">
              Heap-Knoten, prev/curr-Muster aus Aufgabe 8.1 und die Klausurfalle beim Vorne-Einfügen
            </div>
          )}
        </div>
        <span className="badge badge-accent">Kapitel 7</span>
      </div>

      <div className="lab-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'operations'}
          className={`lab-tab ${activeTab === 'operations' ? 'active' : ''}`}
          onClick={() => setActiveTab('operations')}
        >
          Listen-Operationen &amp; Aufgabe 8.1
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'wrong-order'}
          className={`lab-tab ${activeTab === 'wrong-order' ? 'active' : ''}`}
          onClick={() => setActiveTab('wrong-order')}
        >
          Klausurfalle: Falsche Reihenfolge
        </button>
      </div>

      <div className="lab-body">
        {activeTab === 'operations' && (
          <>
            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
                <div className="lab-controls">
                  <label htmlFor="ll-val" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                    Wert:
                  </label>
                  <input
                    id="ll-val"
                    type="number"
                    className="input"
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    disabled={activeOp !== null}
                    style={{ width: '90px', padding: '0.35rem 0.55rem' }}
                  />
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={activeOp !== null}
                    onClick={() => startOperation('search')}
                  >
                    <Search size={14} /> Suchen
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={activeOp !== null}
                    onClick={() => startOperation('push-front')}
                  >
                    <Plus size={14} /> Vorne einfügen
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={activeOp !== null}
                    onClick={() => startOperation('insert-sorted')}
                  >
                    <Plus size={14} /> Sortiert einfügen (8.1)
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={activeOp !== null}
                    onClick={() => startOperation('remove')}
                  >
                    <Trash2 size={14} /> Entfernen
                  </button>
                </div>

                <button type="button" className="btn btn-sm" onClick={handleResetList}>
                  <RotateCcw size={14} /> Liste zurücksetzen
                </button>
              </div>

              {activeOp && currentStep && (
                <div
                  className="lab-controls"
                  style={{
                    justifyContent: 'space-between',
                    paddingTop: '0.5rem',
                    borderTop: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="lab-controls">
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={opStepIdx === 0}
                      onClick={() => setOpStepIdx((i) => Math.max(0, i - 1))}
                    >
                      <SkipBack size={14} /> Zurück
                    </button>
                    <span className="badge badge-accent">
                      Schritt {opStepIdx + 1} / {opSteps.length}
                    </span>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={handleStepForward}
                    >
                      {opStepIdx < opSteps.length - 1 ? (
                        <>
                          Vor <SkipForward size={14} />
                        </>
                      ) : (
                        <>
                          Übernehmen <CheckCircle2 size={14} />
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      onClick={commitOperation}
                    >
                      <Play size={14} /> Alles ausführen
                    </button>
                  </div>
                </div>
              )}
            </div>

            {currentStep && (
              <div className={`lab-status-banner ${currentStep.bannerType}`}>
                <strong>{currentStep.title}:</strong> {currentStep.description}
              </div>
            )}

            {/* Heap Nodes + SVG Arrows */}
            <div className="lab-panel" style={{ overflowX: 'auto' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>
                Heap-Speicher &amp; Zeigerverkettung
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  minHeight: '115px',
                  padding: '0.5rem 0.25rem',
                }}
              >
                {/* head pointer box */}
                <div
                  style={{
                    padding: '0.45rem 0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '2px solid var(--accent)',
                    background: 'var(--accent-soft)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                    textAlign: 'center',
                    flexShrink: 0,
                  }}
                >
                  <div style={{ fontWeight: 700, color: 'var(--accent)' }}>head</div>
                  <div style={{ fontSize: '0.72rem' }}>
                    {orderedNodes.length > 0 ? orderedNodes[0].addr : 'NULL'}
                  </div>
                </div>

                {/* Arrow from head */}
                <svg width="36" height="24" viewBox="0 0 36 24" style={{ flexShrink: 0 }}>
                  <line
                    x1="2"
                    y1="12"
                    x2="28"
                    y2="12"
                    stroke="var(--accent)"
                    strokeWidth="2"
                  />
                  <polygon points="26,7 35,12 26,17" fill="var(--accent)" />
                </svg>

                {orderedNodes.map((node) => {
                  const isCurr = currentStep?.currId === node.id;
                  const isPrev = currentStep?.prevId === node.id;
                  const isNeu = currentStep?.neuId === node.id;
                  const isFreed = node.status === 'freed';
                  const isFound = node.status === 'found';

                  const borderColor = isFreed
                    ? 'var(--danger)'
                    : isFound
                      ? 'var(--success)'
                      : isNeu
                        ? 'var(--purple)'
                        : isCurr
                          ? 'var(--accent)'
                          : isPrev
                            ? 'var(--warning)'
                            : 'var(--border-strong)';

                  const targetNode = orderedNodes.find((n) => n.id === node.nextId);
                  const nextAddrLabel = targetNode ? targetNode.addr : 'NULL';

                  return (
                    <React.Fragment key={node.id}>
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '0.25rem',
                          flexShrink: 0,
                        }}
                      >
                        <div style={{ display: 'flex', gap: '0.25rem', minHeight: '20px' }}>
                          {isPrev && <span className="badge badge-warning">prev</span>}
                          {isCurr && <span className="badge badge-accent">curr</span>}
                          {isNeu && <span className="badge badge-purple">neu</span>}
                          {isFreed && <span className="badge badge-danger">free()</span>}
                        </div>

                        <div
                          style={{
                            border: `2px solid ${borderColor}`,
                            borderRadius: 'var(--radius-md)',
                            background: isFreed
                              ? 'var(--danger-soft)'
                              : isFound
                                ? 'var(--success-soft)'
                                : 'var(--bg-surface)',
                            opacity: isFreed ? 0.65 : 1,
                            minWidth: '126px',
                            overflow: 'hidden',
                            fontFamily: 'var(--font-mono)',
                          }}
                        >
                          <div
                            style={{
                              fontSize: '0.68rem',
                              padding: '0.18rem 0.5rem',
                              background: 'var(--bg-subtle)',
                              borderBottom: '1px solid var(--border-subtle)',
                              color: 'var(--text-tertiary)',
                              textAlign: 'center',
                            }}
                          >
                            {node.addr}
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                            <div
                              style={{
                                padding: '0.45rem 0.5rem',
                                borderRight: '1px solid var(--border-subtle)',
                                textAlign: 'center',
                              }}
                            >
                              <div style={{ fontSize: '0.64rem', color: 'var(--text-tertiary)' }}>
                                wert
                              </div>
                              <div style={{ fontSize: '1rem', fontWeight: 700 }}>{node.wert}</div>
                            </div>
                            <div style={{ padding: '0.45rem 0.4rem', textAlign: 'center' }}>
                              <div style={{ fontSize: '0.64rem', color: 'var(--text-tertiary)' }}>
                                next
                              </div>
                              <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--accent)' }}>
                                {nextAddrLabel}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <svg width="36" height="24" viewBox="0 0 36 24" style={{ flexShrink: 0, marginTop: '22px' }}>
                        <line
                          x1="2"
                          y1="12"
                          x2="28"
                          y2="12"
                          stroke="var(--text-secondary)"
                          strokeWidth="2"
                        />
                        <polygon points="26,7 35,12 26,17" fill="var(--text-secondary)" />
                      </svg>
                    </React.Fragment>
                  );
                })}

                <div
                  style={{
                    padding: '0.35rem 0.6rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px dashed var(--border-strong)',
                    background: 'var(--bg-subtle)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    color: 'var(--text-secondary)',
                    marginTop: '22px',
                    flexShrink: 0,
                  }}
                >
                  NULL
                </div>
              </div>

              {/* Floating (not yet linked) newly allocated node */}
              {floatingNodes.length > 0 && (
                <div
                  style={{
                    marginTop: '0.75rem',
                    paddingTop: '0.75rem',
                    borderTop: '1px dashed var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <span className="badge badge-purple">Noch nicht in Liste eingehängt:</span>
                  {floatingNodes.map((fn) => (
                    <div
                      key={fn.id}
                      style={{
                        border: '2px solid var(--purple)',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--purple-soft)',
                        padding: '0.35rem 0.65rem',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.8rem',
                      }}
                    >
                      <strong>neu</strong> ({fn.addr}) → wert: <strong>{fn.wert}</strong> | next:{' '}
                      {fn.nextId
                        ? displayedNodes.find((n) => n.id === fn.nextId)?.addr ?? 'NULL'
                        : 'NULL'}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {activeOp && currentStep && (
              <div className="lab-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="code-block-header">
                  <span className="code-block-title">
                    <Code2 size={14} />
                    {OP_CODE[activeOp].title}
                  </span>
                  <span className="code-lang-pill">C99</span>
                </div>
                <pre className="code-pre" style={{ margin: 0, padding: '0.65rem 0' }}>
                  {OP_CODE[activeOp].lines.map((lineText, idx) => {
                    const lineNo = idx + 1;
                    return (
                      <div
                        key={lineNo}
                        className={`code-line ${lineNo === currentStep.line ? 'highlighted' : ''}`}
                      >
                        <span className="code-line-num">{lineNo}</span>
                        <span className="code-line-content">{lineText}</span>
                      </div>
                    );
                  })}
                </pre>
              </div>
            )}
          </>
        )}

        {activeTab === 'wrong-order' && (
          <>
            <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
              <div className="pill-row">
                <button
                  type="button"
                  className={`filter-pill ${trapMode === 'wrong' ? 'active' : ''}`}
                  onClick={() => {
                    setTrapMode('wrong');
                    setTrapStepIdx(0);
                  }}
                >
                  Falsch: head = neu; neu-&gt;next = head;
                </button>
                <button
                  type="button"
                  className={`filter-pill ${trapMode === 'correct' ? 'active' : ''}`}
                  onClick={() => {
                    setTrapMode('correct');
                    setTrapStepIdx(0);
                  }}
                >
                  Richtig: neu-&gt;next = head; head = neu;
                </button>
              </div>

              <div className="lab-controls">
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={trapStepIdx === 0}
                  onClick={() => setTrapStepIdx((i) => Math.max(0, i - 1))}
                >
                  <SkipBack size={14} /> Zurück
                </button>
                <span className="badge">
                  Schritt {trapStepIdx + 1} / {trapSteps.length}
                </span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={trapStepIdx >= trapSteps.length - 1}
                  onClick={() => setTrapStepIdx((i) => Math.min(trapSteps.length - 1, i + 1))}
                >
                  Vor <SkipForward size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setTrapStepIdx(0)}
                >
                  <RotateCcw size={14} /> Reset
                </button>
              </div>
            </div>

            <div className={`lab-status-banner ${currentTrap.status}`}>
              <strong>{currentTrap.title}:</strong> {currentTrap.description}
            </div>

            <div className="lab-grid-2">
              <div className="lab-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="code-block-header">
                  <span className="code-block-title">
                    <Code2 size={14} />
                    {trapMode === 'wrong' ? 'klausurfalle.c' : 'korrekt.c'}
                  </span>
                  <span className="code-lang-pill">C99</span>
                </div>
                <pre className="code-pre" style={{ margin: 0, padding: '0.75rem 0' }}>
                  {trapCode.map((lineText, idx) => {
                    const lineNo = idx + 1;
                    return (
                      <div
                        key={lineNo}
                        className={`code-line ${lineNo === currentTrap.line ? 'highlighted' : ''}`}
                      >
                        <span className="code-line-num">{lineNo}</span>
                        <span className="code-line-content">{lineText}</span>
                      </div>
                    );
                  })}
                </pre>
              </div>

              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <strong>Speicherzustand</strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
                  <div
                    style={{
                      padding: '0.4rem 0.65rem',
                      borderRadius: 'var(--radius-sm)',
                      border: '2px solid var(--accent)',
                      background: 'var(--accent-soft)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.8rem',
                    }}
                  >
                    <strong>head</strong> = {currentTrap.headTarget === 'neu' ? '0x600090 (neu)' : '0x600010'}
                  </div>

                  <div
                    style={{
                      padding: '0.45rem 0.7rem',
                      borderRadius: 'var(--radius-md)',
                      border: `2px solid ${currentTrap.selfLoop ? 'var(--danger)' : 'var(--purple)'}`,
                      background: currentTrap.selfLoop ? 'var(--danger-soft)' : 'var(--purple-soft)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.8rem',
                    }}
                  >
                    <div>
                      <strong>neu</strong> (0x600090) | wert = <strong>5</strong>
                    </div>
                    <div style={{ fontSize: '0.74rem', marginTop: '0.2rem' }}>
                      next ={' '}
                      <strong>
                        {currentTrap.neuNext === 'self'
                          ? '0x600090 (SELBST! ↺)'
                          : currentTrap.neuNext === 'old'
                            ? '0x600010'
                            : 'NULL'}
                      </strong>
                    </div>
                  </div>
                </div>

                {currentTrap.selfLoop && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.55rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--danger-soft)',
                      border: '1px solid var(--danger-border)',
                      color: 'var(--danger)',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                    }}
                  >
                    <AlertTriangle size={16} />
                    <span>
                      Endlosschleife: neu (0x600090) → neu (0x600090) → neu (0x600090) → …
                    </span>
                  </div>
                )}

                <div
                  style={{
                    padding: '0.65rem 0.75rem',
                    borderRadius: 'var(--radius-md)',
                    border: `1.5px dashed ${
                      currentTrap.leaked ? 'var(--danger)' : 'var(--border-strong)'
                    }`,
                    background: currentTrap.leaked ? 'var(--danger-soft)' : 'var(--bg-subtle)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      marginBottom: '0.3rem',
                      color: currentTrap.leaked ? 'var(--danger)' : 'var(--text-secondary)',
                    }}
                  >
                    {currentTrap.leaked
                      ? 'ABGETRENNT / MEMORY LEAK (kein Zeiger zeigt mehr auf 0x600010!):'
                      : 'Bestehende Liste (ab 0x600010):'}
                  </div>
                  [0x600010: 10] → [0x600030: 25] → [0x600050: 40] → NULL
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
