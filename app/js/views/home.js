/* V-LAB 360 – Landing page & shared small views (about, login, search, 404) */
window.VIEWS = window.VIEWS || {};

/* ---------- Hero illustration (inline SVG, no external images) ---------- */
function heroIllustration() {
  return `
  <svg viewBox="0 0 560 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Futuristic virtual laboratory illustration">
    <defs>
      <linearGradient id="hg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b82f6"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient>
      <linearGradient id="hg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22d3ee" stop-opacity=".9"/><stop offset="1" stop-color="#3b82f6" stop-opacity=".4"/></linearGradient>
      <linearGradient id="hg3" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#ec4899"/></linearGradient>
      <radialGradient id="hglow" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#6366f1" stop-opacity=".35"/><stop offset="1" stop-color="transparent"/></radialGradient>
    </defs>
    <ellipse cx="280" cy="210" rx="260" ry="200" fill="url(#hglow)"/>
    <!-- floating grid -->
    <g stroke="rgba(140,165,255,.22)" stroke-width="1" fill="none">
      <path d="M60 330 Q280 250 500 330"/>
      <path d="M100 360 Q280 285 460 360"/>
      <path d="M140 385 Q280 320 420 385"/>
    </g>
    <!-- central lab bench -->
    <g>
      <rect x="150" y="170" width="260" height="150" rx="16" fill="#0d1734" stroke="url(#hg1)" stroke-width="1.5"/>
      <rect x="150" y="170" width="260" height="34" rx="16" fill="rgba(99,131,255,.15)"/>
      <circle cx="176" cy="187" r="5" fill="#f87171"/><circle cx="196" cy="187" r="5" fill="#fbbf24"/><circle cx="216" cy="187" r="5" fill="#34d399"/>
      <!-- code lines -->
      <g font-family="monospace" font-size="11">
        <text x="170" y="228" fill="#7ee7f5">&lt;experiment id="E-01"&gt;</text>
        <text x="184" y="246" fill="#b79bff">aim: verify truth tables</text>
        <text x="184" y="264" fill="#9fb0d8">run: python · sql · logic</text>
        <text x="184" y="282" fill="#5ce8b4">status: running ▮</text>
        <text x="170" y="302" fill="#7ee7f5">&lt;/experiment&gt;</text>
      </g>
    </g>
    <!-- flask -->
    <g transform="translate(60,90)">
      <path d="M22 0v34L2 78a10 10 0 0 0 9 15h42a10 10 0 0 0 9-15L42 34V0" fill="rgba(34,211,238,.12)" stroke="#22d3ee" stroke-width="2"/>
      <path d="M10 70h44l8 14a10 10 0 0 1-9 9H11a10 10 0 0 1-9-9z" fill="rgba(139,92,246,.5)"/>
      <circle cx="26" cy="82" r="3.4" fill="#a5f3fc" opacity=".9"><animate attributeName="cy" values="86;72;86" dur="2.6s" repeatCount="indefinite"/></circle>
      <circle cx="40" cy="78" r="2.6" fill="#c4b5fd" opacity=".9"><animate attributeName="cy" values="84;70;84" dur="3.2s" repeatCount="indefinite"/></circle>
      <rect x="16" y="-6" width="32" height="8" rx="4" fill="#22d3ee" opacity=".85"/>
    </g>
    <!-- gate chip -->
    <g transform="translate(410,80)">
      <rect x="0" y="0" width="108" height="64" rx="12" fill="#0d1734" stroke="#34d399" stroke-width="1.5"/>
      <path d="M18 14h28a20 20 0 0 1 0 36H18z" fill="none" stroke="#34d399" stroke-width="2"/>
      <circle cx="70" cy="32" r="3" fill="none" stroke="#34d399" stroke-width="2"/>
      <line x1="6" y1="22" x2="18" y2="22" stroke="#34d399" stroke-width="2"/>
      <line x1="6" y1="42" x2="18" y2="42" stroke="#34d399" stroke-width="2"/>
      <line x1="73" y1="32" x2="88" y2="32" stroke="#34d399" stroke-width="2"/>
      <text x="94" y="36" font-size="10" fill="#5ce8b4" font-family="monospace">1</text>
    </g>
    <!-- network nodes -->
    <g transform="translate(400,300)">
      <g stroke="rgba(139,92,246,.7)" stroke-width="1.6">
        <line x1="30" y1="18" x2="82" y2="8"/><line x1="30" y1="18" x2="84" y2="46"/>
        <line x1="30" y1="18" x2="64" y2="66"/><line x1="82" y1="8" x2="84" y2="46"/>
      </g>
      <g fill="#0d1734" stroke="#8b5cf6" stroke-width="2">
        <circle cx="30" cy="18" r="10"/><circle cx="82" cy="8" r="8"/><circle cx="84" cy="46" r="8"/><circle cx="64" cy="66" r="7"/>
      </g>
      <circle r="3.4" fill="#c4b5fd">
        <animateMotion dur="2.4s" repeatCount="indefinite" path="M30 18 L82 8 L84 46 L30 18"/>
      </circle>
    </g>
    <!-- orbiting particles -->
    <g>
      <circle cx="120" cy="60" r="3" fill="#22d3ee" opacity=".8"><animate attributeName="opacity" values=".8;.2;.8" dur="3s" repeatCount="indefinite"/></circle>
      <circle cx="490" cy="230" r="3.6" fill="#8b5cf6" opacity=".7"><animate attributeName="opacity" values=".2;.8;.2" dur="3.6s" repeatCount="indefinite"/></circle>
      <circle cx="90" cy="250" r="2.6" fill="#ec4899" opacity=".7"><animate attributeName="opacity" values=".7;.2;.7" dur="2.8s" repeatCount="indefinite"/></circle>
    </g>
  </svg>`;
}

/* ---------- Landing ---------- */
window.VIEWS.home = () => {
  const featured = LABS.slice(0, 3);
  return `
  <div class="page">
    <section class="hero container">
      <div class="hero-grid">
        <div>
          <span class="eyebrow">Virtual Engineering Laboratory</span>
          <h1 class="display">Experience Engineering <span class="gradient-text">Beyond Classrooms.</span></h1>
          <p class="lead">V-LAB 360 is a free-first platform where engineering students write and execute real code in the browser, simulate circuits, networks and operating systems, train machine-learning models and generate lab reports — no installation, no paid tools, no setup.</p>
          <div class="hero-cta">
            <button class="btn btn-primary btn-lg" data-link onclick="navigate('/labs')">${I.compass} Explore Virtual Labs</button>
            <button class="btn btn-ghost btn-lg" onclick="navigate('/labs/programming')">${I.play} Start Experiment</button>
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><div class="num">6</div><div class="lbl">Virtual Labs</div></div>
            <div class="hero-stat"><div class="num">41</div><div class="lbl">Guided Experiments</div></div>
            <div class="hero-stat"><div class="num">4</div><div class="lbl">Languages &amp; Engines</div></div>
            <div class="hero-stat"><div class="num">100%</div><div class="lbl">Browser-Based</div></div>
          </div>
        </div>
        <div class="hero-visual">
          ${heroIllustration()}
          <div class="float-chip f1">${I.terminal}<span>Python · SQL · JS running live</span></div>
          <div class="float-chip f2">${I.activity}<span>Real simulation, zero setup</span></div>
          <div class="float-chip f3">${I.download}<span>Instant lab reports (PDF)</span></div>
        </div>
      </div>
    </section>

    <section class="section container" id="featured">
      <div class="section-head center">
        <span class="eyebrow" style="justify-content:center">Featured Laboratories</span>
        <h2 class="section-title">Six labs. One futuristic workspace.</h2>
        <p class="section-sub">Each laboratory is a fully interactive environment — not a slideshow. Click any card to open its experiments.</p>
      </div>
      <div class="grid grid-3">
        ${featured.map((l, i) => `
        <div class="card card-pad lab-card card-glow" onclick="navigate('/labs/${l.id}')">
          <div class="lab-top" style="background:linear-gradient(90deg,${l.color},${l.color}66)"></div>
          <div class="lab-icon" style="color:${l.color}">${I[l.icon]}</div>
          <h3>${l.name}</h3>
          <p>${l.tagline}</p>
          <div class="lab-meta"><span class="chip">${I.bookOpen} ${l.stats.experiments} experiments</span><span class="chip c-green">${I.checkCircle} Interactive</span></div>
        </div>`).join('')}
      </div>
      <div class="center mt-20"><button class="btn btn-ghost" onclick="navigate('/labs')">${I.grid} View all six labs ${I.arrowRight}</button></div>
    </section>

    <section class="section container">
      <div class="section-head center">
        <span class="eyebrow" style="justify-content:center">How It Works</span>
        <h2 class="section-title">From theory to result in four steps</h2>
      </div>
      <div class="grid grid-4">
        ${[
          ['Pick an experiment', 'Browse 41 guided experiments across six labs. Every page carries the aim, theory, algorithm and procedure you need before you touch a simulator.'],
          ['Interact &amp; simulate', 'Run Python with Pyodide, execute SQL on SQL.js, drag network devices, wire logic gates, train ML models and schedule processes — all in the browser.'],
          ['Record your output', 'Compare expected vs actual output, answer viva questions and save your programs to your dashboard automatically.'],
          ['Download the report', 'Generate a formatted PDF lab report with your name, experiment details and results in one click — ready to submit.'],
        ].map(([t, d], i) => `<div class="card card-pad step-card"><div class="step-num">${i + 1}</div><h4>${t}</h4><p>${d}</p></div>`).join('')}
      </div>
    </section>

    <section class="section container">
      <div class="grid grid-2 ai-center" style="gap:clamp(24px,4vw,50px)">
        <div>
          <span class="eyebrow">Platform Benefits</span>
          <h2 class="section-title">Built like a premium product, free like a classroom should be.</h2>
          <div class="grid gap-18 mt-20" style="grid-template-columns:1fr">
            ${[
              ['zap', '#3b82f6', 'Zero setup, zero cost', 'No compilers to install, no licenses to buy. Every engine — Python, SQL, logic, ML — runs locally in your browser tab.'],
              ['shield', '#34d399', 'Safe by design', 'Student code never runs on a server. Execution is sandboxed in the browser (Web Workers), so the platform stays safe to host publicly.'],
              ['bookOpen', '#8b5cf6', 'Structured for coursework', 'Every experiment follows the classic lab format: Aim → Theory → Algorithm → Procedure → Output → Result → Viva questions.'],
              ['download', '#22d3ee', 'Reports in one click', 'Auto-generated PDF reports with your details, expected vs actual output and viva answers — formatted and ready to print.'],
            ].map(([ic, c, t, d]) => `
            <div class="feature-row"><div class="feature-ico" style="color:${c};background:${c}1c">${I[ic]}</div>
              <div><h4>${t}</h4><p>${d}</p></div></div>`).join('')}
          </div>
        </div>
        <div class="card card-pad card-glow">
          <h3 class="mb-14" style="font-size:1.05rem">Student learning experience</h3>
          <p class="muted small mb-14">A day in V-LAB 360 — everything below is live in this demo:</p>
          <div class="grid gap-10" style="grid-template-columns:1fr">
            ${[
              ['terminal', 'Write &amp; run Python in seconds', 'The Programming Lab boots Pyodide and executes real code with stdin support.'],
              ['database', 'Query a real SQL engine', 'Create tables, join them and watch the result grid update — SQL.js inside the tab.'],
              ['cpu', 'Wire circuits, see truth tables', 'Toggle switches and the truth table highlights the active row instantly.'],
              ['brain', 'Train ML on your own CSV', 'Upload data, preprocess, split, train KNN or a decision tree and read the confusion matrix.'],
              ['monitor', 'Schedule like an OS', 'Gantt charts, waiting-time tables and page-replacement traces update live.'],
            ].map(([ic, t, d]) => `<div class="feature-row"><div class="feature-ico" style="color:var(--cyan)">${I[ic]}</div><div><h4>${t}</h4><p>${d}</p></div></div>`).join('')}
          </div>
          <button class="btn btn-primary btn-block mt-14" onclick="navigate('/dashboard')">${I.user} Open Student Dashboard</button>
        </div>
      </div>
    </section>

    <section class="section container">
      <div class="card card-pad" style="background:linear-gradient(135deg,rgba(59,130,246,.14),rgba(139,92,246,.14));border-color:var(--stroke-2)">
        <div class="grid grid-2 ai-center gap-24">
          <div>
            <h2 class="section-title" style="font-size:clamp(1.3rem,2.6vw,1.8rem)">Ready to run your first experiment?</h2>
            <p class="muted">Open any lab and press <span class="kbd">Run</span>. No account needed for the demo — progress is saved in your browser.</p>
          </div>
          <div class="flex gap-10 f-wrap" style="justify-content:flex-end">
            <button class="btn btn-primary" onclick="navigate('/labs')">${I.compass} Explore Labs</button>
            <button class="btn btn-ghost" onclick="navigate('/assistant')">${I.bot} Ask the AI Assistant</button>
          </div>
        </div>
      </div>
    </section>
  </div>`;
};

/* ---------- About ---------- */
window.VIEWS.about = () => `
  <div class="page container">
    <div class="page-head">
      <div class="breadcrumbs"><a data-link href="/">Home</a>${I.chevR}<span>About</span></div>
      <h1>About <span class="gradient-text">V-LAB 360</span></h1>
      <p class="desc">A free-first virtual engineering laboratory built as a modern web application — designed to look and feel like a premium educational technology product, not a college management site.</p>
    </div>
    <div class="grid grid-2 gap-24">
      <div class="card card-pad">
        <h3 class="mb-14 flex gap-8 ai-center">${I.info} The platform</h3>
        <p class="muted" style="font-size:.93rem">V-LAB 360 lets engineering students <strong>Learn. Experiment. Simulate. Innovate.</strong> Six laboratory modules cover Programming, DBMS, Computer Networks, Digital Electronics, AI/ML and Operating Systems. Every experiment follows the standard lab structure (Aim, Theory, Algorithm, Procedure, Simulator, Expected Output, Result, Viva) and ends with a downloadable PDF report.</p>
        <p class="muted mt-14" style="font-size:.93rem">This deployment is an interactive <strong>demo</strong>: users, marks, submissions and analytics are clearly-labelled sample data stored only in your browser’s localStorage. Nothing is sent to any server, and no real academic records are involved.</p>
      </div>
      <div class="card card-pad">
        <h3 class="mb-14 flex gap-8 ai-center">${I.layers} Technology stack</h3>
        <div class="grid grid-2 gap-10">
          ${[
            ['Application shell', 'Component-based SPA, hash-free History routing, TypeScript-ready structure'],
            ['Styling', 'Custom futuristic design system: glassmorphism, electric gradients, dark/light themes'],
            ['Python execution', 'Pyodide (CPython → WebAssembly) loaded on demand'],
            ['SQL engine', 'SQL.js — SQLite compiled to WebAssembly, fully in-browser'],
            ['JS execution', 'Isolated Web Worker sandbox with timeout'],
            ['Visualisation', 'Hand-rolled SVG charts (bars, lines, Gantt, confusion matrix) — zero chart dependencies'],
            ['PDF reports', 'jsPDF client-side report generation'],
            ['Persistence', 'LocalStorage for demo progress; Supabase/PostgreSQL integration point reserved'],
          ].map(([t, d]) => `<div class="feature-row"><div class="feature-ico" style="color:var(--accent-2)">${I.chip}</div><div><h4>${t}</h4><p>${d}</p></div></div>`).join('')}
        </div>
      </div>
      <div class="card card-pad">
        <h3 class="mb-14 flex gap-8 ai-center">${I.shield} Data &amp; security model</h3>
        <div class="content" style="color:var(--muted);font-size:.9rem">
          <ul style="padding-left:18px;line-height:1.9">
            <li>Demo progress lives only in your browser (LocalStorage). No personal data is collected or transmitted.</li>
            <li>All demo users, statistics and marks are clearly labelled as demo data and must never be treated as real academic records.</li>
            <li>Student-submitted code never executes on a server — Python and JavaScript run sandboxed inside your tab.</li>
            <li>Production roadmap: Supabase Authentication + PostgreSQL, role-based access control, protected faculty/admin routes and server-side validation.</li>
            <li>Future code-execution services must use isolated workers/containers with CPU, memory, time and network limits.</li>
          </ul>
        </div>
      </div>
      <div class="card card-pad">
        <h3 class="mb-14 flex gap-8 ai-center">${I.rocket} Deployment</h3>
        <p class="muted" style="font-size:.93rem">The project is a static bundle — host it on GitHub Pages, Netlify or Vercel with zero configuration. No server, no database and no paid APIs are required for this first release. A <code class="mono-s" style="color:var(--cyan)">.env.example</code> documents the optional keys reserved for future services.</p>
        <div class="alert a-info mt-14">${I.lightbulb}<div><strong>Tip:</strong> the AI Lab Assistant in this release answers from a built-in educational knowledge base in English and Telugu. An integration point is reserved for an authorised AI API in a future version.</div></div>
      </div>
    </div>
  </div>`;

/* ---------- Login ---------- */
window.VIEWS.login = () => `
  <div class="page container" style="max-width:920px">
    <div class="page-head center" style="display:flex;flex-direction:column;align-items:center">
      <div class="breadcrumbs"><a data-link href="/">Home</a>${I.chevR}<span>Login</span></div>
      <h1>Welcome to <span class="gradient-text">V-LAB 360</span></h1>
      <p class="desc">This is a demo authentication screen — no credentials are verified and nothing is sent anywhere. Choose a demo role to open its dashboard.</p>
    </div>
    <div class="grid grid-3">
      ${[
        ['student', 'user', 'Student', 'Ananya Sharma', 'CSE · 3rd Year · Semester 5', '/dashboard', 'var(--accent)'],
        ['faculty', 'graduation', 'Faculty', 'Dr. Priya Menon', 'CSE · Programming & OS', '/faculty', 'var(--accent-2)'],
        ['admin', 'shield', 'Administrator', 'Demo Admin', 'Platform management', '/admin', 'var(--green)'],
      ].map(([role, ic, title, name, sub, href, c]) => `
      <div class="card card-pad" style="border-color:${c}">
        <div class="flex gap-14 ai-center mb-14">
          <div class="avatar lg" style="background:linear-gradient(135deg,${c},transparent 140%)">${I[ic]}</div>
          <div><h3>${title}</h3><span class="tiny muted">${sub}</span></div>
        </div>
        <p class="muted small mb-14">Signed in as <strong>${name}</strong> (demo user).</p>
        <button class="btn btn-primary btn-block" onclick="doLogin('${role}','${name}','${href}')">${I.login} Continue as ${title}</button>
      </div>`).join('')}
    </div>
    <div class="alert a-warn mt-20">${I.alertTriangle}<div><strong>Demo only:</strong> authentication is simulated. A production build will integrate Supabase Authentication with role-based access control; no real student data must ever be stored in this public demo.</div></div>
  </div>`;

window.doLogin = (role, name, href) => {
  Store.set('role', role);
  Store.set('studentName', name);
  logActivity('login', `Logged in as demo ${role}: ${name}`);
  toast(`Signed in as demo ${role}.`, 'success', 'Demo login');
  navigate(href);
};

/* ---------- Search ---------- */
window.VIEWS.search = (params, search) => {
  const q = ((search && search.get('q')) || (params && params.get && params.get('q')) || '').toLowerCase().trim();
  const results = !q ? [] : EXPERIMENTS.filter(e =>
    e.title.toLowerCase().includes(q) || e.aim.toLowerCase().includes(q) || e.code.toLowerCase().includes(q) ||
    e.lab.includes(q) || DATA.labName(e.lab).toLowerCase().includes(q) ||
    (e.theory || '').toLowerCase().includes(q));
  return `
  <div class="page container">
    <div class="page-head">
      <div class="breadcrumbs"><a data-link href="/">Home</a>${I.chevR}<span>Search</span></div>
      <h1>Search results</h1>
      <p class="desc">${q ? `Showing matches for “<strong>${esc(q)}</strong>”` : 'Type a query to search all 41 experiments.'}</p>
    </div>
    ${!q ? stateBox('search', 'Search the laboratory', 'Use the search bar above, or try: SQL joins, logic gates, scheduling, KNN, topology, recursion…') :
      results.length === 0 ? stateBox('inbox', 'No experiments found', `Nothing matched “${esc(q)}”. Try keywords like python, sql, gates, gantt, knn, topology.`) :
      `<div class="grid gap-10">${results.map(e => expRow(e)).join('')}</div>`}
  </div>`;
};

function expRow(e) {
  const lab = DATA.labById(e.lab);
  return `<div class="list-row" onclick="navigate('/experiments/${e.id}')" style="cursor:pointer">
    <div class="feature-ico" style="color:${lab.color}">${I[lab.icon]}</div>
    <div class="lr-main">
      <div class="lr-title">${e.code} · ${e.title} ${isCompleted(e.id) ? `<span class="badge b-green">${I.check} done</span>` : ''}</div>
      <div class="lr-sub">${lab.name} · ${e.difficulty} · ${e.duration} min</div>
    </div>
    <span class="chip">${I.chevR}</span>
  </div>`;
}
window.expRow = expRow;

/* ---------- 404 ---------- */
window.VIEWS.notfound = () => `
  <div class="page container">
    ${stateBox('alertTriangle', '404 — Page not found', 'That route does not exist. Head back to the laboratory.',
      `<button class="btn btn-primary mt-14" onclick="navigate('/')">${I.home} Back to Home</button>`)}
  </div>`;
