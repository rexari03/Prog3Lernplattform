import React from 'react';
import { ArrowRight, CheckCircle2, Circle, Compass } from 'lucide-react';
import { getLessonById, learningPaths } from '../data';
import { ProgressState } from '../hooks/useProgress';
import { RichText } from '../components/RichText';

interface LearningPathsPageProps {
  progress: ProgressState;
  onNavigate: (path: string) => void;
}

export const LearningPathsPage: React.FC<LearningPathsPageProps> = ({ progress, onNavigate }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div className="page-eyebrow">
          <Compass size={14} />
          <span>Themenübergreifende Routen</span>
        </div>
        <h1 className="page-title">{learningPaths.length} Kuratierte Lernpfade durch Prog3</h1>
        <p className="page-subtitle">
          Verbinde Konzepte über Kapitelgrenzen hinweg — z. B. vom Stack-Frame über Zeiger bis zu
          dynamischen Listen oder vom C-Code direkt zu C++20.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {learningPaths.map((path, pIdx) => {
          const steps = path.lessonIds
            .map((id) => ({ id, lesson: getLessonById(id) }))
            .filter((s) => Boolean(s.lesson));

          const doneCount = steps.filter((s) => progress.completedLessons.includes(s.id)).length;
          const pct = steps.length > 0 ? Math.round((doneCount / steps.length) * 100) : 0;
          const nextLesson =
            steps.find((s) => !progress.completedLessons.includes(s.id))?.lesson || steps[0]?.lesson;

          return (
            <section
              key={path.id}
              className="card"
              style={{
                borderLeft: `4px solid ${path.accentColor}`,
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', maxWidth: '65ch' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="badge" style={{ borderColor: path.accentColor, color: path.accentColor }}>
                      Lernpfad {pIdx + 1}
                    </span>
                    <span style={{ fontSize: '0.82rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                      {doneCount}/{steps.length} Schritte ({pct}%)
                    </span>
                  </div>
                  <h2 style={{ fontSize: '1.2rem' }}>{path.title}</h2>
                  <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>{path.description}</p>
                </div>

                {nextLesson && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onNavigate(`/lektion/${nextLesson.id}`)}
                  >
                    <span>{doneCount > 0 && doneCount < steps.length ? 'Fortsetzen' : 'Pfad starten'}</span>
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${pct}%`, backgroundColor: path.accentColor }}
                />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
                  gap: '0.6rem',
                }}
              >
                {steps.map(({ id, lesson }, idx) => {
                  if (!lesson) return null;
                  const done = progress.completedLessons.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      className="card card-interactive"
                      style={{
                        padding: '0.75rem 0.9rem',
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '0.55rem',
                      }}
                      onClick={() => onNavigate(`/lektion/${lesson.id}`)}
                    >
                      {done ? (
                        <CheckCircle2 size={17} style={{ color: 'var(--success)', flexShrink: 0, marginTop: '2px' }} />
                      ) : (
                        <Circle size={17} style={{ color: 'var(--text-tertiary)', flexShrink: 0, marginTop: '2px' }} />
                      )}
                      <div>
                        <div style={{ fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                          Schritt {idx + 1} · {lesson.number}
                        </div>
                        <div style={{ fontWeight: 600, fontSize: '0.88rem', lineHeight: 1.35 }}>
                          {lesson.title}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="lab-status-banner info" style={{ fontSize: '0.86rem' }}>
                <strong>Roter Faden: </strong>
                <RichText text={path.connectionNote} />
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
