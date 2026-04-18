/* ============================================================
   ToolTrack Pro — app.js
   ============================================================ */

/* ── Helpers ── */
const fmt = v => 'R ' + Math.round(v).toLocaleString('en-ZA');
const today = () => new Date().toLocaleString('en-ZA', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
const genPin = () => String(Math.floor(1000 + Math.random() * 9000));
const $ = id => document.getElementById(id);

/* ══════════════════════════════════════════════════════════════
   DATABASE  (replace with API calls in production)
══════════════════════════════════════════════════════════════ */
const DB = {
  tools: [
    { id: 'T001', name: 'Bosch SDS Drill',      cat: 'Power tools', owner: 'james',  holder: 'james',  status: 'with_owner',  barcode: 'BC-001', serial: 'BOS-0912', since: 'Mar 1',  value: 4800, condition: 'Good',    dueBack: null },
    { id: 'T002', name: 'DeWalt Circular Saw',   cat: 'Power tools', owner: 'james',  holder: 'thandi', status: 'lent',        barcode: 'BC-002', serial: 'DEW-4471', since: 'Apr 1',  value: 6200, condition: 'Good',    dueBack: 'Apr 22' },
    { id: 'T003', name: 'Laser Level',           cat: 'Measuring',   owner: 'thandi', holder: 'thandi', status: 'with_owner',  barcode: 'BC-003', serial: 'LEV-0023', since: 'Mar 5',  value: 3500, condition: 'Good',    dueBack: null },
    { id: 'T004', name: 'Angle Grinder',         cat: 'Power tools', owner: 'sipho',  holder: null,     status: 'warehouse',   barcode: 'BC-004', serial: 'BOS-3311', since: '',        value: 2200, condition: 'Fair',    dueBack: null },
    { id: 'T005', name: 'Socket Set 94pc',       cat: 'Hand tools',  owner: 'thandi', holder: 'james',  status: 'lent',        barcode: 'BC-005', serial: 'STA-8821', since: 'Mar 20', value: 1800, condition: 'Good',    dueBack: 'Apr 20' },
    { id: 'T006', name: 'Torque Wrench',         cat: 'Hand tools',  owner: 'sipho',  holder: 'james',  status: 'lent',        barcode: 'BC-006', serial: 'STA-0042', since: 'Apr 14', value: 1400, condition: 'Good',    dueBack: 'Apr 28' },
    { id: 'T007', name: 'Safety Harness',        cat: 'Safety',      owner: null,     holder: null,     status: 'warehouse',   barcode: 'BC-007', serial: '3M-9901',  since: '',        value: 2800, condition: 'Good',    dueBack: null },
    { id: 'T008', name: 'Chain Hoist 2t',        cat: 'Lifting',     owner: null,     holder: 'naledi', status: 'checked_out', barcode: 'BC-008', serial: 'LHT-0071', since: 'Apr 11', value: 9500, condition: 'Good',    dueBack: 'Apr 19' },
    { id: 'T009', name: 'Pipe Cutter',           cat: 'Hand tools',  owner: 'sipho',  holder: 'sipho',  status: 'with_owner',  barcode: 'BC-009', serial: 'RID-0055', since: 'Mar 1',  value: 950,  condition: 'Good',    dueBack: null },
    { id: 'T010', name: 'Multimeter',            cat: 'Measuring',   owner: 'thandi', holder: null,     status: 'warehouse',   barcode: 'BC-010', serial: 'FLK-1120', since: '',        value: 2100, condition: 'Damaged', dueBack: null },
  ],

  users: {
    admin:   { id: 'admin',   name: 'Admin',           role: 'admin',  pass: 'admin',   dept: 'Office' },
    james:   { id: 'james',   name: 'James Khumalo',   role: 'worker', pass: 'james',   dept: 'Construction' },
    thandi:  { id: 'thandi',  name: 'Thandi Mokoena',  role: 'worker', pass: 'thandi',  dept: 'Electrical' },
    sipho:   { id: 'sipho',   name: 'Sipho Dlamini',   role: 'worker', pass: 'sipho',   dept: 'Plumbing' },
    naledi:  { id: 'naledi',  name: 'Naledi Sithole',  role: 'worker', pass: 'naledi',  dept: 'Lifting ops' },
    bongani: { id: 'bongani', name: 'Bongani Ndlovu',  role: 'worker', pass: 'bongani', dept: 'Workshop' },
  },

  jobTemplates: [
    { id: 'JT1', name: 'Electrical installation', tools: ['T003', 'T005', 'T010'], duration: '3 days' },
    { id: 'JT2', name: 'Concrete & formwork',     tools: ['T001', 'T004'],         duration: '5 days' },
    { id: 'JT3', name: 'Plumbing fit-out',        tools: ['T006', 'T009', 'T007'], duration: '2 days' },
    { id: 'JT4', name: 'Steel erection',          tools: ['T008', 'T007', 'T003'], duration: '4 days' },
  ],

  jobs: [
    { id: 'J001', templateId: 'JT2', worker: 'james',  site: '12 Ntemi Piliso St, Newtown, Johannesburg',  client: 'Growthpoint Properties', status: 'active',    startDate: 'Apr 14', startedAt: 'Apr 14 08:12', endDate: null },
    { id: 'J002', templateId: 'JT1', worker: 'thandi', site: '45 Jan Smuts Ave, Rosebank, Johannesburg',   client: 'Liberty Group',          status: 'assigned',  startDate: 'Apr 18', startedAt: null,           endDate: null },
    { id: 'J003', templateId: 'JT3', worker: 'sipho',  site: '8 Rivonia Rd, Sandton, Johannesburg',        client: 'Investec HQ',            status: 'completed', startDate: 'Apr 8',  startedAt: 'Apr 8 07:45',  endDate: 'Apr 10' },
  ],

  requests: [
    { id: 'RQ001', type: 'borrow_peer',      toolId: 'T001', from: 'james', to: 'bongani', status: 'approved', pin: '7342', pinUsed: false, note: 'Need for pump housing', date: 'Apr 15', conditionOut: null, commentOut: '' },
    { id: 'RQ002', type: 'borrow_warehouse', toolId: 'T007', from: null,    to: 'naledi',  status: 'pending',  pin: null,   pinUsed: false, note: '',                     date: 'Apr 13', conditionOut: null, commentOut: '' },
  ],

  auditLog: [
    { id: 'A1', toolId: 'T002', action: 'lent',     from: 'james',  to: 'thandi', date: 'Apr 1 08:00',  conditionOut: 'Good', commentOut: 'Blade recently replaced', conditionIn: null,   commentIn: '', pin: '5521', pinConfirmed: true },
    { id: 'A2', toolId: 'T005', action: 'lent',     from: 'thandi', to: 'james',  date: 'Mar 20 09:30', conditionOut: 'Good', commentOut: '',                       conditionIn: null,   commentIn: '', pin: '8834', pinConfirmed: true },
    { id: 'A3', toolId: 'T001', action: 'returned', from: 'naledi', to: 'james',  date: 'Apr 10 16:00', conditionOut: 'Good', commentOut: '',                       conditionIn: 'Good', commentIn: 'No damage', pin: '2291', pinConfirmed: true },
  ],

  notifications: {
    james:   [{ id: 'N1', msg: 'Transfer PIN for your Bosch SDS Drill: 7342 — share with Bongani to confirm handover', type: 'pin',     unread: true,  date: 'Apr 15' },
              { id: 'N2', msg: 'Socket Set 94pc is overdue — was due back Apr 20',                                      type: 'overdue', unread: true,  date: 'Apr 21' }],
    thandi:  [{ id: 'N3', msg: 'DeWalt Circular Saw is due back Apr 22',                                                type: 'overdue', unread: true,  date: 'Apr 18' }],
    sipho:   [],
    naledi:  [{ id: 'N4', msg: 'Chain Hoist 2t is overdue — was due back Apr 19',                                       type: 'overdue', unread: true,  date: 'Apr 20' }],
    bongani: [],
  },
};

/* ══════════════════════════════════════════════════════════════
   STATE
══════════════════════════════════════════════════════════════ */
let currentUser   = null;
let currentView   = '';
let borrowSearch  = '';
let loginError    = '';
let handoverState = { step: 0, reqId: null, toolId: null, pin: '', condition: '', comment: '', pinErr: '' };

/* ══════════════════════════════════════════════════════════════
   UTILITY FUNCTIONS
══════════════════════════════════════════════════════════════ */
const uname    = id => DB.users[id] ? DB.users[id].name : id;
const ufirst   = id => uname(id).split(' ')[0];
const initials = id => { if (!DB.users[id]) return '??'; return uname(id).split(' ').map(w => w[0]).join('').slice(0, 2); };
const tById    = id => DB.tools.find(t => t.id === id);
const jTpl     = id => DB.jobTemplates.find(j => j.id === id);
const unreadCount = uid => (DB.notifications[uid] || []).filter(n => n.unread).length;
const myJob    = uid => DB.jobs.find(j => j.worker === uid && (j.status === 'assigned' || j.status === 'active'));
const isOverdue = t  => t.dueBack && t.status !== 'warehouse' && t.status !== 'with_owner';

function notify(uid, msg, type) {
  if (!DB.notifications[uid]) DB.notifications[uid] = [];
  DB.notifications[uid].unshift({ id: 'N' + Date.now(), msg, type, unread: true, date: today().split(',')[0] });
}

/* ── Badge helpers ── */
function bdg(s) {
  const map = {
    warehouse:    '<span class="badge badge-gray">Warehouse</span>',
    with_owner:   '<span class="badge badge-green">With me</span>',
    lent:         '<span class="badge badge-amber">Lent out</span>',
    checked_out:  '<span class="badge badge-blue">Checked out</span>',
    repair:       '<span class="badge badge-red">In repair</span>',
    pending:      '<span class="badge badge-amber">Pending</span>',
    approved:     '<span class="badge badge-blue">Approved</span>',
    completed:    '<span class="badge badge-green">Completed</span>',
    denied:       '<span class="badge badge-red">Denied</span>',
    active:       '<span class="badge badge-teal">On site</span>',
    assigned:     '<span class="badge badge-blue">Assigned</span>',
  };
  return map[s] || `<span class="badge badge-gray">${s}</span>`;
}

function condBdg(c) {
  if (!c) return '';
  if (c === 'Good')    return '<span class="badge badge-green" style="font-size:10px">Good</span>';
  if (c === 'Fair')    return '<span class="badge badge-amber" style="font-size:10px">Fair</span>';
  if (c === 'Damaged') return '<span class="badge badge-red"   style="font-size:10px">Damaged</span>';
  return '';
}

/* ══════════════════════════════════════════════════════════════
   ROUTING
══════════════════════════════════════════════════════════════ */
function render() {
  $('root').innerHTML = !currentUser ? renderLogin()
    : currentUser.role === 'admin'   ? renderAdmin()
    : renderWorker();
}

function go(v) {
  currentView = v;
  if (v === 'w-borrow') borrowSearch = '';
  if (v !== 'w-handover') handoverState = { step: 0, reqId: null, toolId: null, pin: '', condition: '', comment: '', pinErr: '' };
  render();
}

function doLogout() { currentUser = null; currentView = ''; render(); }

/* ══════════════════════════════════════════════════════════════
   AUTH
══════════════════════════════════════════════════════════════ */
function doLogin() {
  const u = ($('li-u') || {}).value.trim().toLowerCase();
  const p = ($('li-p') || {}).value.trim().toLowerCase();
  const user = DB.users[u];
  if (user && user.pass === p) {
    currentUser = user;
    loginError  = '';
    currentView = user.role === 'admin' ? 'a-dash' : 'w-mytools';
    render();
  } else {
    loginError = 'Invalid credentials. Try: admin/admin or james/james';
    render();
  }
}

/* ══════════════════════════════════════════════════════════════
   SHELL BUILDERS
══════════════════════════════════════════════════════════════ */
function shell(sidebar, title, body, alerts = '') {
  return `
    <div class="app">
      <div class="shell">
        ${sidebar}
        <div class="main">
          <div class="topbar">
            <div class="tbtitle">${title}</div>
            <div>${alerts}</div>
          </div>
          <div class="content">${body}</div>
        </div>
      </div>
    </div>`;
}

function navItem(label, v, icon, badgeUid = null) {
  const uc = badgeUid ? unreadCount(badgeUid) : 0;
  const badge = uc > 0 && v === 'w-notifs' ? `<span class="nbadge">${uc}</span>` : '';
  return `<div class="nav ${currentView === v ? 'on' : ''}" onclick="go('${v}')">${icon} ${label}${badge}</div>`;
}

/* ── Admin sidebar ── */
function adminSb() {
  const p  = DB.requests.filter(r => r.status === 'pending').length;
  const od = DB.tools.filter(t => isOverdue(t)).length;
  return `
    <div class="sb">
      <div class="logo">ToolTrack <span>Pro</span></div>
      <div class="nav-group">Overview</div>
      ${['a-dash','a-tools','a-finance','a-audit'].map((v,i) =>
        navItem(['Dashboard','All tools','Financial view','Audit log'][i], v, ['◼','⚙','R','▤'][i])
      ).join('')}
      <div class="nav-group">Workforce</div>
      ${['a-jobs','a-team','a-requests'].map((v,i) =>
        `<div class="nav ${currentView===v?'on':''}" onclick="go('${v}')">${['◈','◉','⇄'][i]} ${['Jobs','Team','Requests'][i]}${v==='a-requests'&&p>0?`<span class="nbadge">${p}</span>`:''}</div>`
      ).join('')}
      <div class="nav-group">System</div>
      <div class="nav ${currentView==='a-overdue'?'on':''}" onclick="go('a-overdue')">⚠ Overdue tools${od>0?`<span class="nbadge">${od}</span>`:''}</div>
      <div class="userinf">
        <div class="av av-lg av-p">AD</div>
        <div style="flex:1;min-width:0"><div class="bold" style="font-size:12px">Admin</div></div>
        <button class="btn" style="font-size:11px;padding:3px 7px" onclick="doLogout()">Out</button>
      </div>
    </div>`;
}

/* ── Worker sidebar ── */
function workerSb() {
  const u  = currentUser;
  const uc = unreadCount(u.id);
  const mj = myJob(u.id);
  return `
    <div class="sb">
      <div class="logo">ToolTrack <span>Pro</span></div>
      <div class="nav-group">My work</div>
      ${navItem('My tools',    'w-mytools',  '⚙')}
      ${navItem('Handover / return', 'w-handover', '⇄')}
      <div class="nav-group">Borrow</div>
      ${navItem('Borrow from colleague',     'w-borrow',    '◉')}
      ${navItem('Request from warehouse',    'w-warehouse', '▣')}
      ${navItem('My requests',               'w-reqs',      '▤')}
      ${mj ? navItem('My job site', 'w-jobsite', '◈') : navItem('My job site', 'w-jobsite', '◈')}
      <div class="nav-group">Account</div>
      <div class="nav ${currentView==='w-notifs'?'on':''}" onclick="go('w-notifs')">◉ Notifications${uc>0?`<span class="nbadge">${uc}</span>`:''}</div>
      <div class="userinf">
        <div class="av av-lg">${initials(u.id)}</div>
        <div style="flex:1;min-width:0">
          <div class="bold" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${u.name.split(' ')[0]}</div>
          <div class="muted small">${u.dept}</div>
        </div>
        <button class="btn" style="font-size:11px;padding:3px 7px" onclick="doLogout()">Out</button>
      </div>
    </div>`;
}

/* ══════════════════════════════════════════════════════════════
   LOGIN
══════════════════════════════════════════════════════════════ */
function renderLogin() {
  const quickLogins = ['admin','james','thandi','sipho','naledi','bongani']
    .map(u => `<button class="btn" style="font-size:11px;padding:3px 8px" onclick="$('li-u').value='${u}';$('li-p').value='${u}'">${u}</button>`)
    .join('');
  return `
    <div class="login-wrap">
      <div class="login-box">
        <div style="font-size:17px;font-weight:600;margin-bottom:3px">ToolTrack Pro</div>
        <div class="muted small" style="margin-bottom:16px">Sign in to continue</div>
        ${loginError ? `<div class="strip strip-err">${loginError}</div>` : ''}
        <div class="form-group">
          <label class="form-label">Username</label>
          <input class="fi-full" id="li-u" placeholder="admin, james, thandi…" onkeydown="if(event.key==='Enter')doLogin()"/>
        </div>
        <div class="form-group">
          <label class="form-label">Password</label>
          <input class="fi-full" id="li-p" type="password" placeholder="same as username" onkeydown="if(event.key==='Enter')doLogin()"/>
        </div>
        <button class="btn btn-primary" style="width:100%;padding:8px;margin-bottom:12px" onclick="doLogin()">Sign in</button>
        <div class="small muted" style="margin-bottom:5px">Quick login:</div>
        <div style="display:flex;flex-wrap:wrap;gap:4px">${quickLogins}</div>
      </div>
    </div>`;
}

/* ══════════════════════════════════════════════════════════════
   ADMIN VIEWS
══════════════════════════════════════════════════════════════ */
function renderAdmin() {
  const viewMap = { 'a-dash': aDash, 'a-tools': aTools, 'a-finance': aFinance, 'a-audit': aAudit,
                    'a-jobs': aJobs, 'a-team': aTeam, 'a-requests': aReqs, 'a-overdue': aOverdue };
  const titles  = { 'a-dash':'Dashboard','a-tools':'All tools','a-finance':'Financial view','a-audit':'Audit log',
                    'a-jobs':'Jobs','a-team':'Team','a-requests':'Requests','a-overdue':'Overdue tools' };
  const p  = DB.requests.filter(r => r.status === 'pending').length;
  const od = DB.tools.filter(t => isOverdue(t)).length;
  const alerts = [
    p>0 && currentView!=='a-requests' ? `<span style="background:var(--color-amber-bg);color:var(--color-amber);font-size:11px;padding:3px 9px;border-radius:99px;cursor:pointer;margin-left:6px" onclick="go('a-requests')">${p} pending</span>` : '',
    od>0 && currentView!=='a-overdue' ? `<span style="background:var(--color-red-bg);color:var(--color-red);font-size:11px;padding:3px 9px;border-radius:99px;cursor:pointer;margin-left:6px" onclick="go('a-overdue')">${od} overdue</span>` : '',
  ].join('');
  return shell(adminSb(), titles[currentView] || 'Dashboard', (viewMap[currentView] || aDash)(), alerts);
}

/* Dashboard */
function aDash() {
  const od   = DB.tools.filter(t => isOverdue(t));
  const lent = DB.tools.filter(t => t.status === 'lent');
  return `
    <div class="metrics metrics-4">
      <div class="mc"><div class="mc-label">Total tools</div><div class="mc-val">${DB.tools.length}</div></div>
      <div class="mc"><div class="mc-label">Lent between workers</div><div class="mc-val val-o">${lent.length}</div></div>
      <div class="mc"><div class="mc-label">Overdue returns</div><div class="mc-val" style="color:${od.length?'#A32D2D':'var(--color-green)'}">${od.length}</div></div>
      <div class="mc"><div class="mc-label">Audit events logged</div><div class="mc-val val-b">${DB.auditLog.length}</div></div>
    </div>
    ${od.length ? `<div class="strip strip-err">⚠ ${od.length} tool(s) overdue — see Overdue tools tab.</div>` : ''}
    <div class="sh"><span class="st">Recent audit activity</span></div>
    <div class="tw">
      ${DB.auditLog.slice(0, 5).map(a => {
        const t = tById(a.toolId);
        return `<div class="audit-row">
          <span class="av" style="font-size:9px">${initials(a.from)}</span>
          <div style="flex:1;min-width:0">
            <span class="audit-who">${ufirst(a.from)}</span>
            <span class="audit-act"> ${a.action === 'lent' ? 'lent' : 'returned'} <strong>${t ? t.name : '?'}</strong> ${a.action === 'lent' ? 'to' : 'from'} ${ufirst(a.to || a.from)}</span>
            ${a.conditionOut ? ' · ' + condBdg(a.action === 'returned' ? a.conditionIn : a.conditionOut) : ''}
            ${a.commentOut && a.action === 'lent' ? `<span class="muted small"> · "${a.commentOut}"</span>` : ''}
          </div>
          <div style="display:flex;align-items:center;gap:6px">
            ${a.pinConfirmed ? '<span class="badge badge-green" style="font-size:10px">PIN verified</span>' : ''}
            <span class="audit-time">${a.date}</span>
          </div>
        </div>`;
      }).join('')}
    </div>`;
}

/* All tools */
function aTools() {
  const od = DB.tools.filter(t => isOverdue(t)).map(t => t.id);
  return `
    <div class="tw"><table>
      <thead><tr>
        <th style="width:22%">Tool</th><th style="width:10%">Barcode</th>
        <th style="width:13%">Owner</th><th style="width:13%">Holder</th>
        <th style="width:10%">Status</th><th style="width:9%">Cond.</th>
        <th style="width:11%">Value</th><th style="width:12%">Due back</th>
      </tr></thead>
      <tbody>
        ${DB.tools.map(t => `<tr>
          <td class="bold">${t.name}${od.includes(t.id) ? '<span class="overdue-flag">Overdue</span>' : ''}</td>
          <td class="mono small muted">${t.barcode}</td>
          <td>${t.owner ? `<span class="av" style="font-size:9px">${initials(t.owner)}</span> ${ufirst(t.owner)}` : '<span class="muted">Co.</span>'}</td>
          <td>${t.holder ? `<span class="av" style="font-size:9px">${initials(t.holder)}</span> ${ufirst(t.holder)}` : '—'}</td>
          <td>${bdg(t.status)}</td>
          <td>${condBdg(t.condition)}</td>
          <td class="val-g">${fmt(t.value)}</td>
          <td style="color:${isOverdue(t) ? '#A32D2D' : 'var(--color-text-secondary)'};">${t.dueBack || '—'}</td>
        </tr>`).join('')}
      </tbody>
    </table></div>`;
}

/* Financial view */
function aFinance() {
  const workers = Object.values(DB.users).filter(u => u.role === 'worker');
  const total   = DB.tools.reduce((s, t) => s + t.value, 0);
  const lentVal = DB.tools.filter(t => t.status === 'lent').reduce((s, t) => s + t.value, 0);
  const dmgVal  = DB.tools.filter(t => t.condition === 'Damaged').reduce((s, t) => s + t.value, 0);
  return `
    <div class="metrics metrics-3">
      <div class="mc"><div class="mc-label">Total fleet value</div><div class="mc-val">${fmt(total)}</div></div>
      <div class="mc"><div class="mc-label">At risk (lent out)</div><div class="mc-val val-o">${fmt(lentVal)}</div></div>
      <div class="mc"><div class="mc-label">Damaged tools value</div><div class="mc-val" style="color:#A32D2D">${fmt(dmgVal)}</div></div>
    </div>
    <div class="sh"><span class="st">Worker liability breakdown</span></div>
    <div class="tw"><table>
      <thead><tr>
        <th style="width:22%">Worker</th><th style="width:20%">Owns</th>
        <th style="width:20%">Holding (others')</th><th style="width:20%">Lent out</th>
        <th style="width:18%">Net exposure</th>
      </tr></thead>
      <tbody>
        ${workers.map(u => {
          const owns    = DB.tools.filter(t => t.owner === u.id).reduce((s, t) => s + t.value, 0);
          const holding = DB.tools.filter(t => t.holder === u.id && t.owner !== u.id).reduce((s, t) => s + t.value, 0);
          const lentOut = DB.tools.filter(t => t.owner === u.id && t.status === 'lent').reduce((s, t) => s + t.value, 0);
          return `<tr>
            <td><span class="av" style="font-size:9px">${initials(u.id)}</span> <span class="bold">${u.name.split(' ')[0]}</span></td>
            <td class="val-g">${fmt(owns)}</td>
            <td style="color:${holding ? 'var(--color-amber)' : 'var(--color-text-tertiary)'};">${holding ? fmt(holding) : '—'}</td>
            <td style="color:${lentOut ? 'var(--color-blue-text)' : 'var(--color-text-tertiary)'};">${lentOut ? fmt(lentOut) : '—'}</td>
            <td class="${holding > 0 ? 'val-o' : 'val-g'}">${holding > 0 ? 'Liable: ' + fmt(holding) : 'Clear'}</td>
          </tr>`;
        }).join('')}
      </tbody>
    </table></div>`;
}

/* Audit log */
function aAudit() {
  return `
    <div class="strip strip-info">Every handover and return is logged here with PIN verification, condition records and worker comments. This is your legal paper trail.</div>
    <div class="tw"><table>
      <thead><tr>
        <th style="width:20%">Tool</th><th style="width:11%">Action</th>
        <th style="width:13%">From</th><th style="width:13%">To</th>
        <th style="width:10%">Condition</th><th style="width:12%">PIN</th>
        <th style="width:21%">Date & comment</th>
      </tr></thead>
      <tbody>
        ${DB.auditLog.map(a => {
          const t = tById(a.toolId);
          return `<tr>
            <td class="bold">${t ? t.name : '?'}</td>
            <td>${a.action === 'lent' ? '<span class="badge badge-amber" style="font-size:10px">Lent out</span>' : '<span class="badge badge-green" style="font-size:10px">Returned</span>'}</td>
            <td><span class="av" style="font-size:9px">${initials(a.from)}</span> ${ufirst(a.from)}</td>
            <td><span class="av" style="font-size:9px">${initials(a.to)}</span> ${ufirst(a.to)}</td>
            <td>${condBdg(a.action === 'lent' ? a.conditionOut : a.conditionIn) || '—'}</td>
            <td>${a.pinConfirmed ? `<span class="badge badge-green" style="font-size:10px">✓ ${a.pin}</span>` : '<span class="badge badge-red" style="font-size:10px">Not verified</span>'}</td>
            <td class="small muted">${a.date}${a.commentOut ? ` · "${a.commentOut}"` : ''}</td>
          </tr>`;
        }).join('')}
      </tbody>
    </table></div>`;
}

/* Jobs */
function aJobs() {
  const workers = Object.values(DB.users).filter(u => u.role === 'worker');
  const onJob   = workers.filter(u => myJob(u.id));
  const free    = workers.filter(u => !myJob(u.id));
  return `
    <div class="metrics metrics-3">
      <div class="mc"><div class="mc-label">Workers on site</div><div class="mc-val" style="color:var(--color-teal-text)">${onJob.length}</div></div>
      <div class="mc"><div class="mc-label">Workers available</div><div class="mc-val val-g">${free.length}</div></div>
      <div class="mc"><div class="mc-label">Total jobs</div><div class="mc-val">${DB.jobs.length}</div></div>
    </div>
    <div class="sh"><span class="st">Assign new job</span></div>
    <div class="frow">
      <select class="fi" id="jt-s" style="flex:1;min-width:130px">
        <option value="">— Job type —</option>
        ${DB.jobTemplates.map(j => `<option value="${j.id}">${j.name}</option>`).join('')}
      </select>
      <select class="fi" id="jw-s" style="flex:1;min-width:120px">
        <option value="">— Worker —</option>
        ${free.map(u => `<option value="${u.id}">${u.name}</option>`).join('')}
      </select>
      <input class="fi" id="js-s" placeholder="Site address" style="flex:2;min-width:160px"/>
      <input class="fi" id="jc-s" placeholder="Client name"  style="flex:1;min-width:120px"/>
      <button class="btn btn-primary" onclick="assignJob()">Assign</button>
    </div>
    <div class="sh" style="margin-top:8px"><span class="st">All jobs</span></div>
    <div class="tw"><table>
      <thead><tr>
        <th style="width:22%">Job</th><th style="width:26%">Site</th>
        <th style="width:14%">Worker</th><th style="width:16%">Client</th>
        <th style="width:10%">Status</th><th style="width:12%">Started</th>
      </tr></thead>
      <tbody>
        ${DB.jobs.map(j => { const t = jTpl(j.templateId); return `<tr>
          <td class="bold">${t ? t.name : '?'}</td>
          <td class="small muted">${j.site.split(',')[0]}</td>
          <td><span class="av" style="font-size:9px">${initials(j.worker)}</span> ${ufirst(j.worker)}</td>
          <td class="small muted">${j.client || '—'}</td>
          <td>${bdg(j.status)}</td>
          <td class="small muted">${j.startedAt || j.startDate || '—'}</td>
        </tr>`; }).join('')}
      </tbody>
    </table></div>`;
}

function assignJob() {
  const jtId   = ($('jt-s') || {}).value;
  const wId    = ($('jw-s') || {}).value;
  const site   = ($('js-s') || {}).value.trim();
  const client = ($('jc-s') || {}).value.trim();
  if (!jtId || !wId || !site) { alert('Please select a job type, worker and enter a site address.'); return; }
  const jt = jTpl(jtId);
  const id = 'J' + String(DB.jobs.length + 1).padStart(3, '0');
  DB.jobs.push({ id, templateId: jtId, worker: wId, site, client, status: 'assigned', startDate: 'Today', startedAt: null, endDate: null });
  notify(wId, `You've been assigned to: ${jt.name} at ${site.split(',')[0]}`, 'job');
  alert(`${uname(wId)} assigned to ${jt.name}. They've been notified.`);
  render();
}

/* Team */
function aTeam() {
  return Object.values(DB.users).filter(u => u.role === 'worker').map(u => {
    const ownVal     = DB.tools.filter(t => t.owner === u.id).reduce((s, t) => s + t.value, 0);
    const holdingVal = DB.tools.filter(t => t.holder === u.id && t.owner !== u.id).reduce((s, t) => s + t.value, 0);
    const j = myJob(u.id);
    const jt = j ? jTpl(j.templateId) : null;
    return `
      <div class="card" style="display:flex;gap:12px;align-items:flex-start">
        <div class="av av-lg">${initials(u.id)}</div>
        <div style="flex:1">
          <div class="bold" style="font-size:13px">${u.name}</div>
          <div class="muted small" style="margin-bottom:6px">${u.dept}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${j ? bdg(j.status) + ` <span class="muted small">${jt.name}</span>` : '<span class="badge badge-green">Available</span>'}
            ${ownVal     ? `<span class="chip-g">Owns ${fmt(ownVal)}</span>` : ''}
            ${holdingVal ? `<span class="chip-o">Holding ${fmt(holdingVal)}</span>` : ''}
          </div>
        </div>
      </div>`;
  }).join('');
}

/* Requests */
function aReqs() {
  const pend = DB.requests.filter(r => r.status === 'pending');
  const rest = DB.requests.filter(r => r.status !== 'pending');
  return `
    ${pend.length ? `
      <div class="tw"><table>
        <thead><tr>
          <th style="width:26%">Tool</th><th style="width:18%">Type</th>
          <th style="width:20%">Worker</th><th style="width:14%">Date</th><th style="width:22%">Action</th>
        </tr></thead>
        <tbody>
          ${pend.map(r => { const t = tById(r.toolId); return `<tr>
            <td class="bold">${t.name}</td>
            <td>${r.type === 'borrow_warehouse' ? '<span class="badge badge-blue" style="font-size:10px">Warehouse</span>' : '<span class="badge badge-amber" style="font-size:10px">Peer</span>'}</td>
            <td><span class="av" style="font-size:9px">${initials(r.to)}</span> ${ufirst(r.to)}</td>
            <td class="muted">${r.date}</td>
            <td style="display:flex;gap:5px">
              <button class="btn btn-green" style="font-size:11px;padding:3px 7px" onclick="adminAct('${r.id}','approved')">Approve</button>
              <button class="btn btn-red"   style="font-size:11px;padding:3px 7px" onclick="adminAct('${r.id}','denied')">Deny</button>
            </td>
          </tr>`; }).join('')}
        </tbody>
      </table></div>` : '<div class="strip strip-ok">No pending requests.</div>'}
    ${rest.length ? `
      <div class="sh" style="margin-top:8px"><span class="st">History</span></div>
      <div class="tw"><table>
        <thead><tr>
          <th style="width:28%">Tool</th><th style="width:20%">Type</th>
          <th style="width:20%">Worker</th><th style="width:16%">Date</th><th style="width:16%">Status</th>
        </tr></thead>
        <tbody>
          ${rest.map(r => { const t = tById(r.toolId); return `<tr>
            <td class="bold">${t.name}</td>
            <td class="small muted">${r.type}</td>
            <td><span class="av" style="font-size:9px">${initials(r.to)}</span> ${ufirst(r.to)}</td>
            <td class="muted">${r.date}</td>
            <td>${bdg(r.status)}</td>
          </tr>`; }).join('')}
        </tbody>
      </table></div>` : ''}`;
}

function adminAct(reqId, status) {
  const r = DB.requests.find(x => x.id === reqId);
  if (!r) return;
  r.status = status;
  const t = tById(r.toolId);
  if (status === 'approved') {
    r.pin = genPin();
    if (r.type === 'borrow_warehouse') { t.holder = r.to; t.status = 'checked_out'; t.since = today(); }
    notify(r.to, `Your request for ${t.name} was approved.`, 'info');
  } else {
    notify(r.to, `Your request for ${t.name} was denied.`, 'info');
  }
  render();
}

/* Overdue */
function aOverdue() {
  const od = DB.tools.filter(t => isOverdue(t));
  if (!od.length) return '<div class="strip strip-ok">No overdue tools. All good!</div>';
  return `
    <div class="strip strip-err">These tools have passed their due-back date. Holders have been notified. Escalate to dispute if not returned within 48 hours.</div>
    <div class="tw"><table>
      <thead><tr>
        <th style="width:26%">Tool</th><th style="width:16%">Value</th>
        <th style="width:20%">Holder</th><th style="width:18%">Owner</th><th style="width:20%">Due back</th>
      </tr></thead>
      <tbody>
        ${od.map(t => `<tr>
          <td class="bold">${t.name}</td>
          <td class="val-o">${fmt(t.value)}</td>
          <td><span class="av av-a" style="font-size:9px">${initials(t.holder)}</span> ${ufirst(t.holder)}</td>
          <td>${t.owner ? `<span class="av" style="font-size:9px">${initials(t.owner)}</span> ${ufirst(t.owner)}` : 'Company'}</td>
          <td style="color:#A32D2D;font-weight:500">${t.dueBack} <span class="overdue-flag">Overdue</span></td>
        </tr>`).join('')}
      </tbody>
    </table></div>`;
}

/* ══════════════════════════════════════════════════════════════
   WORKER VIEWS
══════════════════════════════════════════════════════════════ */
function renderWorker() {
  const viewMap = { 'w-mytools': wMyTools, 'w-handover': wHandover, 'w-borrow': wBorrow,
                    'w-warehouse': wWarehouse, 'w-reqs': wReqs, 'w-notifs': wNotifs, 'w-jobsite': wJobSite };
  const titles  = { 'w-mytools':'My tools','w-handover':'Handover / return','w-borrow':'Borrow from colleague',
                    'w-warehouse':'Request from warehouse','w-reqs':'My requests','w-notifs':'Notifications','w-jobsite':'My job site' };
  const uc = unreadCount(currentUser.id);
  const alerts = uc > 0 && currentView !== 'w-notifs'
    ? `<span style="background:var(--color-red-bg);color:var(--color-red);font-size:11px;padding:3px 9px;border-radius:99px;cursor:pointer" onclick="go('w-notifs')">${uc} new</span>`
    : '';
  return shell(workerSb(), titles[currentView] || 'My tools', (viewMap[currentView] || wMyTools)(), alerts);
}

/* My tools */
function wMyTools() {
  const u        = currentUser;
  const owned    = DB.tools.filter(t => t.owner === u.id && t.holder === u.id);
  const lentOut  = DB.tools.filter(t => t.owner === u.id && t.holder !== u.id && t.status === 'lent');
  const borrowing= DB.tools.filter(t => t.holder === u.id && t.owner && t.owner !== u.id);
  const ownVal   = owned.reduce((s, t) => s + t.value, 0);
  const lentVal  = lentOut.reduce((s, t) => s + t.value, 0);
  const borVal   = borrowing.reduce((s, t) => s + t.value, 0);
  const overdue  = lentOut.filter(t => isOverdue(t));

  return `
    <div class="metrics metrics-3">
      <div class="mc"><div class="mc-label">My tools (with me)</div><div class="mc-val">${owned.length}</div><div class="chip-g" style="display:inline-block;margin-top:4px">${fmt(ownVal)}</div></div>
      <div class="mc"><div class="mc-label">Lent to others</div><div class="mc-val val-o">${lentOut.length}</div><div class="chip-o" style="display:inline-block;margin-top:4px">${fmt(lentVal)} at risk</div></div>
      <div class="mc"><div class="mc-label">I'm borrowing</div><div class="mc-val val-b">${borrowing.length}</div><div class="chip-b" style="display:inline-block;margin-top:4px">${fmt(borVal)} liability</div></div>
    </div>
    ${overdue.length  ? `<div class="strip strip-err">You have ${overdue.length} overdue lent tool(s). Request them back immediately.</div>` : ''}
    ${lentVal  > 0    ? `<div class="strip strip-warn">You have ${fmt(lentVal)} of your tools with other workers. You remain responsible if lost or damaged.</div>` : ''}
    ${borVal   > 0    ? `<div class="strip strip-info">You are holding ${fmt(borVal)} worth of others' tools. Return on time to avoid liability.</div>` : ''}

    ${owned.length ? `
      <div class="sdiv">My tools — in my possession</div>
      ${owned.map(t => `
        <div class="card" style="display:flex;align-items:center;gap:10px">
          <div style="flex:1">
            <div class="bold" style="font-size:13px">${t.name}</div>
            <div class="small muted">${t.cat} · ${t.barcode} · ${condBdg(t.condition)}</div>
          </div>
          <span class="val-g">${fmt(t.value)}</span>
        </div>`).join('')}` : ''}

    ${lentOut.length ? `
      <div class="sdiv">My tools — lent to colleagues</div>
      ${lentOut.map(t => `
        <div class="card">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:5px">
            <span class="bold" style="font-size:13px">${t.name}${isOverdue(t) ? '<span class="overdue-flag">Overdue</span>' : ''}</span>
            <span class="val-o">${fmt(t.value)}</span>
          </div>
          <div class="small muted" style="margin-bottom:8px">With ${uname(t.holder)} since ${t.since} · due ${t.dueBack || 'not set'}</div>
          <button class="btn btn-amber" style="font-size:11px;padding:4px 10px" onclick="recallTool('${t.id}')">Request back (48hr notice)</button>
        </div>`).join('')}` : ''}

    ${borrowing.length ? `
      <div class="sdiv">Borrowed — my liability to return</div>
      ${borrowing.map(t => `
        <div class="card">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
            <span class="bold" style="font-size:13px">${t.name}</span>
            <span class="val-b">${fmt(t.value)}</span>
          </div>
          <div class="small muted" style="margin-bottom:8px">Owned by ${uname(t.owner)} · ${condBdg(t.condition)} at checkout · due ${t.dueBack || 'not set'}</div>
          <button class="btn" style="font-size:11px;padding:4px 10px" onclick="startReturn('${t.id}')">Return this tool</button>
        </div>`).join('')}` : ''}

    ${!owned.length && !lentOut.length && !borrowing.length ? `
      <div style="text-align:center;padding:30px 0;color:var(--color-text-secondary);font-size:13px">
        No tools on your profile yet.
        <br><button class="btn btn-primary" style="margin-top:10px" onclick="go('w-warehouse')">Request from warehouse</button>
      </div>` : ''}`;
}

/* Handover / return — PIN flow */
function wHandover() {
  const hs = handoverState;
  const steps = ['Select tool','Condition & note','Generate PIN','Recipient enters PIN','Complete'];
  const stepBar = steps.map((s, i) => `
    <div class="step step-${i < hs.step ? 'done' : i === hs.step ? 'active' : 'idle'}">
      <div class="step-num">${i < hs.step ? '✓' : i + 1}</div>
      <div class="step-label">${s}</div>
    </div>`).join('');

  const u = currentUser;
  const approvedHandovers = DB.requests.filter(r => r.status === 'approved' && r.pin && !r.pinUsed && (r.from === u.id || r.to === u.id));
  const myLentOut = DB.tools.filter(t => t.owner === u.id && t.holder !== u.id && t.status === 'lent');

  let body = '';

  if (hs.step === 0) {
    body = `
      <div class="strip strip-info">Both parties must be physically present. The PIN proves the recipient accepted the tool in person — one-time use only.</div>
      ${approvedHandovers.length ? `
        <div class="sdiv">Pending approved handovers — PIN ready</div>
        ${approvedHandovers.map(r => {
          const t = tById(r.toolId);
          return `<div class="card" style="display:flex;align-items:center;gap:10px">
            <div style="flex:1">
              <div class="bold" style="font-size:13px">${t.name}</div>
              <div class="small muted">${r.type === 'borrow_peer' ? `Lend to ${ufirst(r.to)}` : `Return to ${ufirst(r.from || t.owner)}`}</div>
            </div>
            <button class="btn btn-primary" style="font-size:11px" onclick="startHandover('${r.id}')">Start handover</button>
          </div>`;
        }).join('')}` : ''}
      <div class="sdiv">Return a borrowed tool</div>
      ${myLentOut.length ? myLentOut.map(t => `
        <div class="card" style="display:flex;align-items:center;gap:10px">
          <div style="flex:1">
            <div class="bold" style="font-size:13px">${t.name}</div>
            <div class="small muted">Return to ${ufirst(t.owner)}</div>
          </div>
          <button class="btn" style="font-size:11px" onclick="startReturnHandover('${t.id}')">Return</button>
        </div>`).join('')
      : '<div class="small muted">No tools to return right now.</div>'}`;

  } else if (hs.step === 1) {
    const req = DB.requests.find(r => r.id === hs.reqId);
    const t   = tById(req ? req.toolId : hs.toolId);
    body = `
      <div class="card" style="margin-bottom:14px">
        <div class="bold" style="font-size:13px;margin-bottom:8px">${t.name}</div>
        <div class="small muted" style="margin-bottom:12px">Current condition on record: ${condBdg(t.condition)}</div>
        <div class="bold small" style="margin-bottom:8px">Condition at handover</div>
        <div style="display:flex;gap:8px;margin-bottom:12px">
          ${['Good','Fair','Damaged'].map(c => `<button class="cond-btn cond-${c.toLowerCase()} ${hs.condition === c ? 'sel' : ''}" onclick="setCondition('${c}')">${c}</button>`).join('')}
        </div>
        <div class="bold small" style="margin-bottom:6px">Comment (optional)</div>
        <textarea class="fi-full" id="cmt-inp" rows="2" placeholder="e.g. small scratch on handle, fully functional…" style="resize:none">${hs.comment}</textarea>
        <div style="margin-top:12px">
          ${!hs.condition
            ? '<div class="strip strip-warn" style="margin:0">Please select a condition to continue.</div>'
            : '<button class="btn btn-primary" style="width:100%;padding:8px" onclick="generatePin()">Generate transfer PIN →</button>'}
        </div>
      </div>`;

  } else if (hs.step === 2) {
    const req = DB.requests.find(r => r.id === hs.reqId);
    const t   = tById(req ? req.toolId : hs.toolId);
    body = `
      <div class="pin-box">
        <div class="bold" style="font-size:13px">Transfer PIN for ${t.name}</div>
        <div class="small muted" style="margin:6px 0">Show this to the other worker. They must enter it to confirm receipt.</div>
        <div class="pin-display">${hs.pin}</div>
        <div class="small muted">One-time use · expires on entry</div>
      </div>
      <button class="btn btn-primary" style="width:100%;padding:8px" onclick="handoverState.step=3;render()">Other worker is ready to enter PIN →</button>`;

  } else if (hs.step === 3) {
    const req = DB.requests.find(r => r.id === hs.reqId);
    const t   = tById(req ? req.toolId : hs.toolId);
    body = `
      <div style="text-align:center;padding:10px 0 16px">
        <div class="bold" style="font-size:13px;margin-bottom:4px">Enter the 4-digit PIN</div>
        <div class="small muted" style="margin-bottom:14px">The worker handing over ${t.name} should show you their PIN. Enter it here to confirm receipt.</div>
        <input class="pin-input" id="pin-entry" maxlength="4" placeholder="----" type="number" oninput="this.value=this.value.slice(0,4)"/>
        ${hs.pinErr ? `<div class="strip strip-err" style="margin-top:10px;text-align:left">${hs.pinErr}</div>` : ''}
        <button class="btn btn-primary" style="margin-top:14px;padding:8px 28px" onclick="confirmPin()">Confirm handover</button>
      </div>`;

  } else if (hs.step === 4) {
    body = `
      <div style="text-align:center;padding:24px 0">
        <div style="width:52px;height:52px;border-radius:50%;background:var(--color-green-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 14px;font-size:24px;color:var(--color-green);">✓</div>
        <div class="bold" style="font-size:15px;margin-bottom:6px">Handover complete</div>
        <div class="muted small" style="margin-bottom:6px">PIN verified. Audit record created. Condition logged.</div>
        <div class="small" style="color:var(--color-text-tertiary);margin-bottom:20px">Both parties are on record for this transfer.</div>
        <button class="btn btn-primary" onclick="go('w-mytools')">Back to my tools</button>
      </div>`;
  }

  return `<div class="step-bar">${stepBar}</div>${body}`;
}

function startHandover(reqId) {
  handoverState = { step: 1, reqId, toolId: null, pin: '', condition: '', comment: '', pinErr: '' };
  render();
}

function startReturnHandover(toolId) {
  handoverState = { step: 1, reqId: null, toolId, pin: '', condition: '', comment: '', pinErr: '' };
  render();
}

function startReturn(toolId) {
  handoverState = { step: 1, reqId: null, toolId, pin: '', condition: '', comment: '', pinErr: '' };
  currentView   = 'w-handover';
  render();
}

function setCondition(c) {
  const cmt = ($('cmt-inp') || {}).value || '';
  handoverState.condition = c;
  handoverState.comment   = cmt;
  render();
}

function generatePin() {
  const cmt = ($('cmt-inp') || {}).value || '';
  handoverState.comment = cmt;
  handoverState.pin     = genPin();
  handoverState.step    = 2;
  render();
}

function confirmPin() {
  const entered = ($('pin-entry') || {}).value || '';
  if (entered !== handoverState.pin) {
    handoverState.pinErr = 'Incorrect PIN. Ask the other worker to show their PIN again.';
    render();
    return;
  }
  const req    = DB.requests.find(r => r.id === handoverState.reqId);
  const toolId = req ? req.toolId : handoverState.toolId;
  const t      = tById(toolId);
  const isReturn = !req;

  if (req) req.pinUsed = req.status = 'completed';

  if (!isReturn && req) {
    t.holder    = req.to;
    t.status    = 'lent';
    t.since     = today();
    t.dueBack   = 'May 5';
    t.condition = handoverState.condition;
    DB.auditLog.unshift({ id: 'A' + Date.now(), toolId, action: 'lent', from: currentUser.id, to: req.to, date: today(), conditionOut: handoverState.condition, commentOut: handoverState.comment, conditionIn: null, commentIn: '', pin: handoverState.pin, pinConfirmed: true });
  } else {
    const prevHolder = t.holder;
    t.holder    = t.owner;
    t.status    = 'with_owner';
    t.since     = today();
    t.dueBack   = null;
    t.condition = handoverState.condition;
    DB.auditLog.unshift({ id: 'A' + Date.now(), toolId, action: 'returned', from: prevHolder, to: t.owner, date: today(), conditionOut: t.condition, commentOut: '', conditionIn: handoverState.condition, commentIn: handoverState.comment, pin: handoverState.pin, pinConfirmed: true });
    notify(t.owner, `${currentUser.name} returned your ${t.name} — condition: ${handoverState.condition}`, 'info');
  }

  handoverState.step = 4;
  render();
}

/* Borrow from colleague */
function wBorrow() {
  const u = currentUser;
  const peers = DB.tools.filter(t => t.holder && t.holder !== u.id);
  const filtered = borrowSearch ? peers.filter(t => t.name.toLowerCase().includes(borrowSearch.toLowerCase()) || uname(t.holder).toLowerCase().includes(borrowSearch.toLowerCase())) : [];
  return `
    <div class="strip strip-info">Find a colleague's tool. Once approved, complete the transfer via Handover / return with a PIN.</div>
    <div style="margin-bottom:12px">
      <input class="fi" id="bsrch" placeholder="Search tool name or worker…" value="${borrowSearch}" oninput="borrowSearch=this.value;document.getElementById('blist').innerHTML=renderBorrowList()" style="width:100%"/>
    </div>
    <div id="blist">${renderBorrowList(filtered)}</div>`;
}

function renderBorrowList(list) {
  const u = currentUser;
  const peers = list || DB.tools.filter(t => t.holder && t.holder !== u.id).filter(t =>
    borrowSearch ? t.name.toLowerCase().includes(borrowSearch.toLowerCase()) || uname(t.holder).toLowerCase().includes(borrowSearch.toLowerCase()) : false
  );
  if (!borrowSearch) return '<div class="muted" style="text-align:center;padding:26px 0;font-size:13px">Start typing to find a tool</div>';
  if (!peers.length) return `<div class="muted" style="text-align:center;padding:18px 0;font-size:13px">No results for "${borrowSearch}"</div>`;
  return peers.map(t => `
    <div class="card">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
        <span class="bold" style="font-size:13px">${t.name}</span>${condBdg(t.condition)}
      </div>
      <div class="small muted" style="margin-bottom:6px">Held by ${uname(t.holder)} · Replacement value: <strong class="val-o">${fmt(t.value)}</strong></div>
      <div class="strip strip-warn" style="margin-bottom:8px">By requesting this tool you acknowledge liability for <strong>${fmt(t.value)}</strong> if it is lost or damaged.</div>
      <button class="btn btn-primary" style="font-size:11px;padding:4px 10px" onclick="sendBorrowReq('${t.id}','${t.holder}')">Request from ${ufirst(t.holder)}</button>
    </div>`).join('');
}

function sendBorrowReq(toolId, holderId) {
  const t  = tById(toolId);
  const id = 'RQ' + Date.now();
  DB.requests.push({ id, type: 'borrow_peer', toolId, from: holderId, to: currentUser.id, status: 'pending', pin: genPin(), pinUsed: false, note: '', date: today(), conditionOut: null, commentOut: '' });
  notify(holderId, `${currentUser.name} requested your ${t.name} (${fmt(t.value)}) — approve to generate transfer PIN`, 'req');
  alert(`Request sent to ${ufirst(holderId)}. Once approved, complete via Handover / return.`);
  go('w-reqs');
}

/* Request from warehouse */
function wWarehouse() {
  const avail = DB.tools.filter(t => t.status === 'warehouse');
  return `
    <div class="strip strip-info">Tools currently in the warehouse. Requests go to admin for approval. Once approved, collect and complete with a PIN handover.</div>
    ${avail.length ? avail.map(t => `
      <div class="card">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px">
          <span class="bold" style="font-size:13px">${t.name}</span>${condBdg(t.condition)}
        </div>
        <div class="small muted" style="margin-bottom:8px">${t.cat} · ${t.barcode} · Value: <strong class="val-g">${fmt(t.value)}</strong>
          ${t.owner ? ` · owned by ${uname(t.owner)}` : ' · Company tool'}
        </div>
        <button class="btn btn-primary" style="font-size:11px;padding:4px 10px" onclick="reqWarehouse('${t.id}')">Request this tool</button>
      </div>`).join('')
    : '<div class="muted" style="text-align:center;padding:20px 0;font-size:13px">No tools available in warehouse.</div>'}`;
}

function reqWarehouse(toolId) {
  const t  = tById(toolId);
  const id = 'RQ' + Date.now();
  DB.requests.push({ id, type: 'borrow_warehouse', toolId, from: null, to: currentUser.id, status: 'pending', pin: null, pinUsed: false, note: '', date: today(), conditionOut: null, commentOut: '' });
  alert(`Request submitted for ${t.name}. You'll be notified when approved.`);
  go('w-reqs');
}

/* My requests */
function wReqs() {
  const reqs = DB.requests.filter(r => r.to === currentUser.id);
  if (!reqs.length) return '<div class="muted" style="text-align:center;padding:26px 0;font-size:13px">No requests yet.</div>';
  return `
    <div class="tw"><table>
      <thead><tr>
        <th style="width:28%">Tool</th><th style="width:16%">Value</th>
        <th style="width:16%">Type</th><th style="width:14%">Date</th>
        <th style="width:14%">Status</th><th style="width:12%">PIN</th>
      </tr></thead>
      <tbody>
        ${reqs.map(r => { const t = tById(r.toolId); return `<tr>
          <td class="bold">${t.name}</td>
          <td class="val-g">${fmt(t.value)}</td>
          <td class="small muted">${r.type === 'borrow_warehouse' ? 'Warehouse' : 'Peer'}</td>
          <td class="muted">${r.date}</td>
          <td>${bdg(r.status)}</td>
          <td class="mono bold" style="color:var(--color-blue-text)">${r.status === 'approved' && r.pin && !r.pinUsed ? r.pin : '—'}</td>
        </tr>`; }).join('')}
      </tbody>
    </table></div>`;
}

/* Job site */
function wJobSite() {
  const j = myJob(currentUser.id);
  if (!j) return `
    <div style="text-align:center;padding:40px 0;color:var(--color-text-secondary);font-size:13px">
      You have not been assigned to a job site yet.<br>
      <span class="small">Contact your admin to be assigned.</span>
    </div>`;
  const jt          = jTpl(j.templateId);
  const isActive    = j.status === 'active';
  const toolsNeeded = jt.tools.map(tid => tById(tid)).filter(Boolean);
  const missing     = toolsNeeded.filter(t => t.holder !== currentUser.id);
  return `
    <div class="job-site-card">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:10px">
        <div>
          <div class="bold" style="font-size:15px">${jt.name}</div>
          <div class="small muted" style="margin-top:2px">${j.client || 'Client not set'}</div>
        </div>
        ${bdg(j.status)}
      </div>
      <div class="small muted" style="margin-bottom:4px">Site address</div>
      <div class="bold" style="font-size:13px;margin-bottom:10px;padding:8px 12px;background:var(--color-bg-secondary);border-radius:var(--radius-md)">${j.site}</div>
      <div class="small muted" style="margin-bottom:14px">
        Scheduled: ${j.startDate}${isActive ? ` · Started: ${j.startedAt}` : ''} · Est. duration: ${jt.duration}
      </div>
      ${isActive
        ? `<button class="btn btn-finish" onclick="finishJob('${j.id}')">Mark job complete</button>`
        : `<button class="btn btn-start" onclick="startJob('${j.id}')">Start job — I'm on site</button>`}
    </div>
    ${missing.length ? `<div class="strip strip-warn">You are missing ${missing.length} required tool(s). Request them before starting.</div>` : ''}
    <div class="sdiv">Required tools for this job</div>
    ${toolsNeeded.map(t => {
      const have = t.holder === currentUser.id;
      return `<div class="card" style="display:flex;align-items:center;gap:10px">
        <span class="dot ${have ? 'dot-g' : 'dot-r'}"></span>
        <div style="flex:1">
          <div class="bold" style="font-size:13px">${t.name}</div>
          <div class="small muted">${t.cat}</div>
        </div>
        ${have
          ? '<span class="badge badge-green" style="font-size:10px">I have it</span>'
          : '<span class="badge badge-red" style="font-size:10px">Not with me</span> <button class="btn btn-primary" style="font-size:10px;padding:3px 8px;margin-left:4px" onclick="go(\'w-warehouse\')">Request</button>'}
      </div>`;
    }).join('')}`;
}

function startJob(jId) {
  const j = DB.jobs.find(x => x.id === jId);
  if (!j) return;
  j.status    = 'active';
  j.startedAt = today();
  render();
}

function finishJob(jId) {
  const j = DB.jobs.find(x => x.id === jId);
  if (!j) return;
  j.status  = 'completed';
  j.endDate = today();
  const jt  = jTpl(j.templateId);
  notify(currentUser.id, `Job complete: ${jt.name}. Please return all job kit tools to the warehouse.`, 'info');
  alert('Job marked complete. Remember to return all tools from this job kit.');
  render();
}

/* Notifications */
function wNotifs() {
  const notifs = DB.notifications[currentUser.id] || [];
  notifs.forEach(n => n.unread = false);
  if (!notifs.length) return '<div class="muted" style="text-align:center;padding:26px 0;font-size:13px">No notifications.</div>';
  const typeClass = { req: 'notif-req', recall: 'notif-recall', job: 'notif-job', overdue: 'notif-recall', pin: 'notif-req' };
  return notifs.map(n => `
    <div class="notif-card ${typeClass[n.type] || ''}">
      <div class="bold" style="font-size:12px;margin-bottom:2px">${n.msg}</div>
      <div class="small muted">${n.date}</div>
    </div>`).join('');
}

function recallTool(toolId) {
  const t = tById(toolId);
  notify(t.holder, `${currentUser.name} is recalling their ${t.name} (${fmt(t.value)}) — please return within 48 hours`, 'recall');
  alert(`48-hour recall notice sent to ${ufirst(t.holder)}.`);
  render();
}

/* ══════════════════════════════════════════════════════════════
   INIT
══════════════════════════════════════════════════════════════ */
render();
