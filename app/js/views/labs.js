/* V-LAB 360 – Labs catalog, lab detail, experiment detail page (14 sections) */
window.VIEWS = window.VIEWS || {};

/* ---------- Explore Labs ---------- */
window.VIEWS.labs = () => {
  const q = '';
  return `
  <div class="page container">
    <div class="page-head">
      <div class="breadcrumbs"><a data-link href="/">Home</a>${I.chevR}<span>Explore Labs</span></div>
      <h1>Explore <span class="gradient-text">Virtual Labs</span></h1>
      <p class="desc">Six fully interactive laboratories with 41 guided experiments. Filter by difficulty or search by topic — every experiment opens with full theory, a simulator and a downloadable report.</p>
    </div>
    <div class="flex gap-10 f-wrap mb-20" id="labFilters">
      <button class="seg" style="display:inline-flex"><button class="on" data-diff="all">All levels</button><button data-diff="Easy">Easy</button><button data-diff="Medium">Medium</button><button data-diff="Hard">Hard</button></button>
      <div class="search-wrap" style="flex:1;min-width:200px;max-width:360px">
        <span class="icon">${I.search}</span>
        <input class="search-input" id="labSearch" style="width:100%" placeholder="Filter experiments by keyword…"/>
      </div>
    </div>
    <div class="grid grid-auto" id="labCards">
      ${LABS.map(l => labCard(l)).join('')}
    </div>
    <h3 class="mt-28 mb-14 flex gap-8 ai-center">${I.list} All experiments</h3>
    <div class="grid gap-10" id="allExps">${EXPERIMENTS.map(e => expRow(e)).join('')}</div>
  </div>`;

  function labCard(l) {
    const done = DATA.expsOfLab(l.id).filter(e => isCompleted(e.id)).length;
    return `<div class="card card-pad lab-card card-glow" onclick="navigate('/labs/${l.id}')">
      <div class="lab-top" style="background:linear-gradient(90deg,${l.color},${l.color}66)"></div>
      <div class="lab-icon" style="color:${l.color}">${I[l.icon]}</div>
      <h3>${l.name}</h3>
      <p>${l.tagline}</p>
      <div class="lab-meta">
        <span class="chip">${I.bookOpen} ${l.stats.experiments} experiments</span>
        <span class="chip ${done ? 'c-green' : ''}">${I.checkCircle} ${done}/${l.stats.experiments} done</span>
      </div>
    </div>`;
  }
};
window.VIEWS.labs.after = () => {
  const search = $('#labSearch'), rows = $$('#allExps .list-row');
  let diff = 'all';
  const apply = () => {
    const q = search.value.toLowerCase().trim();
    rows.forEach(r => {
      const t = r.textContent.toLowerCase();
      const chipDiff = r.querySelector('.lr-sub')?.textContent.toLowerCase() || '';
      const okQ = !q || t.includes(q);
      const okD = diff === 'all' || chipDiff.includes(diff.toLowerCase());
      r.style.display = okQ && okD ? '' : 'none';
    });
  };
  search.addEventListener('input', debounce(apply, 150));
  $$('#labFilters [data-diff]').forEach(b => b.addEventListener('click', () => {
    $$('#labFilters [data-diff]').forEach(x => x.classList.remove('on'));
    b.classList.add('on'); diff = b.dataset.diff; apply();
  }));
};

/* ---------- Lab detail ---------- */
window.VIEWS.lab = ({ labId }) => {
  const lab = DATA.labById(labId);
  if (!lab) return window.VIEWS.notfound();
  const exps = DATA.expsOfLab(labId);
  const done = exps.filter(e => isCompleted(e.id)).length;
  const custom = (Store.get('customExperiments') || []).filter(e => e.lab === labId);
  const all = [...exps, ...custom];
  return `
  <div class="page container">
    <div class="page-head">
      <div class="breadcrumbs"><a data-link href="/">Home</a>${I.chevR}<a data-link href="/labs">Explore Labs</a>${I.chevR}<span>${lab.name}</span></div>
      <div class="flex gap-14 f-wrap ai-center">
        <div class="lab-icon" style="color:${lab.color};width:64px;height:64px;margin:0">${I[lab.icon]}</div>
        <div style="flex:1;min-width:220px">
          <h1>${lab.name}</h1>
          <p class="desc">${lab.desc}</p>
        </div>
        <div class="card card-pad" style="padding:14px 18px;min-width:150px">
          <div class="tiny muted mb-8">Your progress</div>
          <div class="flex gap-10 ai-center">${progressRing(Math.round(done / Math.max(all.length, 1) * 100), 64, done + '/' + all.length)}</div>
        </div>
      </div>
      <div class="flex gap-8 f-wrap mt-14">
        ${lab.chips.map(c => `<span class="chip c-cyan">${c}</span>`).join('')}
        <span class="chip">${I.clock} ${Math.round(exps.reduce((a, e) => a + e.duration, 0) / 60)}h of lab work</span>
      </div>
    </div>
    ${all.length === 0 ? stateBox('inbox', 'No experiments yet', 'Experiments for this lab will appear here.') : `
    <div class="grid grid-2">
      ${all.map(e => `
      <div class="card card-pad" onclick="navigate('/experiments/${e.id}')" style="cursor:pointer">
        <div class="flex gap-10 ai-start jc-between mb-8">
          <div>
            <span class="badge" style="background:${lab.color}22;color:${lab.color}">${e.code}</span>
            <h3 style="font-size:1rem;margin-top:8px">${e.title}</h3>
          </div>
          ${isCompleted(e.id) ? `<span class="badge b-green">${I.check} Completed</span>` : `<span class="badge b-gray">${I.clock} ${e.duration} min</span>`}
        </div>
        <p class="muted small mb-14" style="min-height:40px">${e.aim}</p>
        <div class="flex gap-8 f-wrap">
          <span class="chip ${e.difficulty === 'Easy' ? 'c-green' : e.difficulty === 'Medium' ? 'c-amber' : 'c-red'}">${I.gauge} ${e.difficulty}</span>
          ${e.language ? `<span class="chip c-blue">${I.code} ${e.language}</span>` : ''}
          <span class="chip">${I.chevR} Open simulator</span>
        </div>
      </div>`).join('')}
    </div>`}
  </div>`;
};

/* ---------- Experiment detail (14 sections) ---------- */
window.VIEWS.experiment = ({ expId }) => {
  const e = DATA.expById(expId) || (Store.get('customExperiments') || []).find(x => x.id === expId);
  if (!e) return window.VIEWS.notfound();
  const lab = DATA.labById(e.lab);
  const done = isCompleted(e.id);
  const saved = (Store.get('savedCode') || {})[e.id];
  const num = (n, t) => `<div class="sec-head"><div class="sec-num">${n}</div><h3>${t}</h3></div>`;
  const simArea = { code: 'Code Editor &amp; Console', sql: 'SQL Console', network: 'Network Topology Builder', logic: 'Logic Circuit Simulator', flipflop: 'Flip-Flop Lab', ml: 'ML Workbench', os: 'OS Simulator' }[e.sim] || 'Simulator';

  return `
  <div class="page container">
    <div class="page-head">
      <div class="breadcrumbs">
        <a data-link href="/">Home</a>${I.chevR}<a data-link href="/labs">Labs</a>${I.chevR}
        <a data-link href="/labs/${lab.id}">${lab.name}</a>${I.chevR}<span>${e.code}</span>
      </div>
      <div class="flex gap-14 f-wrap ai-start">
        <div style="flex:1;min-width:240px">
          <div class="flex gap-8 f-wrap mb-8">
            <span class="badge" style="background:${lab.color}22;color:${lab.color}">${e.code}</span>
            <span class="badge b-gray">${I.gauge} ${e.difficulty}</span>
            <span class="badge b-gray">${I.clock} ${e.duration} min</span>
            ${e.language ? `<span class="badge b-blue">${I.code} ${e.language.toUpperCase()}</span>` : ''}
            ${done ? `<span class="badge b-green">${I.checkCircle} Completed</span>` : ''}
          </div>
          <h1>${e.title}</h1>
          <p class="desc">${e.aim}</p>
        </div>
        <div class="flex gap-8 f-col">
          <button class="btn btn-primary" onclick="downloadReport('${e.id}')">${I.download} Download PDF Report</button>
          <div class="flex gap-8">
            <button class="btn btn-ghost btn-sm" id="saveExpBtn" onclick="saveExperiment('${e.id}')">${I.bookmark} Save</button>
            <button class="btn ${done ? 'btn-soft' : 'btn-success'} btn-sm" onclick="toggleComplete('${e.id}')">${done ? I.rotate + ' Mark incomplete' : I.check + ' Mark as completed'}</button>
          </div>
        </div>
      </div>
    </div>

    <div class="grid" style="grid-template-columns:minmax(0,1fr);gap:0">
      <div class="card card-pad" style="margin-bottom:22px">
        ${num(1, 'Aim')}
        <div class="content"><p>${e.aim}</p></div>
      </div>

      <div class="card card-pad" style="margin-bottom:22px">
        ${num(2, 'Theory')}
        <div class="content">${e.theory}</div>
      </div>

      <div class="card card-pad" style="margin-bottom:22px">
        ${num(3, 'Required Tools')}
        <div class="content"><ul>${(e.tools || []).map(t => `<li>${t}</li>`).join('')}</ul>
        ${e.sim === 'code' && !['python', 'javascript'].includes(e.language) ? `<div class="alert a-warn">${I.alertTriangle}<div><strong>Note for C / Java / C++:</strong> this demo runs code in your browser. Python and JavaScript execute for real (Pyodide / sandboxed worker). For ${e.language.toUpperCase()} the editor provides the full experiment experience — editor, sample programs, instructions and practice — and the interface is wired for a future secure compiler service; code is not compiled locally, and the output panel will say so honestly.</div></div>` : ''}
        </div>
      </div>

      <div class="card card-pad" style="margin-bottom:22px">
        ${num(4, 'Algorithm')}
        <div class="content"><ol style="padding-left:20px">${(e.algorithm || []).map(a => `<li style="margin-bottom:7px">${a}</li>`).join('')}</ol></div>
      </div>

      <div class="card card-pad" style="margin-bottom:22px">
        ${num(5, 'Procedure')}
        <div class="content"><ol style="padding-left:20px">${(e.procedure || []).map(a => `<li style="margin-bottom:7px">${a}</li>`).join('')}</ol></div>
      </div>

      <div class="card card-pad" style="margin-bottom:22px" id="simCard">
        ${num(6, simArea)}
        ${e.sim === 'code' ? `<div id="codeSim"></div>` :
          e.sim === 'sql' ? `<div id="sqlSim"></div>` :
          e.sim === 'network' ? `<div id="netSim"></div>` :
          e.sim === 'logic' ? `<div id="logicSim"></div>` :
          e.sim === 'flipflop' ? `<div id="ffSim"></div>` :
          e.sim === 'ml' ? `<div id="mlSim"></div>` :
          e.sim === 'os' ? `<div id="osSim"></div>` : `<div class="state-box"><p class="muted">Simulator not available.</p></div>`}
        ${e.practice ? `<div class="divider"></div>
        <div class="sec-head" style="margin-bottom:10px"><div class="sec-num">${I.pencilRuler.match(/<path/)?'+':'+'}</div><h3>Practice Questions</h3></div>
        <div class="content"><ul>${e.practice.map(p => `<li>${p}</li>`).join('')}</ul></div>` : ''}
      </div>

      <div class="card card-pad" style="margin-bottom:22px">
        ${num(7, 'Expected Output')}
        <div class="content"><p>${e.expected}</p></div>
      </div>

      <div class="card card-pad" style="margin-bottom:22px">
        ${num(8, 'Actual Output')}
        <div class="content">
          <div id="actualOutput" class="code-block" style="min-height:64px;display:flex;align-items:center;justify-content:center;color:var(--faint)">Run the simulator above — your actual output will be captured here automatically.</div>
          <div class="flex gap-8 mt-14 f-wrap">
            <button class="btn btn-ghost btn-sm" onclick="copyActualOutput('${e.id}')">${I.clipboard} Copy output</button>
            <span class="tiny muted" id="actualOutputAt"></span>
          </div>
        </div>
      </div>

      <div class="card card-pad" style="margin-bottom:22px">
        ${num(9, 'Result')}
        <div class="content">
          <textarea class="form-textarea" id="resultNotes" placeholder="Write your conclusion: what did you observe? Did the actual output match the expected output?">${esc((Store.get('progress')[e.id] || {}).notes || '')}</textarea>
          <div class="flex gap-8 mt-14">
            <button class="btn btn-primary btn-sm" onclick="saveResultNotes('${e.id}')">${I.save} Save result</button>
            <button class="btn btn-success btn-sm" onclick="saveResultNotes('${e.id}');toggleComplete('${e.id}')">${I.checkCircle} Save &amp; mark completed</button>
          </div>
        </div>
      </div>

      <div class="card card-pad" style="margin-bottom:22px">
        ${num(10, 'Viva Questions')}
        <div class="grid gap-10">
          ${(e.viva || []).map((v, i) => `
          <details class="card" style="border-radius:12px;padding:0;overflow:hidden">
            <summary style="padding:13px 16px;cursor:pointer;font-weight:600;font-size:.9rem;display:flex;gap:10px;align-items:center;list-style:none">
              <span class="badge b-violet">Q${i + 1}</span> ${v.q}
            </summary>
            <div style="padding:0 16px 14px;color:var(--muted);font-size:.88rem;border-top:1px solid var(--stroke);padding-top:12px">${v.a}</div>
          </details>`).join('')}
        </div>
        <div class="flex gap-8 mt-14">
          <button class="btn btn-ghost btn-sm" onclick="navigate('/assistant?q=' + encodeURIComponent('${(e.viva && e.viva[0] ? e.viva[0].q : e.title)}'))">${I.bot} Practice viva with AI Assistant</button>
        </div>
      </div>

      <div class="card card-pad" style="margin-bottom:22px">
        ${num(11, 'Save Experiment')}
        <div class="content">
          <p>Your code and progress for this experiment are saved to this browser automatically.</p>
          <div class="flex gap-10 f-wrap mt-14">
            <button class="btn btn-ghost btn-sm" onclick="saveExperiment('${e.id}')">${I.bookmark} Save to dashboard</button>
            <button class="btn btn-ghost btn-sm" onclick="navigate('/dashboard')">${I.user} View saved programs</button>
            ${saved ? `<span class="chip c-green">${I.save} Code saved ${fmtDate(saved.updatedAt || Date.now())}</span>` : ''}
          </div>
        </div>
      </div>

      <div class="card card-pad" style="margin-bottom:22px">
        ${num(12, 'Mark as Completed')}
        <div class="content flex gap-14 f-wrap ai-center jc-between">
          <p style="flex:1;min-width:200px">${done ? 'You have completed this experiment. Well done!' : 'Completing an experiment updates your dashboard progress instantly.'}</p>
          <button class="btn ${done ? 'btn-soft' : 'btn-success'}" onclick="toggleComplete('${e.id}')">${done ? I.rotate + ' Undo completion' : I.checkCircle + ' Mark as completed'}</button>
        </div>
      </div>

      <div class="card card-pad card-glow" style="margin-bottom:22px">
        ${num(13, 'Download PDF Report')}
        <div class="content">
          <p>Generates a complete lab report with your details, aim, theory, algorithm, procedure, expected &amp; actual output, result and viva answers.</p>
          <div class="flex gap-10 f-wrap mt-14">
            <button class="btn btn-primary" onclick="downloadReport('${e.id}')">${I.download} Download Report (PDF)</button>
            <span class="tiny muted">Reports are generated in your browser — nothing is uploaded.</span>
          </div>
        </div>
      </div>

      <div class="flex jc-between gap-10 f-wrap" style="margin-top:8px">
        <button class="btn btn-ghost" onclick="navigate('/labs/${lab.id}')">${I.arrowLeft} Back to ${lab.name}</button>
        <button class="btn btn-ghost" onclick="navigate('/labs')">${I.grid} All Labs ${I.arrowRight}</button>
      </div>
    </div>
  </div>`;
};

window.VIEWS.experiment.after = ({ expId }) => {
  const e = DATA.expById(expId) || (Store.get('customExperiments') || []).find(x => x.id === expId);
  if (!e) return;
  const mount = (id, fn) => { const el = $(id); if (el) fn(el); };
  if (e.sim === 'code') mount('#codeSim', el => mountCodeSim(el, e));
  if (e.sim === 'sql') mount('#sqlSim', el => mountSQLSim(el, e));
  if (e.sim === 'network') mount('#netSim', el => mountNetworkSim(el, e));
  if (e.sim === 'logic') mount('#logicSim', el => mountLogicSim(el, e));
  if (e.sim === 'flipflop') mount('#ffSim', el => mountFlipFlopSim(el, e));
  if (e.sim === 'ml') mount('#mlSim', el => mountMLSim(el, e));
  if (e.sim === 'os') mount('#osSim', el => mountOSSim(el, e));
  if (!(Store.get('seenExperiments') || []).includes(expId)) {
    Store.set('seenExperiments', [...(Store.get('seenExperiments') || []), expId]);
  }
};

/* ---------- Experiment actions ---------- */
window.toggleComplete = (expId) => {
  const pr = Store.get('progress') || {};
  if (pr[expId] && pr[expId].completed) {
    pr[expId] = { ...pr[expId], completed: false, completedAt: null };
    Store.set('progress', pr);
    toast('Marked as not completed.', 'info', 'Progress updated');
    document.dispatchEvent(new CustomEvent('vlab:progress'));
  } else {
    markComplete(expId);
  }
  renderRoute();
};
window.saveResultNotes = (expId) => {
  const pr = Store.get('progress') || {};
  if (!pr[expId]) pr[expId] = {};
  pr[expId].notes = $('#resultNotes').value;
  if (pr[expId].notes && !pr[expId].notesAt) pr[expId].notesAt = new Date().toISOString();
  Store.set('progress', pr);
  toast('Result notes saved.', 'success', 'Saved');
};
window.saveExperiment = (expId) => {
  const e = DATA.expById(expId) || (Store.get('customExperiments') || []).find(x => x.id === expId);
  const progs = Store.get('savedPrograms') || [];
  const code = (Store.get('savedCode') || {})[expId];
  if (!progs.find(p => p.expId === expId)) {
    progs.unshift({ id: uid(), expId, name: e.title, lang: e.language || e.lab, code: (code && code.code) || '', updatedAt: new Date().toISOString() });
    Store.set('savedPrograms', progs);
    logActivity('save', `Saved experiment: ${e.title}`);
  } else if (code) {
    const p = progs.find(p => p.expId === expId);
    p.code = code.code; p.updatedAt = new Date().toISOString();
    Store.set('savedPrograms', progs);
  }
  toast('Saved to your dashboard.', 'success', 'Saved');
};
window.captureActualOutput = (expId, text) => {
  const pr = Store.get('progress') || {};
  if (!pr[expId]) pr[expId] = {};
  pr[expId].output = String(text).slice(0, 6000);
  pr[expId].outputAt = new Date().toISOString();
  Store.set('progress', pr);
  const el = $('#actualOutput');
  if (el) { el.textContent = text; el.style.color = ''; el.style.justifyContent = 'flex-start'; }
  const at = $('#actualOutputAt');
  if (at) at.textContent = 'Captured at ' + new Date().toLocaleTimeString();
};
window.copyActualOutput = async (expId) => {
  const out = (Store.get('progress')[expId] || {}).output || 'No output captured yet.';
  try { await navigator.clipboard.writeText(out); toast('Output copied to clipboard.', 'success'); }
  catch { toast('Could not access clipboard.', 'error'); }
};
