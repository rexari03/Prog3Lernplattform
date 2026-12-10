import React from 'react';

interface RichTextProps {
  text: string;
}

/**
 * Parses inline markdown-like tokens: **bold** and `inline code`.
 * Also handles nested bold/code gracefully without dangerouslySetInnerHTML.
 */
export const RichText: React.FC<RichTextProps> = ({ text }) => {
  if (!text) return null;

  const tokens: React.ReactNode[] = [];
  const pattern = /(`[^`]+`|\*\*(?:(?!\*\*)[\s\S])+\*\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code key={`code-${keyCounter++}`} className="inline-code">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      const inner = token.slice(2, -2);
      tokens.push(
        <strong key={`bold-${keyCounter++}`}>
          <RichText text={inner} />
        </strong>
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return <>{tokens}</>;
};
