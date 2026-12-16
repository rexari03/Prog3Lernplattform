import React, { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  FlaskConical,
  Link2,
} from 'lucide-react';
import { getAdjacentLessons, getChapterById, getLessonById } from '../data';
import { LAB_COMPONENTS, getLabMeta } from '../labs';
import { ProgressState } from '../hooks/useProgress';
import { LessonRenderer } from '../components/LessonRenderer';
import { MiniQuiz } from '../components/MiniQuiz';
import { RichText } from '../components/RichText';

interface LessonPageProps {
  lessonId: string;
  progress: ProgressState;
  onToggleComplete: (lessonId: string) => void;
  onRecordQuizAnswer: (questionId: string, selectedIndex: number, isCorrect: boolean) => void;
  onSetLastVisited: (lessonId: string) => void;
  onNavigate: (path: string) => void;
}

export const LessonPage: React.FC<LessonPageProps> = ({
  lessonId,
  progress,
  onToggleComplete,
  onRecordQuizAnswer,
  onSetLastVisited,
  onNavigate,
}) => {
  const lesson = getLessonById(lessonId);

  useEffect(() => {
    if (lesson) {
      onSetLastVisited(lesson.id);
    }
  }, [lesson, onSetLastVisited]);

  if (!lesson) {
    return (
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
        <h2>Lektion nicht gefunden</h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Die Lektion <code className="inline-code">{lessonId}</code> wurde nicht gefunden.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => onNavigate('/')}>
          <ArrowLeft size={16} />
          <span>Zurück zur Übersicht</span>
        </button>
      </div>
    );
  }

  const chapter = getChapterById(lesson.chapterId);
  const { prev, next } = getAdjacentLessons(lesson.id);
  const isComplete = progress.completedLessons.includes(lesson.id);

  // Check if lesson sections already contain an embedded lab block matching lesson.labId
  const hasInlineLab = lesson.sections.some((sec) =>
    sec.blocks.some((b) => b.type === 'lab' && (!lesson.labId || b.labId === lesson.labId))
  );
  const attachedLabMeta = lesson.labId && !hasInlineLab ? getLabMeta(lesson.labId) : undefined;
  const AttachedLabComponent = lesson.labId && !hasInlineLab ? LAB_COMPONENTS[lesson.labId] : undefined;

  const relatedLessons = lesson.relatedLessonIds
    .map((id) => getLessonById(id))
    .filter((l): l is NonNullable<typeof l> => Boolean(l));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Header & Meta */}
      <div>
        <div className="breadcrumbs">
          <button type="button" className="breadcrumb-link" onClick={() => onNavigate('/')}>
            Übersicht
          </button>
          <span>/</span>
          {chapter && (
            <>
              <button
                type="button"
                className="breadcrumb-link"
                onClick={() => onNavigate(`/kapitel/${chapter.id}`)}
              >
                Kapitel {chapter.number}: {chapter.shortTitle}
              </button>
              <span>/</span>
            </>
          )}
          <span>{lesson.number}</span>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
            paddingBottom: '1.35rem',
            borderBottom: '1.5px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
              <span
                className="chapter-stamp"
                style={{ color: chapter?.accentColor }}
              >
                Lektion {lesson.number}
              </span>
              <span className="badge">
                <Clock size={12} />
                <span>{lesson.readingTimeMin} Min. Lesezeit</span>
              </span>
              {lesson.tags.slice(0, 3).map((tag) => (
                <span key={tag} className="badge">
                  {tag}
                </span>
              ))}
            </div>

            <button
              key={isComplete ? 'done' : 'todo'}
              type="button"
              className={`btn btn-sm ${isComplete ? 'btn-success complete-pop' : 'btn-primary'}`}
              onClick={() => onToggleComplete(lesson.id)}
            >
              <CheckCircle2 size={15} />
              <span>{isComplete ? 'Abgeschlossen' : 'Als abgeschlossen markieren'}</span>
            </button>
          </div>

          <h1 className="page-title">{lesson.title}</h1>
          <p className="page-subtitle">{lesson.subtitle}</p>
          <div
            style={{
              padding: '0.8rem 1rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.93rem',
              maxWidth: '68ch',
            }}
          >
            <strong>Kurzfassung: </strong>
            <RichText text={lesson.summary} />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <LessonRenderer sections={lesson.sections} onNavigate={onNavigate} />

      {/* Attached Chapter/Lesson Lab if not already embedded inline */}
      {AttachedLabComponent && attachedLabMeta && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <FlaskConical size={19} style={{ color: 'var(--accent)' }} />
              <span>Interaktives Labor: {attachedLabMeta.title}</span>
            </h2>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onNavigate(`/labore/${attachedLabMeta.id}`)}
            >
              <span>Vollansicht öffnen</span>
            </button>
          </div>
          <AttachedLabComponent initialTab={attachedLabMeta.defaultTab} compact />
        </section>
      )}

      {/* Key Takeaways */}
      {lesson.keyTakeaways.length > 0 && (
        <section className="callout callout-tip">
          <div className="callout-header">
            <BookmarkCheck size={19} style={{ color: 'var(--success)' }} />
            <span>Key Takeaways</span>
            <span className="callout-tag">Merksätze</span>
          </div>
          <ul className="lesson-list">
            {lesson.keyTakeaways.map((item, idx) => (
              <li key={idx}>
                <RichText text={item} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Mini Quiz */}
      <MiniQuiz
        questions={lesson.quiz}
        quizAnswers={progress.quizAnswers}
        onRecordAnswer={onRecordQuizAnswer}
      />

      {/* Related Lessons */}
      {relatedLessons.length > 0 && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Link2 size={18} style={{ color: 'var(--accent)' }} />
            <h2 style={{ fontSize: '1.08rem' }}>Verwandte Lektionen</h2>
          </div>
          <div className="grid-2">
            {relatedLessons.map((rel) => (
              <button
                key={rel.id}
                type="button"
                className="card card-interactive"
                style={{ textAlign: 'left', padding: '0.85rem 1rem' }}
                onClick={() => onNavigate(`/lektion/${rel.id}`)}
              >
                <div style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>
                  {rel.number}
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem', marginTop: '0.15rem' }}>{rel.title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                  {rel.subtitle}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Prev / Next + Complete Footer */}
      <div
        className="card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <div>
          {prev ? (
            <button type="button" className="btn" onClick={() => onNavigate(`/lektion/${prev.id}`)}>
              <ArrowLeft size={15} />
              <span>
                {prev.number} {prev.title}
              </span>
            </button>
          ) : (
            <span />
          )}
        </div>

        <button
          type="button"
          className={`btn ${isComplete ? 'btn-success' : ''}`}
          onClick={() => onToggleComplete(lesson.id)}
        >
          <CheckCircle2 size={16} />
          <span>{isComplete ? 'Lektion abgeschlossen' : 'Als abgeschlossen markieren'}</span>
        </button>

        <div>
          {next ? (
            <button type="button" className="btn btn-primary" onClick={() => onNavigate(`/lektion/${next.id}`)}>
              <span>
                {next.number} {next.title}
              </span>
              <ArrowRight size={15} />
            </button>
          ) : (
            <span />
          )}
        </div>
      </div>
    </div>
  );
};
