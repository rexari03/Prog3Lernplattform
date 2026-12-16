import React from 'react';
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  ClipboardList,
  Compass,
  FlaskConical,
  GraduationCap,
  Layers,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import {
  allExercises,
  allFlashcards,
  allLessons,
  allQuizQuestions,
  chapters,
  getLessonById,
  learningPaths,
} from '../data';
import { LAB_METADATA } from '../labs';
import { ProgressState } from '../hooks/useProgress';

interface DashboardPageProps {
  progress: ProgressState;
  onNavigate: (path: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ progress, onNavigate }) => {
  const totalLessons = allLessons.length;
  const completedCount = progress.completedLessons.length;
  const progressPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const answeredQuizzes = Object.keys(progress.quizAnswers).length;
  const correctQuizzes = Object.values(progress.quizAnswers).filter((a) => a.isCorrect).length;

  const resumeLesson =
    (progress.lastVisitedLessonId ? getLessonById(progress.lastVisitedLessonId) : undefined) ||
    allLessons.find((l) => !progress.completedLessons.includes(l.id)) ||
    allLessons[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.1rem' }}>
      {/* Open Editorial Hero on Dot-Grid Canvas */}
      <section className="editorial-hero">
        <div className="editorial-hero-top">
          <div style={{ maxWidth: '62ch' }}>
            <div className="page-eyebrow">
              <Sparkles size={14} />
              <span>Programmieren III · C &amp; C++ Werkstatt</span>
            </div>
            <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
              Speicher, Zeiger &amp; OOP{' '}
              <span className="hero-highlight">
                verstehen
                <svg
                  className="hero-squiggle"
                  viewBox="0 0 180 12"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 8.5C34 2.5 64 10.5 96 5.5C128 0.5 154 9 178 4.5"
                    stroke="currentColor"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{' '}
              statt nur auswendig lernen.
            </h1>
            <p className="page-subtitle" style={{ marginTop: '0.6rem' }}>
              Alle {chapters.length} Vorlesungskapitel von der GCC-Pipeline über Zeigerarithmetik und
              verkettete Listen bis zu C++-Klassen, Dreier-Regel &amp; Streams — mit{' '}
              {LAB_METADATA.length} interaktiven Laboren und Klausur-Trainer.
            </p>
          </div>

          {resumeLesson && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate(`/lektion/${resumeLesson.id}`)}
            >
              <PlayCircle size={17} />
              <span>
                {progress.lastVisitedLessonId ? 'Weiterlernen' : 'Starten'}: {resumeLesson.number}
              </span>
            </button>
          )}
        </div>

        {/* Hairline-divided Metric Strip (no 4 nested cards) */}
        <div className="metric-strip">
          <div className="metric-cell">
            <span className="metric-label">Lektionen abgeschlossen</span>
            <span className="metric-value">
              {completedCount} / {totalLessons}
            </span>
            <div className="progress-track" style={{ marginTop: '0.35rem' }}>
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          <div className="metric-cell">
            <span className="metric-label">Quizfragen gelöst</span>
            <span className="metric-value">
              {correctQuizzes} / {allQuizQuestions.length}
            </span>
            <span className="metric-sub">{answeredQuizzes} beantwortet</span>
          </div>

          <div className="metric-cell">
            <span className="metric-label">Übungsaufgaben</span>
            <span className="metric-value">
              {progress.completedExercises.length} / {allExercises.length}
            </span>
            <span className="metric-sub">inkl. Bug-Hunt-Modus</span>
          </div>

          <div className="metric-cell">
            <span className="metric-label">Karten &amp; Labore</span>
            <span className="metric-value">
              {allFlashcards.length} / {LAB_METADATA.length} Labs
            </span>
            <span className="metric-sub">Leitner-Wiederholung</span>
          </div>
        </div>
      </section>

      {/* Compact Workshop Bar */}
      <section>
        <div className="workshop-bar">
          <button
            type="button"
            className="workshop-item stagger-item"
            style={{ '--stagger-i': 0 } as React.CSSProperties}
            onClick={() => onNavigate('/labore')}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <FlaskConical size={18} style={{ color: 'var(--accent)' }} />
              <ArrowRight size={14} className="motion-arrow" style={{ color: 'var(--text-tertiary)' }} />
            </div>
            <strong>{LAB_METADATA.length} Interaktive Labore</strong>
            <span style={{ fontSize: '0.81rem', color: 'var(--text-secondary)' }}>
              Pipeline, Padding, Zeiger, Stack, Listen &amp; C++ OOP
            </span>
          </button>

          <button
            type="button"
            className="workshop-item stagger-item"
            style={{ '--stagger-i': 1 } as React.CSSProperties}
            onClick={() => onNavigate('/klausur-trainer')}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <GraduationCap size={18} style={{ color: 'var(--playful)' }} />
              <ArrowRight size={14} className="motion-arrow" style={{ color: 'var(--text-tertiary)' }} />
            </div>
            <strong>Klausur-Trainer</strong>
            <span style={{ fontSize: '0.81rem', color: 'var(--text-secondary)' }}>
              {allQuizQuestions.length} Fragen &amp; {allFlashcards.length} Flashcards
            </span>
          </button>

          <button
            type="button"
            className="workshop-item stagger-item"
            style={{ '--stagger-i': 2 } as React.CSSProperties}
            onClick={() => onNavigate('/lernpfade')}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Compass size={18} style={{ color: 'var(--success)' }} />
              <ArrowRight size={14} className="motion-arrow" style={{ color: 'var(--text-tertiary)' }} />
            </div>
            <strong>{learningPaths.length} Lernpfade</strong>
            <span style={{ fontSize: '0.81rem', color: 'var(--text-secondary)' }}>
              Themenrouten von C-Modulen bis C++ OOP
            </span>
          </button>

          <button
            type="button"
            className="workshop-item stagger-item"
            style={{ '--stagger-i': 3 } as React.CSSProperties}
            onClick={() => onNavigate('/uebungen')}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <ClipboardList size={18} style={{ color: 'var(--info)' }} />
              <ArrowRight size={14} className="motion-arrow" style={{ color: 'var(--text-tertiary)' }} />
            </div>
            <strong>Übungen &amp; Bug-Hunt</strong>
            <span style={{ fontSize: '0.81rem', color: 'var(--text-secondary)' }}>
              Übungsblätter mit Hints &amp; Fehlersuche
            </span>
          </button>
        </div>
      </section>

      {/* Chapter Cards — clean stamps, NO side/top colored border bars, calm secondary buttons */}
      <section>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1rem',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Layers size={19} style={{ color: 'var(--accent)' }} />
            <span>Alle {chapters.length} Vorlesungskapitel</span>
          </h2>
          <button type="button" className="btn btn-sm" onClick={() => onNavigate('/glossar')}>
            <BookMarked size={14} />
            <span>Glossar &amp; Spickzettel</span>
          </button>
        </div>

        <div className="grid-2">
          {chapters.map((ch, idx) => {
            const chTotal = ch.lessons.length;
            const chDone = ch.lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
            const chPct = chTotal > 0 ? Math.round((chDone / chTotal) * 100) : 0;

            return (
              <div
                key={ch.id}
                className="card card-interactive stagger-item"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.95rem',
                  '--stagger-i': idx,
                } as React.CSSProperties}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <span className="chapter-stamp" style={{ color: ch.accentColor }}>
                      KAP. {String(ch.number).padStart(2, '0')}
                    </span>
                    {chDone === chTotal && chTotal > 0 ? (
                      <span className="badge badge-success">
                        <CheckCircle2 size={13} />
                        <span>Abgeschlossen</span>
                      </span>
                    ) : (
                      <span
                        style={{
                          fontSize: '0.78rem',
                          fontFamily: 'var(--font-mono)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {chDone}/{chTotal} Lektionen
                      </span>
                    )}
                  </div>

                  <h3 style={{ fontSize: '1.12rem', marginTop: '0.1rem' }}>{ch.title}</h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                    {ch.subtitle}
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${chPct}%`, backgroundColor: ch.accentColor }}
                    />
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onNavigate(`/kapitel/${ch.id}`)}
                    >
                      <span>Kapitel öffnen</span>
                      <ArrowRight size={14} className="motion-arrow" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => onNavigate(`/labore/${ch.labId}`)}
                    >
                      <FlaskConical size={14} />
                      <span>{ch.labTitle}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
