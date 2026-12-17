/* V-LAB 360 – Computer Networks Lab: drag-and-drop topology builder with packet flow */

const NET_PRESETS = {
  star: { label: 'Star', devices: [
      { id: 'sw1', type: 'switch', x: 430, y: 250, ip: '' },
      { id: 'pc1', type: 'pc', x: 170, y: 120, ip: '192.168.10.1' },
      { id: 'pc2', type: 'pc', x: 430, y: 90, ip: '192.168.10.2' },
      { id: 'pc3', type: 'pc', x: 690, y: 120, ip: '192.168.10.3' },
      { id: 'pc4', type: 'pc', x: 170, y: 390, ip: '192.168.10.4' },
      { id: 'pc5', type: 'pc', x: 690, y: 390, ip: '192.168.10.5' },
    ], links: [['sw1','pc1'],['sw1','pc2'],['sw1','pc3'],['sw1','pc4'],['sw1','pc5']] },
  bus: { label: 'Bus', devices: [
      { id: 'hub0', type: 'bus', x: 430, y: 260, ip: '' },
      { id: 'pc1', type: 'pc', x: 120, y: 120, ip: '10.0.0.1' },
      { id: 'pc2', type: 'pc', x: 320, y: 100, ip: '10.0.0.2' },
      { id: 'pc3', type: 'pc', x: 540, y: 100, ip: '10.0.0.3' },
      { id: 'pc4', type: 'pc', x: 740, y: 120, ip: '10.0.0.4' },
      { id: 'pc5', type: 'pc', x: 220, y: 400, ip: '10.0.0.5' },
      { id: 'pc6', type: 'pc', x: 640, y: 400, ip: '10.0.0.6' },
    ], links: [['hub0','pc1'],['hub0','pc2'],['hub0','pc3'],['hub0','pc4'],['hub0','pc5'],['hub0','pc6']] },
  ring: { label: 'Ring', devices: [
      { id: 'pc1', type: 'pc', x: 430, y: 80, ip: '172.16.0.1' },
      { id: 'pc2', type: 'pc', x: 700, y: 210, ip: '172.16.0.2' },
      { id: 'pc3', type: 'pc', x: 600, y: 420, ip: '172.16.0.3' },
      { id: 'pc4', type: 'pc', x: 260, y: 420, ip: '172.16.0.4' },
      { id: 'pc5', type: 'pc', x: 160, y: 210, ip: '172.16.0.5' },
    ], links: [['pc1','pc2'],['pc2','pc3'],['pc3','pc4'],['pc4','pc5'],['pc5','pc1']] },
  mesh: { label: 'Mesh (full)', devices: [
      { id: 'pc1', type: 'pc', x: 170, y: 110, ip: '192.168.1.1' },
      { id: 'pc2', type: 'pc', x: 690, y: 110, ip: '192.168.1.2' },
      { id: 'pc3', type: 'pc', x: 170, y: 400, ip: '192.168.1.3' },
      { id: 'pc4', type: 'pc', x: 690, y: 400, ip: '192.168.1.4' },
    ], links: [['pc1','pc2'],['pc1','pc3'],['pc1','pc4'],['pc2','pc3'],['pc2','pc4'],['pc3','pc4']] },
  lans: { label: 'Two LANs + Router', devices: [
      { id: 'r1', type: 'router', x: 430, y: 250, ip: '10.0.0.1' },
      { id: 'swA', type: 'switch', x: 190, y: 250, ip: '' },
      { id: 'swB', type: 'switch', x: 670, y: 250, ip: '' },
      { id: 'a1', type: 'pc', x: 90, y: 100, ip: '192.168.10.2' },
      { id: 'a2', type: 'pc', x: 250, y: 100, ip: '192.168.10.3' },
      { id: 'b1', type: 'pc', x: 610, y: 100, ip: '192.168.20.2' },
      { id: 'b2', type: 'pc', x: 770, y: 100, ip: '192.168.20.3' },
    ], links: [['r1','swA'],['r1','swB'],['swA','a1'],['swA','a2'],['swB','b1'],['swB','b2']] },
};

const NET_ICONS = { pc: 'monitor', switch: 'switchIcon', router: 'router', bus: 'minus' };

function mountNetworkSim(el, exp) {
  const presetKey = exp.preset || 'star';
  el.innerHTML = `
  <div class="sim-frame">
    <div class="sim-toolbar f-wrap">
      <span class="badge b-violet">${I.network} Topology Builder</span>
      <span class="spacer"></span>
      <div class="seg" id="netMode">
        <button class="on" data-mode="move">${I.mousePointer} Move</button>
        <button data-mode="connect">${I.link} Connect</button>
        <button data-mode="ping">${I.wifi} Ping</button>
        <button data-mode="delete">${I.trash} Delete</button>
      </div>
    </div>
    <div class="sim-toolbar f-wrap" style="border-top:none">
      <span class="tiny muted" style="margin-right:4px">Add:</span>
      <button class="btn btn-soft btn-sm" data-add="pc">${I.monitor} PC</button>
      <button class="btn btn-soft btn-sm" data-add="switch">${I.switchIcon} Switch</button>
      <button class="btn btn-soft btn-sm" data-add="router">${I.router} Router</button>
      <span style="width:1px;height:22px;background:var(--stroke)"></span>
      <span class="tiny muted" style="margin-right:4px">Presets:</span>
      ${Object.entries(NET_PRESETS).map(([k, p]) => `<button class="btn btn-ghost btn-sm ${k === presetKey ? 'btn-primary' : ''}" data-preset="${k}">${p.label}</button>`).join('')}
      <span class="spacer"></span>
      <button class="btn btn-soft btn-sm" id="netClear">${I.trash} Clear all</button>
    </div>
    <div class="sim-body">
      <div class="sim-canvas-wrap" id="netCanvas" style="height:460px;position:relative">
        <svg id="netSvg" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"></svg>
        <div id="netNodes" style="position:absolute;inset:0"></div>
      </div>
      <div class="grid grid-2 gap-14 mt-14">
        <div class="card card-pad" style="padding:14px 16px">
          <div class="tiny muted mb-8" style="font-weight:700;letter-spacing:.06em">DEVICE PROPERTIES</div>
          <div id="netProps" class="small muted">Select a device to edit its name, type and IP address.</div>
        </div>
        <div class="card card-pad" style="padding:14px 16px">
          <div class="tiny muted mb-8" style="font-weight:700;letter-spacing:.06em">EVENT LOG</div>
          <div id="netLog" class="mono-s" style="max-height:150px;overflow:auto;color:var(--muted)">— simulation ready —</div>
        </div>
      </div>
      <div class="sim-hint mt-8">${I.info}<span>Drag devices in Move mode · connect them in Connect mode · ping between PCs in Ping mode · select a link or device and press Delete mode to remove it.</span></div>
    </div>
  </div>`;

  const canvas = $('#netCanvas', el), nodesLayer = $('#netNodes', el), svg = $('#netSvg', el), logEl = $('#netLog', el);
  let devices = [], links = [], mode = 'move', selected = null, connectFrom = null, pingFrom = null, pingAnim = null, seq = 1;

  const log = (msg, cls = 'var(--muted)') => {
    const d = document.createElement('div');
    d.style.color = cls;
    d.textContent = `[${new Date().toLocaleTimeString('en-IN', { hour12: false })}] ${msg}`;
    logEl.prepend(d);
    while (logEl.children.length > 40) logEl.lastChild.remove();
  };

  const loadPreset = (key) => {
    const p = NET_PRESETS[key]; if (!p) return;
    devices = p.devices.map(d => ({ ...d, id: d.id, w: 84, h: 74 }));
    links = p.links.map(([a, b]) => ({ a, b }));
    selected = null; renderAll();
    log(`Loaded ${p.label} topology preset (${devices.length} devices, ${links.length} links).`, 'var(--cyan)');
  };

  const deviceById = (id) => devices.find(d => d.id === id);
  const neighbors = (id) => links.filter(l => l.a === id || l.b === id).map(l => (l.a === id ? l.b : l.a));

  // BFS path across links
  const findPath = (from, to) => {
    if (from === to) return [from];
    const prev = { [from]: null }, q = [from];
    while (q.length) {
      const cur = q.shift();
      for (const nb of neighbors(cur)) {
        if (nb in prev) continue;
        prev[nb] = cur;
        if (nb === to) { const path = [to]; let c = cur; while (c) { path.unshift(c); c = prev[c]; } return path; }
        q.push(nb);
      }
    }
    return null;
  };

  const renderAll = () => {
    // nodes
    nodesLayer.innerHTML = '';
    devices.forEach(d => {
      const n = document.createElement('div');
      n.className = 'gate-node' + (selected === d.id ? ' selected' : '');
      n.style.cssText = `left:${d.x}px;top:${d.y}px;width:84px;transform:translate(-50%,-50%);text-align:center;cursor:${mode === 'move' ? 'grab' : 'pointer'};padding:8px 6px`;
      n.innerHTML = `<div style="color:var(--cyan);display:flex;justify-content:center">${I[NET_ICONS[d.type]]}</div>
        <div class="tiny" style="font-weight:700;margin-top:3px">${esc(d.name || d.id)}</div>
        <div class="tiny mono-s" style="color:${d.ip ? 'var(--green)' : 'var(--faint)'};font-size:.62rem">${d.ip || 'no ip'}</div>`;
      n.dataset.id = d.id;
      nodesLayer.appendChild(n);
    });
    // links
    const W = canvas.clientWidth, H = canvas.clientHeight;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    let linkHTML = '';
    links.forEach((l, i) => {
      const a = deviceById(l.a), b = deviceById(l.b);
      if (!a || !b) return;
      const cls = (selected === 'link:' + i) ? 'wire-active' : '';
      linkHTML += `<line class="netlink ${cls}" data-i="${i}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="rgba(139,92,246,.55)" stroke-width="2.4" style="pointer-events:auto;cursor:pointer"/>`;
    });
    svg.innerHTML = linkHTML;
    $$('.netlink', svg).forEach(ln => {
      ln.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (mode === 'delete') { const i = +ln.dataset.i; const [a, b] = [links[i].a, links[i].b]; links.splice(i, 1); log(`Link removed: ${a} ↔ ${b}`, 'var(--red)'); renderAll(); }
        else { selected = 'link:' + ln.dataset.i; showProps(); renderAll(); }
      });
    });
    showProps();
  };

  const showProps = () => {
    const box = $('#netProps', el);
    const d = selected && deviceById(selected) ? deviceById(selected) : null;
    if (!d) { box.innerHTML = `<span class="muted small">Select a device to edit its name, type and IP address.</span>`; return; }
    box.innerHTML = `
      <div class="form-row">
        <div><label class="form-label">Name</label><input class="form-input" id="propName" value="${esc(d.name || d.id)}"/></div>
        <div><label class="form-label">IP Address</label><input class="form-input mono-s" id="propIP" value="${esc(d.ip || '')}" placeholder="192.168.10.2"/></div>
      </div>
      <div class="flex gap-8 mt-14 f-wrap">
        <span class="chip">${d.type === 'pc' ? 'PC / End device' : d.type === 'switch' ? 'Switch (L2)' : d.type === 'router' ? 'Router (L3)' : 'Bus segment'}</span>
        <span class="chip c-violet">${neighbors(d.id).length} link(s)</span>
        <button class="btn btn-danger btn-sm" id="propDelete">${I.trash} Remove device</button>
      </div>
      <div class="form-hint">IP is required for ping tests. Same-subnet PCs communicate through switches; different subnets need a router.</div>`;
    $('#propName', el).addEventListener('input', (ev) => { d.name = ev.target.value; });
    $('#propIP', el).addEventListener('input', (ev) => { d.ip = ev.target.value.trim(); });
    $('#propDelete', el).addEventListener('click', () => {
      links = links.filter(l => l.a !== d.id && l.b !== d.id);
      devices = devices.filter(x => x.id !== d.id);
      log(`Device ${d.id} removed.`, 'var(--red)');
      selected = null; renderAll();
    });
  };

  /* ---- drag & interactions ---- */
  let dragDev = null, dragOff = { x: 0, y: 0 };
  const getPos = (ev) => {
    const r = canvas.getBoundingClientRect();
    const p = ev.touches ? ev.touches[0] : ev;
    return { x: p.clientX - r.left, y: p.clientY - r.top };
  };
  const onDown = (ev) => {
    const nodeEl = ev.target.closest('.gate-node');
    const pos = getPos(ev);
    if (nodeEl) {
      const d = deviceById(nodeEl.dataset.id);
      if (mode === 'move') { dragDev = d; dragOff = { x: pos.x - d.x, y: pos.y - d.y }; }
      else if (mode === 'connect') {
        if (!connectFrom) { connectFrom = d.id; log(`Connect: selected ${d.id}. Now click the second device.`, 'var(--cyan)'); nodeEl.classList.add('selected'); }
        else if (connectFrom !== d.id) {
          if (!links.find(l => (l.a === connectFrom && l.b === d.id) || (l.b === connectFrom && l.a === d.id))) {
            links.push({ a: connectFrom, b: d.id });
            log(`Link created: ${connectFrom} ↔ ${d.id}`, 'var(--green)');
          } else log(`Link ${connectFrom} ↔ ${d.id} already exists.`, 'var(--amber)');
          connectFrom = null; renderAll();
        }
      } else if (mode === 'ping') {
        if (!d.ip) { log(`Ping error: ${d.name || d.id} has no IP address configured.`, 'var(--red)'); return; }
        if (!pingFrom) { pingFrom = d.id; log(`Ping: select the destination for ${d.name || d.id} (${d.ip}).`, 'var(--cyan)'); nodeEl.classList.add('selected'); }
        else if (pingFrom !== d.id) { doPing(pingFrom, d.id); pingFrom = null; renderAll(); }
      } else if (mode === 'delete') {
        links = links.filter(l => l.a !== d.id && l.b !== d.id);
        devices = devices.filter(x => x.id !== d.id);
        log(`Device ${d.id} removed.`, 'var(--red)');
        renderAll();
      } else { selected = d.id; renderAll(); }
    } else {
      selected = null; connectFrom = null; pingFrom = null; renderAll();
    }
  };
  const onMove = (ev) => {
    if (!dragDev) return;
    ev.preventDefault();
    const pos = getPos(ev);
    dragDev.x = clamp(pos.x - dragOff.x, 45, canvas.clientWidth - 45);
    dragDev.y = clamp(pos.y - dragOff.y, 40, canvas.clientHeight - 38);
    // live update without full re-render
    const nodeEl = $(`.gate-node[data-id="${dragDev.id}"]`, nodesLayer);
    if (nodeEl) { nodeEl.style.left = dragDev.x + 'px'; nodeEl.style.top = dragDev.y + 'px'; }
    const W = canvas.clientWidth, H = canvas.clientHeight;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    links.forEach((l, i) => {
      const a = deviceById(l.a), b = deviceById(l.b);
      const ln = svg.querySelector(`[data-i="${i}"]`);
      if (a && b && ln) { ln.setAttribute('x1', a.x); ln.setAttribute('y1', a.y); ln.setAttribute('x2', b.x); ln.setAttribute('y2', b.y); }
    });
  };
  const onUp = () => { dragDev = null; };
  canvas.addEventListener('mousedown', onDown);
  canvas.addEventListener('touchstart', onDown, { passive: false });
  window.addEventListener('mousemove', onMove);
  window.addEventListener('touchmove', onMove, { passive: false });
  window.addEventListener('mouseup', onUp);
  window.addEventListener('touchend', onUp);
  registerCleanup(() => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); window.removeEventListener('touchmove', onMove); window.removeEventListener('touchend', onUp); if (pingAnim) cancelAnimationFrame(pingAnim); });

  /* ---- ping with animated packet ---- */
  const doPing = (fromId, toId) => {
    const from = deviceById(fromId), to = deviceById(toId);
    const path = findPath(fromId, toId);
    if (!path) { log(`PING ${from.name || fromId} → ${to.name || toId}: destination unreachable (no path).`, 'var(--red)'); return; }
    const hops = path.length - 1;
    const sameSubnet = from.ip.split('.').slice(0, 3).join('.') === to.ip.split('.').slice(0, 3).join('.');
    log(`PING ${from.ip} → ${to.ip}: ${hops} hop(s) via ${path.map(p => (deviceById(p).name || p)).join(' → ')}`, 'var(--cyan)');
    if (!sameSubnet && !path.slice(1, -1).some(p => deviceById(p).type === 'router')) {
      log(`⚠ Different subnets with no router on the path — a real network would drop this packet.`, 'var(--amber)');
    }
    // animate packet along path (SVG circle with manual interpolation)
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('r', '6'); circle.setAttribute('fill', '#22d3ee'); circle.style.filter = 'drop-shadow(0 0 6px #22d3ee)';
    svg.appendChild(circle);
    let seg = 0, t = 0, forward = true, bounces = 0;
    const speed = 0.035;
    const step = () => {
      const a = deviceById(path[seg]), b = deviceById(path[forward ? seg + 1 : seg - 1]);
      if (!a || !b) { circle.remove(); return; }
      t += speed;
      const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
      circle.setAttribute('cx', x); circle.setAttribute('cy', y);
      if (t >= 1) {
        t = 0;
        if (forward) {
          if (seg + 1 >= path.length - 1 && b.id === path[path.length - 1]) {
            // reached destination; bounce reply
            forward = false; bounces++;
            log(`Reply from ${to.ip}: bytes=32 time=${(1 + hops * 2)}ms TTL=64`, 'var(--green)');
          } else seg++;
        } else {
          if (seg === 0 || bounces >= 2) { circle.remove(); captureNetOutput(fromId, toId, path); return; }
          seg--;
        }
      }
      pingAnim = requestAnimationFrame(step);
    };
    pingAnim = requestAnimationFrame(step);
    log(`Packet flow animation: ${path.map(p => (deviceById(p).name || p)).join(' → ')} and reply.`, 'var(--muted)');
  };

  const captureNetOutput = (fromId, toId, path) => {
    const from = deviceById(fromId), to = deviceById(toId);
    const text = `PING ${from.ip} → ${to.ip}\nRoute: ${path.map(p => (deviceById(p).name || p)).join(' → ')}\nHops: ${path.length - 1}\nReply from ${to.ip}: bytes=32 time=${1 + (path.length - 1) * 2}ms TTL=64\nTopology: ${devices.length} devices, ${links.length} links`;
    captureActualOutput(exp.id, text);
    logActivity('sim', `Pinged ${from.ip} → ${to.ip} in ${exp.title}`);
  };

  /* ---- toolbar wiring ---- */
  $$('#netMode button', el).forEach(b => b.addEventListener('click', () => {
    $$('#netMode button', el).forEach(x => x.classList.remove('on'));
    b.classList.add('on'); mode = b.dataset.mode; connectFrom = null; pingFrom = null;
    log(`Mode: ${mode}.`, 'var(--faint)');
    renderAll();
  }));
  $$('[data-add]', el).forEach(b => b.addEventListener('click', () => {
    const type = b.dataset.add;
    const id = type[0] + (seq++);
    const colors = { pc: '192.168.10.', switch: '', router: '' };
    const dev = { id, type, x: 80 + Math.random() * (canvas.clientWidth - 160), y: 90 + Math.random() * (canvas.clientHeight - 180), ip: type === 'pc' ? '192.168.10.' + (10 + seq) : '', name: id.toUpperCase() };
    devices.push(dev);
    log(`Added ${type} device ${dev.name}.`, 'var(--green)');
    selected = id; renderAll();
  }));
  $$('[data-preset]', el).forEach(b => b.addEventListener('click', () => {
    $$('[data-preset]', el).forEach(x => x.classList.remove('btn-primary'));
    b.classList.add('btn-primary');
    loadPreset(b.dataset.preset);
  }));
  $('#netClear', el).addEventListener('click', () => { devices = []; links = []; log('Canvas cleared.', 'var(--red)'); renderAll(); });

  loadPreset(presetKey);
}
window.mountNetworkSim = mountNetworkSim;
