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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <div className="breadcrumbs">
          <button type="button" className="breadcrumb-link" onClick={() => onNavigate('/')}>
            Übersicht
          </button>
          <span>/</span>
          <span>Kapitel {chapter.number}</span>
        </div>

        <div className="page-header" style={{ marginBottom: 0 }}>
          <div className="page-eyebrow" style={{ color: chapter.accentColor }}>
            <span>Kapitel {chapter.number}</span>
            {chapter.lectureRef && <span>· {chapter.lectureRef}</span>}
          </div>
          <h1 className="page-title">{chapter.title}</h1>
          <p className="page-subtitle">{chapter.subtitle}</p>
        </div>
      </div>

      {/* Progress & Linked Lab */}
      <div className="grid-2">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
            <Target size={18} style={{ color: chapter.accentColor }} />
            <span>Lernziele</span>
          </div>
          <ul className="lesson-list">
            {chapter.learningGoals.map((goal, idx) => (
              <li key={idx}>{goal}</li>
            ))}
          </ul>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700 }}>Kapitel-Fortschritt</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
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
              background: 'var(--bg-subtle)',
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
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Lessons List */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <h2 style={{ fontSize: '1.15rem' }}>Lektionen ({chapter.lessons.length})</h2>
        {chapter.lessons.map((lesson) => {
          const isDone = progress.completedLessons.includes(lesson.id);
          const quizCorrect = lesson.quiz.filter((q) => progress.quizAnswers[q.id]?.isCorrect).length;

          return (
            <button
              key={lesson.id}
              type="button"
              className="card card-interactive"
              style={{
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
              }}
              onClick={() => onNavigate(`/lektion/${lesson.id}`)}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem', minWidth: 0 }}>
                {isDone ? (
                  <CheckCircle2 size={21} style={{ color: 'var(--success)', flexShrink: 0, marginTop: '2px' }} />
                ) : (
                  <Circle size={21} style={{ color: 'var(--text-tertiary)', flexShrink: 0, marginTop: '2px' }} />
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', minWidth: 0 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="badge" style={{ fontFamily: 'var(--font-mono)' }}>
                      {lesson.number}
                    </span>
                    <strong style={{ fontSize: '1.02rem' }}>{lesson.title}</strong>
                  </div>
                  <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {lesson.subtitle}
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.2rem' }}>
                    <span className="badge">
                      <Clock size={12} />
                      <span>{lesson.readingTimeMin} Min.</span>
                    </span>
                    <span className="badge">
                      Quiz: {quizCorrect}/{lesson.quiz.length}
                    </span>
                    {lesson.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="badge">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <ArrowRight size={18} style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />
            </button>
          );
        })}
      </section>
    </div>
  );
};
