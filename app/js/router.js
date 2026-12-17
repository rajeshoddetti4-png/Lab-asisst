/* V-LAB 360 – router, navbar, footer, page shell */
const ROUTES = {
  '/': { title: 'V-LAB 360 – Virtual Engineering Laboratory', view: 'home' },
  '/labs': { title: 'Explore Labs – V-LAB 360', view: 'labs' },
  '/labs/:labId': { title: 'Lab – V-LAB 360', view: 'lab' },
  '/experiments/:expId': { title: 'Experiment – V-LAB 360', view: 'experiment' },
  '/search': { title: 'Search – V-LAB 360', view: 'search' },
  '/dashboard': { title: 'Student Dashboard – V-LAB 360', view: 'dashboard' },
  '/faculty': { title: 'Faculty Dashboard – V-LAB 360', view: 'faculty' },
  '/admin': { title: 'Admin Dashboard – V-LAB 360', view: 'admin' },
  '/assistant': { title: 'AI Lab Assistant – V-LAB 360', view: 'assistant' },
  '/about': { title: 'About – V-LAB 360', view: 'about' },
  '/login': { title: 'Login – V-LAB 360', view: 'login' },
};

function matchRoute(path) {
  if (ROUTES[path]) return { ...ROUTES[path], params: {} };
  const parts = path.split('/').filter(Boolean);
  if (parts[0] === 'labs' && parts[1]) return { ...ROUTES['/labs/:labId'], params: { labId: parts[1] } };
  if (parts[0] === 'experiments' && parts[1]) return { ...ROUTES['/experiments/:expId'], params: { expId: parts[1] } };
  return null;
}

function navigate(path, replace = false) {
  const hash = '#' + path;
  if (replace) history.replaceState({}, '', hash); else location.hash = hash;
  if (location.hash === hash) renderRoute(); // same-hash navigations still re-render
  window.scrollTo({ top: 0 });
}
window.navigate = navigate;

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-link]');
  if (!a) return;
  const href = a.getAttribute('href');
  if (!href || href.startsWith('http') || href.startsWith('#')) return;
  e.preventDefault();
  navigate(href);
});

window.addEventListener('hashchange', renderRoute);

/* ---------- Navbar ---------- */
function renderNavbar() {
  const raw = location.hash.startsWith('#') ? location.hash.slice(1) : '/';
  const path = raw.split('?')[0];
  const link = (href, label, match) => `<a data-link href="${href}" class="${match && (match === 'exact' ? path === href : path.startsWith(href)) ? 'active' : ''}">${label}</a>`;
  const nav = `
  <nav class="navbar">
    <div class="nav-inner">
      <a data-link href="/" class="logo">${I.logo}<span>V-LAB<span class="gradient-text">360</span></span><span class="logo-beta">DEMO</span></a>
      <div class="nav-links" id="navLinks">
        ${link('/', 'Home', 'exact')}
        ${link('/labs', 'Explore Labs', 'labs')}
        ${link('/about', 'About', 'about')}
        ${link('/dashboard', 'Dashboard', 'dashboard')}
      </div>
      <div class="nav-right">
        <div class="search-wrap">
          <span class="icon">${I.search}</span>
          <input class="search-input" id="globalSearch" type="text" placeholder="Search experiments…" autocomplete="off"/>
        </div>
        <button class="icon-btn theme-toggle" onclick="toggleTheme()" title="Toggle theme" aria-label="Toggle theme"></button>
        <a data-link href="/login" class="btn btn-ghost btn-sm" style="gap:6px">${I.login}<span class="login-label">Login</span></a>
        <button class="icon-btn nav-toggle" id="navToggle" aria-label="Menu">${I.menu}</button>
      </div>
    </div>
  </nav>`;
  const mount = $('#navbar');
  mount.innerHTML = nav;
  $('#navToggle').addEventListener('click', () => $('#navLinks').classList.toggle('open'));
  const inp = $('#globalSearch');
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && inp.value.trim()) navigate('/search?q=' + encodeURIComponent(inp.value.trim()));
  });
  // sync the search box with the current query when arriving from /search
  if (path.startsWith('/search')) {
    const q = new URLSearchParams(raw.includes('?') ? raw.split('?').slice(1).join('?') : '');
    if (q.get('q')) inp.value = q.get('q');
  }
  applyTheme(Store.get('theme') || 'dark');
}

/* ---------- Footer ---------- */
function renderFooter() {
  $('#footer').innerHTML = `
  <footer class="footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <a data-link href="/" class="logo">${I.logo}<span>V-LAB<span class="gradient-text">360</span></span></a>
          <p class="muted small" style="margin-top:10px;max-width:300px">A free-first virtual engineering laboratory. Learn. Experiment. Simulate. Innovate — directly in your browser.</p>
          <div class="flex gap-8 mt-14">${I.shield}<span class="tiny muted">Demo data only — not real academic records</span></div>
        </div>
        <div><h5>Laboratories</h5>
          ${LABS.map(l => `<a class="fl" data-link href="/labs/${l.id}">${l.name}</a>`).join('')}
        </div>
        <div><h5>Platform</h5>
          <a class="fl" data-link href="/labs">Explore Labs</a>
          <a class="fl" data-link href="/dashboard">Student Dashboard</a>
          <a class="fl" data-link href="/faculty">Faculty Dashboard</a>
          <a class="fl" data-link href="/admin">Admin Dashboard</a>
          <a class="fl" data-link href="/assistant">AI Lab Assistant</a>
        </div>
        <div><h5>Resources</h5>
          <a class="fl" data-link href="/about">About &amp; Tech Stack</a>
          <a class="fl" data-link href="/search?q=viva">Search Experiments</a>
          <a class="fl" data-link href="/login">Demo Login</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 V-LAB 360 · Virtual Engineering Laboratory · Built for college demonstration</span>
        <span class="flex gap-8 ai-center">${I.zap}<span>Learn. Experiment. Simulate. Innovate.</span></span>
      </div>
    </div>
  </footer>`;
}

/* ---------- Route renderer ---------- */
let cleanupFns = [];
function registerCleanup(fn) { cleanupFns.push(fn); }

function renderRoute() {
  cleanupFns.forEach(fn => { try { fn(); } catch {} });
  cleanupFns = [];
  // hash routing: #/labs/programming?q=x → path /labs/programming, query q=x
  const raw = location.hash.startsWith('#') ? location.hash.slice(1) : '/';
  let path = raw.split('?')[0].replace(/index\.html?$/i, '').replace(/\/+$/, '') || '/';
  const search = raw.includes('?') ? '?' + raw.split('?').slice(1).join('?') : '';
  const route = matchRoute(path) || { view: 'notfound', params: {}, title: 'Not Found – V-LAB 360' };
  document.title = route.title;
  renderNavbar();
  const main = $('#app');
  main.innerHTML = `<div class="loading-screen"><div class="spinner"></div><p class="muted small">Loading module…</p></div>`;
  // slight defer so the loading state paints (also mimics lazy loading)
  setTimeout(() => {
    const fn = window.VIEWS[route.view];
    if (typeof fn === 'function') {
      const html = fn(route.params, new URLSearchParams(search));
      main.innerHTML = typeof html === 'string' ? html : '';
      if (typeof html === 'object' && html) { main.innerHTML = html.html; html.after && html.after(); }
      else if (fn.after) fn.after(route.params);
    } else {
      main.innerHTML = window.VIEWS.notfound();
    }
  }, 60);
}
