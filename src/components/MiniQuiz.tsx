import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { QuizQuestion } from '../types/course';
import { QuizAnswerRecord } from '../hooks/useProgress';
import { RichText } from './RichText';
import { CodeBlock } from './CodeBlock';

interface MiniQuizProps {
  questions: QuizQuestion[];
  quizAnswers: Record<string, QuizAnswerRecord>;
  onRecordAnswer: (questionId: string, selectedIndex: number, isCorrect: boolean) => void;
}

const DIFFICULTY_LABELS: Record<QuizQuestion['difficulty'], { label: string; cls: string }> = {
  basis: { label: 'Basis', cls: 'badge-accent' },
  klausur: { label: 'Klausur-Niveau', cls: 'badge-warning' },
  vertiefung: { label: 'Vertiefung', cls: 'badge-purple' },
};

export const MiniQuiz: React.FC<MiniQuizProps> = ({ questions, quizAnswers, onRecordAnswer }) => {
  const [localResetIds, setLocalResetIds] = useState<Record<string, boolean>>({});

  if (!questions || questions.length === 0) return null;

  const answeredCount = questions.filter((q) => quizAnswers[q.id] && !localResetIds[q.id]).length;
  const correctCount = questions.filter((q) => quizAnswers[q.id]?.isCorrect && !localResetIds[q.id]).length;

  return (
    <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <HelpCircle size={20} style={{ color: 'var(--accent)' }} />
          <div>
            <h2 style={{ fontSize: '1.15rem' }}>Verständnis-Check</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Prüfe dein Wissen direkt zu dieser Lektion ({correctCount}/{questions.length} richtig, {answeredCount}{' '}
              beantwortet).
            </p>
          </div>
        </div>
        {answeredCount > 0 && (
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              const resetMap: Record<string, boolean> = {};
              questions.forEach((q) => {
                resetMap[q.id] = true;
              });
              setLocalResetIds(resetMap);
            }}
          >
            <RotateCcw size={14} />
            <span>Neu versuchen</span>
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {questions.map((q, qIdx) => {
          const saved = localResetIds[q.id] ? undefined : quizAnswers[q.id];
          const diff = DIFFICULTY_LABELS[q.difficulty];

          return (
            <div key={q.id} className="quiz-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  Frage {qIdx + 1} von {questions.length}
                </span>
                <span className={`badge ${diff.cls}`}>{diff.label}</span>
              </div>

              <div style={{ fontWeight: 600, fontSize: '0.98rem', lineHeight: 1.5 }}>
                <RichText text={q.question} />
              </div>

              {q.code && <CodeBlock language={q.language || 'c'} code={q.code} title="Code-Snippet" />}

              <div className="quiz-options">
                {q.options.map((opt, optIdx) => {
                  const isSelected = saved?.selectedIndex === optIdx;
                  const isCorrectOpt = q.correctIndex === optIdx;
                  let cls = 'quiz-option';
                  if (saved) {
                    if (isCorrectOpt) cls += ' correct';
                    else if (isSelected && !saved.isCorrect) cls += ' wrong';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      className={cls}
                      disabled={Boolean(saved)}
                      onClick={() => {
                        setLocalResetIds((prev) => ({ ...prev, [q.id]: false }));
                        onRecordAnswer(q.id, optIdx, optIdx === q.correctIndex);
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

              {saved && (
                <div
                  className={`lab-status-banner reveal-soft ${saved.isCorrect ? 'success' : 'danger'}`}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}
                >
                  {saved.isCorrect ? (
                    <CheckCircle2 size={18} style={{ color: 'var(--success)', flexShrink: 0, marginTop: '2px' }} />
                  ) : (
                    <XCircle size={18} style={{ color: 'var(--danger)', flexShrink: 0, marginTop: '2px' }} />
                  )}
                  <div>
                    <strong style={{ display: 'block', marginBottom: '0.2rem' }}>
                      {saved.isCorrect ? 'Richtig!' : 'Nicht ganz — schau dir die Erklärung an:'}
                    </strong>
                    <RichText text={q.explanation} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
