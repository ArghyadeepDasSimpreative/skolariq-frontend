// renderMath.js
import React from 'react';
import 'katex/dist/katex.min.css';
import { BlockMath, InlineMath } from 'react-katex';

export function RenderMath({ expression, display = true }) {
  if (!expression) return null;

  // Remove leading and trailing $ or $$ symbols
  const cleaned = expression
    .trim()
    .replace(/^(\${1,2})/, '')
    .replace(/(\${1,2})$/, '');

  return display ? <BlockMath math={cleaned} /> : <InlineMath math={cleaned} />;
}
