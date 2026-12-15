import React, { useMemo, useState } from 'react';
import { Bug, CheckCircle2, ClipboardList, Eye, EyeOff, Lightbulb } from 'lucide-react';
import { allExercises, chapters } from '../data';
import { ExerciseItem } from '../types/course';
import { ProgressState } from '../hooks/useProgress';
import { RichText } from '../components/RichText';
import { CodeBlock } from '../components/CodeBlock';

interface ExercisesPageProps {
  progress: ProgressState;
  onToggleExerciseComplete: (exerciseId: string) => void;
}

const DIFFICULTY_BADGE: Record<ExerciseItem['difficulty'], { label: string; cls: string }> = {
  basis: { label: 'Basis', cls: 'badge-accent' },
  klausur: { label: 'Klausur-Niveau', cls: 'badge-warning' },
  vertiefung: { label: 'Vertiefung', cls: 'badge-purple' },
};

export const ExercisesPage: React.FC<ExercisesPageProps> = ({
  progress,
  onToggleExerciseComplete,
}) => {
  const [chapterFilter, setChapterFilter] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [bugHuntOnly, setBugHuntOnly] = useState(false);

  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [bugHuntDrafts, setBugHuntDrafts] = useState<Record<string, string>>({});

  const filteredExercises = useMemo(() => {
    return allExercises.filter((ex) => {
      if (chapterFilter !== 'all' && ex.chapterId !== chapterFilter) return false;
      if (difficultyFilter !== 'all' && ex.difficulty !== difficultyFilter) return false;
      if (bugHuntOnly && !ex.buggyCode) return false;
      return true;
    });
  }, [chapterFilter, difficultyFilter, bugHuntOnly]);

  const availableChapters = useMemo(() => {
    const ids = new Set(allExercises.map((e) => e.chapterId));
    return chapters.filter((c) => ids.has(c.id));
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div className="page-eyebrow">
          <ClipboardList size={14} />
          <span>Praxis &amp; Fehlersuche</span>
        </div>
        <h1 className="page-title">Übungsaufgaben &amp; Bug-Hunt</h1>
        <p className="page-subtitle">
          Alle Aufgaben aus Übung 3, Übung 5, Aufgabe 8.1 sowie Vorlesung 10 (Aufgabe 10.1 &amp; Bug-Hunts)
          — mit gestuften Hinweisen, Bug-Hunt-Modus und kommentierter Musterlösung.
        </p>
      </div>

      {/* Filters */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="pill-row">
            <button
              type="button"
              className={`filter-pill${chapterFilter === 'all' ? ' active' : ''}`}
              onClick={() => setChapterFilter('all')}
            >
              Alle Kapitel ({allExercises.length})
            </button>
            {availableChapters.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className={`filter-pill${chapterFilter === ch.id ? ' active' : ''}`}
                onClick={() => setChapterFilter(ch.id)}
              >
                Kap. {ch.number}: {ch.shortTitle}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`filter-pill${bugHuntOnly ? ' active' : ''}`}
            onClick={() => setBugHuntOnly((v) => !v)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <Bug size={14} />
            <span>Nur Bug-Hunt</span>
          </button>
        </div>

        <div className="pill-row">
          {(['all', 'basis', 'klausur', 'vertiefung'] as const).map((diff) => (
            <button
              key={diff}
              type="button"
              className={`filter-pill${difficultyFilter === diff ? ' active' : ''}`}
              onClick={() => setDifficultyFilter(diff)}
            >
              {diff === 'all' ? 'Alle Schwierigkeiten' : DIFFICULTY_BADGE[diff].label}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {filteredExercises.length === 0 ? (
          <div className="card" style={{ color: 'var(--text-secondary)' }}>
            Keine Übungsaufgaben für diese Filterkombination gefunden.
          </div>
        ) : (
          filteredExercises.map((ex) => {
            const isDone = progress.completedExercises.includes(ex.id);
            const hintCount = revealedHints[ex.id] || 0;
            const showSolution = Boolean(revealedSolutions[ex.id]);
            const diff = DIFFICULTY_BADGE[ex.difficulty];
            const draft = bugHuntDrafts[ex.id] ?? ex.buggyCode ?? '';

            return (
              <article key={ex.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
                      <span className="badge">{ex.sheetTitle}</span>
                      <span className="badge" style={{ fontFamily: 'var(--font-mono)' }}>
                        {ex.taskNumber}
                      </span>
                      <span className={`badge ${diff.cls}`}>{diff.label}</span>
                      {ex.buggyCode && (
                        <span className="badge badge-danger">
                          <Bug size={12} />
                          <span>Bug-Hunt</span>
                        </span>
                      )}
                    </div>
                    <h2 style={{ fontSize: '1.18rem' }}>{ex.title}</h2>
                  </div>

                  <button
                    type="button"
                    className={`btn btn-sm ${isDone ? 'btn-success' : ''}`}
                    onClick={() => onToggleExerciseComplete(ex.id)}
                  >
                    <CheckCircle2 size={15} />
                    <span>{isDone ? 'Gelöst' : 'Als gelöst markieren'}</span>
                  </button>
                </div>

                <p className="lesson-paragraph">
                  <RichText text={ex.prompt} />
                </p>

                {ex.starterCode && (
                  <CodeBlock
                    language={ex.solutionLanguage || 'c'}
                    code={ex.starterCode}
                    title="Ausgangscode / Vorgabe"
                  />
                )}

                {ex.buggyCode && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.65rem',
                      padding: '1rem',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--danger-soft)',
                      border: '1px solid var(--danger-border)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
                        <Bug size={17} style={{ color: 'var(--danger)' }} />
                        <span>Bug-Hunt-Modus: Finde &amp; korrigiere die Fehler im Originalcode</span>
                      </div>
                      {draft !== ex.buggyCode && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            setBugHuntDrafts((prev) => ({ ...prev, [ex.id]: ex.buggyCode || '' }))
                          }
                        >
                          Zurücksetzen
                        </button>
                      )}
                    </div>
                    <CodeBlock
                      language={ex.solutionLanguage || 'c'}
                      code={ex.buggyCode}
                      title="Fehlerhafter Originalcode (zum Analysieren)"
                    />
                    <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                      Dein Reparatur-Entwurf (optional zum Ausprobieren vor der Musterlösung):
                    </label>
                    <textarea
                      value={draft}
                      onChange={(e) =>
                        setBugHuntDrafts((prev) => ({ ...prev, [ex.id]: e.target.value }))
                      }
                      rows={8}
                      style={{
                        width: '100%',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.82rem',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-strong)',
                        background: 'var(--code-bg)',
                        color: 'var(--code-text)',
                        resize: 'vertical',
                      }}
                    />
                  </div>
                )}

                {/* Stepwise Hints */}
                {ex.hints.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                      {hintCount < ex.hints.length && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            setRevealedHints((prev) => ({
                              ...prev,
                              [ex.id]: (prev[ex.id] || 0) + 1,
                            }))
                          }
                        >
                          <Lightbulb size={14} />
                          <span>
                            Hinweis {hintCount + 1}/{ex.hints.length} anzeigen
                          </span>
                        </button>
                      )}
                      {ex.solutionCode && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            setRevealedSolutions((prev) => ({
                              ...prev,
                              [ex.id]: !prev[ex.id],
                            }))
                          }
                        >
                          {showSolution ? <EyeOff size={14} /> : <Eye size={14} />}
                          <span>{showSolution ? 'Musterlösung verbergen' : 'Musterlösung zeigen'}</span>
                        </button>
                      )}
                    </div>

                    {hintCount > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                        {ex.hints.slice(0, hintCount).map((hint, idx) => (
                          <div key={idx} className="lab-status-banner warning">
                            <strong>Hinweis {idx + 1}: </strong>
                            <RichText text={hint} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {!ex.hints.length && ex.solutionCode && (
                  <div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        setRevealedSolutions((prev) => ({
                          ...prev,
                          [ex.id]: !prev[ex.id],
                        }))
                      }
                    >
                      {showSolution ? <EyeOff size={14} /> : <Eye size={14} />}
                      <span>{showSolution ? 'Musterlösung verbergen' : 'Musterlösung zeigen'}</span>
                    </button>
                  </div>
                )}

                {showSolution && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    {ex.solutionCode && (
                      <CodeBlock
                        language={ex.solutionLanguage || 'c'}
                        code={ex.solutionCode}
                        title="Bereinigte Musterlösung"
                      />
                    )}
                    {ex.explanationPoints.length > 0 && (
                      <div className="lesson-list-box">
                        <div className="lesson-list-title">Wichtige Lösungspunkte</div>
                        <ul className="lesson-list">
                          {ex.explanationPoints.map((pt, i) => (
                            <li key={i}>
                              <RichText text={pt} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
