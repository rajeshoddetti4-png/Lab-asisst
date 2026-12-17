/* V-LAB 360 – AI/ML Lab: dataset upload, preprocessing, train/test split, regression, KNN, decision tree, evaluation */

function mountMLSim(el, exp) {
  const SAMPLE_CSV = `hours,attendance,marks,grade
4,85,60,B
7,92,78,A
2,70,45,C
8,95,85,A
5,80,65,B
3,75,55,C
6,88,72,B
9,97,90,A
1,60,40,D
5,82,68,B
7,90,80,A
2,68,48,C
8,94,88,A
4,78,58,B
6,86,75,B
3,72,52,C
9,96,92,A
1,62,42,D
`;

  const state = {
    rows: [], headers: [], numericCols: [], labelCol: null,
    processed: null, split: null, model: null, metrics: null,
  };

  const parseCSV = (text) => {
    const lines = text.trim().split(/\r?\n/).filter(l => l.trim());
    const headers = lines[0].split(',').map(h => h.trim());
    const rows = lines.slice(1).map(l => {
      const cells = l.split(',').map(c => c.trim());
      const row = {};
      headers.forEach((h, i) => { row[h] = cells[i] !== undefined ? cells[i] : ''; });
      return row;
    });
    return { headers, rows };
  };

  const isNum = (v) => v !== '' && v !== null && !isNaN(parseFloat(v));

  const loadSample = () => {
    const { headers, rows } = parseCSV(SAMPLE_CSV);
    state.rows = rows; state.headers = headers;
    state.numericCols = headers.filter(h => rows.every(r => isNum(r[h])));
    state.labelCol = headers[headers.length - 1];
    logActivity('ml', `Loaded sample dataset (${rows.length} rows) in ${exp.title}`);
    renderData();
  };

  const renderData = () => {
    $('#mlDataPane', el).innerHTML = `
      <div class="flex gap-10 f-wrap mb-14 ai-center">
        <span class="chip c-amber">${I.table} ${state.rows.length} rows × ${state.headers.length} columns</span>
        <span class="chip">${I.layers} numeric: ${state.numericCols.join(', ')}</span>
        <span class="chip c-violet">label: ${state.labelCol}</span>
        <span class="spacer" style="flex:1"></span>
        <button class="btn btn-soft btn-sm" id="mlSample">${I.bookOpen} Load sample dataset</button>
        <label class="btn btn-ghost btn-sm" style="cursor:pointer">${I.upload} Upload CSV<input type="file" id="mlFile" accept=".csv,text/csv" style="display:none"/></label>
      </div>
      <div class="table-wrap"><table class="dt"><thead><tr>${state.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${state.rows.slice(0, 10).map(r => `<tr>${state.headers.map(h => `<td>${esc(r[h])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="tiny muted mt-8">Preview: first 10 of ${state.rows.length} rows</div>
      <div class="grid grid-3 gap-14 mt-14">
        ${state.numericCols.map(c => {
          const vals = state.rows.map(r => parseFloat(r[c])).filter(v => !isNaN(v));
          const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
          const std = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length);
          return `<div class="card card-pad" style="padding:12px 14px"><div class="mono-s tiny muted">${esc(c)}</div>
            <div class="mono-s" style="font-size:.78rem;margin-top:6px;line-height:1.8">mean ${mean.toFixed(2)}<br/>std ${std.toFixed(2)}<br/>min ${Math.min(...vals)} · max ${Math.max(...vals)}</div></div>`;
        }).join('')}
      </div>
      <div class="card card-pad mt-14" style="padding:14px">
        <div class="tiny muted mb-8" style="font-weight:700">FEATURE HISTOGRAM</div>
        <div class="flex gap-8 f-wrap mb-8">${state.numericCols.map((c, i) => `<button class="chip ${i === 0 ? 'c-cyan' : ''}" data-hist="${c}">${c}</button>`).join('')}</div>
        <div id="mlHist">${histogram(state.numericCols[0])}</div>
      </div>`;
    $('#mlSample', el).addEventListener('click', loadSample);
    $('#mlFile', el).addEventListener('change', (ev) => {
      const f = ev.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const { headers, rows } = parseCSV(String(reader.result));
          if (rows.length < 5 || headers.length < 2) throw new Error('Need at least 5 rows and 2 columns.');
          state.rows = rows; state.headers = headers;
          state.numericCols = headers.filter(h => rows.every(r => isNum(r[h])));
          state.labelCol = headers[headers.length - 1];
          toast(`Loaded ${f.name}: ${rows.length} rows, ${headers.length} columns.`, 'success', 'Dataset ready');
          logActivity('ml', `Uploaded dataset ${f.name}`);
          renderData();
        } catch (err) { toast('Could not parse CSV: ' + err.message, 'error'); }
      };
      reader.readAsText(f);
    });
    $$('[data-hist]', el).forEach(b => b.addEventListener('click', () => {
      $$('[data-hist]', el).forEach(x => x.classList.remove('c-cyan'));
      b.classList.add('c-cyan');
      $('#mlHist', el).innerHTML = histogram(b.dataset.hist);
    }));
  };

  const histogram = (col) => {
    if (!col) return '<p class="muted small">No numeric columns.</p>';
    const vals = state.rows.map(r => parseFloat(r[col])).filter(v => !isNaN(v));
    const min = Math.min(...vals), max = Math.max(...vals);
    const bins = 8, w = (max - min) / bins || 1;
    const counts = new Array(bins).fill(0);
    vals.forEach(v => counts[clamp(Math.floor((v - min) / w), 0, bins - 1)]++);
    return barChart({ data: counts.map((c, i) => ({ label: (min + i * w).toFixed(0) + '–' + (min + (i + 1) * w).toFixed(0), value: c })), width: 520, height: 200, color: '#fbbf24', fmt: v => v });
  };

  /* ---------- tabs ---------- */
  el.innerHTML = `
  <div class="sim-frame">
    <div class="sim-toolbar f-wrap">
      <span class="badge b-amber">${I.brain} ML Workbench — everything computed locally in your browser</span>
      <span class="spacer"></span>
      <div class="seg" id="mlSeg">
        <button class="on" data-tab="data">1 · Dataset</button>
        <button data-tab="prep">2 · Preprocess</button>
        <button data-tab="train">3 · Train &amp; Evaluate</button>
        <button data-tab="predict">4 · Predict</button>
      </div>
    </div>
    <div class="sim-body">
      <div id="mlDataPane"></div>
      <div id="mlPrepPane" class="hidden"></div>
      <div id="mlTrainPane" class="hidden"></div>
      <div id="mlPredictPane" class="hidden"></div>
    </div>
  </div>`;

  /* ---------- preprocess ---------- */
  const renderPrep = () => {
    const missing = state.headers.reduce((acc, h) => acc + state.rows.filter(r => r[h] === '' || r[h] == null).length, 0);
    $('#mlPrepPane', el).innerHTML = `
      <div class="grid grid-2 gap-14">
        <div class="card card-pad">
          <h4 class="mb-14">Dataset health</h4>
          <div class="flex gap-10 f-wrap mb-14">
            <span class="chip ${missing ? 'c-red' : 'c-green'}">${I.alertCircle} ${missing} missing cells</span>
            <span class="chip">${I.table} ${state.rows.length} rows</span>
            <span class="chip c-blue">${I.layers} ${state.numericCols.length} numeric features</span>
          </div>
          <p class="muted small mb-14">Apply each preprocessing step in order. Every operation is performed on a copy — the raw upload is never modified.</p>
          <div class="flex gap-8 f-col">
            <button class="btn btn-ghost btn-sm jc-start" id="prepImpute">${I.wand} 1 · Impute missing values (column mean)</button>
            <button class="btn btn-ghost btn-sm jc-start" id="prepScale">${I.sliders} 2 · Min-max scale numeric features → [0,1]</button>
            <button class="btn btn-ghost btn-sm jc-start" id="prepEncode">${I.columns} 3 · One-hot encode the label column</button>
          </div>
        </div>
        <div class="card card-pad">
          <h4 class="mb-14">Transformed preview</h4>
          <div id="prepTable"></div>
          <div id="prepLog" class="mt-14"></div>
        </div>
      </div>`;
    const showTable = (rows, note) => {
      const heads = Object.keys(rows[0] || {});
      $('#prepTable', el).innerHTML = `<div class="table-wrap"><table class="dt"><thead><tr>${heads.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${rows.slice(0, 6).map(r => `<tr>${heads.map(h => `<td>${esc(r[h])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
        <div class="tiny muted mt-8">${note || ''}</div>`;
    };
    let work = state.rows.map(r => ({ ...r }));
    showTable(work, 'Raw data (first 6 rows)');
    const logStep = (t) => { $('#prepLog', el).innerHTML += `<div class="tiny" style="color:var(--green);margin:3px 0">✓ ${t}</div>`; };
    $('#prepImpute', el).addEventListener('click', () => {
      state.headers.forEach(h => {
        const vals = work.map(r => parseFloat(r[h])).filter(v => !isNaN(v));
        if (!vals.length) return;
        const mean = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
        work = work.map(r => (r[h] === '' || r[h] == null ? { ...r, [h]: String(mean) } : r));
      });
      logStep('Missing numeric cells filled with column means.');
      showTable(work, 'After imputation');
      toast('Imputation applied.', 'success');
    });
    $('#prepScale', el).addEventListener('click', () => {
      state.numericCols.forEach(h => {
        const vals = work.map(r => parseFloat(r[h]));
        const min = Math.min(...vals), max = Math.max(...vals), rg = max - min || 1;
        work = work.map(r => ({ ...r, [h]: ((parseFloat(r[h]) - min) / rg).toFixed(3) }));
      });
      logStep('Numeric features min-max scaled to [0, 1].');
      showTable(work, 'After min-max scaling');
      toast('Min-max scaling applied.', 'success');
    });
    $('#prepEncode', el).addEventListener('click', () => {
      const cats = [...new Set(work.map(r => r[state.labelCol]))];
      work = work.map(r => { const nr = { ...r }; cats.forEach(c => { nr[state.labelCol + '_' + c] = r[state.labelCol] === c ? '1' : '0'; }); return nr; });
      logStep(`Label one-hot encoded into ${cats.length} columns: ${cats.join(', ')}.`);
      showTable(work, 'After one-hot encoding');
      toast('One-hot encoding applied.', 'success');
    });
  };

  /* ---------- train & evaluate ---------- */
  const shuffle = (arr, seed = 42) => {
    const a = [...arr]; let s = seed;
    for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  const renderTrain = () => {
    $('#mlTrainPane', el).innerHTML = `
      <div class="grid grid-2 gap-14 mb-14">
        <div class="card card-pad">
          <h4 class="mb-14">Configuration</h4>
          <div class="form-row">
            <div class="form-group"><label class="form-label">Feature (X)</label>
              <select class="form-select" id="mlFeat">${state.numericCols.map(c => `<option value="${c}">${c}</option>`).join('')}</select></div>
            <div class="form-group"><label class="form-label">Target (y)</label>
              <select class="form-select" id="mlTarget">${state.headers.map(c => `<option value="${c}" ${c === state.labelCol ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
          </div>
          <div class="form-group"><label class="form-label">Model</label>
            <div class="seg"><button class="on" data-model="reg">Linear Regression</button><button data-model="knn">KNN (K=3)</button><button data-model="tree">Decision Tree</button></div></div>
          <div class="form-group"><label class="form-label">Train split: <span id="splitVal" class="mono-s" style="color:var(--cyan)">80%</span></label>
            <input type="range" id="mlSplit" min="50" max="90" value="80" step="10" style="width:100%;accent-color:var(--accent-2)"/></div>
          <label class="check mb-14"><input type="checkbox" id="mlScaleChk" checked/> Min-max scale features (recommended for KNN)</label>
          <button class="btn btn-primary btn-block" id="mlTrainBtn">${I.play} Train model</button>
        </div>
        <div class="card card-pad">
          <h4 class="mb-14">Results</h4>
          <div id="mlResults">${stateBox('brain', 'Not trained yet', 'Choose a feature/target and press Train. Metrics, charts and the confusion matrix appear here.')}</div>
        </div>
      </div>
      <div class="card card-pad" id="mlVizBox"></div>`;

    let model = 'reg';
    // pick a sensible default target: numeric for regression, label column for classification
    const setDefaultTarget = (m) => {
      const sel = $('#mlTarget', el);
      const opts = [...sel.options].map(o => o.value);
      let want = state.labelCol;
      if (m === 'reg') {
        // prefer an obvious numeric target column, else the last numeric column
        const feat = $('#mlFeat', el).value;
        const numeric = opts.filter(c => c !== feat && state.rows.every(r => isNum(r[c])));
        want = numeric.find(c => /^(marks|target|y|score|price|result)$/i.test(c)) || numeric[numeric.length - 1] || want;
      }
      if (opts.includes(want)) sel.value = want;
    };
    $$('[data-model]', el).forEach(b => b.addEventListener('click', () => {
      $$('[data-model]', el).forEach(x => x.classList.remove('on'));
      b.classList.add('on'); model = b.dataset.model;
      setDefaultTarget(model);
    }));
    setDefaultTarget(model);
    $('#mlSplit', el).addEventListener('input', (ev) => { $('#splitVal', el).textContent = ev.target.value + '%'; });

    $('#mlTrainBtn', el).addEventListener('click', () => {
      const feat = $('#mlFeat', el).value, target = $('#mlTarget', el).value;
      const splitPct = +$('#mlSplit', el).value / 100;
      const doScale = $('#mlScaleChk', el).checked;
      const isClassification = !state.rows.every(r => isNum(r[target]));
      // build dataset
      let X = state.rows.map(r => parseFloat(r[feat]));
      let y = state.rows.map(r => r[target]);
      if (X.some(v => isNaN(v))) { toast('Feature column contains non-numeric values.', 'error'); return; }
      let yNum = null, classes = null;
      if (!isClassification) { yNum = y.map(v => parseFloat(v)); if (yNum.some(v => isNaN(v))) { toast('Target is not fully numeric — treating as classification.', 'info'); classes = [...new Set(y)]; } }
      else classes = [...new Set(y)];
      const useClassification = isClassification || classes !== null;
      // scale
      let Xs = X;
      if (doScale) { const mn = Math.min(...X), mx = Math.max(...X), rg = mx - mn || 1; Xs = X.map(v => (v - mn) / rg); }
      // split
      const idx = shuffle(state.rows.map((_, i) => i));
      const cut = Math.floor(idx.length * splitPct);
      const trainIdx = idx.slice(0, cut), testIdx = idx.slice(cut);
      const Xtr = trainIdx.map(i => Xs[i]), ytr = trainIdx.map(i => y[i]);
      const Xte = testIdx.map(i => Xs[i]), yte = testIdx.map(i => y[i]);

      let html = '', viz = '', output = '';
      if (!useClassification && model === 'reg') {
        // least squares
        const ytrN = trainIdx.map(i => yNum[i]), yteN = testIdx.map(i => yNum[i]);
        const n = Xtr.length;
        const mx = Xtr.reduce((a, b) => a + b, 0) / n, my = ytrN.reduce((a, b) => a + b, 0) / n;
        let num = 0, den = 0;
        for (let i = 0; i < n; i++) { num += (Xtr[i] - mx) * (ytrN[i] - my); den += (Xtr[i] - mx) ** 2; }
        const m = den ? num / den : 0, c = my - m * mx;
        const pred = x => m * x + c;
        const errs = Xte.map((x, i) => (pred(x) - yteN[i]) ** 2);
        const mse = errs.reduce((a, b) => a + b, 0) / errs.length;
        const rmse = Math.sqrt(mse);
        const mae = Xte.reduce((a, x, i) => a + Math.abs(pred(x) - yteN[i]), 0) / Xte.length;
        const yMean = yteN.reduce((a, b) => a + b, 0) / yteN.length;
        const ssTot = yteN.reduce((a, v) => a + (v - yMean) ** 2, 0);
        const r2 = ssTot ? 1 - (mse * errs.length) / ssTot : 0;
        // unscale line for plotting
        const mn0 = Math.min(...X), mx0 = Math.max(...X), rg0 = mx0 - mn0 || 1;
        const ymn = Math.min(...yNum), ymx = Math.max(...yNum);
        const px = v => 40 + ((v - mn0) / rg0) * 420;
        const py = v => 200 - ((v - ymn) / (ymx - ymn || 1)) * 165;
        viz = `<h4 class="mb-14 flex gap-8 ai-center">${I.activity} Regression fit</h4>
          <svg viewBox="0 0 480 230" style="width:100%;max-width:560px">
            ${X.map((x, i) => `<circle cx="${px(x)}" cy="${py(yNum[i])}" r="4" fill="${trainIdx.includes(i) ? '#3b82f6' : '#34d399'}" opacity=".85"><title>${esc(feat)}=${x}, ${esc(target)}=${yNum[i]}</title></circle>`).join('')}
            <line x1="${px(mn0)}" y1="${py(pred(0))}" x2="${px(mx0)}" y2="${py(pred(1))}" stroke="#8b5cf6" stroke-width="2.5" stroke-dasharray="7 4"/>
            <circle cx="70" cy="222" r="4" fill="#3b82f6"/><text x="78" y="226" font-size="10" fill="var(--muted)">train</text>
            <circle cx="130" cy="222" r="4" fill="#34d399"/><text x="138" y="226" font-size="10" fill="var(--muted)">test</text>
            <text x="330" y="226" font-size="10" fill="#b79bff">— fitted line</text>
          </svg>`;
        html = `
          <div class="grid grid-2 gap-10 mb-14">
            <div class="chip c-blue">slope m = ${m.toFixed(3)}</div><div class="chip c-violet">intercept c = ${c.toFixed(3)}</div>
            <div class="chip c-green">RMSE = ${rmse.toFixed(2)}</div><div class="chip c-green">R² = ${r2.toFixed(3)}</div>
          </div>
          <div class="tiny muted">MAE = ${mae.toFixed(2)} · trained on ${trainIdx.length} rows, tested on ${testIdx.length} rows</div>`;
        output = `Linear regression: y = ${m.toFixed(3)}x + ${c.toFixed(3)}\nRMSE=${rmse.toFixed(3)} R²=${r2.toFixed(3)} MAE=${mae.toFixed(3)}\ntrain=${trainIdx.length} test=${testIdx.length}`;
        state.model = { type: 'reg', m, c, feat, target, mn: Math.min(...X), mx: Math.max(...X), rg: (Math.max(...X) - Math.min(...X)) || 1, scaled: doScale };
      } else {
        // classification: KNN or decision tree (1-D feature)
        const cls = [...new Set(y)];
        const enc = v => cls.indexOf(v);
        const dist = (a, b) => Math.abs(a - b);
        const knnPred = (x, K = 3) => {
          const sorted = Xtr.map((xi, i) => ({ d: dist(xi, x), c: ytr[i] })).sort((a, b) => a.d - b.d).slice(0, K);
          const votes = {};
          sorted.forEach(s => { votes[s.c] = (votes[s.c] || 0) + 1; });
          return Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0];
        };
        const treePred = (() => {
          // simple 1-D decision tree: threshold candidates by best Gini split (depth 3, greedy)
          const build = (idxs, depth) => {
            const labels = idxs.map(i => ytr[i]);
            if (depth >= 3 || new Set(labels).size === 1 || idxs.length < 2) return { leaf: labels.sort()[Math.floor(labels.length / 2)] };
            let best = null;
          const cands = [...new Set(idxs.map(i => Xtr[i]))].sort((a, b) => a - b);
          for (let ci = 0; ci < cands.length - 1; ci++) {
              const th = (cands[ci] + cands[ci + 1]) / 2;
              const L = idxs.filter(i => Xtr[i] <= th), R = idxs.filter(i => Xtr[i] > th);
              if (!L.length || !R.length) continue;
              const gini = (set) => { const tot = set.length; let g = 1; cls.forEach(c => { const p = set.filter(i => ytr[i] === c).length / tot; g -= p * p; }); return g * tot; };
              const score = gini(L) + gini(R);
              if (!best || score < best.score) best = { th, L, R, score };
            }
            if (!best) return { leaf: labels.sort()[Math.floor(labels.length / 2)] };
            return { th: best.th, left: build(best.L, depth + 1), right: build(best.R, depth + 1) };
          };
          const tree = build(Xtr.map((_, i) => i), 0);
          const predict = (x) => { let n = tree; while (!n.leaf) n = x <= n.th ? n.left : n.right; return n.leaf; };
          let rules = [];
          const dump = (n, pre) => { if (n.leaf) { rules.push(pre + '→ ' + n.leaf); return; } dump(n.left, pre + `${feat} ≤ ${n.th.toFixed(2)} : `); dump(n.right, pre + `${feat} > ${n.th.toFixed(2)} : `); };
          dump(tree, '');
          return { predict, rules, tree };
        })();
        const predFn = model === 'knn' ? knnPred : treePred.predict;
        const preds = Xte.map(x => predFn(x));
        // confusion matrix
        const cm = cls.map(() => cls.map(() => 0));
        preds.forEach((p, i) => { cm[cls.indexOf(yte[i])][cls.indexOf(p)]++; });
        const correct = preds.filter((p, i) => p === yte[i]).length;
        const acc = correct / preds.length;
        const prec = cls.map((c, j) => { const col = cm.reduce((a, r) => a + r[j], 0); return col ? cm[j][j] / col : 0; });
        const rec = cls.map((c, j) => { const row = cm[j].reduce((a, b) => a + b, 0); return row ? cm[j][j] / row : 0; });
        const f1 = prec.map((p, j) => (p + rec[j] ? 2 * p * rec[j] / (p + rec[j]) : 0));
        html = `
          <div class="grid gap-10 mb-14">
            <div class="chip c-green">${I.checkCircle} Test accuracy = ${(acc * 100).toFixed(1)}% (${correct}/${preds.length})</div>
            <div class="chip">train ${trainIdx.length} · test ${testIdx.length} · ${cls.length} classes</div>
          </div>
          <div class="mb-14"><div class="tiny muted mb-8" style="font-weight:700">CONFUSION MATRIX (test set)</div>${confusionMatrixHTML(cm, cls)}</div>
          <div class="table-wrap"><table class="dt"><thead><tr><th>Class</th><th>Precision</th><th>Recall</th><th>F1</th></tr></thead>
            <tbody>${cls.map((c, j) => `<tr><td style="font-weight:700">${esc(String(c))}</td><td>${prec[j].toFixed(2)}</td><td>${rec[j].toFixed(2)}</td><td>${f1[j].toFixed(2)}</td></tr>`).join('')}</tbody></table></div>`;
        viz = model === 'tree'
          ? `<h4 class="mb-14 flex gap-8 ai-center">${I.gitBranch} Learned decision rules</h4><div class="code-block">${treePred.rules.join('\n')}</div>`
          : `<h4 class="mb-14 flex gap-8 ai-center">${I.activity} Predictions vs actual (test set)</h4>
             ${barChart({ data: Xte.map((x, i) => ({ label: '#' + (i + 1), value: preds[i] === yte[i] ? 1 : 0, color: preds[i] === yte[i] ? '#34d399' : '#f87171' })), width: 520, height: 160, fmt: v => v }) }
             <div class="tiny muted mt-8">Green = correct prediction, red = misclassified</div>`;
        output = `${model === 'knn' ? 'KNN' : 'Decision tree'} classification\nAccuracy: ${(acc * 100).toFixed(1)}%\nConfusion matrix: ${JSON.stringify(cm)}\nClasses: ${cls.join(', ')}`;
        state.model = { type: 'cls', model, feat, target, cls, predFn: model === 'knn' ? knnPred : treePred.predict, mn: Math.min(...X), rg: (Math.max(...X) - Math.min(...X)) || 1, scaled: doScale, rules: treePred.rules };
      }
      $('#mlResults', el).innerHTML = html;
      $('#mlVizBox', el).innerHTML = viz;
      captureActualOutput(exp.id, output);
      logActivity('ml', `Trained ${model} model in ${exp.title}`);
      toast('Model trained and evaluated.', 'success', 'Training complete');
    });
  };

  /* ---------- predict ---------- */
  const renderPredict = () => {
    $('#mlPredictPane', el).innerHTML = `
      <div class="grid grid-2 gap-14">
        <div class="card card-pad">
          <h4 class="mb-14">Make a prediction</h4>
          <div class="form-group"><label class="form-label">Value for feature “${state.model ? esc(state.model.feat) : '—'}”</label>
            <input class="form-input mono-s" id="predInput" type="number" step="any" placeholder="e.g. 6.5" ${state.model ? `value="${((state.model.mn || 0) + (state.model.rg || 1) / 2).toFixed(1)}"` : 'disabled'}/></div>
          <button class="btn btn-primary" id="predBtn" ${state.model ? '' : 'disabled'}>${I.sparkles} Predict</button>
          <div class="alert a-info mt-14">${I.info}<div>Train a model in step 3 first — the trained parameters are used here.</div></div>
        </div>
        <div class="card card-pad">
          <h4 class="mb-14">Prediction result</h4>
          <div id="predOut">${stateBox('bot', 'No prediction yet', 'Enter a feature value and press Predict.')}</div>
        </div>
      </div>`;
    if (!state.model) return;
    $('#predBtn', el).addEventListener('click', () => {
      const v = parseFloat($('#predInput', el).value);
      if (isNaN(v)) { toast('Enter a numeric value.', 'error'); return; }
      let out = '';
      if (state.model.type === 'reg') {
        const x = state.model.scaled ? (v - state.model.mn) / state.model.rg : v;
        out = `Predicted ${esc(state.model.target)} = <strong style="color:var(--green);font-size:1.3rem">${(state.model.m * x + state.model.c).toFixed(2)}</strong><br/><span class="tiny muted">model: y = ${state.model.m.toFixed(3)}·x_scaled + ${state.model.c.toFixed(3)}${state.model.scaled ? ' (x min-max scaled)' : ''}</span>`;
      } else {
        const x = state.model.scaled ? (v - state.model.mn) / state.model.rg : v;
        const cls = state.model.predFn(x);
        out = `Predicted class: <strong style="color:var(--green);font-size:1.3rem">${esc(String(cls))}</strong><br/><span class="tiny muted">${state.model.model === 'knn' ? 'KNN (K=3) vote' : 'decision tree path'} on feature “${esc(state.model.feat)}”</span>`;
      }
      $('#predOut', el).innerHTML = `<div class="card" style="padding:18px;border-color:var(--stroke-2)">${out}</div>`;
      captureActualOutput(exp.id, `Input ${state.model.feat}=${v} → ${out.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}`);
    });
  };

  $$('#mlSeg button', el).forEach(b => b.addEventListener('click', () => {
    $$('#mlSeg button', el).forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    const t = b.dataset.tab;
    $('#mlDataPane', el).classList.toggle('hidden', t !== 'data');
    $('#mlPrepPane', el).classList.toggle('hidden', t !== 'prep');
    $('#mlTrainPane', el).classList.toggle('hidden', t !== 'train');
    $('#mlPredictPane', el).classList.toggle('hidden', t !== 'predict');
    if (t === 'prep') renderPrep();
    if (t === 'train') renderTrain();
    if (t === 'predict') renderPredict();
  }));

  loadSample();
}
window.mountMLSim = mountMLSim;
