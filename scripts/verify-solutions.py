import contextlib
import glob
import io
import json
import sys

files = glob.glob("src/data/content/**/*.json", recursive=True)
passed = 0
failed = 0

for f in files:
    with open(f, encoding="utf8") as fh:
        d = json.load(fh)
    if d.get("language") != "python" or d.get("playgroundMode") != "pyodide":
        continue
    for p in d.get("practiceProblems", []):
        sol = p.get("solution")
        tcs = p.get("testCases", [])
        if not sol or not tcs:
            continue
        for i, tc in enumerate(tcs):
            ns = {"__name__": "__main__"}
            pid = p.get("id")
            if tc.get("testCode"):
                try:
                    exec(sol, ns)
                    exec(tc["testCode"], ns)
                    passed += 1
                except Exception as e:
                    failed += 1
                    print(f"FAIL {f} -> {pid} tc {i+1}: {e}")
            elif tc.get("expectedOutput") is not None:
                stdin_lines = iter((tc.get("input") or "").splitlines())
                buf = io.StringIO()

                def fake_input(prompt=""):
                    return next(stdin_lines)

                ns_builtins = dict(__builtins__.__dict__)
                ns_builtins["input"] = fake_input
                ns["__builtins__"] = ns_builtins
                try:
                    with contextlib.redirect_stdout(buf):
                        exec(sol, ns)
                    out = buf.getvalue().strip()
                    exp = tc["expectedOutput"].strip()
                    assert out == exp, f"{out!r} != {exp!r}"
                    passed += 1
                except Exception as e:
                    failed += 1
                    print(f"FAIL {f} -> {pid} tc {i+1}: {e}")

print(f"Python practice verification: {passed} passed, {failed} failed")
sys.exit(1 if failed else 0)
