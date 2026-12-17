/* V-LAB 360 – AI Lab Assistant (local knowledge base, EN/Telugu) + PDF report generation */
window.VIEWS = window.VIEWS || {};

/* ============ Local educational knowledge base (honest, no fake AI) ============ */
const KB = {
  'python': { en: `Python is a high-level, dynamically typed language. In V-LAB 360 it runs <strong>for real</strong> through Pyodide — CPython compiled to WebAssembly — right in your browser tab.<br><br><strong>Key points for labs:</strong><ul><li>Use <code>print()</code> for output and f-strings for formatting.</li><li><code>input()</code> is replaced by the stdin box under the editor.</li><li>Files work through Pyodide's in-memory virtual filesystem.</li></ul>Try experiment P-01 to see it in action.`, te: `Python ఒక high-level, dynamically typed భాష. V-LAB 360 లో ఇది Pyodide (CPython → WebAssembly) ద్వారా మీ browser లోనే నిజంగా నడుస్తుంది.<br><br><strong>ముఖ్య ప్రశ్నలు:</strong><ul><li>output కోసం <code>print()</code>, formatting కోసం f-strings వాడండి.</li><li>input అవసరమైతే editor కింద stdin box వాడండి.</li><li>Files Pyodide virtual filesystem లో పనిచేస్తాయి.</li></ul>P-01 experiment ప్రయత్నించి చూడండి.` },
  'sql': { en: `SQL structures queries in this order: <code>SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY</code>.<br><br><strong>Lab tips:</strong><ul><li>Filter rows with WHERE, filter groups with HAVING.</li><li>INNER JOIN keeps only matches; LEFT JOIN keeps all left rows.</li><li><code>LIKE 'A%'</code> matches text starting with A.</li></ul>Open the DBMS Lab — the SQL engine is real SQLite (SQL.js) in your browser.`, te: `SQL query క్రమం: <code>SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY</code>.<br><br><strong>Lab చిట్కాలు:</strong><ul><li>వరుసలు (rows) ఫిల్టర్ చేయడానికి WHERE, గ్రూపులను ఫిల్టర్ చేయడానికి HAVING.</li><li>INNER JOIN సరిపోలిన వరుసలు మాత్రమే; LEFT JOIN ఎడమ టేబుల్ అన్నీ ఇస్తుంది.</li><li><code>LIKE 'A%'</code> — A తో మొదలయ్యే పేర్లు.</li></ul>DBMS Lab తెరవండి — అది నిజమైన SQLite (SQL.js).` },
  'scheduling': { en: `CPU scheduling decides which ready process runs next.<br><br><strong>Quick map:</strong><ul><li><strong>FCFS</strong> — arrival order; suffers the convoy effect.</li><li><strong>SJF</strong> — shortest burst first; optimal average waiting time.</li><li><strong>Priority</strong> — highest priority first; add aging to prevent starvation.</li><li><strong>Round Robin</strong> — fixed quantum; fair and responsive.</li></ul>Waiting time = start − arrival; turnaround = completion − arrival. Use the OS Lab to compare all four on the same data.`, te: `CPU scheduling అంటే ready ఉన్న process లలో ఎవరు ముందు నడుస్తారో నిర్ణయించడం.<br><br><strong>క్లుప్తంగా:</strong><ul><li><strong>FCFS</strong> — వచ్చిన క్రమంలోనే; convoy effect ఉంటుంది.</li><li><strong>SJF</strong> — తక్కువ burst ముందు; average waiting time అత్యల్పం.</li><li><strong>Priority</strong> — ఎక్కువ priority ముందు; starvation నివారించడానికి aging వాడండి.</li><li><strong>Round Robin</strong> — నిర్ణీత quantum; fair.</li></ul>OS Lab లో నాలుగింటినీ ఒకే data మీద పోల్చండి.` },
  'gates': { en: `Logic gates implement Boolean functions.<br><br><strong>Truth table essentials:</strong><ul><li>AND → 1 only when all inputs are 1.</li><li>OR → 1 when any input is 1.</li><li>NAND / NOR are universal — every circuit can be built from either alone.</li><li>XOR → 1 when inputs differ (parity, adders).</li></ul>In the Digital Electronics Lab, toggle switches and watch the truth table highlight the active row.`, te: `Logic gates అంటే Boolean functions ను హార్డ్‌వేర్‌లో అమలు చేసేవి.<br><br><strong>ముఖ్యమైనవి:</strong><ul><li>AND → అన్ని inputs 1 అయినప్పుడు మాత్రమే 1.</li><li>OR → ఏదైనా ఒకటి 1 అయితే 1.</li><li>NAND / NOR universal — ఏ circuit నైనా ఇవి రెండోటితోనే తయారు చేయవచ్చు.</li><li>XOR → inputs భిన్నంగా ఉంటే 1.</li></ul>Digital Electronics Lab లో switches మార్చి truth table చూడండి.` },
  'topology': { en: `Network topologies describe how devices connect.<br><br><strong>Compare:</strong><ul><li><strong>Star</strong> — central switch; one cable fault affects one node, switch is a single point of failure.</li><li><strong>Bus</strong> — shared backbone; cheap but one break splits the network.</li><li><strong>Ring</strong> — token passing, no collisions; one node failure breaks the loop.</li><li><strong>Mesh</strong> — n(n−1)/2 links, maximum redundancy.</li></ul>Build each preset in the Networks Lab and delete a link to see the failure behaviour.`, te: `Topology అంటే devices ఎలా కలిపి ఉన్నాయో అనే నిర్మాణం.<br><br><strong>పోలిక:</strong><ul><li><strong>Star</strong> — మధ్యలో switch; ఒక కేబుల్ పాడైతే ఒక node మాత్రమే దెబ్బతింటుంది.</li><li><strong>Bus</strong> — ఒకే backbone; చౌకగా ఉంటుంది కానీ ఒక చోట పగిలితే నెట్‌వర్క్ రెండుగా చీలుతుంది.</li><li><strong>Ring</strong> — token passing; ఒక node పాడైతే పూరా రింగ్ ఆగిపోతుంది.</li><li><strong>Mesh</strong> — n(n−1)/2 లింకులు; ఎక్కువ redundancy.</li></ul>Networks Lab లో ప్రతి preset వాడి ఒక link డిలీట్ చేసి చూడండి.` },
  'knn': { en: `KNN classifies a sample by majority vote among its K nearest neighbours (Euclidean distance).<ul><li>Small K → noise-sensitive (overfitting); large K → over-smoothed.</li><li><strong>Always scale features</strong> — KNN is distance-based.</li><li>Lazy learner: no training phase, all work at prediction time.</li></ul>Train it in the AI/ML Lab and compare K=1, 3, 9.`, te: `KNN — కొత్త sample దగ్గరగా ఉన్న K neighbours లో ఎక్కువ votes ఉన్న class ను ఇస్తుంది.<ul><li>చిన్న K → noise పట్టుకుంటుంది; పెద్ద K → చాలా smooth.</li><li><strong>features స్కేలింగ్ తప్పనిసరి</strong> — KNN దూరం మీద ఆధారపడినది.</li><li>Lazy learner: training ఉండదు, prediction మీదనే పని.</li></ul>AI/ML Lab లో K=1, 3, 9 పోల్చండి.` },
  'regression': { en: `Linear regression fits y = mx + c by least squares.<ul><li>Slope m and intercept c minimise squared error.</li><li>RMSE is in the units of y; R² is the fraction of variance explained (1 = perfect).</li><li>Split train/test — evaluating on training data hides overfitting.</li></ul>Experiment M-03 trains it live on the sample dataset.`, te: `Linear regression అంటే y = mx + c అనే లైన్‌ను least squares తో ఫిట్ చేయడం.<ul><li>m (slope), c (intercept) squared error ను తగ్గిస్తాయి.</li><li>RMSE — y యూనిట్లలో; R² — వివరించిన variance వాటా (1 = పర్ఫెక్ట్).</li><li>train/test split లేకుంటే overfitting కనిపించదు.</li></ul>M-03 experiment చూడండి.` },
  'flipflop': { en: `A flip-flop stores one bit and changes only on a clock edge.<ul><li><strong>SR</strong> — Set/Reset; S=R=1 is invalid.</li><li><strong>D</strong> — copies D to Q on each edge (registers).</li><li><strong>JK</strong> — like SR but J=K=1 <em>toggles</em> (no invalid state).</li></ul>The Flip-Flop Lab pulses a clock and logs every state change.`, te: `Flip-flop ఒక బిట్ నిల్వ చేస్తుంది; clock edge మీదనే మారుతుంది.<ul><li><strong>SR</strong> — Set/Reset; S=R=1 invalid.</li><li><strong>D</strong> — ప్రతి edge మీద D ను Q కి copy చేస్తుంది.</li><li><strong>JK</strong> — J=K=1 అయినప్పుడు toggle అవుతుంది (invalid state లేదు).</li></ul>Flip-Flop Lab లో ప్రయోగించండి.` },
  'page replacement': { en: `Page replacement chooses a victim when a page fault occurs with full frames.<ul><li><strong>FIFO</strong> — evicts the oldest page; subject to Belady's anomaly.</li><li><strong>LRU</strong> — evicts the least recently used; exploits locality.</li></ul>Try the classic Belady string 1,2,3,4,1,2,5,1,2,3,4,5 with 3 vs 4 frames in the OS Lab.`, te: `Frames నిండి page fault వచ్చినప్పుడు ఏ page తొలగించాలో నిర్ణయించడం page replacement.<ul><li><strong>FIFO</strong> — పాత page బయటకు; Belady's anomaly ఉంటుంది.</li><li><strong>LRU</strong> — ఇటీవల వాడనిది బయటకు.</li></ul>OS Lab లో Belady string 3 vs 4 frames ప్రయత్నించండి.` },
  'banker': { en: `The Banker's algorithm checks whether granting a request keeps the system in a <strong>safe state</strong>.<ul><li>Need = Max − Allocation.</li><li>A process can finish if Need ≤ Available; finishing releases its resources.</li><li>All finishable → safe sequence exists; otherwise unsafe (possible deadlock).</li></ul>Run it with different Available values in the OS Lab.`, te: `Banker's algorithm — ఒక request ఇచ్చాక system safe state లో ఉంటుందో లేదో చెక్ చేస్తుంది.<ul><li>Need = Max − Allocation.</li><li>Need ≤ Available అయితే ఆ process పూర్తి కాగలదు; resources విడిపోతాయి.</li><li>అన్నీ పూర్తవుతే safe sequence ఉంది; లేకపోతే unsafe.</li></ul>OS Lab లో వేర్వేరు Available values తో ప్రయత్నించండి.` },
  'report': { en: `Every experiment page has a <strong>Download PDF Report</strong> button. It generates a complete lab report (aim, theory, algorithm, procedure, expected &amp; actual output, result, viva) using your browser's name/roll details from the dashboard. Reports are produced locally with jsPDF — nothing is uploaded.`, te: `ప్రతి experiment పేజీలో <strong>Download PDF Report</strong> బటన్ ఉంది. అది aim, theory, algorithm, procedure, output, result, viva ఉన్న పూర్తి lab report ను browser లోనే తయారు చేస్తుంది (jsPDF తో). ఏమీ upload అవ్వదు.` },
};
const KB_KEYS = Object.keys(KB);

function answerQuestion(q, lang) {
  const ql = q.toLowerCase();
  // viva questions (require at least 2 significant word matches)
  let bestViva = null, bestScore = 0;
  for (const e of EXPERIMENTS) {
    for (const v of (e.viva || [])) {
      const words = v.q.toLowerCase().split(/\W+/).filter(w => w.length > 3);
      if (words.length < 2) continue;
      const hits = words.filter(w => ql.includes(w)).length;
      const score = hits / words.length;
      if (hits >= 2 && score > bestScore) {
        bestScore = score;
        bestViva = { e, v };
      }
    }
  }
  if (bestViva && bestScore >= 0.6) {
    const { e, v } = bestViva;
    return { title: `Viva: ${v.q}`, html: `<strong>Answer:</strong> ${v.a}<br><br><span class="tiny muted">From experiment ${e.code} · ${e.title} — <a data-link href="/experiments/${e.id}" style="color:var(--cyan)">open experiment</a></span>` };
  }
  // topic knowledge base
  const keyMap = [
    ['python', ['python', 'pyodide', 'print', 'loop', 'recursion', 'function', 'list', 'dictionary']],
    ['sql', ['sql', 'join', 'query', 'select', 'database', 'table', 'primary key', 'group by', 'normalize']],
    ['scheduling', ['fcfs', 'sjf', 'srtf', 'round robin', 'scheduling', 'priority', 'gantt', 'cpu', 'convoy', 'starvation', 'turnaround', 'waiting time']],
    ['gates', ['gate', 'and or', 'nand', 'nor', 'xor', 'truth table', 'adder', 'multiplexer', 'mux', 'comparator', 'boolean', 'de morgan']],
    ['topology', ['topology', 'star', 'bus', 'ring', 'mesh', 'network', 'switch', 'router', 'ip', 'ping', 'lan', 'packet']],
    ['knn', ['knn', 'k-nearest', 'nearest neighbour', 'neighbor', 'classification', 'confusion', 'precision', 'recall', 'accuracy', 'decision tree', 'classification']],
    ['regression', ['regression', 'linear', 'rmse', 'r2', 'r²', 'mse', 'overfit', 'train', 'test split', 'dataset', 'machine learning', 'scaling', 'one-hot']],
    ['flipflop', ['flip', 'flop', 'clock', 'latch', 'jk', 'register', 'sequential']],
    ['page replacement', ['page', 'fifo', 'lru', 'frame', 'belady', 'virtual memory', 'paging']],
    ['banker', ['banker', 'deadlock', 'safe state', 'safe sequence']],
    ['report', ['report', 'pdf', 'download']],
  ];
  for (const [key, words] of keyMap) {
    if (words.some(w => ql.includes(w))) {
      const entry = KB[key][lang === 'te' ? 'te' : 'en'];
      return { title: key.charAt(0).toUpperCase() + key.slice(1), html: entry };
    }
  }
  // generic guidance
  const generic = {
    en: `I can help with experiment concepts, programming doubts, viva practice and lab workflows. Try asking about:<ul>${KB_KEYS.slice(0, 8).map(k => `<li>${k}</li>`).join('')}</ul>Or pick an experiment from <a data-link href="/labs" style="color:var(--cyan)">Explore Labs</a> and press "Practice viva with AI Assistant" on its page.`,
    te: `నేను experiment concepts, programming doubts, viva practice లో సహాయపడగలను. ఈ topics గురించి అడగండి:<ul>${KB_KEYS.slice(0, 8).map(k => `<li>${k}</li>`).join('')}</ul>లేదా <a data-link href="/labs" style="color:var(--cyan)">Explore Labs</a> నుండి ఒక experiment తీసుకుని "Practice viva" నొక్కండి.`,
  };
  return { title: 'Guidance', html: generic[lang === 'te' ? 'te' : 'en'] };
}

/* ============ Assistant view ============ */
const ASSISTANT_SUGGESTIONS = {
  en: ['Explain Python loops', 'What is a JOIN in SQL?', 'Difference between FCFS and SJF', 'Why is NAND a universal gate?', 'Explain KNN classification', 'What is Belady\'s anomaly?', 'How do I download my lab report?'],
  te: ['Python loops వివరించండి', 'SQL JOIN అంటే ఏమిటి?', 'Star topology వివరించండి', 'KNN ఎలా పనిచేస్తుంది?', 'Round Robin scheduling ఏమిటి?'],
};

window.VIEWS.assistant = (params, search) => {
  const getQ = () => (search && search.get('q')) || (params && params.get && params.get('q')) || '';
  const initialQ = getQ();
  return `
  <div class="page container">
    <div class="page-head">
      <div class="breadcrumbs"><a data-link href="/">Home</a>${I.chevR}<span>AI Lab Assistant</span></div>
      <div class="flex gap-14 f-wrap ai-center">
        <div class="avatar lg" style="background:var(--grad)">${I.bot}</div>
        <div style="flex:1;min-width:220px">
          <h1>AI Lab Assistant</h1>
          <p class="desc">Experiment explanations, programming doubts and viva guidance — in English and Telugu (తెలుగు).</p>
        </div>
        <div class="seg" id="langSeg"><button class="on" data-lang="en">${I.languages} English</button><button data-lang="te">తెలుగు</button></div>
      </div>
    </div>
    <div class="card chat-wrap" style="padding:0">
      <div class="chat-scroll" id="chatScroll">
        <div class="chat-msg">
          <div class="chat-avatar avatar-ai">${I.bot}</div>
          <div class="chat-bubble">
            <strong>Namaste! I'm the V-LAB 360 Lab Assistant.</strong><br>
            Ask me about any experiment topic — Python, SQL, logic gates, networking, scheduling, machine learning — or practice viva questions. I currently answer from a built-in educational knowledge base (English &amp; Telugu); a real AI API integration point is reserved for the next version.
            <div class="mt-8 tiny muted">Tip: ask "what is a JOIN in SQL?" or "explain round robin scheduling".</div>
          </div>
        </div>
      </div>
      <div class="chat-inputbar" style="border-top:1px solid var(--stroke)">
        <input id="chatInput" placeholder="Ask about an experiment, concept or viva question…" autocomplete="off"/>
        <button class="btn btn-primary" id="chatSend">${I.send}</button>
      </div>
    </div>
    <div class="flex gap-8 f-wrap mt-14" id="suggBox"></div>
  </div>`;
};
window.VIEWS.assistant.after = (params, search) => {
  let lang = 'en';
  const scroll = $('#chatScroll'), input = $('#chatInput'), send = $('#chatSend');
  const history = Store.get('chatHistory') || [];
  const initialQ = (search && search.get('q')) || (params && params.get && params.get('q')) || '';

  const renderMsg = (who, html, isUserText) => {
    const div = document.createElement('div');
    div.className = 'chat-msg' + (who === 'me' ? ' self' : '');
    div.innerHTML = `<div class="chat-avatar ${who === 'me' ? 'avatar-me' : 'avatar-ai'}">${who === 'me' ? I.user : I.bot}</div>
      <div class="chat-bubble">${isUserText ? esc(html) : html}</div>`;
    scroll.appendChild(div);
    scroll.scrollTop = scroll.scrollHeight;
    return div;
  };
  const showTyping = () => {
    const div = document.createElement('div');
    div.className = 'chat-msg';
    div.innerHTML = `<div class="chat-avatar avatar-ai">${I.bot}</div><div class="chat-bubble"><span class="typing-dots"><span></span><span></span><span></span></span></div>`;
    scroll.appendChild(div);
    scroll.scrollTop = scroll.scrollHeight;
    return div;
  };
  const ask = (q) => {
    if (!q.trim()) return;
    renderMsg('me', q, true);
    input.value = '';
    const typing = showTyping();
    setTimeout(() => {
      typing.remove();
      const { title, html } = answerQuestion(q, lang);
      renderMsg('bot', `<strong>${esc(title)}</strong><br>${html}`);
      const h = Store.get('chatHistory') || [];
      h.unshift({ q, at: new Date().toISOString(), lang });
      Store.set('chatHistory', h.slice(0, 50));
    }, 550 + Math.random() * 500);
  };
  send.addEventListener('click', () => ask(input.value));
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') ask(input.value); });

  const renderSugg = () => {
    $('#suggBox').innerHTML = (ASSISTANT_SUGGESTIONS[lang]).map(s => `<button class="suggest-pill">${esc(s)}</button>`).join('');
    $$('#suggBox .suggest-pill').forEach(b => b.addEventListener('click', () => ask(b.textContent)));
  };
  $$('#langSeg button').forEach(b => b.addEventListener('click', () => {
    $$('#langSeg button').forEach(x => x.classList.remove('on'));
    b.classList.add('on'); lang = b.dataset.lang;
    renderMsg('bot', lang === 'te'
      ? '<strong>తెలుగు మోడ్‌కి మారాను!</strong> Python, SQL, gates, networking, scheduling, ML topics గురించి తెలుగులో అడగండి.'
      : '<strong>Switched to English mode.</strong> Ask me about any lab topic or viva question.');
    renderSugg();
  }));
  renderSugg();
  if (history.length) renderMsg('bot', `<span class="tiny muted">Welcome back — you have ${history.length} earlier question(s) saved in this browser.</span>`);
  if (initialQ) setTimeout(() => ask(initialQ), 300);
};

/* ============ PDF report generation (jsPDF) ============ */
let jsPDFPromise = null;
async function ensureJSPDF() {
  if (window.jspdf && window.jspdf.jsPDF) return window.jspdf;
  if (!jsPDFPromise) {
    jsPDFPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js';
      s.onload = () => resolve(window.jspdf);
      s.onerror = () => { jsPDFPromise = null; reject(new Error('Failed to load jsPDF')); };
      document.head.appendChild(s);
    });
  }
  return jsPDFPromise;
}

window.downloadReport = async (expId) => {
  const e = DATA.expById(expId) || (Store.get('customExperiments') || []).find(x => x.id === expId);
  if (!e) { toast('Experiment not found.', 'error'); return; }
  const lab = DATA.labById(e.lab);
  const progress = (Store.get('progress') || {})[e.id] || {};
  const name = Store.get('studentName') || 'Demo Student';
  toast('Generating PDF report…', 'info', 'Please wait');
  let jspdf;
  try { jspdf = await ensureJSPDF(); } catch (err) { toast('Could not load the PDF engine (internet needed once).', 'error'); return; }
  const doc = new jspdf.jsPDF();
  const W = 210, M = 16; let y = 0;
  const line = (text, opts = {}) => {
    const size = opts.size || 10.5;
    doc.setFontSize(size);
    doc.setFont(opts.font || 'helvetica', opts.style || 'normal');
    const lines = doc.splitTextToSize(String(text), W - 2 * M);
    for (const l of lines) {
      if (y > 275) { doc.addPage(); y = 20; }
      doc.setTextColor(opts.color ? opts.color[0] : 30, opts.color ? opts.color[1] : 34, opts.color ? opts.color[2] : 44);
      doc.text(l, M, y);
      y += size * 0.45;
    }
    y += opts.gap ?? 2;
  };
  const heading = (t) => { y += 3; line(t, { size: 12.5, style: 'bold', color: [37, 64, 143], gap: 1 }); y += 1; };
  const strip = (html) => String(html).replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|div)>/gi, '\n').replace(/<li>/gi, '• ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

  // header band
  doc.setFillColor(12, 22, 54); doc.rect(0, 0, W, 34, 'F');
  doc.setFillColor(59, 130, 246); doc.rect(0, 34, W, 1.6, 'F');
  doc.setTextColor(255, 255, 255); doc.setFontSize(17); doc.setFont('helvetica', 'bold');
  doc.text('V-LAB 360 · Virtual Engineering Laboratory', M, 14);
  doc.setFontSize(9.5); doc.setFont('helvetica', 'normal'); doc.setTextColor(180, 200, 255);
  doc.text('Learn. Experiment. Simulate. Innovate. — Lab Report (demo)', M, 21);
  doc.text('Generated ' + new Date().toLocaleString(), M, 27);
  y = 44;

  line(`${lab.name} — Experiment ${e.code}`, { size: 15, style: 'bold', color: [15, 25, 60] });
  line(e.title, { size: 11.5, style: 'bold', color: [70, 90, 140] });
  y += 2;
  // student box
  doc.setDrawColor(200, 210, 235); doc.setFillColor(244, 247, 255);
  doc.roundedRect(M, y - 4, W - 2 * M, 24, 2.5, 2.5, 'FD');
  doc.setFontSize(9.5); doc.setTextColor(60, 70, 100);
  doc.text(`Name: ${name} (demo student)`, M + 5, y + 2);
  doc.text(`Roll No: 22CSE001 · Dept: CSE · Year 3 · Sem 5`, M + 5, y + 8);
  doc.text(`Status: ${progress.completed ? 'COMPLETED' : 'In progress'} · Difficulty: ${e.difficulty} · Duration: ${e.duration} min`, M + 5, y + 14);
  y += 28;

  heading('1. Aim'); line(strip(e.aim));
  heading('2. Theory'); line(strip(e.theory).slice(0, 1800) + (strip(e.theory).length > 1800 ? '…' : ''));
  heading('3. Tools Required'); line((e.tools || []).map(t => '• ' + t).join('\n'));
  heading('4. Algorithm'); line((e.algorithm || []).map((a, i) => `${i + 1}. ${strip(a)}`).join('\n'));
  heading('5. Procedure'); line((e.procedure || []).map((a, i) => `${i + 1}. ${strip(a)}`).join('\n'));
  heading('6. Expected Output'); line(strip(e.expected));
  heading('7. Actual Output');
  line(progress.output ? strip(progress.output).slice(0, 1200) : '(Not captured — run the simulator and re-download.)', { font: 'courier', size: 9.5 });
  heading('8. Result');
  line(progress.notes ? strip(progress.notes) : (progress.completed ? 'Experiment completed successfully; actual output matched the expected output.' : 'Result pending — complete the experiment in the simulator.'));
  if (progress.completedAt) line('Completed on ' + new Date(progress.completedAt).toLocaleString(), { size: 9, color: [90, 100, 130] });
  heading('9. Viva Questions');
  (e.viva || []).forEach((v, i) => {
    line(`Q${i + 1}. ${strip(v.q)}`, { style: 'bold', size: 10 });
    line('A. ' + strip(v.a), { size: 9.5, color: [70, 80, 110] });
  });
  y += 4;
  if (y > 260) { doc.addPage(); y = 20; }
  doc.setDrawColor(210, 218, 240); doc.line(M, y, W - M, y); y += 7;
  line('Signature of Student: ______________________          Faculty Signature: ______________________', { size: 9.5, color: [90, 100, 130] });
  line('— This report was generated in the browser by V-LAB 360 (demo). Marks shown anywhere in the platform are simulated and are not real academic records.', { size: 8.5, color: [130, 140, 170] });

  doc.save(`${e.code}-${e.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-report.pdf`);
  const reports = Store.get('reports') || [];
  reports.unshift({ id: uid(), expId: e.id, title: `${e.code} · ${e.title}`, createdAt: new Date().toISOString() });
  Store.set('reports', reports.slice(0, 20));
  logActivity('report', `Downloaded lab report for ${e.title}`);
  toast('Lab report downloaded.', 'success', 'PDF ready');
};
