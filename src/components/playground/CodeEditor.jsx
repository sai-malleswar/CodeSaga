import React, { useRef } from 'react';
import { highlightTokens } from '../common/CodeBlock';

export default function CodeEditor({
  value,
  onChange,
  language = 'python',
  minHeight = '220px',
  placeholder = 'Write your code here...',
}) {
  const preRef = useRef(null);
  const textareaRef = useRef(null);

  const handleScroll = (e) => {
    if (preRef.current) {
      preRef.current.scrollTop = e.target.scrollTop;
      preRef.current.scrollLeft = e.target.scrollLeft;
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const next = value.substring(0, start) + '    ' + value.substring(end);
      onChange(next);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 4;
        }
      });
    }
  };

  const lineCount = Math.max(1, (value || '').split('\n').length);

  return (
    <div
      className="relative flex overflow-hidden rounded-lg border border-slate-800 bg-[#0b0e14] font-mono text-sm leading-6"
      style={{ minHeight }}
    >
      {/* Line numbers */}
      <div
        aria-hidden="true"
        className="select-none border-r border-slate-800/80 bg-slate-950/60 px-3 py-3 text-right text-xs leading-6 text-slate-600"
      >
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>

      {/* Synchronized Highlight + Editable Textarea */}
      <div className="relative flex-1 overflow-hidden">
        <pre
          ref={preRef}
          aria-hidden="true"
          className="pointer-events-none m-0 h-full w-full overflow-hidden whitespace-pre p-3 font-mono text-sm leading-6 text-slate-100"
        >
          <code>{highlightTokens(value || ' ', language)}</code>
        </pre>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          placeholder={placeholder}
          className="code-editor absolute inset-0 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent p-3 font-mono text-sm leading-6 text-transparent caret-amber-400 outline-none selection:bg-violet-500/30"
        />
      </div>
    </div>
  );
}
