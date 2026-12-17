# V-LAB 360 – Virtual Engineering Laboratory

**Learn. Experiment. Simulate. Innovate.**

A free-first, browser-based virtual engineering laboratory platform for college demonstration. Six fully interactive labs, 41 guided experiments, real in-browser code execution, simulation tools, dashboards for students/faculty/admin, an AI lab assistant and one-click PDF lab reports.

---

## 1. What's inside

| Lab | Experiments | Real interactive engine |
| --- | --- | --- |
| Programming Lab (C, Python, Java, C++) | 8 | **Pyodide** (real CPython → WebAssembly) for Python; isolated **Web Worker sandbox** for JavaScript; honest "interface mode" for C/Java/C++ (wired for a future secure compiler service) |
| DBMS Lab | 6 | **SQL.js** (SQLite → WebAssembly): DDL/DML, joins, aggregates, table viewer, ER diagram |
| Computer Networks Lab | 6 | Drag-and-drop topology builder (PC/switch/router), IP configuration, ping with **animated packet flow**, Star/Bus/Ring/Mesh/LAN presets |
| Digital Electronics Lab | 8 | Logic circuit builder (AND/OR/NOT/NAND/NOR/XOR/XNOR), switches, lamps, live **truth-table generation**, adders, MUX, comparator, SR/D/JK **flip-flop lab** |
| AI & ML Lab | 6 | CSV upload/preview, preprocessing (impute/scale/one-hot), train/test split, **linear regression, KNN, decision tree** trained live in the browser, confusion matrix, metrics, prediction form |
| Operating Systems Lab | 7 | **FCFS/SJF/SRTF/Priority(+aging)/Round-Robin** scheduling with Gantt charts & timing tables, First/Best/Worst-Fit memory allocation, FIFO/LRU **page replacement** (incl. Belady's anomaly), **Banker's algorithm** |

### Platform pages
- **Landing page** — hero, featured labs, how-it-works, benefits, student experience, footer
- **Explore Labs** — catalog with difficulty filter + keyword search
- **Experiment pages** — 14 numbered sections: Aim, Theory, Tools, Algorithm, Procedure, **Simulator**, Practice Questions, Expected Output, **Actual Output (auto-captured)**, Result, Viva Questions, Save, Mark-as-Completed, **Download PDF Report**
- **Student dashboard** — profile, per-lab progress rings, saved programs, activity feed, downloaded reports, AI assistant entry
- **Faculty dashboard** — subjects, experiment management (create/edit/duplicate), assignment creation & publishing, submission viewing, marks entry + feedback, lab completion tracking, reports
- **Admin dashboard** — department/branch/semester/subject/student/faculty management (full CRUD), usage analytics, experiment registry, downloadable usage report
- **AI Lab Assistant** — chat interface with a built-in educational knowledge base, viva-question answering from all 41 experiments, **English & Telugu (తెలుగు) modes**, suggested questions, context-specific help. Runs fully offline (no API keys, no fake AI)
- **Demo login** — one-click student/faculty/admin role switching (demo only)
- Search, filters, loading states, empty states, error states, toast notifications, dark/light theme, fully responsive (desktop → 390 px mobile)

## 2. Quick start

No build step. No dependencies. Three options:

```bash
# Option A: any static server (recommended — exactly how it deploys)
cd vlab360
python3 -m http.server 8000
# open http://localhost:8000

# Option B: npx
npx serve vlab360
```

**Option C — single file, zero server:** open **`vlab360-standalone.html`** (in this folder) by double-clicking it or dropping it into any preview tool. It is the complete app with the stylesheet and all 17 JS modules inlined into one HTML file.

> **Important — about previewing `index.html` alone:** single-file previewers (chat file viewers, some in-browser HTML preview tabs) render only the one HTML file and cannot load its siblings (`app/js/*.js`, `app/css/*.css`). In those tools `index.html` shows *"Failed to start: renderFooter is not defined"* — a preview limitation, not a bug. Use `vlab360-standalone.html` for single-file preview; use the multi-file folder for real deployment.

> **Internet note:** the first use of Python (Pyodide ~6 MB), SQL (SQL.js ~1 MB) and PDF (jsPDF) downloads their engines from jsDelivr once, then your browser caches them. Everything else — all 41 simulators, dashboards, assistant, routing — works fully offline.

## 3. Project structure

```
vlab360/
├── index.html                  # SPA shell (loads modules in order)
├── vlab360-standalone.html     # single-file build: everything inlined (for preview / file://)
├── app/
│   ├── css/styles.css          # complete futuristic design system (dark/light)
│   └── js/
│       ├── icons.js            # inline SVG icon set (no icon dependency)
│       ├── data.js             # 6 labs + 41 experiments content + demo seed
│       ├── core.js             # store (LocalStorage), toasts, modals, charts
│       ├── router.js           # hash router, navbar, footer
│       ├── views/
│       │   ├── home.js         # landing, about, login, search, 404
│       │   ├── labs.js         # labs catalog, lab detail, experiment page
│       │   ├── dashboards.js   # student / faculty / admin dashboards
│       │   └── assistant.js    # AI assistant (EN/Te) + PDF reports
│       └── simulators/
│           ├── code.js         # Pyodide + JS worker sandbox + C/Java interface
│           ├── sql.js          # SQL.js console + table viewer + ER diagram
│           ├── network.js      # topology builder + ping packet animation
│           ├── logic.js        # logic gates + truth tables + flip-flops
│           ├── ml.js           # dataset → preprocess → train → evaluate → predict
│           └── os.js           # scheduling + memory + paging + Banker's
├── README.md
└── .env.example
```

## 4. Technology mapping

The original architecture brief targeted a Next.js + TypeScript stack. This release implements the same architecture as a **zero-build static bundle** so it runs anywhere (GitHub Pages, Vercel static, any CDN) with no paid services. The module layout mirrors a component architecture, and each file maps 1:1 to the planned structure, making a Next.js/TS port mechanical:

| Brief | This implementation |
| --- | --- |
| Next.js + React components | Component-based SPA modules (`views/`, `simulators/`) with a hash router — no server needed |
| TypeScript | Clean, JSDoc-friendly ES2020 modules; straightforward to type |
| Tailwind CSS | Custom design-system stylesheet (same utility + component classes approach, zero build) |
| Lucide icons | Hand-rolled inline SVG icon set in the Lucide style |
| Framer Motion | CSS keyframe animations + transitions |
| Monaco Editor | Lightweight syntax-styled code editor with tab-indent, stdin box, console |
| Pyodide | ✔ used as specified |
| SQL.js | ✔ used as specified |
| React Flow (topology) | Custom canvas + SVG drag-drop builder with packet animation |
| Chart.js | Dependency-free SVG charts (bar, line, scatter+fit, Gantt, confusion matrix) |
| jsPDF | ✔ used as specified for lab reports |
| LocalStorage persistence | ✔ used as specified |

## 5. Deployment

### GitHub Pages
```bash
git init && git add -A && git commit -m "V-LAB 360"
git branch -M main
git remote add origin https://github.com/<you>/vlab360.git
git push -u origin main
# Settings → Pages → Deploy from branch → main / (root)
```

### Vercel
```bash
npm i -g vercel
cd vlab360
vercel            # accept defaults; framework preset: Other, output dir: ./
```
No build command, no environment variables needed. (A `vercel.json` with `{"cleanUrls": true}` is optional.)

### Netlify
Drag-and-drop the `vlab360` folder, or connect the repo (build command: none, publish dir: `.`).

## 6. Data, privacy & security model

- **All progress is LocalStorage-only**, in the visitor's own browser. Nothing is transmitted anywhere; there is no backend in this release.
- Every demo user, mark, submission and statistic is **clearly labelled as demo data** and must never be treated as real academic records.
- Student code never runs on a server: Python runs in Pyodide inside the tab; JavaScript runs in a terminated-after-use Web Worker with a 5-second timeout; C/Java/C++ are not compiled locally (the UI says so honestly).
- **No secrets in frontend code** — see `.env.example`: all keys are placeholders documented for future, optional, authorized services.

### Production roadmap (integration points reserved)
1. **Supabase Authentication + PostgreSQL** — replace the demo store; student records stay private.
2. **Role-based access control** — protected faculty/admin routes with server-side validation.
3. **Authorized AI API** — swap the assistant's local knowledge base for a real LLM endpoint (server-side proxy, key never in frontend).
4. **Secure code execution service** — isolated workers/containers with CPU, memory, time and network limits for C/C++/Java compilation. The Programming Lab's language tabs are already wired for this.

## 7. Accessibility & responsiveness

- Responsive from 390 px phones to wide desktops (verified: no horizontal overflow on any page).
- Keyboard: Tab-indent in editors, Ctrl+Enter to run SQL, Enter to search, Escape closes modals.
- Semantic landmarks (`nav`, `main`, `footer`), ARIA labels on icon buttons, focus-visible styles.
- Dark theme default with a full light theme (toggle in navbar; preference persisted).

## 8. Demo accounts

| Role | Name | Access |
| --- | --- | --- |
| Student | Ananya Sharma (22CSE001, CSE · Year 3 · Sem 5) | `/dashboard` |
| Faculty | Dr. Priya Menon (FAC101, CSE) | `/faculty` |
| Admin | Demo Admin | `/admin` |

Login is simulated — no credentials are verified or stored. This is stated on the login page.

## 9. License & credits

- Platform code: MIT — free to use, modify and deploy for education.
- Runtime engines (loaded from public CDNs): Pyodide (Apache-2.0), SQL.js (MIT), jsPDF (MIT).
- All demo names, emails and marks are fictional sample data.

---

**V-LAB 360** — built for college demonstration. Learn. Experiment. Simulate. Innovate.
