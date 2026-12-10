import React from 'react';
import { ArrowUpRight, FlaskConical } from 'lucide-react';
import { ContentBlock, LessonSection } from '../types/course';
import { LAB_COMPONENTS, getLabMeta } from '../labs';
import { RichText } from './RichText';
import { CodeBlock } from './CodeBlock';
import { Callout } from './Callout';

interface LessonRendererProps {
  sections: LessonSection[];
  onNavigate?: (path: string) => void;
}

const renderBlock = (
  block: ContentBlock,
  idx: number,
  onNavigate?: (path: string) => void
): React.ReactNode => {
  switch (block.type) {
    case 'paragraph':
      return (
        <p key={idx} className="lesson-paragraph">
          <RichText text={block.text} />
        </p>
      );

    case 'bullets':
      return (
        <div key={idx} className="lesson-list-box">
          {block.title && <div className="lesson-list-title">{block.title}</div>}
          <ul className="lesson-list">
            {block.items.map((item, i) => (
              <li key={i}>
                <RichText text={item} />
              </li>
            ))}
          </ul>
        </div>
      );

    case 'ordered':
      return (
        <div key={idx} className="lesson-list-box">
          {block.title && <div className="lesson-list-title">{block.title}</div>}
          <ol className="lesson-list">
            {block.items.map((item, i) => (
              <li key={i}>
                <RichText text={item} />
              </li>
            ))}
          </ol>
        </div>
      );

    case 'code':
      return (
        <CodeBlock
          key={idx}
          language={block.language}
          title={block.title}
          code={block.code}
          caption={block.caption}
          highlightLines={block.highlightLines}
        />
      );

    case 'callout':
      return (
        <Callout
          key={idx}
          variant={block.variant}
          title={block.title}
          body={block.body}
          code={block.code}
        />
      );

    case 'table':
      return (
        <div key={idx} className="table-card">
          {block.title && <div className="table-title">{block.title}</div>}
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  {block.headers.map((h, i) => (
                    <th key={i}>
                      <RichText text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx}>
                        <RichText text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {block.caption && (
            <div className="table-caption">
              <RichText text={block.caption} />
            </div>
          )}
        </div>
      );

    case 'diagram':
      return (
        <div key={idx} className="diagram-card">
          {block.title && <div className="diagram-header">{block.title}</div>}
          <pre className="diagram-pre">{block.ascii}</pre>
          {block.caption && (
            <div className="code-caption">
              <RichText text={block.caption} />
            </div>
          )}
        </div>
      );

    case 'comparison':
      return (
        <div key={idx} className="comparison-grid">
          <div className="comparison-col">
            <div className="comparison-col-title">{block.leftTitle}</div>
            {block.leftCode && <CodeBlock language="c" code={block.leftCode} title={block.leftTitle} />}
            <ul className="lesson-list">
              {block.leftPoints.map((pt, i) => (
                <li key={i}>
                  <RichText text={pt} />
                </li>
              ))}
            </ul>
          </div>
          <div className="comparison-col">
            <div className="comparison-col-title">{block.rightTitle}</div>
            {block.rightCode && <CodeBlock language="cpp" code={block.rightCode} title={block.rightTitle} />}
            <ul className="lesson-list">
              {block.rightPoints.map((pt, i) => (
                <li key={i}>
                  <RichText text={pt} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      );

    case 'lab': {
      const LabComponent = LAB_COMPONENTS[block.labId];
      const meta = getLabMeta(block.labId);
      return (
        <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, color: 'var(--accent)' }}>
              <FlaskConical size={18} />
              <span>{block.title || meta?.title || 'Interaktives Labor'}</span>
            </div>
            {onNavigate && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onNavigate(`/labore/${block.labId}`)}
              >
                <span>Vollansicht öffnen</span>
                <ArrowUpRight size={14} />
              </button>
            )}
          </div>
          {block.intro && (
            <p className="lesson-paragraph" style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
              <RichText text={block.intro} />
            </p>
          )}
          <LabComponent initialTab={block.initialTab} compact />
        </div>
      );
    }

    default:
      return null;
  }
};

export const LessonRenderer: React.FC<LessonRendererProps> = ({ sections, onNavigate }) => {
  return (
    <div className="lesson-article">
      {sections.map((section) => (
        <section key={section.id} id={section.id} className="lesson-section">
          <h2 className="lesson-section-heading">{section.heading}</h2>
          {section.blocks.map((block, idx) => renderBlock(block, idx, onNavigate))}
        </section>
      ))}
    </div>
  );
};
