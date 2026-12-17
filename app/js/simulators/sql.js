/* V-LAB 360 – DBMS Lab simulator: SQL.js console, table viewer, ER diagram */

const SQLJS_URL = 'https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/sql-wasm.js';
const SQLJS_WASM = 'https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/sql-wasm.wasm';
let sqljsPromise = null;

function loadSQLJS(onStatus) {
  if (!sqljsPromise) {
    onStatus && onStatus('Downloading SQL engine (SQL.js ~1 MB)…');
    sqljsPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SQLJS_URL;
      s.onload = async () => {
        try {
          onStatus && onStatus('Starting SQLite (WASM)…');
          const SQL = await initSqlJs({ locateFile: () => SQLJS_WASM });
          resolve(SQL);
        } catch (err) { sqljsPromise = null; reject(err); }
      };
      s.onerror = () => { sqljsPromise = null; reject(new Error('Failed to load SQL.js (check internet connection).')); };
      document.head.appendChild(s);
    });
  } else onStatus && onStatus('SQL engine ready (cached)…');
  return sqljsPromise;
}

const DEMO_SCHEMA = `
CREATE TABLE students (roll INTEGER PRIMARY KEY, name TEXT NOT NULL, dept TEXT DEFAULT 'CSE', city TEXT, marks INTEGER, email TEXT);
INSERT INTO students (roll, name, dept, city, marks, email) VALUES
 (101, 'Ananya', 'CSE', 'Vijayawada', 92, 'ananya@vlab.edu'),
 (102, 'Rohit', 'IT', 'Hyderabad', 78, 'rohit@vlab.edu'),
 (103, 'Kavya', 'CSE', 'Vijayawada', 88, 'kavya@vlab.edu'),
 (104, 'Imran', 'ECE', 'Guntur', 74, 'imran@vlab.edu'),
 (105, 'Sneha', 'IT', 'Hyderabad', 95, 'sneha@vlab.edu'),
 (106, 'Arjun', 'ECE', 'Vijayawada', 67, NULL),
 (107, 'Divya', 'CSE', 'Guntur', 81, 'divya@vlab.edu'),
 (108, 'Vamsi', 'IT', 'Vijayawada', 59, NULL);

CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT NOT NULL, credits INTEGER DEFAULT 3);
INSERT INTO courses (id, title, credits) VALUES
 (1, 'Database Systems', 4), (2, 'Operating Systems', 4), (3, 'Machine Learning', 3), (4, 'Computer Networks', 3);

CREATE TABLE enrolments (roll INTEGER REFERENCES students(roll), course_id INTEGER REFERENCES courses(id), marks INTEGER, PRIMARY KEY (roll, course_id));
INSERT INTO enrolments (roll, course_id, marks) VALUES
 (101, 1, 90), (101, 2, 85), (102, 1, 72), (103, 1, 88), (103, 3, 91),
 (104, 2, 65), (105, 1, 94), (105, 3, 89), (107, 2, 80), (107, 4, 76), (108, 1, 55);
`;

function mountSQLSim(el, exp) {
  el.innerHTML = `
  <div class="sim-frame">
    <div class="sim-toolbar">
      <span class="badge b-cyan">${I.database} SQL.js · SQLite in your browser</span>
      <span class="spacer"></span>
      <button class="btn btn-soft btn-sm" id="sqlLoadDemo">${I.database} Load demo schema</button>
      <button class="btn btn-soft btn-sm" id="sqlReset">${I.rotate} Reset database</button>
      <div class="seg"><button class="on" data-tab="sql">SQL Console</button><button data-tab="tables">Table Viewer</button><button data-tab="er">ER Diagram</button></div>
    </div>
    <div id="sqlTabPane" style="padding:0">
      <div class="sim-body">
        <textarea class="code-area" id="sqlArea" spellcheck="false" style="min-height:180px">${esc(exp.sample && exp.sample.code ? exp.sample.code : 'SELECT * FROM students;')}</textarea>
        <div class="flex gap-8 mt-14 f-wrap">
          <button class="btn btn-primary btn-sm" id="sqlRun">${I.play} Execute (Ctrl+Enter)</button>
          <button class="btn btn-soft btn-sm" id="sqlFormatSamples">${I.bookOpen} Load sample</button>
          <span class="tiny muted" id="sqlStatus">Engine idle — run a query or load the demo schema.</span>
        </div>
        <div id="sqlResults" class="mt-14"></div>
      </div>
    </div>
    <div id="tablesTabPane" class="sim-body hidden"></div>
    <div id="erTabPane" class="sim-body hidden">
      <div class="sim-hint mb-8">${I.info}<span>Demo schema relationship diagram — tables (entities) and foreign-key relationships.</span></div>
      <div id="erDiagram" class="sim-canvas-wrap" style="min-height:420px;padding:10px"></div>
    </div>
  </div>`;

  let db = null, SQL = null;
  const status = (t) => { $('#sqlStatus', el).textContent = t; };
  const results = $('#sqlResults', el);

  const ensureDB = async () => {
    if (db) return db;
    status('Starting SQL engine…');
    SQL = await loadSQLJS(msg => status(msg));
    db = new SQL.Database();
    db.run('PRAGMA foreign_keys = ON;');
    db.run(DEMO_SCHEMA);
    status('Demo database ready (students, courses, enrolments).');
    return db;
  };

  const tableHTML = (cols, rows) => {
    if (!rows.length) return `<div class="state-box" style="padding:24px">${I.inbox}<p class="muted small">Query executed — 0 rows returned.</p></div>`;
    return `<div class="table-wrap"><table class="dt"><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(r => `<tr>${r.map(v => `<td>${v === null ? '<span class="muted-2">NULL</span>' : esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="tiny muted mt-8">${rows.length} row${rows.length > 1 ? 's' : ''}</div>`;
  };

  const runQuery = async (sqlText) => {
    await ensureDB();
    const stmts = sqlText.split(';').map(s => s.trim()).filter(Boolean);
    let htmlOut = '', lastText = '', okCount = 0;
    for (const stmt of stmts) {
      try {
        const isSelect = /^\s*(select|pragma|with|explain)/i.test(stmt);
        if (isSelect) {
          const res = db.exec(stmt);
          if (res.length) {
            htmlOut += `<div class="tiny muted mb-8 mono-s">${esc(stmt.slice(0, 90))}${stmt.length > 90 ? '…' : ''}</div>` + tableHTML(res[0].columns, res[0].values);
            lastText += `-- ${stmt.slice(0, 60)}\n` + res[0].values.map(r => r.join('\t')).join('\n') + '\n';
          } else {
            htmlOut += `<div class="alert a-info">${I.info}<div>Statement executed: <code class="mono-s">${esc(stmt.slice(0, 80))}</code></div></div>`;
            lastText += `-- ${stmt.slice(0, 60)}: OK (no rows)\n`;
          }
        } else {
          db.run(stmt);
          const changes = db.getRowsModified();
          htmlOut += `<div class="alert a-success">${I.check}<div><strong>OK</strong> — <code class="mono-s">${esc(stmt.slice(0, 70))}</code> · ${changes} row(s) affected</div></div>`;
          lastText += `-- ${stmt.slice(0, 60)}: OK, ${changes} rows affected\n`;
        }
        okCount++;
      } catch (err) {
        htmlOut += `<div class="alert a-warn" style="border-color:rgba(248,113,113,.4)">${I.alertCircle}<div><strong>SQL error:</strong> ${esc(err.message)}<br/><span class="tiny mono-s">in: ${esc(stmt.slice(0, 90))}</span></div></div>`;
        lastText += `-- ERROR: ${err.message}\n`;
        break;
      }
    }
    results.innerHTML = htmlOut || '<div class="alert a-info">Nothing to execute.</div>';
    status(`${okCount} statement(s) executed.`);
    if (lastText) captureActualOutput(exp.id, lastText.trim());
    logActivity('sql', `Executed SQL in ${exp.title}`);
  };

  const renderTables = async () => {
    await ensureDB();
    const pane = $('#tablesTabPane', el);
    const res = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
    const tables = res.length ? res[0].values.flat() : [];
    if (!tables.length) { pane.innerHTML = stateBox('table', 'No tables', 'Run CREATE TABLE statements to add tables.'); return; }
    pane.innerHTML = `<div class="sim-hint mb-14">${I.table}<span>${tables.length} table(s) in the demo database. All data lives in your browser tab.</span></div>
      <div class="flex gap-8 f-wrap mb-14">${tables.map(t => `<button class="chip c-cyan" data-table="${t}">${I.table} ${t}</button>`).join('')}</div>
      <div id="tableDetail"></div>`;
    const show = (t) => {
      const r = db.exec(`SELECT * FROM ${t} LIMIT 50`);
      const cnt = db.exec(`SELECT COUNT(*) FROM ${t}`);
      $('#tableDetail', el).innerHTML = `
        <h4 class="mb-8 mono-s" style="color:var(--cyan)">SELECT * FROM ${t}</h4>
        ${r.length ? tableHTML(r[0].columns, r[0].values) : '<p class="muted small">Empty table.</p>'}
        <div class="tiny muted mt-8">${cnt[0].values[0][0]} total rows (showing up to 50)</div>`;
    };
    $$('[data-table]', pane).forEach(b => b.addEventListener('click', () => show(b.dataset.table)));
    show(tables[0]);
  };

  const renderER = async () => {
    await ensureDB();
    const res = db.exec("SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
    const tables = res.length ? res[0].values : [];
    const entities = [
      { name: 'students', x: 40, y: 40, color: '#3b82f6', cols: ['roll (PK)', 'name', 'dept', 'city', 'marks', 'email'] },
      { name: 'enrolments', x: 300, y: 90, color: '#8b5cf6', cols: ['roll (FK)', 'course_id (FK)', 'marks'] },
      { name: 'courses', x: 540, y: 40, color: '#22d3ee', cols: ['id (PK)', 'title', 'credits'] },
    ];
    const W = 800, H = 430;
    const links = [
      { from: 'students', to: 'enrolments', label: '1 : N' },
      { from: 'courses', to: 'enrolments', label: '1 : N' },
    ];
    $('#erDiagram', el).innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" style="width:100%;min-width:640px;height:auto">
      <defs><marker id="erArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#8b5cf6"/></marker></defs>
      ${links.map(l => {
        const a = entities.find(e => e.name === l.from), b = entities.find(e => e.name === l.to);
        const x1 = a.x + 250, y1 = a.y + 60, x2 = b.x + 10, y2 = b.y + 50;
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8b5cf6" stroke-width="2" stroke-dasharray="6 4" marker-start="url(#erArrow)" marker-end="url(#erArrow)"/>
          <text x="${(x1 + x2) / 2 - 10}" y="${(y1 + y2) / 2 - 8}" fill="#b79bff" font-size="12" font-weight="700">${l.label}</text>`;
      }).join('')}
      ${entities.map(e => `
        <g>
          <rect x="${e.x}" y="${e.y}" width="250" height="${44 + e.cols.length * 24 + 10}" rx="12" fill="#0d1734" stroke="${e.color}" stroke-width="1.6"/>
          <rect x="${e.x}" y="${e.y}" width="250" height="36" rx="12" fill="${e.color}33"/>
          <text x="${e.x + 125}" y="${e.y + 24}" text-anchor="middle" fill="${e.color}" font-size="15" font-weight="800" font-family="monospace">${e.name}</text>
          ${e.cols.map((c, i) => `<text x="${e.x + 16}" y="${e.y + 58 + i * 24}" fill="#c8d6f7" font-size="12" font-family="monospace">${c}</text>`).join('')}
        </g>`).join('')}
      <text x="${W / 2}" y="${H - 14}" text-anchor="middle" fill="#6c7fae" font-size="12">students — enrolments — courses · many-to-many resolved by the enrolments junction table</text>
    </svg>`;
  };

  // tabs
  $$('.seg [data-tab]', el).forEach(b => b.addEventListener('click', () => {
    $$('.seg [data-tab]', el).forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    $('#sqlTabPane', el).classList.toggle('hidden', b.dataset.tab !== 'sql');
    $('#tablesTabPane', el).classList.toggle('hidden', b.dataset.tab !== 'tables');
    $('#erTabPane', el).classList.toggle('hidden', b.dataset.tab !== 'er');
    if (b.dataset.tab === 'tables') renderTables();
    if (b.dataset.tab === 'er') renderER();
  }));

  $('#sqlRun', el).addEventListener('click', () => runQuery($('#sqlArea', el).value));
  $('#sqlArea', el).addEventListener('keydown', (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') { ev.preventDefault(); runQuery($('#sqlArea', el).value); }
    if (ev.key === 'Tab') { ev.preventDefault(); const t = ev.target; t.setRangeText('  ', t.selectionStart, t.selectionEnd, 'end'); }
  });
  $('#sqlFormatSamples', el).addEventListener('click', () => {
    $('#sqlArea', el).value = exp.sample && exp.sample.code ? exp.sample.code : DEMO_SCHEMA;
    toast('Sample SQL loaded.', 'info');
  });
  $('#sqlLoadDemo', el).addEventListener('click', async () => {
    await ensureDB();
    toast('Demo schema loaded: students, courses, enrolments.', 'success', 'Database ready');
  });
  $('#sqlReset', el).addEventListener('click', async () => {
    if (db) { db.close(); db = new SQL.Database(); db.run('PRAGMA foreign_keys = ON;'); db.run(DEMO_SCHEMA); }
    else await ensureDB();
    results.innerHTML = '';
    status('Database reset to demo state.');
    toast('Database reset to the demo schema.', 'info');
  });

  // auto-init engine + run sample on first open
  ensureDB().then(() => { status('Demo database ready (students, courses, enrolments). Press Execute.'); }).catch(err => {
    status('Failed to load SQL.js: ' + err.message);
    results.innerHTML = `<div class="alert a-warn" style="border-color:rgba(248,113,113,.4)">${I.wifi}<div><strong>Could not download the SQL engine.</strong> An internet connection is needed once (the engine is cached afterwards). Check the connection and press Reset database.</div></div>`;
  });
}
window.mountSQLSim = mountSQLSim;
