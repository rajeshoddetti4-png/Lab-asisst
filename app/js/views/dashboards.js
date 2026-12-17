/* V-LAB 360 – Student, Faculty and Admin dashboards */
window.VIEWS = window.VIEWS || {};

/* ================= STUDENT DASHBOARD ================= */
window.VIEWS.dashboard = () => {
  const name = Store.get('studentName') || 'Demo Student';
  const progress = Store.get('progress') || {};
  const programs = Store.get('savedPrograms') || [];
  const reports = Store.get('reports') || [];
  const activities = Store.get('activities') || [];
  const completed = EXPERIMENTS.filter(e => progress[e.id] && progress[e.id].completed);
  const total = EXPERIMENTS.length;
  const pct = Math.round((completed.length / total) * 100);
  const byLab = LABS.map(l => ({ lab: l, done: DATA.expsOfLab(l.id).filter(e => progress[e.id] && progress[e.id].completed).length, tot: DATA.expsOfLab(l.id).length }));
  const kindColor = { run: 'var(--accent)', sql: 'var(--cyan)', report: 'var(--accent-2)', complete: 'var(--green)', save: 'var(--amber)', sim: 'var(--pink)', ml: '#fbbf24', login: 'var(--faint)' };

  return `
  <div class="page container-wide">
    <div class="page-head">
      <div class="breadcrumbs"><a data-link href="/">Home</a>${I.chevR}<span>Dashboard</span></div>
      <div class="flex gap-14 f-wrap ai-center">
        <div class="avatar lg">${esc(name.split(' ').map(w => w[0]).slice(0, 2).join(''))}</div>
        <div style="flex:1;min-width:200px">
          <h1 style="font-size:1.5rem">Welcome back, ${esc(name.split(' ')[0])} 👋</h1>
          <p class="desc flex gap-8 f-wrap" style="font-size:.85rem">
            <span class="chip">${I.graduation} B.Tech CSE</span>
            <span class="chip">${I.layers} 3rd Year · Semester 5</span>
            <span class="chip c-cyan">${I.user} Roll 22CSE001 · demo student</span>
          </p>
        </div>
        <button class="btn btn-primary" onclick="navigate('/labs')">${I.compass} Continue learning</button>
      </div>
    </div>

    <div class="grid grid-4 mb-20">
      ${[
        ['bookOpen', 'var(--accent)', 'rgba(59,130,246,.12)', completed.length, 'Experiments completed', `+${Math.min(completed.length, 5)} this month`],
        ['folder', 'var(--cyan)', 'rgba(34,211,238,.12)', programs.length, 'Saved programs', 'in this browser'],
        ['fileText', 'var(--accent-2)', 'rgba(139,92,246,.12)', reports.length, 'Lab reports downloaded', 'demo records'],
        ['bot', 'var(--green)', 'rgba(52,211,153,.12)', '24/7', 'AI Lab Assistant', 'English &amp; Telugu'],
      ].map(([ic, c, bg, num, lbl, sub]) => `
      <div class="card card-pad stat-card">
        <div class="st-ico" style="color:${c};background:${bg}">${I[ic]}</div>
        <div><div class="st-num">${num}</div><div class="st-lbl">${lbl}</div><div class="st-trend" style="color:${c}">${I.trendUp}<span>${sub}</span></div></div>
      </div>`).join('')}
    </div>

    <div class="grid gap-24" style="grid-template-columns:minmax(0,2fr) minmax(280px,1fr)">
      <div>
        <div class="card card-pad mb-20">
          <div class="flex jc-between ai-center mb-14">
            <h3 class="flex gap-8 ai-center">${I.gauge} Learning progress</h3>
            <span class="chip c-green">${pct}% of ${total} experiments</span>
          </div>
          <div class="progress mb-14" style="height:12px"><div class="progress-bar" style="width:${pct}%"></div></div>
          <div class="grid grid-3 gap-14">
            ${byLab.map(({ lab, done, tot }) => `
            <div class="card" style="padding:13px 15px;cursor:pointer" onclick="navigate('/labs/${lab.id}')">
              <div class="flex gap-8 ai-center mb-8"><span style="color:${lab.color};display:flex">${I[lab.icon]}</span><span class="tiny" style="font-weight:700">${lab.short}</span></div>
              <div class="progress" style="height:6px"><div class="progress-bar" style="width:${(done / tot) * 100}%"></div></div>
              <div class="tiny muted mt-8">${done}/${tot} experiments</div>
            </div>`).join('')}
          </div>
        </div>

        <div class="card card-pad mb-20">
          <div class="flex jc-between ai-center mb-14">
            <h3 class="flex gap-8 ai-center">${I.bookOpen} Available laboratories</h3>
            <button class="btn btn-soft btn-sm" onclick="navigate('/labs')">View all ${I.arrowRight}</button>
          </div>
          <div class="grid grid-2 gap-14">
            ${LABS.map(l => {
              const done = byLab.find(b => b.lab.id === l.id).done;
              return `<div class="list-row" style="cursor:pointer" onclick="navigate('/labs/${l.id}')">
                <div class="feature-ico" style="color:${l.color}">${I[l.icon]}</div>
                <div class="lr-main"><div class="lr-title">${l.name}</div><div class="lr-sub">${l.tagline}</div></div>
                <span class="chip ${done ? 'c-green' : ''}">${done}/${l.stats.experiments}</span>
              </div>`;
            }).join('')}
          </div>
        </div>

        <div class="card card-pad">
          <h3 class="flex gap-8 ai-center mb-14">${I.folder} Saved programs (${programs.length})</h3>
          ${programs.length === 0 ? stateBox('code', 'No saved programs yet', 'Open any programming experiment, write code and press Save — it appears here.',
            `<button class="btn btn-primary btn-sm mt-14" onclick="navigate('/labs/programming')">Open Programming Lab</button>`) :
          `<div>${programs.slice(0, 6).map(p => `
            <div class="list-row" style="cursor:pointer" onclick="navigate('/experiments/${p.expId}')">
              <div class="feature-ico" style="color:var(--accent)">${I.code}</div>
              <div class="lr-main"><div class="lr-title">${esc(p.name)}</div><div class="lr-sub">${esc((p.lang || ''))} · saved ${fmtDateTime(p.updatedAt)}</div></div>
              <button class="btn btn-ghost btn-sm" onclick="event.stopPropagation();openProgram('${p.id}')">${I.eye} View</button>
            </div>`).join('')}
          ${programs.length > 6 ? `<div class="tiny muted center mt-8">+ ${programs.length - 6} more</div>` : ''}</div>`}
        </div>
      </div>

      <div>
        <div class="card card-pad mb-20">
          <h3 class="flex gap-8 ai-center mb-14">${I.activity} Recent activity</h3>
          ${activities.length === 0 ? '<p class="muted small">Your activity will appear here as you use the labs.</p>' : `
          <div>${activities.slice(0, 8).map(a => `
            <div class="feed-item">
              <div class="feed-dot" style="background:${kindColor[a.kind] || 'var(--faint)'};box-shadow:0 0 8px ${kindColor[a.kind] || 'var(--faint)'}"></div>
              <div style="flex:1"><div class="small">${esc(a.text)}</div><div class="tiny muted-2">${fmtDateTime(a.at)}</div></div>
            </div>`).join('')}</div>`}
          <button class="btn btn-soft btn-sm btn-block mt-14" onclick="resetDemoData()">${I.refresh} Reset demo data</button>
        </div>

        <div class="card card-pad mb-20">
          <h3 class="flex gap-8 ai-center mb-14">${I.download} Downloaded lab reports</h3>
          ${reports.length === 0 ? '<p class="muted small">Reports you download from experiment pages are listed here (demo tracking).</p>' :
          `<div>${reports.slice(0, 5).map(r => `
            <div class="feed-item">
              <div class="feed-dot" style="background:var(--accent-2);box-shadow:0 0 8px var(--accent-2)"></div>
              <div style="flex:1"><div class="small">${esc(r.title)}</div><div class="tiny muted-2">${fmtDateTime(r.createdAt)}</div></div>
              <button class="btn btn-ghost btn-sm" onclick="downloadReport('${r.expId}')">${I.download}</button>
            </div>`).join('')}</div>`}
        </div>

        <div class="card card-pad" style="border-color:rgba(139,92,246,.4);cursor:pointer" onclick="navigate('/assistant')">
          <div class="flex gap-14 ai-center">
            <div class="st-ico" style="width:52px;height:52px;border-radius:15px;background:var(--grad);color:#fff;display:flex;align-items:center;justify-content:center">${I.bot}</div>
            <div style="flex:1">
              <h4>AI Lab Assistant</h4>
              <p class="tiny muted">Experiment explanations · viva practice · Telugu &amp; English modes</p>
            </div>
            ${I.arrowRight}
          </div>
        </div>
      </div>
    </div>
  </div>`;
};

window.openProgram = (id) => {
  const p = (Store.get('savedPrograms') || []).find(x => x.id === id);
  if (!p) return;
  openModal({
    title: esc(p.name), size: 'modal-lg',
    body: `<div class="tiny muted mb-8">${esc(p.lang || '')} · saved ${fmtDateTime(p.updatedAt)}</div>
      <div class="code-block" style="max-height:400px;overflow:auto">${esc(p.code || '(empty)')}</div>`,
    footer: `<button class="btn btn-ghost" onclick="navigate('/experiments/${p.expId}');document.querySelector('.modal-backdrop').remove()">${I.external} Open experiment</button><button class="btn btn-primary m-close2">Close</button>`,
    onOpen: (bd) => { $('.m-close2', bd).addEventListener('click', () => bd.remove()); },
  });
};
window.resetDemoData = () => {
  openModal({
    title: 'Reset demo data?', size: 'modal-sm',
    body: '<p class="muted small">This clears your local progress, saved programs, activities and reports in this browser, and restores the seeded demo data.</p>',
    footer: `<button class="btn btn-soft m-x">Cancel</button><button class="btn btn-danger m-ok">Reset everything</button>`,
    onOpen: (bd, close) => {
      $('.m-x', bd).addEventListener('click', close);
      $('.m-ok', bd).addEventListener('click', () => { Store.reset(); toast('Demo data reset.', 'success'); navigate('/'); renderRoute(); });
    },
  });
};

/* ================= FACULTY DASHBOARD ================= */
window.VIEWS.faculty = () => {
  const subjects = Store.get('facultySubjects') || [];
  const assignments = Store.get('assignments') || [];
  const submissions = Store.get('submissions') || [];
  const custom = Store.get('customExperiments') || [];
  const students = Store.get('admin').students;
  const graded = submissions.filter(s => s.marks != null);

  return `
  <div class="page container-wide">
    <div class="page-head">
      <div class="breadcrumbs"><a data-link href="/">Home</a>${I.chevR}<span>Faculty Dashboard</span></div>
      <div class="flex gap-14 f-wrap ai-center">
        <div class="avatar lg" style="background:linear-gradient(135deg,#8b5cf6,#ec4899)">PM</div>
        <div style="flex:1;min-width:200px">
          <h1 style="font-size:1.5rem">Dr. Priya Menon</h1>
          <p class="desc flex gap-8 f-wrap" style="font-size:.85rem">
            <span class="chip c-violet">${I.briefcase} Faculty · CSE (demo)</span>
            <span class="chip">${I.EMPID || I.key} FAC101</span>
            <span class="chip">${I.bookOpen} ${subjects.length} subjects assigned</span>
          </p>
        </div>
        <button class="btn btn-primary" onclick="openAssignmentModal()">${I.plus} Create assignment</button>
      </div>
    </div>

    <div class="tabs" id="facTabs">
      <button class="tab active" data-t="overview">${I.gauge} Overview</button>
      <button class="tab" data-t="experiments">${I.flask} Experiments</button>
      <button class="tab" data-t="assignments">${I.clipboard} Assignments</button>
      <button class="tab" data-t="submissions">${I.inbox} Submissions &amp; Marks</button>
      <button class="tab" data-t="students">${I.users} Students</button>
    </div>

    <div id="facOverview">
      <div class="grid grid-4 mb-20">
        ${[
          ['users', 'var(--accent)', 'rgba(59,130,246,.12)', students.length, 'Students (demo)', 'across sections'],
          ['flask', 'var(--cyan)', 'rgba(34,211,238,.12)', EXPERIMENTS.length + custom.length, 'Experiments', '6 labs + custom'],
          ['clipboard', 'var(--accent-2)', 'rgba(139,92,246,.12)', assignments.filter(a => a.published).length, 'Published assignments', `${assignments.length - assignments.filter(a => a.published).length} drafts`],
          ['checkCircle', 'var(--green)', 'rgba(52,211,153,.12)', `${submissions.length ? Math.round(graded.length / submissions.length * 100) : 0}%`, 'Grading progress', `${graded.length}/${submissions.length} graded`],
        ].map(([ic, c, bg, num, lbl, sub]) => `
        <div class="card card-pad stat-card"><div class="st-ico" style="color:${c};background:${bg}">${I[ic]}</div>
          <div><div class="st-num">${num}</div><div class="st-lbl">${lbl}</div><div class="st-trend" style="color:${c}">${I.chevR}<span>${sub}</span></div></div></div>`).join('')}
      </div>
      <div class="grid gap-24" style="grid-template-columns:minmax(0,1.4fr) minmax(280px,1fr)">
        <div class="card card-pad">
          <h3 class="mb-14 flex gap-8 ai-center">${I.barChart} Lab completion tracking (demo batch)</h3>
          ${barChart({ data: students.slice(0, 8).map(s => ({ label: s.name.split(' ')[0], value: s.labsDone })), width: 520, height: 230, color: '#8b5cf6', fmt: v => v })}
          <div class="tiny muted mt-8">Experiments completed per student (clearly labelled demo statistics — not real academic records).</div>
        </div>
        <div class="card card-pad">
          <h3 class="mb-14 flex gap-8 ai-center">${I.bookOpen} Assigned subjects</h3>
          ${subjects.map(s => `<div class="tree-node">${I.book}<span style="flex:1">${s}</span><span class="chip">${EXPERIMENTS.filter(e => e.lab === 'programming' || e.lab === 'os').length} exps</span></div>`).join('')}
          <div class="divider"></div>
          <h4 class="tiny muted mb-8" style="text-transform:uppercase;letter-spacing:.08em">Recent feedback given</h4>
          ${graded.slice(0, 3).map(s => `<div class="feed-item"><div class="feed-dot" style="background:var(--green)"></div><div><div class="small"><strong>${s.studentName}</strong> · ${s.marks}/10</div><div class="tiny muted-2">${esc(s.feedback || '—')}</div></div></div>`).join('')}
        </div>
      </div>
    </div>

    <div id="facExperiments" class="hidden">
      <div class="card card-pad mb-14">
        <div class="flex jc-between ai-center f-wrap gap-10">
          <div><h3 class="flex gap-8 ai-center">${I.flask} Experiment management</h3><p class="tiny muted">Edit experiment metadata or create new experiments for your subjects.</p></div>
          <button class="btn btn-primary btn-sm" onclick="openExperimentModal()">${I.plus} Create experiment</button>
        </div>
      </div>
      <div class="grid grid-2">
        ${[...EXPERIMENTS.filter(e => ['programming', 'os', 'dbms'].includes(e.lab)).slice(0, 8), ...custom].map(e => `
        <div class="card card-pad">
          <div class="flex gap-10 ai-start jc-between">
            <div><span class="badge b-blue">${e.code}</span><h4 style="font-size:.95rem;margin-top:6px">${e.title}</h4><div class="tiny muted">${DATA.labName(e.lab)} · ${e.difficulty}</div></div>
            <div class="flex gap-6">
              <button class="icon-btn" style="width:32px;height:32px" title="Edit" onclick="openExperimentModal('${e.id}')">${I.edit}</button>
              <button class="icon-btn" style="width:32px;height:32px" title="Open" onclick="navigate('/experiments/${e.id}')">${I.external}</button>
            </div>
          </div>
        </div>`).join('')}
      </div>
    </div>

    <div id="facAssignments" class="hidden">
      <div class="flex jc-between ai-center mb-14 f-wrap gap-10">
        <h3 class="flex gap-8 ai-center">${I.clipboard} Assignments</h3>
        <button class="btn btn-primary btn-sm" onclick="openAssignmentModal()">${I.plus} New assignment</button>
      </div>
      <div class="grid gap-10">
        ${assignments.length === 0 ? stateBox('clipboard', 'No assignments', 'Create your first assignment for a section.') : assignments.map(a => {
          const subs = submissions.filter(s => s.asgId === a.id);
          return `<div class="card card-pad">
            <div class="flex gap-14 f-wrap ai-center">
              <div style="flex:1;min-width:220px">
                <div class="flex gap-8 ai-center mb-8"><span class="badge b-violet">${a.section}</span>${a.published ? '<span class="badge b-green">published</span>' : '<span class="badge b-amber">draft</span>'}</div>
                <h4>${esc(a.title)}</h4>
                <p class="tiny muted">${esc(a.desc || '')}</p>
                <div class="flex gap-8 f-wrap mt-8">
                  <span class="chip">${I.calendar} due ${fmtDate(a.dueDate)}</span>
                  <span class="chip c-cyan">${I.award} max ${a.maxMarks} marks</span>
                  <span class="chip">${I.inbox} ${subs.length} submissions</span>
                </div>
              </div>
              <div class="flex gap-8 f-col">
                <button class="btn btn-ghost btn-sm" onclick="togglePublish('${a.id}')">${a.published ? I.eye + ' Unpublish' : I.rocket + ' Publish'}</button>
                <button class="btn btn-soft btn-sm" onclick="deleteAssignment('${a.id}')">${I.trash} Delete</button>
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>

    <div id="facSubmissions" class="hidden">
      <h3 class="mb-14 flex gap-8 ai-center">${I.inbox} Student submissions &amp; marks entry</h3>
      <div class="card" style="overflow:hidden">
        <div class="table-wrap" style="border:none;border-radius:0">
          <table class="dt">
            <thead><tr><th>Student</th><th>Assignment</th><th>Submitted</th><th>Status</th><th>Marks</th><th>Feedback</th><th></th></tr></thead>
            <tbody>
              ${submissions.map(s => {
                const a = assignments.find(x => x.id === s.asgId);
                return `<tr>
                  <td><strong>${s.studentName}</strong><div class="cell-sub">${students.find(st => st.id === s.studentId)?.roll || ''}</div></td>
                  <td class="wrap-cell">${a ? esc(a.title) : '—'}</td>
                  <td>${fmtDateTime(s.submittedAt)}</td>
                  <td>${s.marks != null ? '<span class="badge b-green">graded</span>' : '<span class="badge b-amber">pending</span>'}</td>
                  <td>${s.marks != null ? `<strong style="color:var(--green)">${s.marks}/${a ? a.maxMarks : 10}</strong>` : '—'}</td>
                  <td class="wrap-cell">${esc(s.feedback || '—')}</td>
                  <td><button class="btn btn-ghost btn-sm" onclick="openMarksModal('${s.id}')">${I.edit} Grade</button></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
      <div class="alert a-info mt-14">${I.shield}<div><strong>Demo notice:</strong> all students, submissions and marks shown here are sample data for the college demonstration — they are not real academic records.</div></div>
    </div>

    <div id="facStudents" class="hidden">
      <h3 class="mb-14 flex gap-8 ai-center">${I.users} Students (demo batch)</h3>
      <div class="card" style="overflow:hidden"><div class="table-wrap" style="border:none;border-radius:0">
        <table class="dt">
          <thead><tr><th>Roll No</th><th>Name</th><th>Dept</th><th>Year</th><th>Sem</th><th>Labs done</th><th>Progress</th></tr></thead>
          <tbody>${students.map(s => `<tr>
            <td class="mono-s">${s.roll}</td><td><strong>${s.name}</strong></td><td>${s.dept}</td><td>${s.year}</td><td>${s.sem}</td>
            <td>${s.labsDone}</td>
            <td style="min-width:120px"><div class="progress" style="height:7px"><div class="progress-bar ${s.labsDone > 15 ? 'p-green' : s.labsDone > 8 ? '' : 'p-amber'}" style="width:${Math.min(s.labsDone / 41 * 100, 100)}%"></div></div></td>
          </tr>`).join('')}</tbody>
        </table>
      </div></div>
    </div>
  </div>`;
};
window.VIEWS.faculty.after = () => {
  $$('#facTabs .tab').forEach(t => t.addEventListener('click', () => {
    $$('#facTabs .tab').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    ['overview', 'experiments', 'assignments', 'submissions', 'students'].forEach(k =>
      $('#fac' + k[0].toUpperCase() + k.slice(1)).classList.toggle('hidden', t.dataset.t !== k));
  }));
};

window.togglePublish = (id) => {
  Store.update(s => { const a = s.assignments.find(x => x.id === id); if (a) a.published = !a.published; });
  toast('Assignment status updated.', 'success');
  renderRoute();
  setTimeout(() => { const t = $('#facTabs [data-t="assignments"]'); if (t) t.click(); }, 100);
};
window.deleteAssignment = (id) => {
  openModal({
    title: 'Delete assignment?', size: 'modal-sm',
    body: '<p class="muted small">The assignment and its demo submissions will be removed from this browser.</p>',
    footer: `<button class="btn btn-soft m-x">Cancel</button><button class="btn btn-danger m-ok">Delete</button>`,
    onOpen: (bd, close) => {
      $('.m-x', bd).addEventListener('click', close);
      $('.m-ok', bd).addEventListener('click', () => {
        Store.update(s => {
          s.assignments = s.assignments.filter(x => x.id !== id);
          s.submissions = s.submissions.filter(x => x.asgId !== id);
        });
        close(); toast('Assignment deleted.', 'success');
        renderRoute(); setTimeout(() => { const t = $('#facTabs [data-t="assignments"]'); if (t) t.click(); }, 100);
      });
    },
  });
};
window.openMarksModal = (subId) => {
  const subs = Store.get('submissions');
  const s = subs.find(x => x.id === subId);
  const a = (Store.get('assignments') || []).find(x => x.id === s.asgId);
  openModal({
    title: `Grade · ${s.studentName}`, size: '',
    body: `
      <p class="muted small mb-14">${a ? esc(a.title) : ''} — submitted ${fmtDateTime(s.submittedAt)}</p>
      <div class="form-group"><label class="form-label">Marks (out of ${a ? a.maxMarks : 10})</label>
        <input class="form-input mono-s" id="marksInp" type="number" min="0" max="${a ? a.maxMarks : 10}" value="${s.marks ?? ''}" placeholder="e.g. 8"/></div>
      <div class="form-group"><label class="form-label">Feedback</label>
        <textarea class="form-textarea" id="fbInp" placeholder="What was good, what to improve…">${esc(s.feedback || '')}</textarea></div>`,
    footer: `<button class="btn btn-soft m-x">Cancel</button><button class="btn btn-primary m-ok">${I.save} Save marks</button>`,
    onOpen: (bd, close) => {
      $('.m-x', bd).addEventListener('click', close);
      $('.m-ok', bd).addEventListener('click', () => {
        const mark = $('#marksInp', bd).value === '' ? null : +$('#marksInp', bd).value;
        const fb = $('#fbInp', bd).value;
        Store.update(st => { const x = st.submissions.find(y => y.id === subId); if (x) { x.marks = mark; x.feedback = fb; } });
        close(); toast('Marks and feedback saved (demo).', 'success');
        renderRoute(); setTimeout(() => { const t = $('#facTabs [data-t="submissions"]'); if (t) t.click(); }, 100);
      });
    },
  });
};
window.openAssignmentModal = () => {
  const exps = EXPERIMENTS;
  openModal({
    title: 'Create assignment', size: '',
    body: `
      <div class="form-group"><label class="form-label">Title</label><input class="form-input" id="asgTitle" placeholder="e.g. SQL Joins Practice Set"/></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Experiment</label><select class="form-select" id="asgExp">${exps.map(e => `<option value="${e.id}">${e.code} · ${esc(e.title)}</option>`).join('')}</select></div>
        <div class="form-group"><label class="form-label">Section</label><input class="form-input" id="asgSection" placeholder="CSE 3-A" value="CSE 3-A"/></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Due date</label><input class="form-input" id="asgDue" type="date" value="2026-12-28"/></div>
        <div class="form-group"><label class="form-label">Max marks</label><input class="form-input" id="asgMax" type="number" min="1" max="100" value="10"/></div>
      </div>
      <div class="form-group"><label class="form-label">Description</label><textarea class="form-textarea" id="asgDesc" placeholder="What students must do…"></textarea></div>
      <label class="check"><input type="checkbox" id="asgPub" checked/> Publish immediately</label>`,
    footer: `<button class="btn btn-soft m-x">Cancel</button><button class="btn btn-primary m-ok">${I.plus} Create</button>`,
    onOpen: (bd, close) => {
      $('.m-x', bd).addEventListener('click', close);
      $('.m-ok', bd).addEventListener('click', () => {
        const title = $('#asgTitle', bd).value.trim();
        if (!title) { toast('Enter a title.', 'error'); return; }
        const expId = $('#asgExp', bd).value;
        const exp = EXPERIMENTS.find(e => e.id === expId);
        Store.update(s => {
          s.assignments.unshift({
            id: uid(), title, expId, lab: exp.lab, dueDate: $('#asgDue', bd).value,
            maxMarks: +$('#asgMax', bd).value || 10, section: $('#asgSection', bd).value || '—',
            published: $('#asgPub', bd).checked, desc: $('#asgDesc', bd).value,
          });
        });
        close(); toast('Assignment created (demo).', 'success');
        renderRoute(); setTimeout(() => { const t = $('#facTabs [data-t="assignments"]'); if (t) t.click(); }, 100);
      });
    },
  });
};
window.openExperimentModal = (expId) => {
  const custom = (Store.get('customExperiments') || []).find(e => e.id === expId);
  const builtin = EXPERIMENTS.find(e => e.id === expId);
  const e = custom || builtin;
  const editingCustom = !!custom;
  openModal({
    title: editingCustom ? 'Edit experiment' : expId ? 'View experiment (built-in — read only)' : 'Create experiment',
    body: expId && !editingCustom ? `
      <div class="alert a-info">${I.info}<div>Built-in experiments are read-only in the demo. Duplicating it as a custom experiment lets you edit every field.</div></div>
      <p class="small"><strong>${builtin.code} · ${builtin.title}</strong></p>
      <p class="muted small">${builtin.aim}</p>` : `
      <div class="form-row">
        <div class="form-group"><label class="form-label">Code</label><input class="form-input" id="expCode" placeholder="X-99" value="${e ? e.code : ''}"/></div>
        <div class="form-group"><label class="form-label">Lab</label><select class="form-select" id="expLab">${LABS.map(l => `<option value="${l.id}" ${e && e.lab === l.id ? 'selected' : ''}>${l.name}</option>`).join('')}</select></div>
      </div>
      <div class="form-group"><label class="form-label">Title</label><input class="form-input" id="expTitle" value="${e ? esc(e.title) : ''}" placeholder="Experiment title"/></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Difficulty</label><select class="form-select" id="expDiff">${['Easy', 'Medium', 'Hard'].map(d => `<option ${e && e.difficulty === d ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
        <div class="form-group"><label class="form-label">Duration (min)</label><input class="form-input" id="expDur" type="number" min="10" max="180" value="${e ? e.duration : 40}"/></div>
      </div>
      <div class="form-group"><label class="form-label">Aim</label><textarea class="form-textarea" id="expAim" placeholder="To …">${e ? esc(e.aim) : ''}</textarea></div>
      <div class="form-group"><label class="form-label">Simulator</label><select class="form-select" id="expSim">
        ${[['code', 'Code editor'], ['sql', 'SQL console'], ['network', 'Network builder'], ['logic', 'Logic builder'], ['flipflop', 'Flip-flop lab'], ['ml', 'ML workbench'], ['os', 'OS simulator']].map(([v, n]) => `<option value="${v}" ${e && e.sim === v ? 'selected' : ''}>${n}</option>`).join('')}
      </select></div>`,
    footer: expId && !editingCustom
      ? `<button class="btn btn-soft m-x">Close</button><button class="btn btn-primary m-dup">${I.copy} Duplicate as custom</button>`
      : `<button class="btn btn-soft m-x">Cancel</button><button class="btn btn-primary m-ok">${I.save} Save experiment</button>`,
    onOpen: (bd, close) => {
      const x = $('.m-x', bd); if (x) x.addEventListener('click', close);
      const ok = $('.m-ok', bd);
      if (ok) ok.addEventListener('click', () => {
        const title = $('#expTitle', bd).value.trim();
        if (!title) { toast('Enter a title.', 'error'); return; }
        const data = {
          code: $('#expCode', bd).value.trim() || 'X-' + Math.floor(Math.random() * 90 + 10),
          lab: $('#expLab', bd).value, title, difficulty: $('#expDiff', bd).value,
          duration: +$('#expDur', bd).value || 40, aim: $('#expAim', bd).value.trim(),
          sim: $('#expSim', bd).value,
          theory: '<p>Custom experiment created by faculty (demo). Add theory content in a future editing pass.</p>',
          tools: ['V-LAB 360 simulator'], algorithm: ['Define steps in the full editor.'], procedure: ['Open the simulator and follow the lab manual.'],
          expected: 'As per lab manual.', viva: [], practice: [], custom: true,
        };
        Store.update(s => {
          if (editingCustom) { const i = s.customExperiments.findIndex(y => y.id === expId); s.customExperiments[i] = { ...s.customExperiments[i], ...data }; }
          else s.customExperiments.unshift({ id: 'c' + Date.now().toString(36), ...data });
        });
        close(); toast(editingCustom ? 'Experiment updated.' : 'Experiment created.', 'success');
        renderRoute(); setTimeout(() => { const t = $('#facTabs [data-t="experiments"]'); if (t) t.click(); }, 100);
      });
      const dup = $('.m-dup', bd);
      if (dup) dup.addEventListener('click', () => {
        Store.update(s => {
          s.customExperiments.unshift({ ...JSON.parse(JSON.stringify(builtin)), id: 'c' + Date.now().toString(36), code: builtin.code + '-C', title: builtin.title + ' (copy)', custom: true });
        });
        close(); toast('Duplicated as editable custom experiment.', 'success');
        renderRoute(); setTimeout(() => { const t = $('#facTabs [data-t="experiments"]'); if (t) t.click(); }, 100);
      });
    },
  });
};

/* ================= ADMIN DASHBOARD ================= */
window.VIEWS.admin = () => {
  const admin = Store.get('admin');
  const totals = [
    ['building', 'var(--accent)', 'rgba(59,130,246,.12)', admin.departments.length, 'Departments'],
    ['gitBranch', 'var(--cyan)', 'rgba(34,211,238,.12)', admin.branches.length, 'Branches'],
    ['calendar', 'var(--accent-2)', 'rgba(139,92,246,.12)', admin.semesters.length, 'Semesters'],
    ['bookOpen', 'var(--pink, #f472b6)', 'rgba(244,114,182,.12)', admin.subjects.length, 'Subjects'],
    ['users', 'var(--green)', 'rgba(52,211,153,.12)', admin.students.length, 'Students'],
    ['graduation', 'var(--amber, #fbbf24)', 'rgba(251,191,36,.12)', admin.faculty.length, 'Faculty'],
  ];
  return `
  <div class="page container-wide">
    <div class="page-head">
      <div class="breadcrumbs"><a data-link href="/">Home</a>${I.chevR}<span>Admin Dashboard</span></div>
      <div class="flex gap-14 f-wrap ai-center">
        <div class="avatar lg" style="background:linear-gradient(135deg,#10b981,#22d3ee)">${I.shield}</div>
        <div style="flex:1;min-width:200px">
          <h1 style="font-size:1.5rem">Platform Administration</h1>
          <p class="desc flex gap-8 f-wrap" style="font-size:.85rem">
            <span class="chip c-green">${I.shield} Demo Administrator</span>
            <span class="chip">${I.layers} V-LAB 360 instance</span>
          </p>
        </div>
        <button class="btn btn-ghost" onclick="adminDownloadReport()">${I.download} Download usage report</button>
      </div>
    </div>

    <div class="grid grid-3 mb-20">
      ${totals.map(([ic, c, bg, num, lbl]) => `
      <div class="card card-pad stat-card"><div class="st-ico" style="color:${c};background:${bg}">${I[ic]}</div>
        <div><div class="st-num">${num}</div><div class="st-lbl">${lbl}</div></div></div>`).join('')}
    </div>

    <div class="tabs" id="admTabs">
      <button class="tab active" data-t="analytics">${I.barChart} Usage Analytics</button>
      <button class="tab" data-t="departments">${I.building} Departments &amp; Branches</button>
      <button class="tab" data-t="academics">${I.bookOpen} Semesters &amp; Subjects</button>
      <button class="tab" data-t="people">${I.users} Students &amp; Faculty</button>
      <button class="tab" data-t="experiments">${I.flask} Experiments</button>
    </div>

    <div id="admAnalytics">
      <div class="grid grid-2 gap-24">
        <div class="card card-pad">
          <h3 class="mb-14 flex gap-8 ai-center">${I.barChart} Experiments per lab</h3>
          ${barChart({ data: LABS.map(l => ({ label: l.short, value: DATA.expsOfLab(l.id).length })), width: 480, height: 230, color: '#3b82f6', fmt: v => v })}
        </div>
        <div class="card card-pad">
          <h3 class="mb-14 flex gap-8 ai-center">${I.pieChart} Students per department (demo)</h3>
          ${barChart({ data: admin.departments.map(d => ({ label: d.code, value: d.students })), width: 480, height: 230, color: '#8b5cf6', fmt: v => v })}
        </div>
        <div class="card card-pad">
          <h3 class="mb-14 flex gap-8 ai-center">${I.trendUp} Your platform activity (this browser)</h3>
          ${(() => {
            const acts = Store.get('activities') || [];
            const byKind = {};
            acts.forEach(a => { byKind[a.kind] = (byKind[a.kind] || 0) + 1; });
            const data = Object.entries(byKind).map(([k, v]) => ({ label: k, value: v }));
            return data.length ? barChart({ data, width: 480, height: 200, color: '#22d3ee', fmt: v => v }) : '<p class="muted small">No activity yet — open some experiments and come back.</p>';
          })()}
        </div>
        <div class="card card-pad">
          <h3 class="mb-14 flex gap-8 ai-center">${I.gauge} Demo statistics summary</h3>
          <div class="grid grid-2 gap-14">
            ${[
              ['Total experiments', EXPERIMENTS.length], ['Interactive simulators', 7],
              ['Faculty accounts (demo)', admin.faculty.length], ['Student accounts (demo)', admin.students.length],
              ['Assignments (demo)', (Store.get('assignments') || []).length], ['Submissions (demo)', (Store.get('submissions') || []).length],
            ].map(([l, v]) => `<div class="card" style="padding:12px 14px"><div class="st-num" style="font-size:1.3rem">${v}</div><div class="tiny muted">${l}</div></div>`).join('')}
          </div>
          <div class="alert a-warn mt-14">${I.alertTriangle}<div>All analytics on this page are <strong>demo statistics</strong> generated from sample data plus this browser’s local activity. They must never be presented as real institutional records.</div></div>
        </div>
      </div>
    </div>

    <div id="admDepartments" class="hidden">
      <div class="flex jc-between ai-center mb-14"><h3 class="flex gap-8 ai-center">${I.building} Departments</h3>
        <button class="btn btn-primary btn-sm" onclick="adminAdd('departments')">${I.plus} Add department</button></div>
      <div class="card mb-20" style="overflow:hidden"><div class="table-wrap" style="border:none;border-radius:0">
        <table class="dt"><thead><tr><th>Code</th><th>Name</th><th>HOD</th><th>Students</th><th>Faculty</th><th></th></tr></thead>
        <tbody>${admin.departments.map(d => `<tr><td><span class="badge b-blue">${d.code}</span></td><td><strong>${d.name}</strong></td><td>${d.hod}</td><td>${d.students}</td><td>${d.faculty}</td>
          <td><button class="btn btn-danger btn-sm" onclick="adminDel('departments','${d.id}')">${I.trash}</button></td></tr>`).join('')}</tbody></table>
      </div></div>
      <div class="flex jc-between ai-center mb-14"><h3 class="flex gap-8 ai-center">${I.gitBranch} Branches</h3>
        <button class="btn btn-primary btn-sm" onclick="adminAdd('branches')">${I.plus} Add branch</button></div>
      <div class="card" style="overflow:hidden"><div class="table-wrap" style="border:none;border-radius:0">
        <table class="dt"><thead><tr><th>Branch</th><th>Department</th><th>Intake</th><th></th></tr></thead>
        <tbody>${admin.branches.map(b => `<tr><td><strong>${b.name}</strong></td><td>${b.dept}</td><td>${b.intake}</td>
          <td><button class="btn btn-danger btn-sm" onclick="adminDel('branches','${b.id}')">${I.trash}</button></td></tr>`).join('')}</tbody></table>
      </div></div>
    </div>

    <div id="admAcademics" class="hidden">
      <div class="flex jc-between ai-center mb-14"><h3 class="flex gap-8 ai-center">${I.calendar} Semesters</h3>
        <button class="btn btn-primary btn-sm" onclick="adminAdd('semesters')">${I.plus} Add semester</button></div>
      <div class="flex gap-8 f-wrap mb-20">${admin.semesters.map(s => `<span class="chip c-cyan" style="padding:8px 14px">${I.calendar} ${s.label} <button onclick="adminDel('semesters','${s.id}')" style="background:none;border:none;color:var(--red);margin-left:6px;display:inline-flex;cursor:pointer">${I.x}</button></span>`).join('')}</div>
      <div class="flex jc-between ai-center mb-14"><h3 class="flex gap-8 ai-center">${I.bookOpen} Subjects</h3>
        <button class="btn btn-primary btn-sm" onclick="adminAdd('subjects')">${I.plus} Add subject</button></div>
      <div class="card" style="overflow:hidden"><div class="table-wrap" style="border:none;border-radius:0">
        <table class="dt"><thead><tr><th>Code</th><th>Name</th><th>Dept</th><th>Semester</th><th>Linked lab</th><th></th></tr></thead>
        <tbody>${admin.subjects.map(s => {
          const labMap = { 'Programming with C': 'programming', 'Database Management Systems': 'dbms', 'Computer Networks': 'networks', 'Digital Electronics': 'electronics', 'Machine Learning': 'aiml', 'Operating Systems': 'os', 'Python Programming': 'programming' };
          return `<tr><td class="mono-s">${s.code}</td><td><strong>${s.name}</strong></td><td>${s.dept}</td><td>${s.sem}</td>
          <td>${labMap[s.name] ? `<a data-link href="/labs/${labMap[s.name]}" style="color:var(--cyan)">${DATA.labName(labMap[s.name])}</a>` : '—'}</td>
          <td><button class="btn btn-danger btn-sm" onclick="adminDel('subjects','${s.id}')">${I.trash}</button></td></tr>`;
        }).join('')}</tbody></table>
      </div></div>
    </div>

    <div id="admPeople" class="hidden">
      <div class="flex jc-between ai-center mb-14"><h3 class="flex gap-8 ai-center">${I.users} Students</h3>
        <button class="btn btn-primary btn-sm" onclick="adminAdd('students')">${I.plus} Add student</button></div>
      <div class="card mb-20" style="overflow:hidden"><div class="table-wrap" style="border:none;border-radius:0">
        <table class="dt"><thead><tr><th>Roll</th><th>Name</th><th>Dept</th><th>Year</th><th>Sem</th><th>Email (demo)</th><th>Labs</th><th></th></tr></thead>
        <tbody>${admin.students.map(s => `<tr><td class="mono-s">${s.roll}</td><td><strong>${s.name}</strong></td><td>${s.dept}</td><td>${s.year}</td><td>${s.sem}</td><td class="mono-s tiny">${s.email}</td><td>${s.labsDone}</td>
          <td><button class="btn btn-danger btn-sm" onclick="adminDel('students','${s.id}')">${I.trash}</button></td></tr>`).join('')}</tbody></table>
      </div></div>
      <div class="flex jc-between ai-center mb-14"><h3 class="flex gap-8 ai-center">${I.graduation} Faculty</h3>
        <button class="btn btn-primary btn-sm" onclick="adminAdd('faculty')">${I.plus} Add faculty</button></div>
      <div class="card" style="overflow:hidden"><div class="table-wrap" style="border:none;border-radius:0">
        <table class="dt"><thead><tr><th>Emp ID</th><th>Name</th><th>Dept</th><th>Subjects</th><th>Experience</th><th></th></tr></thead>
        <tbody>${admin.faculty.map(f => `<tr><td class="mono-s">${f.empid}</td><td><strong>${f.name}</strong></td><td>${f.dept}</td><td>${f.subjects.join(', ')}</td><td>${f.exp} yrs</td>
          <td><button class="btn btn-danger btn-sm" onclick="adminDel('faculty','${f.id}')">${I.trash}</button></td></tr>`).join('')}</tbody></table>
      </div></div>
      <div class="alert a-info mt-14">${I.shield}<div><strong>Privacy note:</strong> this public demo contains only sample records. In production, student personal data stays private behind Supabase Auth with role-based access control and protected admin routes — never in a public frontend.</div></div>
    </div>

    <div id="admExperiments" class="hidden">
      <div class="flex jc-between ai-center mb-14 f-wrap gap-10">
        <h3 class="flex gap-8 ai-center">${I.flask} Experiment management</h3>
        <span class="chip">${EXPERIMENTS.length} built-in + ${(Store.get('customExperiments') || []).length} custom</span>
      </div>
      <div class="card" style="overflow:hidden"><div class="table-wrap" style="border:none;border-radius:0">
        <table class="dt"><thead><tr><th>Code</th><th>Title</th><th>Lab</th><th>Level</th><th>Duration</th><th>Status</th></tr></thead>
        <tbody>${[...EXPERIMENTS, ...(Store.get('customExperiments') || [])].map(e => `<tr>
          <td><span class="badge b-blue">${e.code}</span></td>
          <td class="wrap-cell"><a data-link href="/experiments/${e.id}" style="color:var(--text);font-weight:600">${e.title}</a></td>
          <td>${DATA.labName(e.lab)}</td><td>${e.difficulty}</td><td>${e.duration} min</td>
          <td>${e.custom ? '<span class="badge b-violet">custom</span>' : '<span class="badge b-green">published</span>'}</td>
        </tr>`).join('')}</tbody></table>
      </div></div>
    </div>
  </div>`;
};
window.VIEWS.admin.after = () => {
  $$('#admTabs .tab').forEach(t => t.addEventListener('click', () => {
    $$('#admTabs .tab').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    ['analytics', 'departments', 'academics', 'people', 'experiments'].forEach(k =>
      $('#adm' + k[0].toUpperCase() + k.slice(1)).classList.toggle('hidden', t.dataset.t !== k));
  }));
};

const ADMIN_SCHEMAS = {
  departments: { title: 'Add department', fields: [['name', 'Department name', 'text', ''], ['code', 'Code', 'text', ''], ['hod', 'HOD name', 'text', ''], ['students', 'Students', 'number', '60'], ['faculty', 'Faculty count', 'number', '5']] },
  branches: { title: 'Add branch', fields: [['name', 'Branch name', 'text', ''], ['dept', 'Department code', 'text', 'CSE'], ['intake', 'Intake', 'number', '60']] },
  semesters: { title: 'Add semester', fields: [['label', 'Label', 'text', 'Semester 9'], ['year', 'Year', 'number', '5']] },
  subjects: { title: 'Add subject', fields: [['code', 'Subject code', 'text', 'CS401'], ['name', 'Subject name', 'text', ''], ['dept', 'Department', 'text', 'CSE'], ['sem', 'Semester', 'number', '7']] },
  students: { title: 'Add student (demo)', fields: [['name', 'Full name', 'text', ''], ['roll', 'Roll number', 'text', ''], ['dept', 'Department', 'text', 'CSE'], ['year', 'Year', 'number', '2'], ['sem', 'Semester', 'number', '4'], ['email', 'Demo email', 'text', 'student.demo@vlab.edu']] },
  faculty: { title: 'Add faculty (demo)', fields: [['name', 'Full name', 'text', ''], ['empid', 'Employee ID', 'text', 'FAC105'], ['dept', 'Department', 'text', 'CSE'], ['subjects', 'Subjects (comma separated)', 'text', ''], ['exp', 'Experience (years)', 'number', '5']] },
};
window.adminAdd = (kind) => {
  const schema = ADMIN_SCHEMAS[kind];
  openModal({
    title: schema.title,
    body: schema.fields.map(([k, label, type, def]) => `
      <div class="form-group"><label class="form-label">${label}</label>
        <input class="form-input" data-k="${k}" type="${type}" value="${def}"/></div>`).join(''),
    footer: `<button class="btn btn-soft m-x">Cancel</button><button class="btn btn-primary m-ok">${I.plus} Add</button>`,
    onOpen: (bd, close) => {
      $('.m-x', bd).addEventListener('click', close);
      $('.m-ok', bd).addEventListener('click', () => {
        const inputs = $$('[data-k]', bd);
        const val = (k) => inputs.find(i => i.dataset.k === k).value.trim();
        if (!val(schema.fields[0][0])) { toast('Fill the first field.', 'error'); return; }
        Store.update(s => {
          const id = uid();
          if (kind === 'departments') s.admin.departments.push({ id, name: val('name'), code: val('code').toUpperCase() || 'NEW', hod: val('hod') || '—', students: +val('students') || 0, faculty: +val('faculty') || 0 });
          if (kind === 'branches') s.admin.branches.push({ id, name: val('name'), dept: val('dept') || 'CSE', intake: +val('intake') || 60 });
          if (kind === 'semesters') s.admin.semesters.push({ id, label: val('label'), year: +val('year') || 1 });
          if (kind === 'subjects') s.admin.subjects.push({ id, code: val('code'), name: val('name'), dept: val('dept') || 'CSE', sem: +val('sem') || 1 });
          if (kind === 'students') s.admin.students.push({ id, name: val('name'), roll: val('roll') || '23CSE000', dept: val('dept') || 'CSE', year: +val('year') || 1, sem: +val('sem') || 1, email: val('email'), labsDone: 0 });
          if (kind === 'faculty') s.admin.faculty.push({ id, name: val('name'), empid: val('empid') || 'FAC105', dept: val('dept') || 'CSE', subjects: val('subjects') ? val('subjects').split(',').map(x => x.trim()) : [], email: (val('name').split(' ')[0] || 'faculty').toLowerCase() + '.demo@vlab.edu', exp: +val('exp') || 1 });
        });
        close(); toast('Added (demo record).', 'success');
        renderRoute(); setTimeout(() => { const map = { departments: 'departments', branches: 'departments', semesters: 'academics', subjects: 'academics', students: 'people', faculty: 'people' }; const t = $(`#admTabs [data-t="${map[kind]}"]`); if (t) t.click(); }, 100);
      });
    },
  });
};
window.adminDel = (kind, id) => {
  Store.update(s => { s.admin[kind] = s.admin[kind].filter(x => x.id !== id); });
  toast('Record removed (demo).', 'info');
  renderRoute();
  setTimeout(() => {
    const map = { departments: 'departments', branches: 'departments', semesters: 'academics', subjects: 'academics', students: 'people', faculty: 'people' };
    const t = $(`#admTabs [data-t="${map[kind]}"]`); if (t) t.click();
  }, 100);
};
window.adminDownloadReport = async () => {
  const admin = Store.get('admin');
  const { jsPDF } = await ensureJSPDF();
  const doc = new jsPDF();
  doc.setFontSize(18); doc.text('V-LAB 360 — Platform Usage Report (Demo)', 14, 20);
  doc.setFontSize(10); doc.setTextColor(120);
  doc.text(`Generated ${new Date().toLocaleString()} · All figures are demo statistics, not real records.`, 14, 28);
  let y = 40;
  const row = (a, b) => { doc.setTextColor(60); doc.text(String(a), 14, y); doc.setTextColor(20); doc.text(String(b), 80, y); y += 8; };
  doc.setFontSize(13); doc.setTextColor(20); doc.text('Institution structure', 14, y); y += 10;
  doc.setFontSize(10);
  row('Departments', admin.departments.length + ' (' + admin.departments.map(d => d.code).join(', ') + ')');
  row('Branches', admin.branches.length);
  row('Semesters configured', admin.semesters.length);
  row('Subjects', admin.subjects.length);
  row('Students (demo)', admin.students.length);
  row('Faculty (demo)', admin.faculty.length);
  y += 4; doc.setFontSize(13); doc.text('Laboratory usage', 14, y); y += 10; doc.setFontSize(10);
  LABS.forEach(l => row(l.name, DATA.expsOfLab(l.id).length + ' experiments'));
  y += 4; doc.setFontSize(13); doc.text('This browser activity', 14, y); y += 10; doc.setFontSize(10);
  row('Activities logged', (Store.get('activities') || []).length);
  row('Assignments', (Store.get('assignments') || []).length);
  row('Submissions', (Store.get('submissions') || []).length);
  row('Custom experiments', (Store.get('customExperiments') || []).length);
  doc.save('vlab360-admin-usage-report-demo.pdf');
  toast('Usage report downloaded.', 'success', 'PDF ready');
};
