import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ClipboardList, FlaskConical, Library, Search, X } from 'lucide-react';
import { allExercises, allGlossaryEntries, allLessons, chapters } from '../data';
import { LAB_METADATA } from '../labs';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

interface SearchResult {
  id: string;
  kind: 'Lektion' | 'Kapitel' | 'Labor' | 'Übung' | 'Glossar';
  title: string;
  subtitle: string;
  path: string;
  score: number;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    const list: SearchResult[] = [];

    if (!q) {
      // Quick suggestions when query is empty
      chapters.slice(0, 4).forEach((ch) => {
        list.push({
          id: `ch-${ch.id}`,
          kind: 'Kapitel',
          title: `Kapitel ${ch.number}: ${ch.title}`,
          subtitle: ch.subtitle,
          path: `/kapitel/${ch.id}`,
          score: 10,
        });
      });
      LAB_METADATA.slice(0, 4).forEach((lab) => {
        list.push({
          id: `lab-${lab.id}`,
          kind: 'Labor',
          title: lab.title,
          subtitle: lab.subtitle,
          path: `/labore/${lab.id}`,
          score: 8,
        });
      });
      return list;
    }

    chapters.forEach((ch) => {
      const hay = `${ch.number} ${ch.title} ${ch.shortTitle} ${ch.subtitle}`.toLowerCase();
      if (hay.includes(q)) {
        list.push({
          id: `ch-${ch.id}`,
          kind: 'Kapitel',
          title: `Kapitel ${ch.number}: ${ch.title}`,
          subtitle: ch.subtitle,
          path: `/kapitel/${ch.id}`,
          score: ch.title.toLowerCase().includes(q) ? 100 : 60,
        });
      }
    });

    allLessons.forEach((l) => {
      const titleLower = l.title.toLowerCase();
      const tagsLower = l.tags.join(' ').toLowerCase();
      const summaryLower = l.summary.toLowerCase();
      if (titleLower.includes(q) || l.subtitle.toLowerCase().includes(q) || tagsLower.includes(q) || summaryLower.includes(q)) {
        list.push({
          id: `les-${l.id}`,
          kind: 'Lektion',
          title: `${l.number} ${l.title}`,
          subtitle: l.subtitle,
          path: `/lektion/${l.id}`,
          score: titleLower.includes(q) ? 95 : tagsLower.includes(q) ? 75 : 50,
        });
      }
    });

    LAB_METADATA.forEach((lab) => {
      const hay = `${lab.title} ${lab.subtitle} ${lab.topics.join(' ')}`.toLowerCase();
      if (hay.includes(q)) {
        list.push({
          id: `lab-${lab.id}`,
          kind: 'Labor',
          title: lab.title,
          subtitle: lab.subtitle,
          path: `/labore/${lab.id}`,
          score: lab.title.toLowerCase().includes(q) ? 90 : 65,
        });
      }
    });

    allExercises.forEach((ex) => {
      const hay = `${ex.sheetTitle} ${ex.taskNumber} ${ex.title} ${ex.prompt}`.toLowerCase();
      if (hay.includes(q)) {
        list.push({
          id: `ex-${ex.id}`,
          kind: 'Übung',
          title: `${ex.sheetTitle} — ${ex.taskNumber}: ${ex.title}`,
          subtitle: ex.prompt.slice(0, 90),
          path: '/uebungen',
          score: ex.title.toLowerCase().includes(q) ? 80 : 45,
        });
      }
    });

    allGlossaryEntries.forEach((g) => {
      const hay = `${g.term} ${g.category} ${g.shortDef}`.toLowerCase();
      if (hay.includes(q)) {
        list.push({
          id: `gl-${g.id}`,
          kind: 'Glossar',
          title: g.term,
          subtitle: `${g.category}: ${g.shortDef.slice(0, 90)}`,
          path: '/glossar',
          score: g.term.toLowerCase().includes(q) ? 85 : 40,
        });
      }
    });

    return list.sort((a, b) => b.score - a.score).slice(0, 18);
  }, [query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const handleSelect = (res: SearchResult) => {
    onNavigate(res.path);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, Math.max(0, results.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(0, prev - 1));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      handleSelect(results[selectedIndex]);
    }
  };

  const renderIcon = (kind: SearchResult['kind']) => {
    switch (kind) {
      case 'Labor':
        return <FlaskConical size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />;
      case 'Übung':
        return <ClipboardList size={16} style={{ color: 'var(--warning)', flexShrink: 0 }} />;
      case 'Glossar':
        return <Library size={16} style={{ color: 'var(--purple)', flexShrink: 0 }} />;
      default:
        return <BookOpen size={16} style={{ color: 'var(--success)', flexShrink: 0 }} />;
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Globale Suche"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="search-modal" onKeyDown={handleKeyDown}>
        <div className="search-modal-input-row">
          <Search size={18} style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            className="search-modal-input"
            placeholder="Suche nach Lektionen, Begriffen, Zeigern, Laboren, Übungen..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Suche schließen">
            <X size={16} />
          </button>
        </div>

        <div className="search-results">
          {results.length === 0 ? (
            <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              Keine Treffer für „{query}“. Versuche Begriffe wie <code className="inline-code">malloc</code>,{' '}
              <code className="inline-code">struct</code>, <code className="inline-code">scanf</code> oder{' '}
              <code className="inline-code">Makefile</code>.
            </div>
          ) : (
            results.map((res, idx) => (
              <button
                key={res.id}
                type="button"
                className="search-result-item"
                style={
                  idx === selectedIndex
                    ? { background: 'var(--bg-subtle)', borderColor: 'var(--accent-border)' }
                    : undefined
                }
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={() => handleSelect(res)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', minWidth: 0 }}>
                  {renderIcon(res.kind)}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {res.title}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {res.subtitle}
                    </div>
                  </div>
                </div>
                <span className="badge" style={{ flexShrink: 0 }}>
                  {res.kind}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
