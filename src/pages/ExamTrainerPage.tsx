import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FlipHorizontal,
  GraduationCap,
  Layers,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { allFlashcards, allQuizQuestions, chapters } from '../data';
import { QuizQuestion } from '../types/course';
import { ProgressState } from '../hooks/useProgress';
import { RichText } from '../components/RichText';
import { CodeBlock } from '../components/CodeBlock';

interface ExamTrainerPageProps {
  progress: ProgressState;
  onRecordQuizAnswer: (questionId: string, selectedIndex: number, isCorrect: boolean) => void;
  onSetFlashcardBox: (cardId: string, box: number) => void;
}

export const ExamTrainerPage: React.FC<ExamTrainerPageProps> = ({
  progress,
  onRecordQuizAnswer,
  onSetFlashcardBox,
}) => {
  const [activeTab, setActiveTab] = useState<'quiz' | 'flashcards'>('quiz');

  // Quiz Trainer State
  const [selectedChapter, setSelectedChapter] = useState<string>('all');
  const [selectedDiff, setSelectedDiff] = useState<string>('all');
  const [questionLimit, setQuestionLimit] = useState<number>(10);
  const [sessionQuestions, setSessionQuestions] = useState<QuizQuestion[] | null>(null);
  const [sessionIndex, setSessionIndex] = useState(0);
  const [sessionAnswers, setSessionAnswers] = useState<Record<string, number>>({});

  // Flashcards State
  const [cardChapterFilter, setCardChapterFilter] = useState<string>('all');
  const [boxFilter, setBoxFilter] = useState<number | 'all'>('all');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const matchingQuestions = useMemo(() => {
    return allQuizQuestions.filter((q) => {
      if (selectedChapter !== 'all' && q.chapterId !== selectedChapter) return false;
      if (selectedDiff !== 'all' && q.difficulty !== selectedDiff) return false;
      return true;
    });
  }, [selectedChapter, selectedDiff]);

  const startSession = () => {
    const pool = [...matchingQuestions];
    // Deterministic-friendly shuffle
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const chosen = questionLimit === 0 ? pool : pool.slice(0, questionLimit);
    setSessionQuestions(chosen);
    setSessionIndex(0);
    setSessionAnswers({});
  };

  // Flashcards filtered
  const filteredCards = useMemo(() => {
    return allFlashcards.filter((card) => {
      if (cardChapterFilter !== 'all' && card.chapterId !== cardChapterFilter) return false;
      const box = progress.flashcardBoxes[card.id] || 1;
      if (boxFilter !== 'all' && box !== boxFilter) return false;
      return true;
    });
  }, [cardChapterFilter, boxFilter, progress.flashcardBoxes]);

  const safeCardIndex = filteredCards.length > 0 ? cardIndex % filteredCards.length : 0;
  const currentCard = filteredCards[safeCardIndex];

  const boxCounts = useMemo(() => {
    const counts = { 1: 0, 2: 0, 3: 0 };
    allFlashcards.forEach((c) => {
      const b = (progress.flashcardBoxes[c.id] || 1) as 1 | 2 | 3;
      counts[b] = (counts[b] || 0) + 1;
    });
    return counts;
  }, [progress.flashcardBoxes]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div className="page-eyebrow">
          <GraduationCap size={14} />
          <span>Prüfungsvorbereitung</span>
        </div>
        <h1 className="page-title">Klausur-Trainer &amp; Leitner-Karten</h1>
        <p className="page-subtitle">
          Trainiere gezielt Klausurfragen aus allen {chapters.length} Kapiteln oder wiederhole Kernkonzepte mit dem
          3-Box-Leitner-Karteikartensystem.
        </p>
      </div>

      <div className="tab-bar">
        <button
          type="button"
          className={`tab-btn${activeTab === 'quiz' ? ' active' : ''}`}
          onClick={() => setActiveTab('quiz')}
        >
          Klausur-Quiz-Trainer ({allQuizQuestions.length} Fragen)
        </button>
        <button
          type="button"
          className={`tab-btn${activeTab === 'flashcards' ? ' active' : ''}`}
          onClick={() => setActiveTab('flashcards')}
        >
          Leitner-Flashcards ({allFlashcards.length} Karten)
        </button>
      </div>

      {activeTab === 'quiz' && (
        <>
          {!sessionQuestions ? (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <h2 style={{ fontSize: '1.15rem' }}>Session konfigurieren</h2>

              <div>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.45rem' }}>
                  Kapitel wählen
                </div>
                <div className="pill-row">
                  <button
                    type="button"
                    className={`filter-pill${selectedChapter === 'all' ? ' active' : ''}`}
                    onClick={() => setSelectedChapter('all')}
                  >
                    Alle Kapitel
                  </button>
                  {chapters.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      className={`filter-pill${selectedChapter === ch.id ? ' active' : ''}`}
                      onClick={() => setSelectedChapter(ch.id)}
                    >
                      Kap. {ch.number}: {ch.shortTitle}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.45rem' }}>
                  Schwierigkeit
                </div>
                <div className="pill-row">
                  {[
                    { id: 'all', label: 'Gemischt' },
                    { id: 'basis', label: 'Basis' },
                    { id: 'klausur', label: 'Klausur-Niveau' },
                    { id: 'vertiefung', label: 'Vertiefung' },
                  ].map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      className={`filter-pill${selectedDiff === d.id ? ' active' : ''}`}
                      onClick={() => setSelectedDiff(d.id)}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.45rem' }}>
                  Anzahl Fragen ({matchingQuestions.length} verfügbar)
                </div>
                <div className="pill-row">
                  {[5, 10, 20, 0].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      className={`filter-pill${questionLimit === cnt ? ' active' : ''}`}
                      onClick={() => setQuestionLimit(cnt)}
                    >
                      {cnt === 0 ? `Alle (${matchingQuestions.length})` : `${cnt} Fragen`}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={matchingQuestions.length === 0}
                  onClick={startSession}
                >
                  <Play size={16} />
                  <span>Trainings-Session starten</span>
                </button>
              </div>
            </div>
          ) : (
            (() => {
              const isFinished = sessionIndex >= sessionQuestions.length;
              const correctInSession = sessionQuestions.filter(
                (q) => sessionAnswers[q.id] === q.correctIndex
              ).length;

              if (isFinished) {
                const pct =
                  sessionQuestions.length > 0
                    ? Math.round((correctInSession / sessionQuestions.length) * 100)
                    : 0;
                return (
                  <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <h2>Session abgeschlossen!</h2>
                    <p style={{ fontSize: '1.05rem' }}>
                      Ergebnis:{' '}
                      <strong style={{ fontFamily: 'var(--font-mono)' }}>
                        {correctInSession} / {sessionQuestions.length} ({pct}%)
                      </strong>
                    </p>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%`, background: 'var(--success)' }} />
                    </div>
                    <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                      <button type="button" className="btn btn-primary" onClick={startSession}>
                        <RotateCcw size={15} />
                        <span>Neue Runde starten</span>
                      </button>
                      <button type="button" className="btn" onClick={() => setSessionQuestions(null)}>
                        <span>Konfiguration ändern</span>
                      </button>
                    </div>
                  </div>
                );
              }

              const q = sessionQuestions[sessionIndex];
              const chosen = sessionAnswers[q.id];
              const hasAnswered = chosen !== undefined;

              return (
                <div className="quiz-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <span className="badge badge-accent" style={{ fontFamily: 'var(--font-mono)' }}>
                      Frage {sessionIndex + 1} / {sessionQuestions.length}
                    </span>
                    <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                      <span className="badge">Richtig: {correctInSession}</span>
                      <button type="button" className="btn btn-sm" onClick={() => setSessionQuestions(null)}>
                        Beenden
                      </button>
                    </div>
                  </div>

                  <div style={{ fontWeight: 600, fontSize: '1.02rem' }}>
                    <RichText text={q.question} />
                  </div>

                  {q.code && <CodeBlock language={q.language || 'c'} code={q.code} title="Code-Beispiel" />}

                  <div className="quiz-options">
                    {q.options.map((opt, optIdx) => {
                      let cls = 'quiz-option';
                      if (hasAnswered) {
                        if (optIdx === q.correctIndex) cls += ' correct';
                        else if (optIdx === chosen && chosen !== q.correctIndex) cls += ' wrong';
                      }
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          className={cls}
                          disabled={hasAnswered}
                          onClick={() => {
                            setSessionAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                            onRecordQuizAnswer(q.id, optIdx, optIdx === q.correctIndex);
                          }}
                        >
                          <span className="quiz-option-key">{String.fromCharCode(65 + optIdx)}</span>
                          <span style={{ flex: 1 }}>
                            <RichText text={opt} />
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {hasAnswered && (
                    <div
                      className={`lab-status-banner ${chosen === q.correctIndex ? 'success' : 'danger'}`}
                      style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}
                    >
                      {chosen === q.correctIndex ? (
                        <CheckCircle2 size={18} style={{ color: 'var(--success)', flexShrink: 0, marginTop: '2px' }} />
                      ) : (
                        <XCircle size={18} style={{ color: 'var(--danger)', flexShrink: 0, marginTop: '2px' }} />
                      )}
                      <div>
                        <strong style={{ display: 'block', marginBottom: '0.2rem' }}>
                          {chosen === q.correctIndex ? 'Korrekt!' : 'Falsch — Erklärung:'}
                        </strong>
                        <RichText text={q.explanation} />
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={!hasAnswered}
                      onClick={() => setSessionIndex((idx) => idx + 1)}
                    >
                      {sessionIndex + 1 >= sessionQuestions.length ? 'Auswertung anzeigen' : 'Nächste Frage'}
                    </button>
                  </div>
                </div>
              );
            })()
          )}
        </>
      )}

      {activeTab === 'flashcards' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div className="grid-3">
            <div className="card" style={{ padding: '0.85rem 1rem' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Box 1 (Neu / Schwierig)</div>
              <div style={{ fontSize: '1.35rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--danger)' }}>
                {boxCounts[1]} Karten
              </div>
            </div>
            <div className="card" style={{ padding: '0.85rem 1rem' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Box 2 (Wiederholen)</div>
              <div style={{ fontSize: '1.35rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--warning)' }}>
                {boxCounts[2]} Karten
              </div>
            </div>
            <div className="card" style={{ padding: '0.85rem 1rem' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Box 3 (Sicher beherrscht)</div>
              <div style={{ fontSize: '1.35rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--success)' }}>
                {boxCounts[3]} Karten
              </div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div className="pill-row">
              <button
                type="button"
                className={`filter-pill${boxFilter === 'all' ? ' active' : ''}`}
                onClick={() => {
                  setBoxFilter('all');
                  setCardIndex(0);
                  setFlipped(false);
                }}
              >
                Alle Boxen
              </button>
              {[1, 2, 3].map((b) => (
                <button
                  key={b}
                  type="button"
                  className={`filter-pill${boxFilter === b ? ' active' : ''}`}
                  onClick={() => {
                    setBoxFilter(b);
                    setCardIndex(0);
                    setFlipped(false);
                  }}
                >
                  Nur Box {b}
                </button>
              ))}
            </div>

            <div className="pill-row">
              <button
                type="button"
                className={`filter-pill${cardChapterFilter === 'all' ? ' active' : ''}`}
                onClick={() => {
                  setCardChapterFilter('all');
                  setCardIndex(0);
                  setFlipped(false);
                }}
              >
                Alle Kapitel
              </button>
              {chapters.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  className={`filter-pill${cardChapterFilter === ch.id ? ' active' : ''}`}
                  onClick={() => {
                    setCardChapterFilter(ch.id);
                    setCardIndex(0);
                    setFlipped(false);
                  }}
                >
                  Kap. {ch.number}
                </button>
              ))}
            </div>
          </div>

          {!currentCard ? (
            <div className="card" style={{ color: 'var(--text-secondary)' }}>
              Keine Flashcards in dieser Auswahl. Wähle eine andere Box oder Kapitel.
            </div>
          ) : (
            <div key={currentCard.id} className="flashcard-box card-swap-enter">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                  <span className="badge badge-accent">
                    <Layers size={12} />
                    <span>Karte {safeCardIndex + 1} / {filteredCards.length}</span>
                  </span>
                  <span className="badge">{currentCard.tag}</span>
                  <span className="badge">Box {progress.flashcardBoxes[currentCard.id] || 1}</span>
                </div>
                <button type="button" className="btn btn-sm" onClick={() => setFlipped((f) => !f)}>
                  <FlipHorizontal size={14} />
                  <span>{flipped ? 'Vorderseite' : 'Antwort aufdecken'}</span>
                </button>
              </div>

              <div style={{ padding: '0.75rem 0', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                <div style={{ fontSize: '1.12rem', fontWeight: 700, lineHeight: 1.45 }}>
                  <RichText text={currentCard.front} />
                </div>
                {currentCard.code && (
                  <CodeBlock language="c" code={currentCard.code} title="Code" />
                )}

                {flipped && (
                  <div
                    className="reveal-soft"
                    style={{
                      marginTop: '0.4rem',
                      padding: '0.95rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--accent-border)',
                      lineHeight: 1.6,
                    }}
                  >
                    <RichText text={currentCard.back} />
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      setFlipped(false);
                      setCardIndex((i) => (i - 1 + filteredCards.length) % filteredCards.length);
                    }}
                  >
                    Vorherige
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      setFlipped(false);
                      setCardIndex((i) => (i + 1) % filteredCards.length);
                    }}
                  >
                    Nächste
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      onSetFlashcardBox(currentCard.id, 1);
                      setFlipped(false);
                      setCardIndex((i) => (i + 1) % filteredCards.length);
                    }}
                  >
                    Nochmal (→ Box 1)
                  </button>
                  <button
                    type="button"
                    className="btn btn-success btn-sm"
                    onClick={() => {
                      const curBox = progress.flashcardBoxes[currentCard.id] || 1;
                      onSetFlashcardBox(currentCard.id, Math.min(3, curBox + 1));
                      setFlipped(false);
                      setCardIndex((i) => (i + 1) % filteredCards.length);
                    }}
                  >
                    Gewusst (→ Box {Math.min(3, (progress.flashcardBoxes[currentCard.id] || 1) + 1)})
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
