import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  RotateCcw,
  Terminal,
  CheckCircle2,
  XCircle,
  Loader2,
  Eye,
  Code2,
  ExternalLink,
  Copy,
  Check,
  AlertTriangle,
} from 'lucide-react';
import CodeEditor from './CodeEditor';
import { runPythonCode, runPythonTests } from '../../utils/pyodideRunner';

function buildWebSrcDoc({ html = '', css = '', js = '', fullHtml = '', runId }) {
  const consoleBridge = `
<script>
(function() {
  const send = (type, args) => {
    try {
      const msg = Array.from(args).map(a => {
        if (typeof a === 'object') {
          try { return JSON.stringify(a, null, 2); } catch { return String(a); }
        }
        return String(a);
      }).join(' ');
      parent.postMessage({ source: 'codesaga-web-sandbox', runId: ${JSON.stringify(runId)}, type, msg }, '*');
    } catch {}
  };
  const origLog = console.log;
  const origErr = console.error;
  const origWarn = console.warn;
  console.log = (...a) => { send('log', a); origLog.apply(console, a); };
  console.error = (...a) => { send('error', a); origErr.apply(console, a); };
  console.warn = (...a) => { send('warn', a); origWarn.apply(console, a); };
  window.onerror = (message, _src, line) => {
    send('error', [message + (line ? ' (line ' + line + ')' : '')]);
  };
})();
<\/script>`;

  if (fullHtml && fullHtml.trim()) {
    if (fullHtml.includes('</head>')) {
      return fullHtml.replace('</head>', `${consoleBridge}</head>`);
    }
    return `${consoleBridge}${fullHtml}`;
  }

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  body { font-family: system-ui, sans-serif; padding: 16px; color: #0f172a; background: #ffffff; margin: 0; }
  ${css}
</style>
${consoleBridge}
</head>
<body>
${html}
<script>
try {
${js}
} catch (err) {
  console.error(err.message || String(err));
}
<\/script>
</body>
</html>`;
}

function runWebTestsInSandbox(jsCode, testCases = []) {
  return new Promise((resolve) => {
    const runId = `test-${Date.now()}-${Math.random()}`;
    const iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.style.display = 'none';

    const timer = setTimeout(() => {
      window.removeEventListener('message', onMsg);
      iframe.remove();
      resolve(
        testCases.map((tc, idx) => ({
          index: idx + 1,
          description: tc.description || `Test Case ${idx + 1}`,
          passed: false,
          expected: tc.expectedOutput || '',
          actual: 'Timed out after 3s',
          error: 'Execution timed out',
        }))
      );
    }, 3000);

    function onMsg(event) {
      if (event.data?.source === 'codesaga-js-tests' && event.data?.runId === runId) {
        clearTimeout(timer);
        window.removeEventListener('message', onMsg);
        iframe.remove();
        resolve(event.data.results);
      }
    }

    window.addEventListener('message', onMsg);

    const testsPayload = JSON.stringify(testCases);
    iframe.srcdoc = `<!doctype html><html><body><script>
      (function() {
        const tests = ${testsPayload};
        const results = [];
        for (let i = 0; i < tests.length; i++) {
          const tc = tests[i];
          let logs = [];
          const origLog = console.log;
          console.log = (...a) => logs.push(a.map(x => typeof x === 'object' ? JSON.stringify(x) : String(x)).join(' '));
          try {
            const fn = new Function(${JSON.stringify(jsCode)} + "\\n" + (tc.testCode || ""));
            fn();
            if (tc.testCode) {
              results.push({ index: i + 1, description: tc.description || ('Test ' + (i+1)), passed: true, expected: tc.expectedOutput || 'Pass', actual: logs.join('\\n') || 'Passed', error: null });
            } else {
              const actual = logs.join('\\n').trim();
              const expected = (tc.expectedOutput || '').trim();
              results.push({ index: i + 1, description: tc.description || ('Test ' + (i+1)), passed: actual === expected, expected, actual, error: null });
            }
          } catch (err) {
            results.push({ index: i + 1, description: tc.description || ('Test ' + (i+1)), passed: false, expected: tc.expectedOutput || 'Pass', actual: err.message || String(err), error: err.message || String(err) });
          } finally {
            console.log = origLog;
          }
        }
        parent.postMessage({ source: 'codesaga-js-tests', runId: ${JSON.stringify(runId)}, results }, '*');
      })();
    <\/script></body></html>`;

    document.body.appendChild(iframe);
  });
}

export default function CodePlayground({
  mode = 'pyodide', // 'pyodide' | 'web' | 'react-guide' | 'colab-guide'
  initialCode = '',
  initialHtml = '',
  initialCss = '',
  initialJs = '',
  language = 'python',
  testCases = [],
  onAllTestsPassed,
  title = 'Interactive Playground',
}) {
  const [code, setCode] = useState(initialCode);
  const [webTab, setWebTab] = useState(initialJs && !initialHtml ? 'js' : 'html');
  const [htmlCode, setHtmlCode] = useState(initialHtml || (!initialJs && !initialCss ? initialCode : ''));
  const [cssCode, setCssCode] = useState(initialCss);
  const [jsCode, setJsCode] = useState(initialJs);

  const [customInput, setCustomInput] = useState('');
  const [output, setOutput] = useState('');
  const [errorOutput, setErrorOutput] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [webLogs, setWebLogs] = useState([]);
  const [srcDoc, setSrcDoc] = useState('');
  const [copied, setCopied] = useState(false);
  const runCounterRef = useRef(0);

  useEffect(() => {
    setCode(initialCode);
    setHtmlCode(initialHtml || (!initialJs && !initialCss ? initialCode : ''));
    setCssCode(initialCss);
    setJsCode(initialJs);
    setOutput('');
    setErrorOutput('');
    setTestResults(null);
    setWebLogs([]);
    if (mode === 'web') {
      runCounterRef.current += 1;
      const runId = `web-${runCounterRef.current}`;
      const isFullHtml = (initialHtml || initialCode || '').trim().toLowerCase().startsWith('<!doctype') || (initialHtml || initialCode || '').includes('<html');
      setSrcDoc(
        buildWebSrcDoc({
          html: initialHtml || (!initialJs && !initialCss ? initialCode : ''),
          css: initialCss,
          js: initialJs,
          fullHtml: isFullHtml ? (initialHtml || initialCode) : '',
          runId,
        })
      );
    }
  }, [initialCode, initialHtml, initialCss, initialJs, mode]);

  useEffect(() => {
    function handleMessage(e) {
      if (e.data?.source === 'codesaga-web-sandbox') {
        setWebLogs((prev) => [...prev, { type: e.data.type, msg: e.data.msg }]);
      }
    }
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleReset = () => {
    setCode(initialCode);
    setHtmlCode(initialHtml || (!initialJs && !initialCss ? initialCode : ''));
    setCssCode(initialCss);
    setJsCode(initialJs);
    setOutput('');
    setErrorOutput('');
    setTestResults(null);
    setWebLogs([]);
  };

  const handleRun = async () => {
    if (mode === 'pyodide') {
      setIsRunning(true);
      setOutput('');
      setErrorOutput('');
      setTestResults(null);
      try {
        const res = await runPythonCode(code, customInput, setStatusMsg);
        setOutput(res.stdout || (res.error ? '' : '(Program finished with no printed output)'));
        if (res.stderr || res.error) {
          setErrorOutput([res.stderr, res.error].filter(Boolean).join('\n'));
        }
      } catch (err) {
        setErrorOutput(err.message || 'Failed to run Python code.');
      } finally {
        setStatusMsg('');
        setIsRunning(false);
      }
    } else if (mode === 'web') {
      runCounterRef.current += 1;
      const runId = `web-${runCounterRef.current}`;
      setWebLogs([]);
      setTestResults(null);
      const trimmedHtml = htmlCode.trim().toLowerCase();
      const isFullHtml = trimmedHtml.startsWith('<!doctype') || trimmedHtml.includes('<html');
      setSrcDoc(
        buildWebSrcDoc({
          html: htmlCode,
          css: cssCode,
          js: jsCode,
          fullHtml: isFullHtml && !cssCode && !jsCode ? htmlCode : '',
          runId,
        })
      );
    }
  };

  const handleRunTests = async () => {
    if (!testCases || testCases.length === 0) return;
    setIsRunning(true);
    setErrorOutput('');
    try {
      let results = [];
      if (mode === 'pyodide') {
        results = await runPythonTests(code, testCases, setStatusMsg);
      } else if (mode === 'web') {
        results = await runWebTestsInSandbox(jsCode || code, testCases);
      }
      setTestResults(results);
      if (results.length > 0 && results.every((r) => r.passed)) {
        onAllTestsPassed?.();
      }
    } catch (err) {
      setErrorOutput(err.message || 'Test execution failed.');
    } finally {
      setStatusMsg('');
      setIsRunning(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  if (mode === 'react-guide' || mode === 'colab-guide') {
    const isColab = mode === 'colab-guide';
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-100/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-cyan-400" />
            <span className="text-sm font-semibold">{title}</span>
            <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-xs font-medium text-cyan-400">
              {isColab ? 'Google Colab / Local Python' : 'Local React (Vite)'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied Code' : 'Copy Runnable Code'}
          </button>
        </div>

        <div className="p-4 space-y-3">
          <CodeEditor value={code} onChange={setCode} language={isColab ? 'python' : 'javascript'} minHeight="200px" />
          <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            <p className="font-semibold text-cyan-600 dark:text-cyan-300 flex items-center gap-1.5 mb-1">
              <ExternalLink className="h-3.5 w-3.5" />
              {isColab ? 'How to run this in Google Colab or locally:' : 'How to run this React code locally:'}
            </p>
            {isColab ? (
              <p>
                {code.includes('fastapi') || code.includes('FastAPI') ? (
                  <>
                    Save as <span className="font-mono">main.py</span> inside a Python virtual environment, install{' '}
                    <span className="font-mono">pip install &quot;fastapi[standard]&quot;</span>, and start locally with{' '}
                    <span className="font-mono">fastapi dev main.py</span> (or{' '}
                    <span className="font-mono">uvicorn main:app --reload</span>). Open{' '}
                    <span className="font-mono">http://127.0.0.1:8000/docs</span> for interactive Swagger UI!
                  </>
                ) : (
                  <>
                    Open <span className="font-mono underline">colab.research.google.com</span>, create a New Notebook, paste the code into a cell, and press <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-200">Shift + Enter</kbd>. (Or run locally inside a Python virtual environment with required packages installed.)
                  </>
                )}
              </p>
            ) : (
              <p>
                Paste this component into your Vite React app (<span className="font-mono">src/App.jsx</span>) and run <span className="font-mono">npm run dev</span> to test live state updates and hooks in your browser.
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md dark:border-slate-800 dark:bg-slate-900/75">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-100/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-violet-400" />
          <span className="text-sm font-semibold">{title}</span>
          <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-medium text-violet-500 dark:text-violet-300">
            {mode === 'pyodide' ? 'Python (Pyodide WASM)' : 'HTML/CSS/JS Sandbox'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-200 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>

          {testCases && testCases.length > 0 && (
            <button
              type="button"
              onClick={handleRunTests}
              disabled={isRunning}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
            >
              {isRunning ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
              Run Tests ({testCases.length})
            </button>
          )}

          <button
            type="button"
            onClick={handleRun}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-1.5 text-xs font-semibold text-white shadow transition hover:from-violet-500 hover:to-fuchsia-500 disabled:opacity-50"
          >
            {isRunning ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            {mode === 'pyodide' ? 'Run Python' : 'Run Preview'}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 border-b border-violet-500/20 bg-violet-500/10 px-4 py-2 text-xs text-violet-300">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Editor + Output/Preview */}
      {mode === 'pyodide' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
          <div className="lg:col-span-7 p-3 space-y-3">
            <CodeEditor value={code} onChange={setCode} language={language} minHeight="250px" />
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
                Custom Input (stdin — one line per <code className="font-mono">input()</code> call)
              </label>
              <textarea
                rows={2}
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Optional input lines..."
                className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 font-mono text-xs text-slate-900 outline-none focus:border-violet-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
              />
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col bg-slate-950 text-slate-100 p-3 min-h-[250px]">
            <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-wider text-slate-400">
              <span>Output Console</span>
            </div>
            <pre className="flex-1 overflow-auto whitespace-pre-wrap rounded-lg bg-[#07090e] p-3 font-mono text-xs leading-relaxed text-emerald-300">
              {output || (!errorOutput ? 'Click "Run Python" to execute code in your browser.' : '')}
            </pre>
            {errorOutput && (
              <div className="mt-2 rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 font-mono text-xs text-rose-300 whitespace-pre-wrap">
                <div className="mb-1 flex items-center gap-1 font-semibold text-rose-400">
                  <AlertTriangle className="h-3.5 w-3.5" /> Runtime Error
                </div>
                {errorOutput}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
          <div className="lg:col-span-6 p-3 space-y-2">
            <div className="flex items-center gap-1 border-b border-slate-200 pb-2 dark:border-slate-800">
              {[
                { id: 'html', label: 'HTML' },
                { id: 'css', label: 'CSS' },
                { id: 'js', label: 'JavaScript' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setWebTab(tab.id)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                    webTab === tab.id
                      ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {webTab === 'html' && (
              <CodeEditor value={htmlCode} onChange={setHtmlCode} language="html" minHeight="240px" />
            )}
            {webTab === 'css' && (
              <CodeEditor value={cssCode} onChange={setCssCode} language="css" minHeight="240px" />
            )}
            {webTab === 'js' && (
              <CodeEditor value={jsCode} onChange={setJsCode} language="javascript" minHeight="240px" />
            )}
          </div>

          <div className="lg:col-span-6 flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              <span className="flex items-center gap-1.5 font-medium">
                <Eye className="h-3.5 w-3.5 text-sky-400" /> Live Sandboxed Preview
              </span>
            </div>
            <iframe
              title="CodeSaga Web Preview"
              sandbox="allow-scripts"
              srcDoc={srcDoc}
              className="h-56 w-full bg-white"
            />
            <div className="border-t border-slate-800 bg-[#07090e] p-3 font-mono text-xs text-slate-300 max-h-36 overflow-auto">
              <div className="mb-1 text-[11px] uppercase tracking-wider text-slate-500">Console</div>
              {webLogs.length === 0 ? (
                <div className="text-slate-600">No console messages yet.</div>
              ) : (
                webLogs.map((entry, idx) => (
                  <div
                    key={idx}
                    className={
                      entry.type === 'error'
                        ? 'text-rose-400'
                        : entry.type === 'warn'
                        ? 'text-amber-300'
                        : 'text-emerald-300'
                    }
                  >
                    &gt; {entry.msg}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Test Results */}
      {testResults && (
        <div className="border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/70">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Test Case Results ({testResults.filter((r) => r.passed).length}/{testResults.length} Passed)
            </span>
          </div>
          <div className="space-y-2">
            {testResults.map((res) => (
              <div
                key={res.index}
                className={`flex flex-col gap-1 rounded-lg border p-2.5 text-xs ${
                  res.passed
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  {res.passed ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  <span>
                    Case #{res.index}: {res.description}
                  </span>
                </div>
                {!res.passed && (
                  <div className="pl-6 font-mono text-[11px] opacity-90">
                    <div>Expected: {res.expected || '(pass assertion)'}</div>
                    <div>Got: {res.actual}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
