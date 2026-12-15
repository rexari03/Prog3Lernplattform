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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Hero / Progress Card */}
      <section
        className="card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1.2rem',
          background:
            'linear-gradient(135deg, var(--bg-surface) 0%, var(--bg-subtle) 100%)',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
          <div style={{ maxWidth: '64ch' }}>
            <div className="page-eyebrow">
              <Sparkles size={14} />
              <span>Programmieren III · C &amp; C++</span>
            </div>
            <h1 className="page-title" style={{ marginTop: '0.35rem' }}>
              Interaktive Lernplattform für systemnahe Programmierung
            </h1>
            <p className="page-subtitle" style={{ marginTop: '0.5rem' }}>
              Meistere Übersetzungspipeline, Zeigerarithmetik, Speicherlayout, Call-Stack, dynamische
              Datenstrukturen sowie den Umstieg auf C++ inklusive Klassen, Dreier-Regel, Operatoren,
              Exceptions &amp; Streams — mit {LAB_METADATA.length} Live-Laboren, Klausur-Trainer und
              Übungsaufgaben.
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

        <div className="grid-4">
          <div className="card" style={{ padding: '0.95rem' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Lektionen abgeschlossen
            </div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: '0.2rem', fontFamily: 'var(--font-mono)' }}>
              {completedCount} / {totalLessons}
            </div>
            <div className="progress-track" style={{ marginTop: '0.55rem' }}>
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          <div className="card" style={{ padding: '0.95rem' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Quizfragen gelöst
            </div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: '0.2rem', fontFamily: 'var(--font-mono)' }}>
              {correctQuizzes} / {allQuizQuestions.length}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', marginTop: '0.35rem' }}>
              {answeredQuizzes} beantwortet
            </div>
          </div>

          <div className="card" style={{ padding: '0.95rem' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Übungsaufgaben
            </div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: '0.2rem', fontFamily: 'var(--font-mono)' }}>
              {progress.completedExercises.length} / {allExercises.length}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', marginTop: '0.35rem' }}>
              inkl. Bug-Hunt-Modus
            </div>
          </div>

          <div className="card" style={{ padding: '0.95rem' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Lernkarten &amp; Labore
            </div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: '0.2rem', fontFamily: 'var(--font-mono)' }}>
              {allFlashcards.length} / {LAB_METADATA.length} Labs
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', marginTop: '0.35rem' }}>
              Leitner-Wiederholung
            </div>
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section>
        <h2 style={{ fontSize: '1.15rem', marginBottom: '0.85rem' }}>Direktzugriff</h2>
        <div className="grid-4">
          <button
            type="button"
            className="card card-interactive"
            style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}
            onClick={() => onNavigate('/labore')}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <FlaskConical size={20} style={{ color: 'var(--accent)' }} />
              <ArrowRight size={15} style={{ color: 'var(--text-tertiary)' }} />
            </div>
            <strong>{LAB_METADATA.length} Interaktive Labore</strong>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              GCC-Pipeline, Struct-Padding, Zeiger-Heap, Call-Stack, Linked List &amp; C++ OOP-Lebenszyklus
            </span>
          </button>

          <button
            type="button"
            className="card card-interactive"
            style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}
            onClick={() => onNavigate('/klausur-trainer')}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <GraduationCap size={20} style={{ color: 'var(--warning)' }} />
              <ArrowRight size={15} style={{ color: 'var(--text-tertiary)' }} />
            </div>
            <strong>Klausur-Trainer</strong>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Filterbare Quiz-Sessions &amp; {allFlashcards.length} Leitner-Flashcards
            </span>
          </button>

          <button
            type="button"
            className="card card-interactive"
            style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}
            onClick={() => onNavigate('/lernpfade')}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Compass size={20} style={{ color: 'var(--success)' }} />
              <ArrowRight size={15} style={{ color: 'var(--text-tertiary)' }} />
            </div>
            <strong>{learningPaths.length} Lernpfade</strong>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Themenübergreifende Routen durch die Vorlesung (z. B. Speicher, Zeiger, C→C++)
            </span>
          </button>

          <button
            type="button"
            className="card card-interactive"
            style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}
            onClick={() => onNavigate('/uebungen')}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <ClipboardList size={20} style={{ color: 'var(--purple)' }} />
              <ArrowRight size={15} style={{ color: 'var(--text-tertiary)' }} />
            </div>
            <strong>Übungen &amp; Spickzettel</strong>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Übungsblätter mit Stufen-Hints, Bug-Hunt &amp; Klausur-Referenztabellen
            </span>
          </button>
        </div>
      </section>

          {/* Chapter Cards */}
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h2 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Layers size={19} style={{ color: 'var(--accent)' }} />
            <span>Alle {chapters.length} Vorlesungskapitel</span>
          </h2>
          <button type="button" className="btn btn-sm" onClick={() => onNavigate('/glossar')}>
            <BookMarked size={14} />
            <span>Glossar &amp; Spickzettel</span>
          </button>
        </div>

        <div className="grid-2">
          {chapters.map((ch) => {
            const chTotal = ch.lessons.length;
            const chDone = ch.lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
            const chPct = chTotal > 0 ? Math.round((chDone / chTotal) * 100) : 0;

            return (
              <div
                key={ch.id}
                className="card card-interactive"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.9rem',
                  borderTop: `3px solid ${ch.accentColor}`,
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="badge" style={{ borderColor: ch.accentColor, color: ch.accentColor }}>
                      Kapitel {ch.number}
                    </span>
                    {chDone === chTotal && chTotal > 0 ? (
                      <span className="badge badge-success">
                        <CheckCircle2 size={13} />
                        <span>Abgeschlossen</span>
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                        {chDone}/{chTotal} Lektionen
                      </span>
                    )}
                  </div>

                  <h3 style={{ fontSize: '1.1rem' }}>{ch.title}</h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                    {ch.subtitle}
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${chPct}%`, backgroundColor: ch.accentColor }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'space-between' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onNavigate(`/kapitel/${ch.id}`)}
                    >
                      <span>Kapitel öffnen</span>
                      <ArrowRight size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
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
