/* V-LAB 360 – Digital Electronics Lab: interactive logic circuit builder with truth tables */

const GATES = {
  AND: { inputs: 2, fn: (a) => a[0] && a[1], sym: 'A·B', color: '#3b82f6' },
  OR: { inputs: 2, fn: (a) => a[0] || a[1], sym: 'A+B', color: '#22d3ee' },
  NOT: { inputs: 1, fn: (a) => !a[0], sym: 'A̅', color: '#fbbf24' },
  NAND: { inputs: 2, fn: (a) => !(a[0] && a[1]), sym: '(A·B)̅', color: '#8b5cf6' },
  NOR: { inputs: 2, fn: (a) => !(a[0] || a[1]), sym: '(A+B)̅', color: '#f472b6' },
  XOR: { inputs: 2, fn: (a) => a[0] !== a[1], sym: 'A⊕B', color: '#34d399' },
  XNOR: { inputs: 2, fn: (a) => a[0] === a[1], sym: '(A⊕B)̅', color: '#a3e635' },
};

const LOGIC_PRESETS = {
  basic: { label: 'Basic Gates', nodes: [
      { id: 'sw1', t: 'switch', x: 90, y: 80, label: 'A' }, { id: 'sw2', t: 'switch', x: 90, y: 240, label: 'B' },
      { id: 'g1', t: 'gate', g: 'AND', x: 300, y: 60 }, { id: 'g2', t: 'gate', g: 'OR', x: 300, y: 175 }, { id: 'g3', t: 'gate', g: 'NOT', x: 300, y: 305 },
      { id: 'l1', t: 'lamp', x: 520, y: 60, label: 'AND' }, { id: 'l2', t: 'lamp', x: 520, y: 175, label: 'OR' }, { id: 'l3', t: 'lamp', x: 520, y: 305, label: 'NOT' },
    ], wires: [['sw1', 'g1', 0], ['sw2', 'g1', 1], ['sw1', 'g2', 0], ['sw2', 'g2', 1], ['sw1', 'g3', 0], ['g1', 'l1', 0], ['g2', 'l2', 0], ['g3', 'l3', 0]] },
  universal: { label: 'NAND Universality', nodes: [
      { id: 'sw1', t: 'switch', x: 70, y: 90, label: 'A' }, { id: 'sw2', t: 'switch', x: 70, y: 250, label: 'B' },
      { id: 'n1', t: 'gate', g: 'NAND', x: 280, y: 70 }, { id: 'n2', t: 'gate', g: 'NAND', x: 280, y: 195 },
      { id: 'n3', t: 'gate', g: 'NAND', x: 280, y: 330 },
      { id: 'l1', t: 'lamp', x: 500, y: 70, label: 'NAND' }, { id: 'l2', t: 'lamp', x: 500, y: 195, label: 'AND (2×NAND)' }, { id: 'l3', t: 'lamp', x: 500, y: 330, label: 'OR (3×NAND)' },
    ], wires: [['sw1', 'n1', 0], ['sw2', 'n1', 1], ['n1', 'n2', 0], ['n1', 'n2', 1], ['sw1', 'n3', 0], ['sw2', 'n3', 1], ['n1', 'l1', 0], ['n2', 'l2', 0], ['n3', 'l3', 0]] },
  parity: { label: 'XOR & Parity', nodes: [
      { id: 'sw1', t: 'switch', x: 60, y: 70, label: 'A' }, { id: 'sw2', t: 'switch', x: 60, y: 200, label: 'B' }, { id: 'sw3', t: 'switch', x: 60, y: 330, label: 'C' },
      { id: 'x1', t: 'gate', g: 'XOR', x: 260, y: 100 }, { id: 'x2', t: 'gate', g: 'XOR', x: 430, y: 170 },
      { id: 'l1', t: 'lamp', x: 620, y: 170, label: 'P = A⊕B⊕C' },
    ], wires: [['sw1', 'x1', 0], ['sw2', 'x1', 1], ['x1', 'x2', 0], ['sw3', 'x2', 1], ['x2', 'l1', 0]] },
  adder: { label: 'Half + Full Adder', nodes: [
      { id: 'sw1', t: 'switch', x: 60, y: 70, label: 'A' }, { id: 'sw2', t: 'switch', x: 60, y: 200, label: 'B' }, { id: 'sw3', t: 'switch', x: 60, y: 330, label: 'Cin' },
      { id: 'x1', t: 'gate', g: 'XOR', x: 250, y: 95 }, { id: 'x2', t: 'gate', g: 'XOR', x: 420, y: 140 },
      { id: 'a1', t: 'gate', g: 'AND', x: 250, y: 240 }, { id: 'a2', t: 'gate', g: 'AND', x: 420, y: 265 },
      { id: 'o1', t: 'gate', g: 'OR', x: 570, y: 240 },
      { id: 'l1', t: 'lamp', x: 700, y: 140, label: 'Sum' }, { id: 'l2', t: 'lamp', x: 700, y: 240, label: 'Carry' },
    ], wires: [['sw1','x1',0],['sw2','x1',1],['sw3','x2',1],['x1','x2',0],['x2','l1',0],['sw1','a1',0],['sw2','a1',1],['x1','a2',0],['sw3','a2',1],['a1','o1',0],['a2','o1',1],['o1','l2',0]] },
  demorgan: { label: "De Morgan's", nodes: [
      { id: 'sw1', t: 'switch', x: 70, y: 80, label: 'A' }, { id: 'sw2', t: 'switch', x: 70, y: 240, label: 'B' },
      { id: 'nand1', t: 'gate', g: 'NAND', x: 280, y: 60 },
      { id: 'nt1', t: 'gate', g: 'NOT', x: 190, y: 170 }, { id: 'nt2', t: 'gate', g: 'NOT', x: 190, y: 300 },
      { id: 'or1', t: 'gate', g: 'OR', x: 380, y: 235 },
      { id: 'l1', t: 'lamp', x: 520, y: 60, label: '(A·B)̅' }, { id: 'l2', t: 'lamp', x: 560, y: 235, label: 'A̅+B̅' },
    ], wires: [['sw1','nand1',0],['sw2','nand1',1],['nand1','l1',0],['sw1','nt1',0],['sw2','nt2',0],['nt1','or1',0],['nt2','or1',1],['or1','l2',0]] },
  mux: { label: '4:1 MUX', nodes: [
      { id: 'i0', t: 'switch', x: 60, y: 60, label: 'I0' }, { id: 'i1', t: 'switch', x: 60, y: 145, label: 'I1' },
      { id: 'i2', t: 'switch', x: 60, y: 230, label: 'I2' }, { id: 'i3', t: 'switch', x: 60, y: 315, label: 'I3' },
      { id: 's0', t: 'switch', x: 60, y: 420, label: 'S0' }, { id: 's1', t: 'switch', x: 60, y: 500, label: 'S1' },
      { id: 'm', t: 'mux', x: 360, y: 200 }, { id: 'l', t: 'lamp', x: 620, y: 200, label: 'Y' },
    ], wires: [['i0','m','i0'],['i1','m','i1'],['i2','m','i2'],['i3','m','i3'],['s0','m','s0'],['s1','m','s1'],['m','l',0]] },
  comparator: { label: '2-bit Comparator', nodes: [
      { id: 'a1', t: 'switch', x: 60, y: 60, label: 'A1' }, { id: 'a0', t: 'switch', x: 60, y: 155, label: 'A0' },
      { id: 'b1', t: 'switch', x: 60, y: 265, label: 'B1' }, { id: 'b0', t: 'switch', x: 60, y: 360, label: 'B0' },
      { id: 'cmp', t: 'cmp', x: 330, y: 210 },
      { id: 'lg', t: 'lamp', x: 600, y: 110, label: 'A>B' }, { id: 'le', t: 'lamp', x: 600, y: 210, label: 'A=B' }, { id: 'll', t: 'lamp', x: 600, y: 310, label: 'A<B' },
    ], wires: [['a1','cmp','a1'],['a0','cmp','a0'],['b1','cmp','b1'],['b0','cmp','b0'],['cmp','lg','gt'],['cmp','le','eq'],['cmp','ll','lt']] },
};

function mountLogicSim(el, exp) {
  const presetKey = exp.preset || 'basic';
  el.innerHTML = `
  <div class="sim-frame">
    <div class="sim-toolbar f-wrap">
      <span class="badge b-green">${I.cpu} Logic Circuit Builder</span>
      <span class="spacer"></span>
      <button class="btn btn-soft btn-sm" id="truthBtn">${I.table} Show Truth Table</button>
      <button class="btn btn-soft btn-sm" id="logicReset">${I.rotate} Reset circuit</button>
    </div>
    <div class="sim-toolbar f-wrap" style="border-top:none">
      <span class="tiny muted">Add:</span>
      ${Object.keys(GATES).map(g => `<button class="btn btn-soft btn-sm" data-addgate="${g}">${g}</button>`).join('')}
      <button class="btn btn-soft btn-sm" data-addnode="switch">${I.toggleR} Switch</button>
      <button class="btn btn-soft btn-sm" data-addnode="lamp">${I.lamp} Lamp</button>
      <span style="width:1px;height:22px;background:var(--stroke)"></span>
      <span class="tiny muted">Preset:</span>
      <select class="form-select" id="logicPresetSel" style="width:auto;padding:5px 30px 5px 10px;font-size:.78rem">
        ${Object.entries(LOGIC_PRESETS).map(([k, p]) => `<option value="${k}" ${k === presetKey ? 'selected' : ''}>${p.label}</option>`).join('')}
      </select>
    </div>
    <div class="sim-body">
      <div class="sim-canvas-wrap" id="logicCanvas" style="height:560px;position:relative">
        <svg id="logicSvg" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"></svg>
        <div id="logicNodes" style="position:absolute;inset:0"></div>
      </div>
      <div id="truthTableBox" class="mt-14 hidden"></div>
      <div class="sim-hint mt-8">${I.info}<span>Click a switch to toggle 0/1 · drag nodes to rearrange · click an output pin then an input pin to wire · click a wire to delete it · click a node then press Delete to remove.</span></div>
    </div>
  </div>`;

  const canvas = $('#logicCanvas', el), layer = $('#logicNodes', el), svg = $('#logicSvg', el);
  let nodes = [], wires = [], seq = 1, pendingPin = null;

  const loadPreset = (key) => {
    const p = LOGIC_PRESETS[key] || LOGIC_PRESETS.basic;
    nodes = JSON.parse(JSON.stringify(p.nodes)).map(n => ({ ...n, on: n.t === 'switch' ? false : undefined }));
    wires = p.wires.map(w => [...w]);
    render();
  };

  const nodeById = (id) => nodes.find(n => n.id === id);
  const inputsOf = (n) => wires.filter(w => w[1] === n.id);
  // evaluate output of a node
  const evalNode = (n, depth = 0) => {
    if (depth > 30) return false;
    if (n.t === 'switch') return !!n.on;
    if (n.t === 'lamp') { const src = wires.find(w => w[1] === n.id && w[2] === 0); return src ? evalNode(nodeById(src[0]), depth + 1) : false; }
    if (n.t === 'mux') {
      const sel = ['s0', 's1'].map(s => { const w = wires.find(x => x[1] === n.id && x[2] === s); return w ? evalNode(nodeById(w[0]), depth + 1) : false; });
      const idx = (sel[1] ? 2 : 0) + (sel[0] ? 1 : 0);
      const w = wires.find(x => x[1] === n.id && x[2] === 'i' + idx);
      return w ? evalNode(nodeById(w[0]), depth + 1) : false;
    }
    if (n.t === 'cmp') {
      const g = (p) => { const w = wires.find(x => x[1] === n.id && x[2] === p); return w ? evalNode(nodeById(w[0]), depth + 1) : false; };
      const A = (g('a1') ? 2 : 0) + (g('a0') ? 1 : 0), B = (g('b1') ? 2 : 0) + (g('b0') ? 1 : 0);
      return { gt: A > B, eq: A === B, lt: A < B };
    }
    if (n.t === 'gate') {
      const g = GATES[n.g];
      const ins = [];
      for (let i = 0; i < g.inputs; i++) {
        const w = wires.find(x => x[1] === n.id && x[2] === i);
        ins.push(w ? evalNode(nodeById(w[0]), depth + 1) : false);
      }
      return g.fn(ins);
    }
    return false;
  };
  const lampValue = (n) => evalNode(n);
  const cmpOut = (n, which) => { const r = evalNode(n); return r && typeof r === 'object' ? r[which] : false; };

  const pinPos = (n, kind, idx) => {
    const y = n.t === 'gate' && GATES[n.g] ? (GATES[n.g].inputs === 1 ? 30 : (idx === 0 ? 20 : 40)) : 30;
    if (kind === 'in') return { x: n.x - 7, y: n.y + y };
    if (kind === 'out') {
      if (n.t === 'cmp') return { x: n.x + 176, y: n.y + 26 + ['gt', 'eq', 'lt'].indexOf(idx) * 36 };
      if (n.t === 'mux') return { x: n.x + 156, y: n.y + 30 };
      return { x: n.x + 150, y: n.y + 30 };
    }
  };

  const render = () => {
    layer.innerHTML = '';
    const W = canvas.clientWidth, H = canvas.clientHeight;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    let wireHTML = '';
    const outOf = (wire) => nodeById(wire[0]);
    wires.forEach((w, i) => {
      const src = nodeById(w[0]), dst = nodeById(w[1]);
      if (!src || !dst) return;
      let p1, p2;
      // output pin position from source
      if (src.t === 'cmp') p1 = pinPos(src, 'out', w[2] === 'gt' || w[2] === 0 ? 'gt' : (w[2] === 'eq' || w[2] === 1 ? 'eq' : 'lt'));
      else if (src.t === 'mux') p1 = pinPos(src, 'out', 0);
      else if (src.t === 'gate') p1 = pinPos(src, 'out', 0);
      else p1 = { x: src.x + 66, y: src.y + 30 }; // switch right edge
      // input pin on destination
      if (dst.t === 'gate') p2 = pinPos(dst, 'in', typeof w[2] === 'number' ? w[2] : 0);
      else if (dst.t === 'mux') p2 = { x: dst.x - 7, y: dst.y + 30 + ['i0', 'i1', 'i2', 'i3'].indexOf(w[2]) * 34 };
      else if (dst.t === 'cmp') p2 = { x: dst.x - 7, y: dst.y + 30 + ['a1', 'a0', 'b1', 'b0'].indexOf(w[2]) * 36 };
      else p2 = { x: dst.x + 22, y: dst.y + 14 }; // lamp top
      const active = src.t === 'switch' ? src.on : (src.t === 'gate' ? evalNode(src) : (src.t === 'mux' ? evalNode(src) : src.t === 'cmp' ? cmpOut(src, w[2]) : src.on));
      const act = active ? 'wire-active' : '';
      const mx = (p1.x + p2.x) / 2;
      wireHTML += `<path class="logicwire ${act}" data-i="${i}" d="M${p1.x},${p1.y} C${mx},${p1.y} ${mx},${p2.y} ${p2.x},${p2.y}" fill="none" stroke="${active ? '#34d399' : 'rgba(140,165,255,.4)'}" stroke-width="2.2" style="pointer-events:auto;cursor:pointer"/>`;
    });
    svg.innerHTML = wireHTML;
    $$('.logicwire', svg).forEach(p => p.addEventListener('click', (ev) => { ev.stopPropagation(); wires.splice(+p.dataset.i, 1); render(); }));

    nodes.forEach(n => {
      const node = document.createElement('div');
      node.className = 'gate-node';
      node.dataset.id = n.id;
      node.style.cssText = `left:${n.x}px;top:${n.y}px;${n.t === 'lamp' ? 'width:90px;cursor:pointer;text-align:center;padding:10px 8px;' : n.t === 'switch' ? 'width:132px;padding:10px;' : n.t === 'mux' ? 'width:156px;' : n.t === 'cmp' ? 'width:176px;' : 'width:150px;'}`;
      if (n.t === 'switch') {
        node.innerHTML = `<div class="gn-head" style="cursor:grab"><span>${n.label || n.id}</span><span style="display:flex">${I.toggleR}</span></div>
          <div class="gn-body"><div class="switch-toggle ${n.on ? 'on' : ''}" style="width:44px"></div>
          <span class="mono-s" style="align-self:center;color:${n.on ? 'var(--green)' : 'var(--faint)'}">${n.on ? 1 : 0}</span></div>`;
        node.addEventListener('click', (ev) => {
          if (ev.target.closest('.gn-head') && dragMoved) return;
          if (!wireFromPin && !dragMoved) { n.on = !n.on; render(); }
        });
      } else if (n.t === 'lamp') {
        const on = lampValue(n);
        node.innerHTML = `<div class="lamp ${on ? 'on' : ''}" style="margin:0 auto 6px"></div>
          <div class="tiny" style="font-weight:700">${n.label || 'OUT'}</div><div class="mono-s tiny" style="color:${on ? 'var(--green)' : 'var(--faint)'}">${on ? 1 : 0}</div>`;
      } else if (n.t === 'gate') {
        const g = GATES[n.g];
        const out = evalNode(n);
        node.innerHTML = `<div class="gn-head" style="cursor:grab"><span style="color:${g.color}">${n.g}</span><span class="mono-s tiny">${g.sym}</span></div>
          <div class="gn-body">
            <div class="gate-pin in ${inputsOf(n).find(w => w[2] === 0) ? 'set' : ''}" data-pin="in-0" style="border-color:${inputsOf(n).find(w => w[2] === 0) ? 'var(--accent)' : ''}"></div>
            <div class="gn-body" style="padding:0"></div>
            <div class="gate-pin out ${out ? 'on' : 'off'}" data-pin="out-0"></div>
          </div>
          ${g.inputs === 2 ? `<div class="gate-pin in" data-pin="in-1" style="position:absolute;left:9px;bottom:12px;border-color:${inputsOf(n).find(w => w[2] === 1) ? 'var(--accent)' : ''}"></div>` : ''}`;
      } else if (n.t === 'mux') {
        node.innerHTML = `<div class="gn-head" style="cursor:grab"><span style="color:var(--cyan)">4:1 MUX</span></div>
          <div class="gn-body" style="flex-direction:column;align-items:flex-start;gap:6px">
            ${['i0','i1','i2','i3'].map((p, i) => `<div class="flex gap-8 ai-center" style="width:100%"><div class="gate-pin in" data-pin="m-${p}"></div><span class="tiny muted">${p}</span><span class="spacer" style="flex:1"></span><span class="tiny mono-s" style="color:${evalMuxIn(n, p) ? 'var(--green)' : 'var(--faint)'}">${evalMuxIn(n, p) ? 1 : 0}</span></div>`).join('')}
            <div class="divider" style="margin:4px 0"></div>
            ${['s0','s1'].map(p => `<div class="flex gap-8 ai-center" style="width:100%"><div class="gate-pin in" data-pin="m-${p}"></div><span class="tiny muted">${p}</span><span class="spacer" style="flex:1"></span><span class="tiny mono-s" style="color:${evalMuxIn(n, p) ? 'var(--green)' : 'var(--faint)'}">${evalMuxIn(n, p) ? 1 : 0}</span></div>`).join('')}
          </div>
          <div class="gate-pin out" data-pin="out-0" style="position:absolute;right:9px;top:26px"></div>`;
      } else if (n.t === 'cmp') {
        const r = evalNode(n);
        node.innerHTML = `<div class="gn-head" style="cursor:grab"><span style="color:var(--pink)">2-bit Comparator</span></div>
          <div class="gn-body" style="flex-direction:column;align-items:flex-start;gap:6px">
            ${['a1','a0','b1','b0'].map(p => `<div class="flex gap-8 ai-center" style="width:100%"><div class="gate-pin in" data-pin="c-${p}"></div><span class="tiny muted">${p}</span></div>`).join('')}
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;margin-top:8px">
            ${[['gt','A&gt;B'],['eq','A=B'],['lt','A&lt;B']].map(([k, lbl]) => `<div class="flex gap-8 ai-center"><span class="tiny muted" style="flex:1">${lbl}</span><div class="gate-pin out ${r && r[k] ? 'on' : ''}" data-pin="o-${k}"></div></div>`).join('')}
          </div>`;
      }
      layer.appendChild(node);
    });

    // pin wiring interactions
    $$('.gate-pin[data-pin]', layer).forEach(pin => {
      pin.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const [kind, idx] = pin.dataset.pin.split('-');
        const nodeId = pin.closest('.gate-node').dataset.id;
        if (kind === 'out' || kind === 'o' || kind === 'm' || kind === 'c') {
          wireFromPin = { node: nodeId, pin: pin.dataset.pin.startsWith('o-') ? pin.dataset.pin.slice(2) : pin.dataset.pin.slice(2), raw: pin.dataset.pin };
          toast('Output selected — now click an input pin.', 'info', 'Wire: step 1');
        } else if (wireFromPin && (kind === 'in' || pin.dataset.pin.startsWith('m-') || pin.dataset.pin.startsWith('c-'))) {
          const srcPin = wireFromPin.raw.startsWith('o-') ? wireFromPin.raw.slice(2) : wireFromPin.raw.slice(2);
          // normalize: for gates output raw is 'out-0'
          const dstPin = pin.dataset.pin.startsWith('in-') ? +pin.dataset.pin.slice(3) : pin.dataset.pin.slice(2);
          wires = wires.filter(w => !(w[1] === nodeId && w[2] === dstPin)); // one wire per input
          wires.push([wireFromPin.node, nodeId, dstPin]);
          wireFromPin = null;
          render();
        }
      });
    });
  };

  const evalMuxIn = (n, p) => { const w = wires.find(x => x[1] === n.id && x[2] === p); return w ? evalNode(nodeById(w[0])) : false; };
  let wireFromPin = null;
  let dragMoved = false;

  /* drag logic */
  let dragNode = null, dragOff = { x: 0, y: 0 };
  const getPos = (ev) => { const r = canvas.getBoundingClientRect(); const p = ev.touches ? ev.touches[0] : ev; return { x: p.clientX - r.left, y: p.clientY - r.top }; };
  const onDown = (ev) => {
    const nodeEl = ev.target.closest('.gate-node');
    if (!nodeEl) { wireFromPin = null; return; }
    const n = nodeById(nodeEl.dataset.id);
    dragNode = n; dragMoved = false;
    const pos = getPos(ev);
    dragOff = { x: pos.x - n.x, y: pos.y - n.y };
  };
  const onMove = (ev) => {
    if (!dragNode) return;
    ev.preventDefault();
    const pos = getPos(ev);
    if (Math.abs(pos.x - dragNode.x - dragOff.x) > 3 || Math.abs(pos.y - dragNode.y - dragOff.y) > 3) dragMoved = true;
    dragNode.x = clamp(pos.x - dragOff.x, 0, canvas.clientWidth - 80);
    dragNode.y = clamp(pos.y - dragOff.y, 0, canvas.clientHeight - 60);
    render();
  };
  const onUp = () => { dragNode = null; setTimeout(() => { dragMoved = false; }, 50); };
  canvas.addEventListener('mousedown', onDown);
  canvas.addEventListener('touchstart', onDown, { passive: false });
  window.addEventListener('mousemove', onMove);
  window.addEventListener('touchmove', onMove, { passive: false });
  window.addEventListener('mouseup', onUp);
  window.addEventListener('touchend', onUp);
  registerCleanup(() => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); window.removeEventListener('touchmove', onMove); window.removeEventListener('touchend', onUp); });

  /* truth table */
  const buildTruthTable = () => {
    const switches = nodes.filter(n => n.t === 'switch');
    const lamps = nodes.filter(n => n.t === 'lamp');
    if (!switches.length || !lamps.length) { toast('Add at least one switch and one lamp first.', 'error'); return; }
    const rows = [];
    const comboCount = 2 ** switches.length;
    for (let mask = 0; mask < comboCount; mask++) {
      switches.forEach((s, i) => { s.on = !!(mask & (1 << (switches.length - 1 - i))); });
      const outVals = lamps.map(l => lampValue(l));
      const cmp = nodes.find(n => n.t === 'cmp');
      const extra = cmp ? [cmpOut(cmp, 'gt') ? 1 : 0, cmpOut(cmp, 'eq') ? 1 : 0, cmpOut(cmp, 'lt') ? 1 : 0] : [];
      rows.push({ ins: switches.map(s => (s.on ? 1 : 0)), outs: [...outVals.map(v => (v ? 1 : 0)), ...extra], mask });
    }
    // current row highlight
    const currentMask = switches.reduce((acc, s, i) => acc | ((s.on ? 1 : 0) << (switches.length - 1 - i)), 0);
    let headers = switches.map(s => s.label || s.id);
    if (nodes.find(n => n.t === 'cmp')) headers = [...headers, 'A&gt;B', 'A=B', 'A&lt;B'];
    const lampNames = lamps.map(l => l.label || 'OUT');
    $('#truthTableBox', el).classList.remove('hidden');
    $('#truthTableBox', el).innerHTML = `
      <div class="card card-pad">
        <h4 class="mb-14 flex gap-8 ai-center">${I.table} Truth Table (auto-generated)</h4>
        <div class="table-wrap"><table class="dt">
          <thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}${lampNames.map(l => `<th style="color:var(--green)">${l}</th>`).join('')}</tr></thead>
          <tbody>${rows.map(r => `<tr class="${r.mask === currentMask ? 'truth-highlight' : ''}">${r.ins.map(v => `<td style="text-align:center">${v}</td>`).join('')}${r.outs.map(v => `<td style="text-align:center;font-weight:700;color:${v ? 'var(--green)' : 'var(--faint)'}">${v}</td>`).join('')}</tr>`).join('')}</tbody>
        </table></div>
        <div class="tiny muted mt-8">${comboCount} combination(s) · highlighted row = current switch settings</div>
      </div>`;
    captureActualOutput(exp.id, rows.map(r => r.ins.join(' ') + '  →  ' + r.outs.join(' ')).join('\n'));
    logActivity('sim', `Generated truth table in ${exp.title}`);
  };
  $('#truthBtn', el).addEventListener('click', buildTruthTable);

  /* toolbar */
  $$('[data-addgate]', el).forEach(b => b.addEventListener('click', () => {
    nodes.push({ id: 'g' + (seq++), t: 'gate', g: b.dataset.addgate, x: 240 + Math.random() * 200, y: 80 + Math.random() * 300 });
    render();
  }));
  $$('[data-addnode]', el).forEach(b => b.addEventListener('click', () => {
    const t = b.dataset.addnode;
    nodes.push({ id: t[0] + (seq++), t, x: 60 + Math.random() * 120, y: 60 + Math.random() * 300, label: t === 'switch' ? 'S' + seq : 'OUT', on: false });
    render();
  }));
  $('#logicPresetSel', el).addEventListener('change', (ev) => loadPreset(ev.target.value));
  $('#logicReset', el).addEventListener('click', () => { loadPreset($('#logicPresetSel', el).value); toast('Circuit reset to preset.', 'info'); });

  loadPreset(presetKey);
}
window.mountLogicSim = mountLogicSim;

/* ================= Flip-Flop Lab ================= */
function mountFlipFlopSim(el, exp) {
  let mode = 'sr';
  let state = { q: false, qbar: true, clock: 0, log: [] };
  el.innerHTML = `
  <div class="sim-frame">
    <div class="sim-toolbar f-wrap">
      <span class="badge b-amber">${I.chip} Flip-Flop Laboratory</span>
      <span class="spacer"></span>
      <div class="seg" id="ffSeg">
        <button class="on" data-ff="sr">SR</button><button data-ff="d">D</button><button data-ff="jk">JK</button>
      </div>
    </div>
    <div class="sim-body">
      <div class="grid grid-2 gap-14">
        <div class="card card-pad" style="padding:18px">
          <h4 class="mb-14" id="ffTitle">SR Flip-Flop</h4>
          <div id="ffInputs" class="flex gap-14 f-wrap mb-14"></div>
          <button class="btn btn-primary" id="ffClock">${I.zap} Clock Pulse ↑</button>
          <div class="tiny muted mt-8">Outputs change only on the rising clock edge.</div>
        </div>
        <div class="card card-pad" style="padding:18px">
          <h4 class="mb-14">State indicators</h4>
          <div class="flex gap-24 ai-center jc-center" style="padding:8px 0 16px">
            <div class="center"><div class="lamp ${state.q ? 'on' : ''}" id="ffQ" style="width:52px;height:52px"></div><div class="mt-8 mono-s" style="font-weight:700">Q = ${state.q ? 1 : 0}</div></div>
            <div class="center"><div class="lamp ${!state.q ? 'on' : ''}" id="ffQb" style="width:52px;height:52px"></div><div class="mt-8 mono-s" style="font-weight:700">Q̅ = ${state.q ? 0 : 1}</div></div>
            <div class="center"><div class="switch-toggle" style="width:60px;height:34px;cursor:default" id="ffClkInd"></div><div class="mt-8 mono-s tiny muted">CLK</div></div>
          </div>
          <div id="ffWarn"></div>
        </div>
      </div>
      <div class="card card-pad mt-14" style="padding:16px">
        <div class="tiny muted mb-8" style="font-weight:700;letter-spacing:.06em">CLOCK-EDGE HISTORY</div>
        <div id="ffLog" class="mono-s" style="max-height:170px;overflow:auto;color:var(--muted)">— no clock pulses yet —</div>
      </div>
      <div class="card card-pad mt-14" style="padding:16px" id="ffTruth"></div>
    </div>
  </div>`;

  const inputs = { sr: ['S', 'R'], d: ['D'], jk: ['J', 'K'] };
  let vals = { S: false, R: false, D: false, J: false, K: false };
  const svgLamp = () => {
    $('#ffQ', el).className = 'lamp ' + (state.q ? 'on' : '');
    $('#ffQb', el).className = 'lamp ' + (!state.q ? 'on' : '');
    $$('#ffQ, #ffQb', el).forEach(() => {});
  };
  const renderInputs = () => {
    $('#ffInputs', el).innerHTML = inputs[mode].map(k => `
      <div class="card card-pad" style="padding:12px 16px;min-width:110px">
        <div class="flex gap-10 ai-center jc-between">
          <span style="font-weight:700">${k}</span>
          <div class="switch-toggle ${vals[k] ? 'on' : ''}" data-inp="${k}" style="cursor:pointer"></div>
        </div>
        <div class="mono-s mt-8" style="color:${vals[k] ? 'var(--green)' : 'var(--faint)'};text-align:center">${vals[k] ? 1 : 0}</div>
      </div>`).join('');
    $$('[data-inp]', el).forEach(t => t.addEventListener('click', () => { vals[t.dataset.inp] = !vals[t.dataset.inp]; renderInputs(); }));
  };
  const renderTruth = () => {
    const tables = {
      sr: [['S', 'R', 'Q(next)', 'Action'], ['0', '0', 'Q', 'No change'], ['0', '1', '0', 'Reset'], ['1', '0', '1', 'Set'], ['1', '1', '??', 'Invalid ⚠']],
      d: [['D', 'Q(next)', 'Action'], ['0', '0', 'Reset (stores 0)'], ['1', '1', 'Set (stores 1)']],
      jk: [['J', 'K', 'Q(next)', 'Action'], ['0', '0', 'Q', 'No change'], ['0', '1', '0', 'Reset'], ['1', '0', '1', 'Set'], ['1', '1', 'Q̅', 'Toggle']],
    };
    const t = tables[mode];
    $('#ffTruth', el).innerHTML = `
      <h4 class="mb-14 flex gap-8 ai-center">${I.table} ${mode.toUpperCase()} characteristic table</h4>
      <div class="table-wrap"><table class="dt"><thead><tr>${t[0].map(h => `<th>${h}</th>`).join('')}</tr></thead>
      <tbody>${t.slice(1).map(r => `<tr>${r.map(c => `<td style="text-align:center;${String(c).includes('Invalid') ? 'color:var(--red);font-weight:700' : ''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  };
  const pulse = () => {
    let result = '', warn = '';
    const prevQ = state.q;
    if (mode === 'sr') {
      if (vals.S && vals.R) { result = 'INVALID STATE — S=R=1'; warn = 'S and R are both 1 — the SR flip-flop is in its forbidden state; real hardware would produce unpredictable outputs.'; }
      else if (vals.S) { state.q = true; result = 'SET (Q←1)'; }
      else if (vals.R) { state.q = false; result = 'RESET (Q←0)'; }
      else result = 'NO CHANGE';
    } else if (mode === 'd') { state.q = vals.D; result = `D captured → Q=${state.q ? 1 : 0}`; }
    else {
      if (vals.J && vals.K) { state.q = !state.q; result = 'TOGGLE'; }
      else if (vals.J) { state.q = true; result = 'SET'; }
      else if (vals.K) { state.q = false; result = 'RESET'; }
      else result = 'NO CHANGE';
    }
    state.log.unshift({ mode, ins: { ...vals }, result, q: state.q ? 1 : 0, prevQ: prevQ ? 1 : 0, at: new Date().toLocaleTimeString() });
    $('#ffLog', el).innerHTML = state.log.map(l => `<div style="padding:2px 0">${l.at} · ${l.mode.toUpperCase()} · ins(${Object.entries(l.ins).filter(([k]) => inputs[l.mode].includes(k)).map(([, v]) => (v ? 1 : 0)).join(',')}) → ${l.result} · Q: ${l.prevQ}→${l.q}</div>`).join('') || '— no clock pulses yet —';
    $('#ffWarn', el).innerHTML = warn ? `<div class="alert a-warn">${I.alertTriangle}<div>${warn}</div></div>` : '';
    svgLamp();
    captureActualOutput(exp.id, state.log.slice(0, 20).map(l => `${l.mode.toUpperCase()} ins=${Object.entries(l.ins).filter(([k]) => inputs[l.mode].includes(k)).map(([, v]) => +v).join('')} -> ${l.result} Q=${l.q}`).join('\n'));
    logActivity('sim', `Clocked ${mode.toUpperCase()} flip-flop in ${exp.title}`);
  };
  $('#ffClock', el).addEventListener('click', pulse);
  $$('#ffSeg button', el).forEach(b => b.addEventListener('click', () => {
    $$('#ffSeg button', el).forEach(x => x.classList.remove('on'));
    b.classList.add('on'); mode = b.dataset.ff;
    $('#ffTitle', el).textContent = mode.toUpperCase() + ' Flip-Flop';
    state.log = []; $('#ffLog', el).innerHTML = '— no clock pulses yet —';
    $('#ffWarn', el).innerHTML = '';
    renderInputs(); renderTruth();
  }));
  renderInputs(); renderTruth(); svgLamp();
}
window.mountFlipFlopSim = mountFlipFlopSim;
