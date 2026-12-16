import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Clock, FlaskConical, Target } from 'lucide-react';
import { getChapterById } from '../data';
import { ProgressState } from '../hooks/useProgress';

interface ChapterPageProps {
  chapterId: string;
  progress: ProgressState;
  onNavigate: (path: string) => void;
}

export const ChapterPage: React.FC<ChapterPageProps> = ({ chapterId, progress, onNavigate }) => {
  const chapter = getChapterById(chapterId);

  if (!chapter) {
    return (
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
        <h2>Kapitel nicht gefunden</h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Das angeforderte Kapitel (<code className="inline-code">{chapterId}</code>) existiert nicht.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => onNavigate('/')}>
          <ArrowLeft size={16} />
          <span>Zurück zur Übersicht</span>
        </button>
      </div>
    );
  }

  const doneCount = chapter.lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
  const pct = chapter.lessons.length > 0 ? Math.round((doneCount / chapter.lessons.length) * 100) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      <div>
        <div className="breadcrumbs">
          <button type="button" className="breadcrumb-link" onClick={() => onNavigate('/')}>
            Übersicht
          </button>
          <span>/</span>
          <span>Kapitel {chapter.number}</span>
        </div>

        <div className="page-header" style={{ marginBottom: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <span className="chapter-stamp" style={{ color: chapter.accentColor }}>
              KAP. {String(chapter.number).padStart(2, '0')}
            </span>
            {chapter.lectureRef && (
              <span className="page-eyebrow">{chapter.lectureRef}</span>
            )}
          </div>
          <h1 className="page-title" style={{ marginTop: '0.2rem' }}>{chapter.title}</h1>
          <p className="page-subtitle">{chapter.subtitle}</p>
        </div>
      </div>

      {/* Un-carded Learning Goals + Linked Lab Card */}
      <div className="grid-2" style={{ alignItems: 'start', gap: '1.5rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
            <Target size={18} style={{ color: chapter.accentColor }} />
            <span>Lernziele dieses Kapitels</span>
          </div>
          <ul className="lesson-list">
            {chapter.learningGoals.map((goal, idx) => (
              <li key={idx}>{goal}</li>
            ))}
          </ul>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, fontFamily: 'var(--font-display)' }}>Kapitel-Fortschritt</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.84rem' }}>
                {doneCount}/{chapter.lessons.length} ({pct}%)
              </span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${pct}%`, backgroundColor: chapter.accentColor }}
              />
            </div>
          </div>

          <div
            style={{
              padding: '0.9rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.55rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, color: 'var(--accent)' }}>
              <FlaskConical size={17} />
              <span>Kapitel-Labor: {chapter.labTitle}</span>
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              {chapter.labDescription}
            </p>
            <div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onNavigate(`/labore/${chapter.labId}`)}
              >
                <span>Labor öffnen</span>
                <ArrowRight size={14} className="motion-arrow" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Unified Syllabus List instead of 6 separate floating cards */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <h2 style={{ fontSize: '1.2rem' }}>Lektionen ({chapter.lessons.length})</h2>
        <div className="syllabus-list">
          {chapter.lessons.map((lesson) => {
            const isDone = progress.completedLessons.includes(lesson.id);
            const quizCorrect = lesson.quiz.filter((q) => progress.quizAnswers[q.id]?.isCorrect).length;

            return (
              <button
                key={lesson.id}
                type="button"
                className="syllabus-row"
                onClick={() => onNavigate(`/lektion/${lesson.id}`)}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem', minWidth: 0 }}>
                  {isDone ? (
                    <CheckCircle2 size={20} style={{ color: 'var(--success)', flexShrink: 0, marginTop: '2px' }} />
                  ) : (
                    <Circle size={20} style={{ color: 'var(--text-tertiary)', flexShrink: 0, marginTop: '2px' }} />
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.28rem', minWidth: 0 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="badge" style={{ fontFamily: 'var(--font-mono)' }}>
                        {lesson.number}
                      </span>
                      <strong style={{ fontSize: '1rem' }}>{lesson.title}</strong>
                    </div>
                    <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                      {lesson.subtitle}
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.15rem' }}>
                      <span className="badge">
                        <Clock size={12} />
                        <span>{lesson.readingTimeMin} Min.</span>
                      </span>
                      <span className="badge">
                        Quiz: {quizCorrect}/{lesson.quiz.length}
                      </span>
                    </div>
                  </div>
                </div>
                <ArrowRight size={17} className="motion-arrow" style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
