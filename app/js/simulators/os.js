/* V-LAB 360 – OS Lab: CPU scheduling (FCFS/SJF/Priority/RR), memory allocation, paging, Banker's algorithm */

const OS_SCHEDULE_PRESETS = {
  o1: { procs: [{ id: 'P1', arrival: 0, burst: 5 }, { id: 'P2', arrival: 1, burst: 3 }, { id: 'P3', arrival: 2, burst: 8 }, { id: 'P4', arrival: 3, burst: 6 }], quantum: 2 },
  o2: { procs: [{ id: 'P1', arrival: 0, burst: 7 }, { id: 'P2', arrival: 2, burst: 4 }, { id: 'P3', arrival: 4, burst: 1 }, { id: 'P4', arrival: 5, burst: 4 }], quantum: 2 },
  o3: { procs: [{ id: 'P1', arrival: 0, burst: 4, priority: 2 }, { id: 'P2', arrival: 1, burst: 3, priority: 1 }, { id: 'P3', arrival: 2, burst: 5, priority: 3 }, { id: 'P4', arrival: 3, burst: 2, priority: 4 }], quantum: 2 },
  o4: { procs: [{ id: 'P1', arrival: 0, burst: 5 }, { id: 'P2', arrival: 1, burst: 4 }, { id: 'P3', arrival: 2, burst: 2 }, { id: 'P4', arrival: 3, burst: 3 }], quantum: 2 },
};
const OS_DEFAULT = { procs: [{ id: 'P1', arrival: 0, burst: 5 }, { id: 'P2', arrival: 1, burst: 3 }, { id: 'P3', arrival: 2, burst: 8 }, { id: 'P4', arrival: 3, burst: 6 }], quantum: 2 };

/* ---- scheduling algorithms ---- */
function schedFCFS(procs) {
  const sorted = [...procs].sort((a, b) => a.arrival - b.arrival);
  let t = 0; const segs = [], out = [];
  sorted.forEach(p => {
    const start = Math.max(t, p.arrival);
    segs.push({ id: p.id, start, end: start + p.burst });
    const completion = start + p.burst;
    out.push({ ...p, start, completion, tat: completion - p.arrival, wt: start - p.arrival });
    t = completion;
  });
  return { segs, rows: out };
}
function schedSJF(procs) {
  let t = 0; const rem = [...procs], segs = [], out = [];
  while (rem.length) {
    const avail = rem.filter(p => p.arrival <= t);
    const pick = (avail.length ? avail : [rem.reduce((a, b) => (a.arrival <= b.arrival ? a : b))]).sort((a, b) => a.burst - b.burst || a.arrival - b.arrival)[0];
    const start = Math.max(t, pick.arrival);
    segs.push({ id: pick.id, start, end: start + pick.burst });
    const completion = start + pick.burst;
    out.push({ ...pick, start, completion, tat: completion - pick.arrival, wt: start - pick.arrival });
    t = completion;
    rem.splice(rem.indexOf(pick), 1);
  }
  return { segs, rows: out.sort((a, b) => a.arrival - b.arrival) };
}
function schedPriority(procs, aging = false) {
  let t = 0; const rem = procs.map(p => ({ ...p })), segs = [], out = [], waitStart = {};
  while (rem.length) {
    rem.forEach(p => { if (p.arrival <= t) waitStart[p.id] = waitStart[p.id] ?? t; });
    const avail = rem.filter(p => p.arrival <= t);
    if (!avail.length) { t = Math.min(...rem.map(p => p.arrival)); continue; }
    const eff = (p) => aging ? (p.priority - (waitStart[p.id] !== undefined ? (t - waitStart[p.id]) * 0.5 : 0)) : p.priority;
    const pick = avail.sort((a, b) => eff(a) - eff(b) || a.arrival - b.arrival)[0];
    const start = Math.max(t, pick.arrival);
    segs.push({ id: pick.id, start, end: start + pick.burst });
    const completion = start + pick.burst;
    out.push({ ...pick, start, completion, tat: completion - pick.arrival, wt: start - pick.arrival });
    t = completion;
    rem.splice(rem.indexOf(pick), 1);
  }
  return { segs, rows: out.sort((a, b) => a.arrival - b.arrival) };
}
function schedRR(procs, quantum) {
  const rem = procs.map(p => ({ ...p, left: p.burst }));
  const queue = []; let t = 0; const segs = [], out = []; let guard = 0;
  const arrivals = () => { rem.filter(p => p.arrival <= t && !queue.includes(p) && p.left > 0 && !p.done).forEach(p => queue.push(p)); };
  arrivals();
  while ((queue.length || rem.some(p => p.left > 0)) && guard++ < 500) {
    if (!queue.length) { t = Math.max(t, Math.min(...rem.filter(p => p.left > 0).map(p => p.arrival))); arrivals(); continue; }
    const p = queue.shift();
    const run = Math.min(quantum, p.left);
    const start = Math.max(t, p.arrival);
    segs.push({ id: p.id, start, end: start + run });
    p.left -= run; t = start + run;
    arrivals();
    if (p.left > 0) queue.push(p);
    else { const completion = t; out.push({ ...p, completion, tat: completion - p.arrival, wt: completion - p.arrival - p.burst }); p.done = true; }
  }
  return { segs, rows: out.sort((a, b) => a.arrival - b.arrival) };
}

const OS_COLORS = ['#3b82f6', '#8b5cf6', '#22d3ee', '#34d399', '#fbbf24', '#f472b6', '#f87171', '#a3e635'];

function ganttHTML(segs, totalTime) {
  const total = totalTime || Math.max(...segs.map(s => s.end));
  const ids = [...new Set(segs.map(s => s.id))];
  const colors = {}; ids.forEach((id, i) => colors[id] = OS_COLORS[i % OS_COLORS.length]);
  return `<div style="min-width:600px">
    ${ids.map(id => {
      const mySegs = segs.filter(s => s.id === id);
      return `<div class="gantt-row">
        <span class="tiny mono-s" style="position:absolute;left:-0px;top:-20px;color:var(--muted)">${id}</span>
        ${mySegs.map(s => `<div class="gantt-bar" style="left:${(s.start / total) * 100}%;width:${Math.max(((s.end - s.start) / total) * 100, 1.2)}%;background:${colors[id]}"><span style="font-size:.62rem">${s.end - s.start}</span></div>`).join('')}
      </div>`;
    }).join('')}
    <div class="flex jc-between tiny mono-s muted-2" style="min-width:600px;margin-top:4px">
      ${[0, 0.25, 0.5, 0.75, 1].map(f => `<span>${Math.round(total * f)}</span>`).join('')}
    </div>
    <div class="tiny muted mt-8">${segs.length} CPU burst(s) · makespan ${total} ms</div>
  </div>`;
}

function mountOSSim(el, exp) {
  el.innerHTML = `
  <div class="sim-frame">
    <div class="sim-toolbar f-wrap">
      <span class="badge b-pink">${I.monitor} Operating Systems Simulator</span>
      <span class="spacer"></span>
      <div class="seg" id="osSeg">
        <button class="on" data-tab="sched">CPU Scheduling</button>
        <button data-tab="mem">Memory Allocation</button>
        <button data-tab="page">Page Replacement</button>
        <button data-tab="banker">Banker’s Algorithm</button>
      </div>
    </div>
    <div class="sim-body">
      <div id="osSchedPane"></div>
      <div id="osMemPane" class="hidden"></div>
      <div id="osPagePane" class="hidden"></div>
      <div id="osBankerPane" class="hidden"></div>
    </div>
  </div>`;

  const preset = OS_SCHEDULE_PRESETS[exp.id] || OS_DEFAULT;
  const defaultTab = ['o1', 'o2', 'o3', 'o4'].includes(exp.id) ? 'sched' : exp.id === 'o5' ? 'mem' : exp.id === 'o6' ? 'page' : 'banker';

  /* ================= SCHEDULING ================= */
  const renderSched = () => {
    let procs = JSON.parse(JSON.stringify(preset.procs));
    let mode = ['o2'].includes(exp.id) ? 'sjf' : ['o3'].includes(exp.id) ? 'priority' : ['o4'].includes(exp.id) ? 'rr' : 'fcfs';
    $('#osSchedPane', el).innerHTML = `
      <div class="grid gap-14" style="grid-template-columns:minmax(240px,340px) 1fr">
        <div class="card card-pad">
          <h4 class="mb-14">Process queue</h4>
          <div id="procList"></div>
          <button class="btn btn-ghost btn-sm btn-block mt-14" id="addProcBtn">${I.plus} Add process</button>
          <div class="divider"></div>
          <div class="form-group"><label class="form-label">Algorithm</label>
            <div class="seg" style="display:flex;flex-wrap:wrap" id="algoSeg">
              <button data-algo="fcfs" class="${mode === 'fcfs' ? 'on' : ''}">FCFS</button>
              <button data-algo="sjf" class="${mode === 'sjf' ? 'on' : ''}">SJF</button>
              <button data-algo="srtf" class="${mode === 'srtf' ? 'on' : ''}">SRTF</button>
              <button data-algo="priority" class="${mode === 'priority' ? 'on' : ''}">Priority</button>
              <button data-algo="rr" class="${mode === 'rr' ? 'on' : ''}">Round Robin</button>
            </div></div>
          <div class="form-group" id="quantumGroup" style="display:none"><label class="form-label">Time quantum</label>
            <input class="form-input mono-s" id="quantumInp" type="number" min="1" max="10" value="${preset.quantum || 2}"/></div>
          <label class="check mb-14" id="agingGroup" style="display:none"><input type="checkbox" id="agingChk"/> Enable aging (fix starvation)</label>
          <button class="btn btn-primary btn-block" id="runSchedBtn">${I.play} Run simulation</button>
        </div>
        <div>
          <div class="card card-pad mb-14" id="ganttBox">${stateBox('activity', 'Ready to simulate', 'Press Run simulation to compute the schedule, Gantt chart and timing table.')}</div>
          <div class="card card-pad" id="timingBox"></div>
        </div>
      </div>`;

    const renderProcList = () => {
      $('#procList', el).innerHTML = procs.map((p, i) => `
        <div class="flex gap-8 ai-center mb-8">
          <span class="badge b-blue" style="min-width:34px;justify-content:center">${p.id}</span>
          <input class="form-input mono-s" type="number" min="0" value="${p.arrival}" data-pi="${i}" data-f="arrival" title="arrival" style="width:70px;padding:6px 8px"/>
          <input class="form-input mono-s" type="number" min="1" value="${p.burst}" data-pi="${i}" data-f="burst" title="burst" style="width:70px;padding:6px 8px"/>
          ${mode === 'priority' || mode === 'srtf' ? `<input class="form-input mono-s" type="number" min="1" max="5" value="${p.priority || 1}" data-pi="${i}" data-f="priority" title="priority" style="width:64px;padding:6px 8px"/>` : ''}
          <button class="icon-btn" style="width:30px;height:30px" data-del="${i}" title="Remove">${I.x}</button>
        </div>`).join('') + `<div class="tiny muted" style="margin-top:4px">arrival · burst${mode === 'priority' ? ' · priority (1 = highest)' : ''}</div>`;
      $$('[data-pi]', el).forEach(inp => inp.addEventListener('change', () => {
        procs[+inp.dataset.pi][inp.dataset.f] = Math.max(0, +inp.value || 0);
      }));
      $$('[data-del]', el).forEach(b => b.addEventListener('click', () => { if (procs.length > 1) { procs.splice(+b.dataset.del, 1); renderProcList(); } }));
    };
    renderProcList();

    const setAlgo = (m) => {
      mode = m;
      $$('#algoSeg button', el).forEach(b => b.classList.toggle('on', b.dataset.algo === m));
      $('#quantumGroup', el).style.display = m === 'rr' ? '' : 'none';
      $('#agingGroup', el).style.display = m === 'priority' ? '' : 'none';
      renderProcList();
    };
    $$('#algoSeg button', el).forEach(b => b.addEventListener('click', () => setAlgo(b.dataset.algo)));
    setAlgo(mode);

    $('#addProcBtn', el).addEventListener('click', () => {
      if (procs.length >= 8) { toast('Maximum 8 processes.', 'info'); return; }
      procs.push({ id: 'P' + (procs.length + 1), arrival: procs.length, burst: 3 + (procs.length % 4), priority: 2 });
      renderProcList();
    });

    $('#runSchedBtn', el).addEventListener('click', () => {
      if (!procs.length) return;
      let result, algoName;
      if (mode === 'fcfs') { result = schedFCFS(procs); algoName = 'FCFS'; }
      else if (mode === 'sjf') { result = schedSJF(procs); algoName = 'SJF (non-preemptive)'; }
      else if (mode === 'srtf') { result = schedSRTF(procs); algoName = 'SRTF (preemptive SJF)'; }
      else if (mode === 'priority') { result = schedPriority(procs, $('#agingChk', el).checked); algoName = 'Priority' + ($('#agingChk', el).checked ? ' + aging' : ''); }
      else { const q = clamp(+$('#quantumInp', el).value || 2, 1, 10); result = schedRR(procs, q); algoName = `Round Robin (q=${q})`; }
      const total = Math.max(...result.segs.map(s => s.end));
      const avgWT = result.rows.reduce((a, r) => a + r.wt, 0) / result.rows.length;
      const avgTAT = result.rows.reduce((a, r) => a + r.tat, 0) / result.rows.length;
      $('#ganttBox', el).innerHTML = `
        <h4 class="mb-14 flex gap-8 ai-center">${I.activity} Gantt chart — ${algoName}</h4>
        <div style="overflow-x:auto">${ganttHTML(result.segs, total)}</div>`;
      $('#timingBox', el).innerHTML = `
        <h4 class="mb-14 flex gap-8 ai-center">${I.list} Timing table</h4>
        <div style="overflow-x:auto"><table class="dt"><thead><tr><th>Process</th><th>Arrival</th><th>Burst</th>${mode === 'priority' ? '<th>Priority</th>' : ''}<th>Start</th><th>Completion</th><th>TAT</th><th>WT</th></tr></thead>
        <tbody>${result.rows.map(r => `<tr><td style="font-weight:700">${r.id}</td><td>${r.arrival}</td><td>${r.burst}</td>${mode === 'priority' ? `<td>${r.priority}</td>` : ''}<td>${r.start ?? '—'}</td><td>${r.completion}</td><td>${r.tat}</td><td>${r.wt}</td></tr>`).join('')}
        <tr style="background:var(--glass)"><td colspan="${mode === 'priority' ? 6 : 5}" style="font-weight:700">Average</td><td style="font-weight:700;color:var(--cyan)">${avgTAT.toFixed(2)}</td><td style="font-weight:700;color:var(--green)">${avgWT.toFixed(2)}</td></tr></tbody></table></div>`;
      captureActualOutput(exp.id, `${algoName}\n` + result.rows.map(r => `${r.id}: start=${r.start} completion=${r.completion} TAT=${r.tat} WT=${r.wt}`).join('\n') + `\nAvg WT=${avgWT.toFixed(2)} Avg TAT=${avgTAT.toFixed(2)}`);
      logActivity('sim', `Ran ${algoName} scheduling in ${exp.title}`);
    });
    if (defaultTab === 'sched') setTimeout(() => $('#runSchedBtn', el).click(), 150);
  };

  function schedSRTF(procs) {
    const rem = procs.map(p => ({ ...p, left: p.burst }));
    let t = 0; const segs = [], out = [];
    const byId = Object.fromEntries(procs.map(p => [p.id, p]));
    let cur = null, curStart = 0;
    const done = {};
    const guard = 0;
    while (Object.keys(done).length < procs.length && t < 500) {
      const avail = rem.filter(p => p.arrival <= t && p.left > 0);
      if (!avail.length) { t++; continue; }
      const pick = avail.sort((a, b) => a.left - b.left || a.arrival - b.arrival)[0];
      if (cur !== pick.id) { if (cur !== null) segs.push({ id: cur, start: curStart, end: t }); cur = pick.id; curStart = t; }
      pick.left--; t++;
      if (pick.left === 0) { segs.push({ id: pick.id, start: curStart, end: t }); done[pick.id] = true; const p = byId[pick.id]; out.push({ ...p, start: null, completion: t, tat: t - p.arrival, wt: t - p.arrival - p.burst }); cur = null; }
    }
    return { segs: segs.filter((s, i) => !(i < segs.length - 1 && segs[i + 1].id === s.id && segs[i + 1].start === s.end)), rows: out.sort((a, b) => a.arrival - b.arrival) };
  }

  /* ================= MEMORY ================= */
  const renderMem = () => {
    let blocks = [100, 500, 200];
    let reqs = [{ id: 'P1', size: 120 }, { id: 'P2', size: 40 }, { id: 'P3', size: 260 }, { id: 'P4', size: 180 }];
    $('#osMemPane', el).innerHTML = `
      <div class="grid gap-14" style="grid-template-columns:minmax(240px,320px) 1fr">
        <div class="card card-pad">
          <h4 class="mb-14">Configuration</h4>
          <label class="form-label">Policy</label>
          <div class="seg mb-14"><button class="on" data-pol="first">First Fit</button><button data-pol="best">Best Fit</button><button data-pol="worst">Worst Fit</button></div>
          <label class="form-label">Memory blocks (KB, comma separated)</label>
          <input class="form-input mono-s mb-14" id="blocksInp" value="${blocks.join(', ')}"/>
          <label class="form-label">Process requests (id:size, comma separated)</label>
          <input class="form-input mono-s mb-14" id="reqsInp" value="${reqs.map(r => r.id + ':' + r.size).join(', ')}"/>
          <button class="btn btn-primary btn-block" id="runMemBtn">${I.play} Allocate</button>
        </div>
        <div>
          <div class="card card-pad mb-14" id="memMapBox">${stateBox('hardDrive', 'Memory map', 'Press Allocate to partition blocks and place processes.')}</div>
          <div class="card card-pad" id="memTableBox"></div>
        </div>
      </div>`;
    let policy = 'first';
    $$('[data-pol]', el).forEach(b => b.addEventListener('click', () => { $$('[data-pol]', el).forEach(x => x.classList.remove('on')); b.classList.add('on'); policy = b.dataset.pol; }));
    $('#runMemBtn', el).addEventListener('click', () => {
      blocks = $('#blocksInp', el).value.split(',').map(v => +v.trim()).filter(v => v > 0);
      reqs = $('#reqsInp', el).value.split(',').map(v => { const [id, size] = v.split(':'); return { id: (id || 'P').trim(), size: +size }; }).filter(r => r.id && r.size > 0);
      const mem = blocks.map((size, i) => ({ id: 'B' + (i + 1), size, used: [] }));
      const log = [];
      reqs.forEach(r => {
        let idx = -1;
        if (policy === 'first') idx = mem.findIndex(b => b.free >= r.size);
        const freeOf = b => b.size - b.used.reduce((a, u) => a + u.size, 0);
        if (policy === 'first') idx = mem.findIndex(b => freeOf(b) >= r.size);
        else if (policy === 'best') { let bestSz = Infinity; mem.forEach((b, i) => { const f = freeOf(b); if (f >= r.size && f < bestSz) { bestSz = f; idx = i; } }); }
        else { let worst = -1; mem.forEach((b, i) => { const f = freeOf(b); if (f >= r.size && f > worst) { worst = f; idx = i; } }); }
        if (idx === -1) { log.push(`${r.id} (${r.size}K): BLOCKED — no hole large enough`); r.blocked = true; }
        else { mem[idx].used.push({ id: r.id, size: r.size }); log.push(`${r.id} (${r.size}K) → block ${mem[idx].id} (hole was ${freeOf(mem[idx]) + r.size}K)`); r.blocked = false; r.blockId = mem[idx].id; }
      });
      const totalWaste = mem.reduce((a, b) => a + (b.size - b.used.reduce((x, u) => x + u.size, 0)), 0);
      $('#memMapBox', el).innerHTML = `
        <h4 class="mb-14 flex gap-8 ai-center">${I.hardDrive} Memory map — ${policy === 'first' ? 'First Fit' : policy === 'best' ? 'Best Fit' : 'Worst Fit'}</h4>
        <div class="grid gap-10">
          ${mem.map(b => {
            const used = b.used.reduce((a, u) => a + u.size, 0), free = b.size - used;
            return `<div class="card" style="padding:12px 14px">
              <div class="flex jc-between mb-8"><span class="mono-s" style="font-weight:700;color:var(--cyan)">${b.id} · ${b.size}K</span><span class="tiny muted">free ${free}K</span></div>
              <div class="progress" style="height:16px"><div class="progress-bar" style="width:${(used / b.size) * 100}%"></div></div>
              <div class="flex gap-6 f-wrap mt-8">${b.used.map(u => `<span class="chip c-blue">${u.id} · ${u.size}K</span>`).join('') || '<span class="tiny muted-2">empty</span>'}</div>
            </div>`;
          }).join('')}
        </div>
        <div class="tiny muted mt-14">Total unused memory after allocation: <strong style="color:var(--amber)">${totalWaste}K</strong> (external fragmentation if no single hole fits the next request)</div>`;
      $('#memTableBox', el).innerHTML = `
        <h4 class="mb-14">Allocation log</h4>
        <div class="code-block">${log.join('\n')}</div>`;
      captureActualOutput(exp.id, `${policy} fit\n` + log.join('\n') + `\nTotal waste: ${totalWaste}K`);
      logActivity('sim', `Ran ${policy} fit memory allocation in ${exp.title}`);
    });
    setTimeout(() => $('#runMemBtn', el).click(), 100);
  };

  /* ================= PAGING ================= */
  const renderPage = () => {
    let refStr = '7,0,1,2,0,3,0,4,2,3,0,3,2';
    let frames = 3;
    $('#osPagePane', el).innerHTML = `
      <div class="grid gap-14" style="grid-template-columns:minmax(240px,320px) 1fr">
        <div class="card card-pad">
          <h4 class="mb-14">Configuration</h4>
          <label class="form-label">Reference string</label>
          <input class="form-input mono-s mb-14" id="refInp" value="${refStr}"/>
          <label class="form-label">Number of frames: <span class="mono-s" id="frameVal" style="color:var(--cyan)">3</span></label>
          <input type="range" min="2" max="6" value="3" id="frameRange" style="width:100%;accent-color:var(--accent-2)"/>
          <button class="btn btn-primary btn-block mt-14" id="runPageBtn">${I.play} Simulate</button>
          <button class="btn btn-ghost btn-sm btn-block mt-8" id="beladyBtn">${I.sparkles} Try Belady’s anomaly string</button>
        </div>
        <div class="card card-pad" id="pageBox">${stateBox('layers', 'Page replacement', 'Enter a reference string and press Simulate.')}</div>
      </div>`;
    $('#frameRange', el).addEventListener('input', (ev) => { frames = +ev.target.value; $('#frameVal', el).textContent = frames; });
    $('#beladyBtn', el).addEventListener('click', () => { $('#refInp', el).value = '1,2,3,4,1,2,5,1,2,3,4,5'; toast('Belady string loaded — compare 3 vs 4 frames with FIFO.', 'info'); });
    $('#runPageBtn', el).addEventListener('click', () => {
      const refs = $('#refInp', el).value.split(',').map(v => +v.trim()).filter(v => !isNaN(v));
      if (!refs.length) { toast('Enter a valid reference string.', 'error'); return; }
      const simulate = (algo) => {
        const fr = [], queue = [], lastUsed = {}; let faults = 0, hits = 0;
        const steps = [];
        refs.forEach((page, t) => {
          lastUsed[page] = t;
          if (fr.includes(page)) { hits++; steps.push({ page, fr: [...fr], evict: null, hit: true }); return; }
          faults++;
          let evict = null;
          if (fr.length < frames) { fr.push(page); queue.push(page); }
          else if (algo === 'fifo') { evict = queue.shift(); fr[fr.indexOf(evict)] = page; queue.push(page); }
          else { // LRU
            evict = fr.reduce((a, b) => (lastUsed[a] < lastUsed[b] ? a : b));
            fr[fr.indexOf(evict)] = page;
          }
          steps.push({ page, fr: [...fr], evict, hit: false });
        });
        return { steps, faults, hits };
      };
      const fifo = simulate('fifo'), lru = simulate('lru');
      const stepTable = (sim, name) => `
        <h4 class="mb-8" style="font-size:.92rem">${name} — ${sim.faults} faults / ${sim.hits} hits</h4>
        <div style="overflow-x:auto"><table class="dt" style="min-width:auto"><thead><tr><th>Ref</th>${Array.from({ length: frames }, (_, i) => `<th>F${i}</th>`).join('')}<th>Event</th></tr></thead>
        <tbody>${sim.steps.map(s => `<tr><td style="font-weight:700;text-align:center">${s.page}</td>${s.fr.map(f => `<td style="text-align:center;${f === s.page && !s.hit ? 'color:var(--amber);font-weight:700' : ''}">${f ?? '–'}</td>`).join('')}
          <td style="text-align:center">${s.hit ? '<span style="color:var(--green)">hit</span>' : `<span style="color:var(--red)">fault${s.evict !== null ? ' (evict ' + s.evict + ')' : ''}</span>`}</td></tr>`).join('')}</tbody></table></div>`;
      $('#pageBox', el).innerHTML = `
        <div class="flex gap-10 f-wrap mb-14">
          <span class="chip c-red">${I.alertCircle} FIFO: ${fifo.faults} page faults</span>
          <span class="chip c-green">${I.checkCircle} LRU: ${lru.faults} page faults</span>
          <span class="chip">${I.layers} ${frames} frames · ${refs.length} references</span>
        </div>
        ${lru.faults < fifo.faults ? `<div class="alert a-success">${I.lightbulb}<div>LRU beats FIFO by ${fifo.faults - lru.faults} fault(s) on this string — temporal locality pays off.</div></div>` : lru.faults > fifo.faults ? `<div class="alert a-info">${I.info}<div>On this string FIFO does better than LRU — it happens; LRU wins on average, not on every string.</div></div>` : ''}
        <div class="mb-20">${stepTable(fifo, 'FIFO')}</div>
        ${stepTable(lru, 'LRU')}`;
      captureActualOutput(exp.id, `Reference: ${refs.join(',')}\nFrames: ${frames}\nFIFO faults: ${fifo.faults}, hits: ${fifo.hits}\nLRU faults: ${lru.faults}, hits: ${lru.hits}`);
      logActivity('sim', `Simulated page replacement in ${exp.title}`);
    });
    setTimeout(() => $('#runPageBtn', el).click(), 100);
  };

  /* ================= BANKER'S ================= */
  const renderBanker = () => {
    const alloc = [[0,1,0],[2,0,0],[3,0,2],[2,1,1],[0,0,2]];
    const max = [[7,5,3],[3,2,2],[9,0,2],[2,2,2],[4,3,3]];
    let avail = [3,3,2];
    $('#osBankerPane', el).innerHTML = `
      <div class="grid gap-14" style="grid-template-columns:minmax(240px,320px) 1fr">
        <div class="card card-pad">
          <h4 class="mb-14">System state</h4>
          <label class="form-label">Available (A, B, C)</label>
          <input class="form-input mono-s mb-14" id="availInp" value="${avail.join(', ')}"/>
          <button class="btn btn-primary btn-block" id="runBankerBtn">${I.play} Evaluate safety</button>
          <div class="alert a-info mt-14">${I.info}<div>Need = Max − Allocation. A process can finish if Need ≤ Available.</div></div>
        </div>
        <div>
          <div class="card card-pad mb-14">
            <h4 class="mb-14">Matrices (P0–P4 · resources A, B, C)</h4>
            <div style="overflow-x:auto"><table class="dt"><thead><tr><th>Process</th><th>Allocation</th><th>Max</th><th>Need</th></tr></thead>
            <tbody>${alloc.map((a, i) => `<tr><td style="font-weight:700">P${i}</td><td class="mono-s">[${a.join(', ')}]</td><td class="mono-s">[${max[i].join(', ')}]</td><td class="mono-s" style="color:var(--amber)">[${a.map((v, j) => max[i][j] - v).join(', ')}]</td></tr>`).join('')}</tbody></table></div>
          </div>
          <div class="card card-pad" id="bankerBox">${stateBox('shield', 'Safety check', 'Press Evaluate safety to run the Banker’s algorithm.')}</div>
        </div>
      </div>`;
    $('#runBankerBtn', el).addEventListener('click', () => {
      avail = $('#availInp', el).value.split(',').map(v => +v.trim());
      const n = alloc.length;
      const need = alloc.map((a, i) => a.map((v, j) => max[i][j] - v));
      const work = [...avail];
      const finish = new Array(n).fill(false);
      const seq = [], trace = [];
      let progress = true;
      while (progress) {
        progress = false;
        for (let i = 0; i < n; i++) {
          if (finish[i]) continue;
          if (need[i].every((v, j) => v <= work[j])) {
            trace.push(`P${i} can finish (Need [${need[i].join(',')}] ≤ Available [${work.join(',')}]) → releases [${alloc[i].join(',')}], Available becomes [${work.map((w, j) => w + alloc[i][j]).join(',')}]`);
            for (let j = 0; j < work.length; j++) work[j] += alloc[i][j];
            finish[i] = true; seq.push('P' + i); progress = true;
          }
        }
      }
      const safe = finish.every(Boolean);
      $('#bankerBox', el).innerHTML = safe ? `
        <div class="alert a-success" style="margin-bottom:14px">${I.checkCircle}<div><strong>SAFE STATE.</strong> All processes can finish. Safe sequence: <span class="mono-s" style="color:var(--green)">${seq.join(' → ')}</span></div></div>
        <h4 class="mb-8" style="font-size:.92rem">Execution trace</h4>
        <div class="code-block">${trace.join('\n')}</div>`
        : `
        <div class="alert a-warn" style="border-color:rgba(248,113,113,.4)">${I.alertTriangle}<div><strong>UNSAFE STATE.</strong> No remaining process can finish with Available = [${avail.join(', ')}]. Deadlock is possible — the request should be deferred.</div></div>
        <h4 class="mb-8" style="font-size:.92rem">Partial trace</h4>
        <div class="code-block">${trace.length ? trace.join('\n') : 'No process can finish — Need exceeds Available for all.'}</div>`;
      captureActualOutput(exp.id, `Banker's algorithm\nAvailable: [${avail.join(',')}]\nResult: ${safe ? 'SAFE' : 'UNSAFE'}\n${safe ? 'Safe sequence: ' + seq.join(' → ') : ''}\n${trace.join('\n')}`);
      logActivity('sim', `Evaluated Banker's algorithm (${safe ? 'safe' : 'unsafe'}) in ${exp.title}`);
    });
    setTimeout(() => $('#runBankerBtn', el).click(), 100);
  };

  /* tab wiring */
  const renderers = { sched: null, mem: renderMem, page: renderPage, banker: renderBanker };
  $$('#osSeg button', el).forEach(b => b.addEventListener('click', () => {
    $$('#osSeg button', el).forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    const t = b.dataset.tab;
    $('#osSchedPane', el).classList.toggle('hidden', t !== 'sched');
    $('#osMemPane', el).classList.toggle('hidden', t !== 'mem');
    $('#osPagePane', el).classList.toggle('hidden', t !== 'page');
    $('#osBankerPane', el).classList.toggle('hidden', t !== 'banker');
    if (renderers[t]) renderers[t]();
  }));
  // open default tab for this experiment
  const tabBtn = $(`#osSeg [data-tab="${defaultTab}"]`, el);
  if (tabBtn && defaultTab !== 'sched') tabBtn.click();
  renderSched();
}
window.mountOSSim = mountOSSim;
