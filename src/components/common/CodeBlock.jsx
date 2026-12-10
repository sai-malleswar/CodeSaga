import React, { useState } from 'react';
import { Check, Copy, Play } from 'lucide-react';

// Lightweight tokenizer for clean syntax highlighting without external heavy dependencies
export function highlightTokens(code, language = 'python') {
  if (!code) return null;
  const lang = (language || 'python').toLowerCase();

  const patterns = {
    python: /(#.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:def|class|return|if|elif|else|for|while|break|continue|pass|import|from|as|in|not|and|or|is|None|True|False|try|except|finally|raise|with|yield|lambda|async|await|global|nonlocal)\b|\b(?:print|len|range|int|float|str|list|dict|set|tuple|type|input|enumerate|zip|map|filter|sorted|sum|min|max|abs|open|isinstance|super)\b|\b\d+(?:\.\d+)?\b)/gm,
    javascript: /(\/\/.*$|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|function|return|if|else|for|while|switch|case|break|continue|import|export|from|default|class|extends|new|try|catch|finally|throw|async|await|typeof|instanceof|true|false|null|undefined)\b|\b(?:console|document|window|Math|Array|Object|Promise|JSON|localStorage|fetch|setTimeout|map|filter|reduce)\b|\b\d+(?:\.\d+)?\b)/gm,
    html: /(<!--[\s\S]*?-->|<\/?[a-zA-Z0-9-]+|\/?>|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[a-zA-Z-]+(?==))/gm,
    css: /(\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|s|ms|fr)?\b|[a-zA-Z-]+(?=\s*:)|[.#][a-zA-Z_-][a-zA-Z0-9_-]*)/gm,
  };

  const regex = patterns[lang === 'js' ? 'javascript' : lang] || patterns.python;
  const parts = [];
  let lastIndex = 0;

  code.replace(regex, (match, _g, offset) => {
    if (offset > lastIndex) {
      parts.push({ text: code.slice(lastIndex, offset), cls: '' });
    }
    let cls = 'text-slate-200';
    if (match.startsWith('#') && lang !== 'css') {
      cls = 'text-slate-500 italic';
    } else if (match.startsWith('//') || match.startsWith('/*') || match.startsWith('<!--')) {
      cls = 'text-slate-500 italic';
    } else if (match.startsWith('"') || match.startsWith("'") || match.startsWith('`')) {
      cls = 'text-emerald-300';
    } else if (match.startsWith('<')) {
      cls = 'text-sky-400';
    } else if (/^\d/.test(match)) {
      cls = 'text-amber-300';
    } else if (/^(def|class|return|if|elif|else|for|while|break|continue|pass|import|from|as|in|not|and|or|is|None|True|False|try|except|finally|raise|with|yield|lambda|async|await|const|let|var|function|switch|case|export|default|extends|new|catch|throw|typeof|instanceof|true|false|null|undefined)$/.test(match)) {
      cls = 'text-fuchsia-400 font-medium';
    } else if (/^(print|len|range|int|float|str|list|dict|set|tuple|type|input|enumerate|zip|map|filter|sorted|sum|min|max|abs|open|isinstance|super|console|document|window|Math|Array|Object|Promise|JSON|localStorage|fetch|setTimeout|reduce)$/.test(match)) {
      cls = 'text-cyan-300';
    } else if (lang === 'css' && (match.startsWith('.') || match.startsWith('#'))) {
      cls = 'text-amber-300';
    } else if (lang === 'css') {
      cls = 'text-sky-300';
    } else if (lang === 'html') {
      cls = 'text-amber-300';
    }
    parts.push({ text: match, cls });
    lastIndex = offset + match.length;
    return match;
  });

  if (lastIndex < code.length) {
    parts.push({ text: code.slice(lastIndex), cls: '' });
  }

  return parts.map((p, idx) =>
    p.cls ? (
      <span key={idx} className={p.cls}>
        {p.text}
      </span>
    ) : (
      <React.Fragment key={idx}>{p.text}</React.Fragment>
    )
  );
}

export default function CodeBlock({ code, language = 'python', title, onTryInPlayground }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d1017] text-slate-200 shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800/90 bg-slate-900/80 px-4 py-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
          <span className="ml-2 font-mono uppercase tracking-wider text-slate-400">
            {title || language}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {onTryInPlayground && (
            <button
              type="button"
              onClick={() => onTryInPlayground(code)}
              className="inline-flex items-center gap-1 rounded-md bg-violet-500/20 px-2.5 py-1 text-xs font-medium text-violet-300 transition hover:bg-violet-500/30"
            >
              <Play className="h-3 w-3" /> Try in Playground
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>
      <pre className="overflow-x-auto p-4 text-sm leading-relaxed">
        <code>{highlightTokens(code, language)}</code>
      </pre>
    </div>
  );
}
