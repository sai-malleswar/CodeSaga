import React, { useRef, useState } from 'react';
import {
  BookOpen,
  Sparkles,
  Target,
  Cpu,
  ListChecks,
  Terminal,
  Code2,
  Eye,
  AlertOctagon,
  HelpCircle,
  Dumbbell,
  Zap,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
} from 'lucide-react';
import CodeBlock from '../common/CodeBlock';
import RichText from '../common/RichText';
import VisualDiagram from './VisualDiagram';
import PracticeProblemCard from './PracticeProblemCard';
import CodePlayground from '../playground/CodePlayground';

function SectionHeader({ number, title, icon: Icon, accent = 'text-violet-400' }) {
  return (
    <div className="mb-4 flex items-center gap-3 border-b border-slate-200 pb-2.5 dark:border-slate-800">
      <div className={`flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800/80 ${accent}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-xs font-bold text-slate-400">{String(number).padStart(2, '0')}</span>
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">{title}</h2>
      </div>
    </div>
  );
}

export default function LessonRenderer({ lesson, topicMeta, topicKey }) {
  const playgroundRef = useRef(null);
  const [playgroundSeed, setPlaygroundSeed] = useState(null);
  const [openQuestions, setOpenQuestions] = useState({});

  const defaultLang =
    lesson.language ||
    (topicMeta.roadmapId === 'frontend'
      ? topicMeta.moduleId === 'html'
        ? 'html'
        : topicMeta.moduleId === 'css'
        ? 'css'
        : 'javascript'
      : 'python');

  const playgroundMode = lesson.playgroundMode || topicMeta.playground || 'pyodide';

  const handleTryCode = (code) => {
    setPlaygroundSeed({ code, ts: Date.now() });
    playgroundRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const toggleQuestion = (idx) => {
    setOpenQuestions((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const activeStarterCode =
    playgroundSeed?.code ??
    lesson.playground?.starterCode ??
    lesson.codeExamples?.[0]?.code ??
    '';

  return (
    <div className="space-y-10">
      {/* 1. What is it? */}
      <section>
        <SectionHeader number={1} title="What is it?" icon={BookOpen} accent="text-sky-400" />
        <div className="rounded-2xl border border-sky-500/20 bg-sky-500/5 p-5 text-base leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-line">
          <RichText text={lesson.whatIsIt} />
        </div>
      </section>

      {/* 2. Real-life example */}
      <section>
        <SectionHeader number={2} title="Real-Life Example" icon={Sparkles} accent="text-amber-400" />
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5 text-sm sm:text-base leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-line">
          <RichText text={lesson.realLifeExample} />
        </div>
      </section>

      {/* 3. Why do we need it? */}
      <section>
        <SectionHeader number={3} title="Why Do We Need It?" icon={Target} accent="text-emerald-400" />
        <div className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
          <RichText text={lesson.whyDoWeNeedIt} />
        </div>
      </section>

      {/* 4. Technical explanation */}
      <section>
        <SectionHeader number={4} title="Technical Explanation" icon={Cpu} accent="text-purple-400" />
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm sm:text-base leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200 whitespace-pre-line">
          <RichText text={lesson.technicalExplanation} />
        </div>
      </section>

      {/* 5. How does it work? */}
      <section>
        <SectionHeader number={5} title="How Does It Work?" icon={ListChecks} accent="text-cyan-400" />
        {Array.isArray(lesson.howDoesItWork) ? (
          <ol className="space-y-2.5">
            {lesson.howDoesItWork.map((step, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/15 font-mono text-xs font-bold text-cyan-500">
                  {i + 1}
                </span>
                <span className="leading-relaxed">
                  <RichText text={step} />
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <div className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
            <RichText text={lesson.howDoesItWork} />
          </div>
        )}
      </section>

      {/* 6. Syntax */}
      {lesson.syntax && (
        <section>
          <SectionHeader number={6} title="Syntax & Breakdown" icon={Terminal} accent="text-orange-400" />
          <div className="space-y-4">
            {lesson.syntax.code && (
              <CodeBlock
                code={lesson.syntax.code}
                language={lesson.syntax.language || defaultLang}
                title="Syntax Template"
              />
            )}
            {Array.isArray(lesson.syntax.parts) && lesson.syntax.parts.length > 0 && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {lesson.syntax.parts.map((part, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900/50"
                  >
                    <div className="font-mono text-xs font-bold text-orange-500 dark:text-orange-300">
                      {part.token}
                    </div>
                    <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">{part.meaning}</div>
                  </div>
                ))}
              </div>
            )}
            {lesson.syntax.notes && (
              <p className="text-sm text-slate-600 dark:text-slate-400 whitespace-pre-line">{lesson.syntax.notes}</p>
            )}
          </div>
        </section>
      )}

      {/* Optional DSA Pattern Deep Dive */}
      {lesson.patternDetails && (
        <section className="rounded-2xl border border-purple-500/30 bg-purple-500/5 p-5 space-y-4">
          <h3 className="text-base font-bold text-purple-600 dark:text-purple-300">
            DSA Pattern Blueprint: Recognize, Reason & Conquer
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-sm">
            <div>
              <div className="font-semibold text-slate-900 dark:text-white">When to Use</div>
              <p className="mt-1 text-slate-700 dark:text-slate-300">{lesson.patternDetails.whenToUse}</p>
            </div>
            <div>
              <div className="font-semibold text-slate-900 dark:text-white">How to Identify in Interviews</div>
              <p className="mt-1 text-slate-700 dark:text-slate-300">{lesson.patternDetails.howToIdentify}</p>
            </div>
            <div>
              <div className="font-semibold text-slate-900 dark:text-white">Brute-Force Approach</div>
              <p className="mt-1 text-slate-700 dark:text-slate-300">{lesson.patternDetails.bruteForce}</p>
            </div>
            <div>
              <div className="font-semibold text-slate-900 dark:text-white">Optimized Approach</div>
              <p className="mt-1 text-slate-700 dark:text-slate-300">{lesson.patternDetails.optimized}</p>
            </div>
          </div>
          {lesson.patternDetails.reusableTemplate && (
            <CodeBlock
              code={lesson.patternDetails.reusableTemplate}
              language="python"
              title="Reusable Python Pattern Template"
              onTryInPlayground={playgroundMode === 'pyodide' ? handleTryCode : undefined}
            />
          )}
          {lesson.patternDetails.dryRun && (
            <div className="rounded-xl border border-purple-500/20 bg-white/80 p-4 text-xs sm:text-sm dark:bg-slate-950/70">
              <div className="font-semibold text-purple-500 mb-1">Step-by-Step Dry Run</div>
              <pre className="whitespace-pre-wrap font-mono text-xs text-slate-700 dark:text-slate-300">
                {lesson.patternDetails.dryRun}
              </pre>
            </div>
          )}
          {lesson.patternDetails.complexity && (
            <div className="text-xs font-mono text-purple-700 dark:text-purple-300">
              Complexity: {lesson.patternDetails.complexity}
            </div>
          )}
        </section>
      )}

      {/* Optional ML Algorithm Deep Dive */}
      {lesson.mlDetails && (
        <section className="rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-5 space-y-4">
          <h3 className="text-base font-bold text-cyan-600 dark:text-cyan-300">
            ML Algorithm Engineering Profile
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-sm">
            <div>
              <div className="font-semibold text-slate-900 dark:text-white">Mathematical Intuition</div>
              <p className="mt-1 text-slate-700 dark:text-slate-300 whitespace-pre-line">
                {lesson.mlDetails.mathematicalIntuition}
              </p>
            </div>
            <div>
              <div className="font-semibold text-slate-900 dark:text-white">Key Assumptions & Use Cases</div>
              <p className="mt-1 text-slate-700 dark:text-slate-300 whitespace-pre-line">
                {lesson.mlDetails.assumptions} — {lesson.mlDetails.useCases}
              </p>
            </div>
            <div>
              <div className="font-semibold text-emerald-500">Advantages</div>
              <ul className="mt-1 list-disc pl-4 text-slate-700 dark:text-slate-300 space-y-0.5">
                {lesson.mlDetails.advantages?.map((a, i) => <li key={i}>{a}</li>)}
              </ul>
            </div>
            <div>
              <div className="font-semibold text-rose-400">Disadvantages</div>
              <ul className="mt-1 list-disc pl-4 text-slate-700 dark:text-slate-300 space-y-0.5">
                {lesson.mlDetails.disadvantages?.map((d, i) => <li key={i}>{d}</li>)}
              </ul>
            </div>
          </div>
          {lesson.mlDetails.hyperparameters && (
            <div className="text-xs text-slate-700 dark:text-slate-300">
              <span className="font-semibold text-cyan-500">Important Hyperparameters:</span>{' '}
              {lesson.mlDetails.hyperparameters}
            </div>
          )}
        </section>
      )}

      {/* 7. Code Examples */}
      {Array.isArray(lesson.codeExamples) && lesson.codeExamples.length > 0 && (
        <section>
          <SectionHeader number={7} title="Code Examples" icon={Code2} accent="text-emerald-400" />
          <div className="space-y-6">
            {lesson.codeExamples.map((ex, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/50 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
                      {ex.level || `Example ${idx + 1}`}
                    </span>
                    <h3 className="font-semibold text-slate-900 dark:text-white">{ex.title}</h3>
                  </div>
                </div>

                <CodeBlock
                  code={ex.code}
                  language={ex.language || defaultLang}
                  title={ex.title}
                  onTryInPlayground={
                    playgroundMode === 'pyodide' || playgroundMode === 'web' ? handleTryCode : undefined
                  }
                />

                {ex.expectedOutput && (
                  <div className="rounded-xl border border-slate-200 bg-slate-950 p-3 font-mono text-xs text-emerald-300">
                    <div className="mb-1 text-[10px] uppercase tracking-wider text-slate-500">Expected Output</div>
                    <pre className="whitespace-pre-wrap">{ex.expectedOutput}</pre>
                  </div>
                )}

                {Array.isArray(ex.lineByLine) && ex.lineByLine.length > 0 && (
                  <div className="rounded-xl bg-slate-50 p-3.5 text-xs dark:bg-slate-950/60">
                    <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Line-by-Line Explanation:</div>
                    <ul className="space-y-1 text-slate-600 dark:text-slate-400">
                      {ex.lineByLine.map((line, lIdx) => (
                        <li key={lIdx} className="leading-relaxed">
                          • <RichText text={line} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Interactive Coding Playground embedded in lesson */}
      {playgroundMode !== 'conceptual' && (
        <section ref={playgroundRef}>
          <CodePlayground
            key={playgroundSeed?.ts || topicKey}
            mode={playgroundMode}
            initialCode={activeStarterCode}
            initialHtml={lesson.playground?.starterHtml || (defaultLang === 'html' ? activeStarterCode : '')}
            initialCss={lesson.playground?.starterCss || (defaultLang === 'css' ? activeStarterCode : '')}
            initialJs={lesson.playground?.starterJs || (defaultLang === 'javascript' ? activeStarterCode : '')}
            language={defaultLang}
            title={`Interactive Lab: ${lesson.title}`}
          />
        </section>
      )}

      {/* 8. Visual Explanation */}
      {lesson.visualExplanation && (
        <section>
          <SectionHeader number={8} title="Visual Explanation" icon={Eye} accent="text-indigo-400" />
          <VisualDiagram visual={lesson.visualExplanation} />
        </section>
      )}

      {/* 9. Common Mistakes */}
      {Array.isArray(lesson.commonMistakes) && lesson.commonMistakes.length > 0 && (
        <section>
          <SectionHeader number={9} title="Common Mistakes to Avoid" icon={AlertOctagon} accent="text-rose-400" />
          <div className="space-y-4">
            {lesson.commonMistakes.map((m, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-rose-500/25 bg-rose-500/5 p-5 space-y-3"
              >
                <h4 className="font-semibold text-rose-600 dark:text-rose-300"><RichText text={m.title} /></h4>
                <p className="text-sm text-slate-700 dark:text-slate-300"><RichText text={m.whyWrong} /></p>
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  <div>
                    <div className="mb-1 text-xs font-bold uppercase text-rose-400">Wrong Approach</div>
                    <CodeBlock code={m.wrongCode} language={defaultLang} title="Incorrect" />
                  </div>
                  <div>
                    <div className="mb-1 text-xs font-bold uppercase text-emerald-400">Corrected Approach</div>
                    <CodeBlock code={m.correctCode} language={defaultLang} title="Correct" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 10. Interview Questions */}
      {Array.isArray(lesson.interviewQuestions) && lesson.interviewQuestions.length > 0 && (
        <section>
          <SectionHeader
            number={10}
            title={`Interview Questions (${lesson.interviewQuestions.length})`}
            icon={HelpCircle}
            accent="text-fuchsia-400"
          />
          <div className="space-y-3">
            {lesson.interviewQuestions.map((iq, idx) => {
              const isOpen = Boolean(openQuestions[idx]);
              return (
                <div
                  key={idx}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <button
                    type="button"
                    onClick={() => toggleQuestion(idx)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50 dark:text-white dark:hover:bg-slate-800/50"
                  >
                    <span>
                      Q{idx + 1}. <RichText text={iq.question} />
                    </span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-200 bg-slate-50 px-4 py-3.5 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300 whitespace-pre-line">
                      <RichText text={iq.answer} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 11. Practice Problems */}
      {Array.isArray(lesson.practiceProblems) && lesson.practiceProblems.length > 0 && (
        <section>
          <SectionHeader
            number={11}
            title={`Practice Arena (${lesson.practiceProblems.length} Exercises)`}
            icon={Dumbbell}
            accent="text-amber-400"
          />
          <div className="space-y-4">
            {lesson.practiceProblems.map((prob, idx) => (
              <PracticeProblemCard
                key={prob.id || idx}
                problem={prob}
                problemKey={`${topicKey}#${prob.id || idx}`}
                defaultPlaygroundMode={playgroundMode}
                defaultLanguage={defaultLang}
              />
            ))}
          </div>
        </section>
      )}

      {/* 12. Quick Revision */}
      {lesson.quickRevision && (
        <section>
          <SectionHeader number={12} title="Quick Revision Cheat Sheet" icon={Zap} accent="text-yellow-400" />
          <div className="rounded-2xl border border-yellow-500/30 bg-yellow-500/5 p-5 space-y-3">
            {Array.isArray(lesson.quickRevision.points) && (
              <ul className="space-y-1.5 text-sm text-slate-800 dark:text-slate-200">
                {lesson.quickRevision.points.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-yellow-500" />
                    <span><RichText text={pt} /></span>
                  </li>
                ))}
              </ul>
            )}
            {lesson.quickRevision.summaryCode && (
              <CodeBlock
                code={lesson.quickRevision.summaryCode}
                language={defaultLang}
                title="Quick Reference Syntax"
              />
            )}
          </div>
        </section>
      )}
    </div>
  );
}
