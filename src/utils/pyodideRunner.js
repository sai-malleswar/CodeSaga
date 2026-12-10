// Singleton lazy loader for Pyodide (in-browser Python via WebAssembly)
let pyodideInstance = null;
let pyodideLoadingPromise = null;

const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error('Failed to load Pyodide runtime from CDN. Check your internet connection.'));
    document.head.appendChild(script);
  });
}

export async function getPyodide(onStatus) {
  if (pyodideInstance) return pyodideInstance;
  if (pyodideLoadingPromise) return pyodideLoadingPromise;

  pyodideLoadingPromise = (async () => {
    onStatus?.('Loading Python WebAssembly runtime (first run only)...');
    await loadScript(`${PYODIDE_CDN}pyodide.js`);
    onStatus?.('Initializing Python interpreter...');
    const pyodide = await window.loadPyodide({ indexURL: PYODIDE_CDN });
    pyodideInstance = pyodide;
    return pyodide;
  })();

  try {
    return await pyodideLoadingPromise;
  } catch (err) {
    pyodideLoadingPromise = null;
    throw err;
  }
}

export async function runPythonCode(code, customInput = '', onStatus, { echoInput = true } = {}) {
  const pyodide = await getPyodide(onStatus);
  const inputLines = customInput ? customInput.split(/\r?\n/) : [];

  const wrapper = `
import sys, io, traceback

_codesaga_in = iter(${JSON.stringify(inputLines)})
_echo_in = ${echoInput ? 'True' : 'False'}
def _codesaga_input(prompt=""):
    if prompt and _echo_in:
        print(prompt, end="")
    try:
        val = next(_codesaga_in)
        if _echo_in:
            print(val)
        return val
    except StopIteration:
        raise EOFError("No more lines in Custom Input box. Add input lines before running.")

_stdout = io.StringIO()
_stderr = io.StringIO()
_old_out, _old_err = sys.stdout, sys.stderr
_old_input = __builtins__.input if hasattr(__builtins__, 'input') else __builtins__['input']

sys.stdout = _stdout
sys.stderr = _stderr
if isinstance(__builtins__, dict):
    __builtins__['input'] = _codesaga_input
else:
    __builtins__.input = _codesaga_input

_ns = {"__name__": "__main__"}
_error = None
try:
    exec(${JSON.stringify(code)}, _ns)
except Exception:
    _error = traceback.format_exc()
finally:
    sys.stdout = _old_out
    sys.stderr = _old_err
    if isinstance(__builtins__, dict):
        __builtins__['input'] = _old_input
    else:
        __builtins__.input = _old_input

(_stdout.getvalue(), _stderr.getvalue(), _error)
`;

  const result = await pyodide.runPythonAsync(wrapper);
  const [stdout, stderr, error] = result.toJs();
  result.destroy?.();
  return {
    stdout: stdout || '',
    stderr: stderr || '',
    error: error || null,
  };
}

export async function runPythonTests(userCode, testCases = [], onStatus) {
  const pyodide = await getPyodide(onStatus);
  const results = [];

  for (let i = 0; i < testCases.length; i += 1) {
    const tc = testCases[i];
    if (tc.testCode) {
      const testScript = `
import sys, io, traceback
_stdout = io.StringIO()
_old_out = sys.stdout
sys.stdout = _stdout
_ns = {"__name__": "__main__"}
_passed = False
_err = None
try:
    exec(${JSON.stringify(userCode)}, _ns)
    exec(${JSON.stringify(tc.testCode)}, _ns)
    _passed = True
except AssertionError as ae:
    _err = str(ae) or "Assertion failed"
except Exception:
    _err = traceback.format_exc()
finally:
    sys.stdout = _old_out
(_passed, _stdout.getvalue(), _err)
`;
      const res = await pyodide.runPythonAsync(testScript);
      const [passed, stdout, err] = res.toJs();
      res.destroy?.();
      results.push({
        index: i + 1,
        description: tc.description || `Test Case ${i + 1}`,
        passed: Boolean(passed),
        expected: tc.expectedOutput ?? '',
        actual: err ? err : stdout.trim(),
        error: err || null,
      });
    } else {
      // Compare stdout against expectedOutput with optional custom input
      const runRes = await runPythonCode(userCode, tc.input || '', onStatus, { echoInput: false });
      const actual = runRes.stdout.trim();
      const expected = (tc.expectedOutput || '').trim();
      const passed = !runRes.error && actual === expected;
      results.push({
        index: i + 1,
        description: tc.description || `Test Case ${i + 1}`,
        passed,
        expected,
        actual: runRes.error ? runRes.error : actual,
        error: runRes.error,
      });
    }
  }

  return results;
}
