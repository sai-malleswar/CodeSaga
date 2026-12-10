import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Lightbulb,
  ExternalLink,
  Code2,
  Clock,
  HardDrive,
} from 'lucide-react';
import CodeBlock from '../common/CodeBlock';
import RichText from '../common/RichText';
import CodePlayground from '../playground/CodePlayground';
import { useProgress } from '../../context/ProgressContext';

const DIFFICULTY_STYLES = {
  Easy: 'bg-emerald-500/15 text-emerald-500 dark:text-emerald-300 border-emerald-500/30',
  Medium: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30',
  Challenging: 'bg-rose-500/15 text-rose-500 dark:text-rose-300 border-rose-500/30',
};

export default function PracticeProblemCard({
  problem,
  problemKey,
  defaultPlaygroundMode = 'pyodide',
  defaultLanguage = 'python',
}) {
  const { isProblemSolved, markProblemSolved, toggleProblemSolved } = useProgress();
  const solved = isProblemSolved(problemKey);

  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);

  const isMcq = Array.isArray(problem.options) && problem.options.length > 0;
  const playgroundMode = problem.playground || defaultPlaygroundMode;
  const canRunInteractive = !isMcq && playgroundMode !== 'conceptual' && Boolean(problem.starterCode);

  const handleOptionPick = (idx) => {
    setSelectedOption(idx);
    if (idx === problem.correctOptionIndex) {
      markProblemSolved(problemKey, problem.difficulty || 'Easy');
    }
  };

  return (
    <div
      className={`rounded-2xl border p-5 transition ${
        solved
          ? 'border-emerald-500/40 bg-emerald-500/5'
          : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/60'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                DIFFICULTY_STYLES[problem.difficulty] || DIFFICULTY_STYLES.Easy
              }`}
            >
              {problem.difficulty || 'Easy'}
            </span>
            {problem.type && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {problem.type}
              </span>
            )}
            <h4 className="text-base font-bold text-slate-900 dark:text-white">{problem.title}</h4>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {problem.leetcodeUrl && (
            <a
              href={problem.leetcodeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-600 dark:text-amber-300 hover:bg-amber-500/20"
            >
              LeetCode <ExternalLink className="h-3 w-3" />
            </a>
          )}
          <button
            type="button"
            onClick={() => toggleProblemSolved(problemKey, problem.difficulty || 'Easy')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              solved
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'border border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {solved ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
            {solved ? 'Solved' : 'Mark Solved'}
          </button>
        </div>
      </div>

      {/* Description */}
      <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
        <RichText text={problem.description} />
      </p>

      {/* Example I/O & Constraints */}
      {(problem.exampleInput !== undefined || problem.exampleOutput !== undefined || problem.constraints) && (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {problem.exampleInput !== undefined && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/70">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Example Input</div>
              <pre className="mt-1 whitespace-pre-wrap font-mono text-xs text-slate-800 dark:text-slate-200">
                {problem.exampleInput}
              </pre>
            </div>
          )}
          {problem.exampleOutput !== undefined && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/70">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Example Output</div>
              <pre className="mt-1 whitespace-pre-wrap font-mono text-xs text-emerald-700 dark:text-emerald-300">
                {problem.exampleOutput}
              </pre>
            </div>
          )}
        </div>
      )}

      {problem.constraints && (
        <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold">Constraints:</span>{' '}
          <span className="font-mono">{problem.constraints}</span>
        </div>
      )}

      {/* MCQ Interactive Options (for conceptual exercises) */}
      {isMcq && (
        <div className="mt-4 space-y-2">
          {problem.options.map((opt, idx) => {
            const picked = selectedOption === idx;
            const isCorrect = idx === problem.correctOptionIndex;
            let cls =
              'border-slate-200 bg-slate-50 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:bg-slate-800/70';
            if (selectedOption !== null) {
              if (isCorrect) cls = 'border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
              else if (picked) cls = 'border-rose-500/60 bg-rose-500/15 text-rose-700 dark:text-rose-300';
            }
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleOptionPick(idx)}
                className={`w-full rounded-xl border px-4 py-2.5 text-left text-sm transition ${cls}`}
              >
                <span className="mr-2 font-mono font-bold">{String.fromCharCode(65 + idx)}.</span>
                {opt}
              </button>
            );
          })}
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {canRunInteractive && (
          <button
            type="button"
            onClick={() => setShowEditor((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600/15 px-3 py-1.5 text-xs font-semibold text-violet-600 dark:text-violet-300 border border-violet-500/30 hover:bg-violet-600/25"
          >
            <Code2 className="h-3.5 w-3.5" />
            {showEditor ? 'Hide Code Editor' : 'Solve in Editor'}
          </button>
        )}

        {problem.hints && problem.hints.length > 0 && (
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-600 dark:text-amber-300 hover:bg-amber-500/20"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            {showHint ? 'Hide Hints' : 'Show Hints'}
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowSolution((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          {showSolution ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {showSolution ? 'Hide Solution' : 'Reveal Solution'}
        </button>
      </div>

      {/* Inline Coding Editor for Practice Problem */}
      {showEditor && canRunInteractive && (
        <div className="mt-4">
          <CodePlayground
            mode={playgroundMode}
            initialCode={problem.starterCode}
            initialHtml={problem.starterHtml || ''}
            initialCss={problem.starterCss || ''}
            initialJs={problem.starterJs || (playgroundMode === 'web' ? problem.starterCode : '')}
            language={defaultLanguage}
            testCases={problem.testCases || []}
            title={`Practice: ${problem.title}`}
            onAllTestsPassed={() => markProblemSolved(problemKey, problem.difficulty || 'Easy')}
          />
        </div>
      )}

      {/* Hints */}
      {showHint && problem.hints && (
        <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
          <div className="font-semibold mb-1">Hints:</div>
          <ul className="list-disc pl-4 space-y-1">
            {problem.hints.map((h, i) => (
              <li key={i}><RichText text={h} /></li>
            ))}
          </ul>
        </div>
      )}

      {/* Hidden-by-default Solution */}
      {showSolution && (
        <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/70">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-500">
              Complete Solution & Explanation
            </span>
            {(problem.timeComplexity || problem.spaceComplexity) && (
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                {problem.timeComplexity && (
                  <span className="inline-flex items-center gap-1 font-mono">
                    <Clock className="h-3.5 w-3.5 text-cyan-400" /> Time: {problem.timeComplexity}
                  </span>
                )}
                {problem.spaceComplexity && (
                  <span className="inline-flex items-center gap-1 font-mono">
                    <HardDrive className="h-3.5 w-3.5 text-purple-400" /> Space: {problem.spaceComplexity}
                  </span>
                )}
              </div>
            )}
          </div>

          {problem.solution && (
            <CodeBlock
              code={problem.solution}
              language={defaultLanguage}
              title="Reference Solution"
            />
          )}

          {problem.explanation && (
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
              <RichText text={problem.explanation} />
            </p>
          )}
        </div>
      )}
    </div>
  );
}
