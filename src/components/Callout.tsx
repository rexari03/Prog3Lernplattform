import React from 'react';
import { AlertTriangle, Flame, GitCompare, Info, Lightbulb } from 'lucide-react';
import { CalloutVariant } from '../types/course';
import { RichText } from './RichText';
import { CodeBlock } from './CodeBlock';

interface CalloutProps {
  variant: CalloutVariant;
  title: string;
  body: string;
  code?: string;
}

const VARIANT_CONFIG: Record<CalloutVariant, { label: string; icon: React.ReactNode }> = {
  info: { label: 'Hinweis', icon: <Info size={18} /> },
  warning: { label: 'Achtung', icon: <AlertTriangle size={18} /> },
  tip: { label: 'Praxistipp', icon: <Lightbulb size={18} /> },
  'exam-trap': { label: 'Klausurfalle', icon: <Flame size={18} /> },
  comparison: { label: 'Java vs. C/C++', icon: <GitCompare size={18} /> },
};

export const Callout: React.FC<CalloutProps> = ({ variant, title, body, code }) => {
  const cfg = VARIANT_CONFIG[variant];

  return (
    <aside className={`callout callout-${variant}`}>
      <div className="callout-header">
        {cfg.icon}
        <span>{title || cfg.label}</span>
        {title && title !== cfg.label && <span className="callout-tag">{cfg.label}</span>}
      </div>
      <div className="callout-body">
        <RichText text={body} />
      </div>
      {code && <CodeBlock language="c" code={code} title="Code-Beispiel" />}
    </aside>
  );
};
