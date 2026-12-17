/* V-LAB 360 – core utilities: DOM helpers, toasts, modal, store, theme */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = (name, cls) => `<span class="ic ${cls||''}" style="display:inline-flex">${I[name]||I.info}</span>`;
const debounce = (fn, ms = 250) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const fmtDate = (iso) => { const d = new Date(iso); return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };
const fmtDateTime = (iso) => { const d = new Date(iso); return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + ', ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }); };
const uid = () => 'id-' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- Toasts ---------- */
function toast(msg, type = 'info', title = '') {
  let stack = $('.toast-stack');
  if (!stack) { stack = document.createElement('div'); stack.className = 'toast-stack'; document.body.appendChild(stack); }
  const cfg = { success: ['checkCircle', 't-success', 'Success'], error: ['alertCircle', 't-error', 'Error'], info: ['info', 't-info', 'Notice'] }[type] || ['info', 't-info', 'Notice'];
  const el = document.createElement('div');
  el.className = `toast ${cfg[1]}`;
  el.innerHTML = `${icon(cfg[0])}<div><div class="t-title">${esc(title || cfg[2])}</div><div class="t-msg">${esc(msg)}</div></div>`;
  stack.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 3400);
}
window.toast = toast;

/* ---------- Modal ---------- */
function openModal({ title, body, footer = '', size = '', onOpen }) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `<div class="modal ${size ? 'modal-' + size : ''}" role="dialog" aria-modal="true">
    <div class="modal-head"><h3>${title}</h3><button class="icon-btn m-close" aria-label="Close">${I.x}</button></div>
    <div class="modal-body">${body}</div>${footer ? `<div class="modal-foot">${footer}</div>` : ''}</div>`;
  document.body.appendChild(backdrop);
  const close = () => backdrop.remove();
  backdrop.addEventListener('click', e => { if (e.target === backdrop) close(); });
  $('.m-close', backdrop).addEventListener('click', close);
  document.addEventListener('keydown', function escClose(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', escClose); } });
  if (onOpen) onOpen(backdrop, close);
  return { el: backdrop, close };
}
window.openModal = openModal;

/* ---------- Persistent store (LocalStorage) ---------- */
const Store = (() => {
  const KEY = 'vlab360_state_v1';
  const defaults = () => ({
    theme: 'dark',
    role: 'student',
    studentName: 'Demo Student',
    progress: {},           // expId -> { completed:bool, completedAt, code?, result?, notes? }
    savedCode: {},          // expId -> latest code
    savedPrograms: [],      // { id, expId, name, lang, code, updatedAt }
    reports: [],            // { id, expId, title, createdAt }
    chatHistory: [],        // AI assistant
    assignments: [],        // faculty-created
    submissions: [],        // student submissions (demo)
    customExperiments: [],  // faculty-created experiments
    marks: {},              // expId -> { studentId: { mark, feedback } }
    facultySubjects: ['Programming with C', 'DBMS', 'Operating Systems'],
    admin: null,
    activities: [],         // recent activity feed
    seenExperiments: [],
  });
  // demo seeds (defined in data.js which loads first)
  const seed = () => {
    const s = defaults();
    s.admin = JSON.parse(JSON.stringify(window.DEMO_SEED.admin || {}));
    s.assignments = JSON.parse(JSON.stringify(window.DEMO_SEED.assignments || []));
    s.submissions = JSON.parse(JSON.stringify(window.DEMO_SEED.submissions || []));
    s.activities = JSON.parse(JSON.stringify(window.DEMO_SEED.activities || []));
    return s;
  };
  let state;
  try { state = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { state = seed(); }
  if (!state.admin || !state.admin.departments) state = seed();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('storage full'); } };
  const reset = () => { state = seed(); save(); };
  return {
    get: (k) => k ? state[k] : state,
    set: (k, v) => { state[k] = v; save(); },
    update: (fn) => { fn(state); save(); },
    reset, save,
  };
})();
window.Store = Store;

/* ---------- Theme ---------- */
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  Store.set('theme', t);
  const btns = $$('.theme-toggle');
  btns.forEach(b => { b.innerHTML = t === 'dark' ? I.sun : I.moon; b.title = t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'; });
}
function toggleTheme() { applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); }
window.toggleTheme = toggleTheme;

/* ---------- Activity logger ---------- */
function logActivity(kind, text) {
  const acts = Store.get('activities') || [];
  acts.unshift({ id: uid(), kind, text, at: new Date().toISOString() });
  Store.set('activities', acts.slice(0, 30));
}
window.logActivity = logActivity;

/* ---------- Progress helpers ---------- */
function markComplete(expId) {
  const pr = Store.get('progress') || {};
  if (!pr[expId]) pr[expId] = {};
  if (!pr[expId].completed) {
    pr[expId].completed = true; pr[expId].completedAt = new Date().toISOString();
    Store.set('progress', pr);
    const exp = DATA.experiments.find(e => e.id === expId);
    logActivity('complete', `Completed experiment: ${exp ? exp.title : expId}`);
    toast('Experiment marked as completed.', 'success', 'Progress saved');
    document.dispatchEvent(new CustomEvent('vlab:progress'));
  }
}
function isCompleted(expId) { const pr = Store.get('progress') || {}; return !!(pr[expId] && pr[expId].completed); }
function completionCount() { const pr = Store.get('progress') || {}; return Object.values(pr).filter(p => p.completed).length; }
window.markComplete = markComplete; window.isCompleted = isCompleted; window.completionCount = completionCount;

/* ---------- Progress ring svg ---------- */
function progressRing(pct, size = 92, label = '') {
  const r = (size - 10) / 2, c = 2 * Math.PI * r;
  return `<svg class="ring" width="${size}" height="${size}" style="position:relative">
    <defs><linearGradient id="vlab-ring-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b82f6"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs>
    <circle class="track" cx="${size/2}" cy="${size/2}" r="${r}"/>
    <circle class="val" cx="${size/2}" cy="${size/2}" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct/100)}"/>
    <text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" fill="var(--text)" class="ring-label" transform="rotate(90 ${size/2} ${size/2})">${label || pct + '%'}</text>
  </svg>`;
}

/* ---------- Mini bar chart (SVG, no dependency) ---------- */
function barChart({ data, width = 460, height = 220, color = '#3b82f6', fmt = v => v, horizontal = false }) {
  if (!data.length) return '<div class="state-box"><p class="muted">No data</p></div>';
  const max = Math.max(...data.map(d => d.value), 1e-9);
  const pad = { l: 46, r: 14, t: 16, b: 34 };
  const iw = width - pad.l - pad.r, ih = height - pad.t - pad.b;
  const bw = iw / data.length;
  let bars = '', labels = '', grid = '';
  for (let g = 0; g <= 4; g++) {
    const y = pad.t + ih - (ih * g / 4);
    grid += `<line x1="${pad.l}" y1="${y}" x2="${width - pad.r}" y2="${y}" stroke="rgba(140,165,255,.12)"/>
      <text x="${pad.l - 7}" y="${y + 4}" text-anchor="end" font-size="9" fill="var(--faint)">${fmt(max * g / 4)}</text>`;
  }
  data.forEach((d, i) => {
    const h = Math.max((d.value / max) * ih, 2);
    const x = pad.l + i * bw + bw * 0.18, y = pad.t + ih - h;
    bars += `<rect x="${x}" y="${y}" width="${bw * 0.64}" height="${h}" rx="4" fill="${d.color || color}" opacity=".9"><title>${esc(d.label)}: ${fmt(d.value)}</title></rect>
      <text x="${x + bw * 0.32}" y="${y - 5}" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--text)">${fmt(d.value)}</text>
      <text x="${x + bw * 0.32}" y="${height - 12}" text-anchor="middle" font-size="9.5" fill="var(--muted)">${esc(d.label)}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" style="width:100%;height:auto">${grid}${bars}</svg>`;
}

/* ---------- Line chart (SVG) ---------- */
function lineChart({ points, width = 460, height = 220, color = '#8b5cf6', xLabel = '', yLabel = '', showDots = true }) {
  if (!points.length) return '<div class="state-box"><p class="muted">No data</p></div>';
  const pad = { l: 46, r: 16, t: 16, b: 36 };
  const iw = width - pad.l - pad.r, ih = height - pad.t - pad.b;
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const xmin = Math.min(...xs), xmax = Math.max(...xs), ymin = Math.min(...ys), ymax = Math.max(...ys);
  const xr = (xmax - xmin) || 1, yr = (ymax - ymin) || 1;
  const px = x => pad.l + ((x - xmin) / xr) * iw;
  const py = y => pad.t + ih - ((y - ymin) / yr) * ih;
  let grid = '', path = '', dots = '';
  for (let g = 0; g <= 4; g++) {
    const y = pad.t + ih - (ih * g / 4);
    grid += `<line x1="${pad.l}" y1="${y}" x2="${width - pad.r}" y2="${y}" stroke="rgba(140,165,255,.12)"/>
      <text x="${pad.l - 7}" y="${y + 4}" text-anchor="end" font-size="9" fill="var(--faint)">${(ymin + yr * g / 4).toFixed(1)}</text>`;
  }
  points.forEach((p, i) => { path += (i ? 'L' : 'M') + px(p.x).toFixed(1) + ',' + py(p.y).toFixed(1) + ' '; });
  if (showDots) points.forEach(p => { dots += `<circle cx="${px(p.x)}" cy="${py(p.y)}" r="3.4" fill="${color}"><title>(${p.x}, ${p.y})</title></circle>`; });
  return `<svg viewBox="0 0 ${width} ${height}" style="width:100%;height:auto">${grid}
    <path d="${path}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round"/>
    ${dots}
    ${xLabel ? `<text x="${pad.l + iw / 2}" y="${height - 4}" text-anchor="middle" font-size="10" fill="var(--muted)">${esc(xLabel)}</text>` : ''}
    ${yLabel ? `<text x="10" y="${pad.t + ih / 2}" font-size="10" fill="var(--muted)" transform="rotate(-90 10 ${pad.t + ih / 2})" text-anchor="middle">${esc(yLabel)}</text>` : ''}
  </svg>`;
}

/* ---------- Confusion matrix ---------- */
function confusionMatrixHTML(cm, labels) {
  const total = cm.flat().reduce((a, b) => a + b, 0) || 1;
  let head = '<tr><th style="text-align:left">Actual ↓ / Predicted →</th>' + labels.map(l => `<th>${esc(l)}</th>`).join('') + '</tr>';
  let rows = labels.map((lr, i) => '<tr>' + `<td style="font-weight:700;color:var(--text)">${esc(lr)}</td>` +
    labels.map((_, j) => {
      const v = cm[i][j], inten = cm[i].reduce((a, b) => a + b, 0) ? v / cm[i].reduce((a, b) => a + b, 0) : 0;
      const bg = i === j ? `rgba(52,211,153,${.15 + inten * .5})` : `rgba(248,113,113,${.08 + inten * .4})`;
      return `<td style="background:${bg};text-align:center;font-weight:700">${v}</td>`;
    }).join('') + '</tr>').join('');
  return `<div class="table-wrap"><table class="dt">${head}${rows}</table></div>`;
}

/* ---------- Empty / loading states ---------- */
const stateBox = (iconName, title, msg, action = '') =>
  `<div class="state-box"><div class="s-ico">${I[iconName] || I.inbox}</div><h4>${esc(title)}</h4><p>${esc(msg)}</p>${action}</div>`;
window.stateBox = stateBox;
