/* V-LAB 360 – Programming Lab simulator: Pyodide Python, sandboxed JS worker, C/Java/C++ interface */

const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.25.1/full/pyodide.js';
let pyodidePromise = null;

function loadPyodideRuntime(onStatus) {
  if (!pyodidePromise) {
    onStatus && onStatus('Downloading Python runtime (~6 MB, cached by your browser)…');
    pyodidePromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = PYODIDE_URL;
      s.onload = async () => {
        try {
          onStatus && onStatus('Starting Pyodide…');
          const py = await loadPyodide({ indexURL: PYODIDE_URL.slice(0, PYODIDE_URL.lastIndexOf('/') + 1) });
          resolve(py);
        } catch (err) { pyodidePromise = null; reject(err); }
      };
      s.onerror = () => { pyodidePromise = null; reject(new Error('Failed to load Pyodide (check internet connection).')); };
      document.head.appendChild(s);
    });
  } else {
    onStatus && onStatus('Python runtime ready (cached)…');
  }
  return pyodidePromise;
}

/* JS sandbox worker code (inline blob) */
const jsWorkerSrc = `
self.onmessage = function(e) {
  const code = e.data.code, stdin = e.data.stdin || '';
  const logs = { out: [], err: [], warn: [] };
  const t0 = Date.now();
  const origLog = console.log, origErr = console.error, origWarn = console.warn;
  const push = (arr) => (...a) => arr.push(a.map(x => {
    try { return typeof x === 'object' ? JSON.stringify(x) : String(x); } catch { return String(x); }
  }).join(' '));
  console.log = push(logs.out); console.error = push(logs.err); console.warn = push(logs.warn);
  const inputLines = stdin.split('\\n'); let li = 0;
  const prompt = () => li < inputLines.length ? inputLines[li++] : '';
  try {
    const fn = new Function('input', 'prompt', '"use strict";\\n' + code);
    fn(prompt, prompt);
  } catch (err) {
    logs.err.push(err && err.stack ? String(err.stack).split('\\n').slice(0,4).join('\\n') : String(err));
  }
  console.log = origLog; console.error = origErr; console.warn = origWarn;
  self.postMessage({ out: logs.out, err: logs.err, warn: logs.warn, ms: Date.now() - t0 });
};
`;

function runJS(code, stdin) {
  return new Promise((resolve) => {
    let worker;
    try { worker = new Worker(URL.createObjectURL(new Blob([jsWorkerSrc], { type: 'text/javascript' }))); }
    catch { return resolve({ out: [], err: ['Web Worker sandbox unavailable in this browser.'], warn: [], ms: 0 }); }
    const timeout = setTimeout(() => { worker.terminate(); resolve({ out: [], err: ['Execution timed out after 5 seconds (infinite loop?).'], warn: [], ms: 5000 }); }, 5000);
    worker.onmessage = (ev) => { clearTimeout(timeout); worker.terminate(); resolve(ev.data); };
    worker.onerror = (ev) => { clearTimeout(timeout); worker.terminate(); resolve({ out: [], err: ['Worker error: ' + (ev.message || 'unknown')], warn: [], ms: 0 }); };
    worker.postMessage({ code, stdin });
  });
}

const LANG_SAMPLES = {
  c: `#include <stdio.h>\n\nint main() {\n    int a = 12, b = 8, sum;\n    sum = a + b;\n    printf("Hello, V-LAB 360!\\n");\n    printf("Sum of %d and %d is %d\\n", a, b, sum);\n    return 0;\n}`,
  cpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int a = 12, b = 8;\n    cout << "Hello, V-LAB 360!" << endl;\n    cout << "Sum: " << a + b << endl;\n    return 0;\n}`,
  java: `public class Main {\n    public static void main(String[] args) {\n        int a = 12, b = 8;\n        System.out.println("Hello, V-LAB 360!");\n        System.out.println("Sum: " + (a + b));\n    }\n}`,
  javascript: `// JavaScript runs for real in a sandboxed worker\nconst a = 12, b = 8;\nconsole.log("Hello, V-LAB 360!");\nconsole.log("Sum:", a + b);\n\nfor (let i = 1; i <= 5; i++) {\n  console.log("2 ^ " + i + " = " + 2 ** i);\n}`,
  python: `# Python runs for real with Pyodide (CPython in WebAssembly)\nprint("Hello, V-LAB 360!")\nfor i in range(1, 6):\n    print(f"2^{i} = {2**i}")`,
};

const LANG_INFO = {
  c: { name: 'C', runnable: false, note: 'C requires a native compiler. In this browser demo, C programs are not compiled — use the editor to study and edit the sample, and run the equivalent Python/JS versions to explore the logic. The interface is ready for a future secure remote compiler service.' },
  cpp: { name: 'C++', runnable: false, note: 'C++ requires a native compiler and is not executed in this browser demo. Study the sample, then try the same algorithm in the Python or JavaScript mode — the editor is wired for a future secure compiler service.' },
  java: { name: 'Java', runnable: false, note: 'Java needs a JVM and is not executed in this browser demo. The full experiment experience (editor, samples, instructions, practice) is available, and the run panel explains honestly that no local compilation happens.' },
  javascript: { name: 'JavaScript', runnable: true, note: 'Runs in an isolated Web Worker sandbox with a 5-second timeout.' },
  python: { name: 'Python', runnable: true, note: 'Runs with Pyodide — real CPython compiled to WebAssembly, with stdin support and a virtual filesystem.' },
};

function mountCodeSim(el, exp) {
  let lang = exp.language || 'python';
  let info = LANG_INFO[lang] || LANG_INFO.python;
  const savedCode = (Store.get('savedCode') || {})[exp.id];
  const initial = (savedCode && savedCode.code) || (exp.sample && exp.sample.code) || LANG_SAMPLES[lang] || LANG_SAMPLES.python;
  const initialStdin = (savedCode && savedCode.stdin) || (exp.sample && exp.sample.stdin) || '';
  const runnable = info.runnable;

  el.innerHTML = `
  <div class="editor-frame">
    <div class="editor-head">
      <div class="editor-dots"><span></span><span></span><span></span></div>
      <span class="editor-title">${exp.code.toLowerCase().replace('-', '')}_lab.${lang === 'python' ? 'py' : lang === 'javascript' ? 'js' : lang === 'cpp' ? 'cpp' : lang}</span>
      <div class="seg">
        <button class="${lang === 'python' ? 'on' : ''}" data-lang="python">Python</button>
        <button class="${lang === 'javascript' ? 'on' : ''}" data-lang="javascript">JavaScript</button>
        <button class="${lang === 'c' ? 'on' : ''}" data-lang="c">C</button>
        <button class="${lang === 'cpp' ? 'on' : ''}" data-lang="cpp">C++</button>
        <button class="${lang === 'java' ? 'on' : ''}" data-lang="java">Java</button>
      </div>
    </div>
    <textarea class="code-area" id="codeArea" spellcheck="false">${esc(initial)}</textarea>
    <input class="stdin-input" id="stdinInput" placeholder='Program input (stdin) — e.g. 7' value="${esc(initialStdin)}"/>
    <div class="console-box" id="consoleBox"><span class="c-dim">Console ready. Click Run to execute.</span></div>
    <div class="editor-status">
      <span><span class="status-dot" id="statusDot"></span><span id="statusText">${info.name} · ${runnable ? 'ready' : 'interface mode'}</span></span>
      <span class="mono-s" id="execTime"></span>
      <span style="flex:1"></span>
      ${runnable ? '' : `<span class="tiny" style="color:var(--amber)">⚠ not compiled locally</span>`}
      <button class="btn btn-soft btn-sm" id="loadSampleBtn">${I.bookOpen} Sample</button>
      <button class="btn btn-soft btn-sm" id="resetBtn">${I.rotate} Reset</button>
      <button class="btn btn-soft btn-sm" id="saveCodeBtn">${I.save} Save</button>
      <button class="btn btn-primary btn-sm" id="runBtn">${I.play} Run</button>
    </div>
  </div>
  ${!runnable ? `<div class="alert a-warn mt-14">${I.alertTriangle}<div><strong>${info.name} interface mode:</strong> ${info.note}</div></div>` : ''}
  <div class="sim-hint mt-8">${I.info}<span>${info.note}</span></div>`;

  const codeArea = $('#codeArea', el), consoleBox = $('#consoleBox', el), statusDot = $('#statusDot', el), statusText = $('#statusText', el);
  // tab key inserts spaces
  codeArea.addEventListener('keydown', (ev) => {
    if (ev.key === 'Tab') { ev.preventDefault(); const s = codeArea.selectionStart; codeArea.setRangeText('    ', s, codeArea.selectionEnd, 'end'); }
  });
  const print = (text, cls = '') => {
    const div = document.createElement('div');
    div.className = 'c-line ' + cls;
    div.textContent = text;
    consoleBox.appendChild(div);
    consoleBox.scrollTop = consoleBox.scrollHeight;
  };
  const clearConsole = () => { consoleBox.innerHTML = ''; };
  const busy = (on, label) => {
    statusDot.className = 'status-dot ' + (on ? 'busy' : '');
    if (label) statusText.textContent = label;
    $('#runBtn', el).disabled = on;
  };
  const persist = () => {
    const sc = Store.get('savedCode') || {};
    sc[exp.id] = { code: codeArea.value, stdin: $('#stdinInput', el).value, updatedAt: new Date().toISOString() };
    Store.set('savedCode', sc);
  };

  $('#runBtn', el).addEventListener('click', async () => {
    clearConsole();
    busy(true, 'running…');
    const t0 = performance.now();
    const code = codeArea.value;
    const stdinVal = $('#stdinInput', el).value;
    let outputText = '';
    try {
      if (lang === 'python') {
        print('Loading Python runtime…', 'c-dim');
        const py = await loadPyodideRuntime(msg => print(msg, 'c-dim'));
        py.setStdout({ batched: (s) => { s.split('\n').forEach(l => l !== '' && print(l, 'c-out')); } });
        py.setStderr({ batched: (s) => { s.split('\n').forEach(l => l !== '' && print(l, 'c-err')); } });
        print('— running —', 'c-dim');
        let result;
        try {
          await py.runPythonAsync(`
import sys, io
sys.stdin = io.StringIO(${JSON.stringify(stdinVal)})
`);
          result = await py.runPythonAsync(code);
        } catch (err) {
          String(err.message || err).split('\n').slice(0, 12).forEach(l => print(l, 'c-err'));
          result = undefined;
        }
        if (result !== undefined && result !== null) { print(String(result), 'c-out'); outputText += String(result) + '\n'; }
      } else if (lang === 'javascript') {
        print('Running in sandboxed worker…', 'c-dim');
        const res = await runJS(code, stdinVal);
        res.out.forEach(l => { print(l, 'c-out'); outputText += l + '\n'; });
        res.warn.forEach(l => print(l, 'c-warn'));
        res.err.forEach(l => { print(l, 'c-err'); outputText += l + '\n'; });
        print(`(${res.ms} ms)`, 'c-dim');
      } else {
        print(`${info.name} is not compiled in this browser demo.`, 'c-warn');
        print('This interface is prepared for a future secure compiler service —', 'c-dim');
        print('your code is saved and the experiment steps still apply.', 'c-dim');
        print('', 'c-dim');
        print('Tip: switch the language tab above to Python or JavaScript', 'c-dim');
        print('to run this same experiment logic for real.', 'c-dim');
        outputText = `[${info.name} — interface mode: not compiled locally. Switch to Python/JavaScript to execute.]`;
      }
      const ms = Math.round(performance.now() - t0);
      $('#execTime', el).textContent = ms + ' ms';
      statusDot.className = 'status-dot ok';
      statusText.textContent = info.name + ' · finished';
      // capture actual output
      const full = [...consoleBox.querySelectorAll('.c-line')].map(l => l.textContent).join('\n');
      captureActualOutput(exp.id, full);
      logActivity('run', `Ran ${info.name} program in ${exp.title}`);
      persist();
    } catch (err) {
      print(String(err.message || err), 'c-err');
      statusDot.className = 'status-dot err';
      statusText.textContent = 'error';
    } finally {
      busy(false, info.name + ' · ready');
    }
  });
  $('#resetBtn', el).addEventListener('click', () => {
    codeArea.value = (exp.sample && exp.sample.code) || LANG_SAMPLES[lang] || '';
    $('#stdinInput', el).value = (exp.sample && exp.sample.stdin) || '';
    clearConsole();
    consoleBox.innerHTML = '<span class="c-dim">Console reset.</span>';
    toast('Editor reset to the sample program.', 'info');
  });
  $('#loadSampleBtn', el).addEventListener('click', () => {
    codeArea.value = (exp.sample && exp.sample.code) || LANG_SAMPLES[lang] || '';
    $('#stdinInput', el).value = (exp.sample && exp.sample.stdin) || '';
    toast('Sample program loaded.', 'info', 'Loaded');
  });
  $('#saveCodeBtn', el).addEventListener('click', () => {
    persist();
    const progs = Store.get('savedPrograms') || [];
    const existing = progs.find(p => p.expId === exp.id);
    if (existing) { existing.code = codeArea.value; existing.updatedAt = new Date().toISOString(); }
    else progs.unshift({ id: uid(), expId: exp.id, name: exp.title, lang, code: codeArea.value, updatedAt: new Date().toISOString() });
    Store.set('savedPrograms', progs);
    logActivity('save', `Saved program: ${exp.title}`);
    toast('Code saved to this browser and your dashboard.', 'success', 'Saved');
  });
  $$('.seg [data-lang]', el).forEach(b => b.addEventListener('click', () => {
    const newLang = b.dataset.lang;
    if (newLang === lang) return;
    const newInfo = LANG_INFO[newLang];
    // keep user code when switching, but reset if it was the untouched sample
    const wasSample = codeArea.value === (LANG_SAMPLES[lang] || '') || codeArea.value === ((exp.sample && exp.sample.code) || '');
    lang = newLang; info = newInfo;
    $$('.seg [data-lang]', el).forEach(x => x.classList.toggle('on', x.dataset.lang === newLang));
    if (wasSample) codeArea.value = newInfo.runnable ? (LANG_SAMPLES[newLang] || '') : (LANG_SAMPLES[newLang] || '');
    $('.editor-title', el).textContent = `${exp.code.toLowerCase().replace('-', '')}_lab.${lang === 'python' ? 'py' : lang === 'javascript' ? 'js' : lang === 'cpp' ? 'cpp' : lang}`;
    statusText.textContent = info.name + ' · ' + (info.runnable ? 'ready' : 'interface mode');
    clearConsole();
    consoleBox.innerHTML = `<span class="c-dim">Switched to ${info.name}. ${info.note}</span>`;
    toast(`Language switched to ${info.name}.`, 'info', 'Editor');
  }));
  registerCleanup(() => {});
}
window.mountCodeSim = mountCodeSim;
