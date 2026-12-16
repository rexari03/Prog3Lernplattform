import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen, FlaskConical } from 'lucide-react';
import { LabId } from '../types/course';
import { LAB_COMPONENTS, LAB_METADATA, getLabMeta } from '../labs';
import { getChapterById } from '../data';

interface LabsHubPageProps {
  labId?: LabId;
  onNavigate: (path: string) => void;
}

export const LabsHubPage: React.FC<LabsHubPageProps> = ({ labId, onNavigate }) => {
  if (labId) {
    const meta = getLabMeta(labId);
    const LabComponent = LAB_COMPONENTS[labId];
    const chapter = meta ? getChapterById(meta.chapterId) : undefined;

    if (!meta || !LabComponent) {
      return (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
          <h2>Labor nicht gefunden</h2>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('/labore')}>
            <ArrowLeft size={15} />
            <span>Alle Labore</span>
          </button>
        </div>
      );
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
        <div className="breadcrumbs">
          <button type="button" className="breadcrumb-link" onClick={() => onNavigate('/')}>
            Übersicht
          </button>
          <span>/</span>
          <button type="button" className="breadcrumb-link" onClick={() => onNavigate('/labore')}>
            Labore
          </button>
          <span>/</span>
          <span>{meta.title}</span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.85rem' }}>
          <div>
            <div className="page-eyebrow">
              <FlaskConical size={14} />
              <span>Kapitel {meta.chapterNumber} · Interaktives Labor</span>
            </div>
            <h1 className="page-title" style={{ marginTop: '0.25rem' }}>{meta.title}</h1>
            <p className="page-subtitle" style={{ marginTop: '0.35rem' }}>{meta.subtitle}</p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button type="button" className="btn btn-sm" onClick={() => onNavigate('/labore')}>
              <ArrowLeft size={14} />
              <span>Alle Labore</span>
            </button>
            {chapter && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onNavigate(`/kapitel/${chapter.id}`)}
              >
                <BookOpen size={14} />
                <span>Zu Kapitel {chapter.number}</span>
              </button>
            )}
          </div>
        </div>

        <LabComponent initialTab={meta.defaultTab} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div className="page-eyebrow">
          <FlaskConical size={14} />
          <span>Experimentier-Umgebungen</span>
        </div>
        <h1 className="page-title">{LAB_METADATA.length} Interaktive C &amp; C++ Labore</h1>
        <p className="page-subtitle">
          Visualisiere Speicheradressen, Padding-Bytes, GCC-Zwischenstufen, Zeigerarithmetik,
          Call-Stack-Frames, stdin-Puffer, verkettete Listen sowie C++ OOP-Lebenszyklus &amp; Dreier-Regel in Echtzeit.
        </p>
      </div>

      <div className="grid-2">
        {LAB_METADATA.map((lab, idx) => {
          const ch = getChapterById(lab.chapterId);
          return (
            <div
              key={lab.id}
              className="card card-interactive stagger-item"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '0.9rem',
                '--stagger-i': idx,
              } as React.CSSProperties}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="chapter-stamp" style={{ color: ch?.accentColor || 'var(--accent)' }}>
                    KAP. {String(lab.chapterNumber).padStart(2, '0')}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                    {lab.id}
                  </span>
                </div>
                <h2 style={{ fontSize: '1.12rem' }}>{lab.title}</h2>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{lab.subtitle}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.25rem' }}>
                  {lab.topics.map((t) => (
                    <span key={t} className="badge">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => onNavigate(`/labore/${lab.id}`)}
                >
                  <span>Labor starten</span>
                  <ArrowRight size={14} className="motion-arrow" />
                </button>
                {ch && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onNavigate(`/kapitel/${ch.id}`)}
                  >
                    <span>Kapitel {ch.number}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
