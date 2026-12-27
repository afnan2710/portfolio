const $ = s => document.querySelector(s), desk = $('#desk'), dock = $('#dock'), wins = {}, hist = [];
let z = 10, n = 0;
const DOCK = ['about', 'projects', 'skills', 'experience', 'terminal', 'contact'];
const icon = k => `<span class="ic" aria-hidden="true">${APPS[k][1]}</span>`;

function sync() {
  const keys = [...new Set([...DOCK, ...Object.keys(wins)])];
  dock.innerHTML = keys.map(k => `<button data-open="${k}" title="${APPS[k][0]}" aria-label="${APPS[k][0]}${wins[k]?.hidden ? ' (minimized)' : ''}" class="${wins[k] ? 'open' : ''} ${wins[k]?.hidden ? 'min' : ''}">${icon(k)}</button>`).join('');
}
function focusWin(w) {
  document.querySelectorAll('.win').forEach(x => x.classList.remove('active'));
  w.classList.add('active'); w.style.zIndex = ++z;
}
function topWin() { return Object.values(wins).filter(w => !w.hidden).sort((a, b) => b.style.zIndex - a.style.zIndex)[0] }
function openApp(k) {
  let w = wins[k];
  if (!w) {
    const [title] = APPS[k];
    w = wins[k] = document.createElement('section');
    w.className = 'win'; w.tabIndex = -1; w.setAttribute('aria-label', title);
    w.innerHTML = `<div class="title"><h2>${title}</h2><button class="mm" data-act="min" aria-label="Minimize">−</button><button class="mm" data-act="max" aria-label="Maximize or restore">□</button><button data-act="close" aria-label="Close">×</button></div><div class="body ${k == 'terminal' ? 'term' : ''}">${APPS[k][2]}</div>`;
    const width = Math.min(560, desk.clientWidth - 20), height = Math.min(480, desk.clientHeight - 20), off = (n++ % 6) * 28;
    Object.assign(w.style, { width: width + 'px', height: height + 'px', left: Math.max(0, Math.min(desk.clientWidth - width, (desk.clientWidth - width) / 2 + off)) + 'px', top: Math.max(0, Math.min(desk.clientHeight - height, 16 + off)) + 'px' });
    desk.append(w);
    w.addEventListener('pointerdown', () => focusWin(w));
    w.addEventListener('click', e => {
      const a = e.target.closest('[data-act]')?.dataset.act;
      if (a == 'close') close(k);
      if (a == 'min') { w.hidden = true; sync() }
      if (a == 'max') w.classList.toggle('max');
    });
    drag(w); if (k == 'terminal') terminal(w);
  }
  w.hidden = false; focusWin(w); sync(); w.focus({ preventScroll: true });
}
function close(k) { wins[k].remove(); delete wins[k]; document.body.classList.remove('typing'); sync(); const t = topWin(); if (t) { focusWin(t); t.focus() } else $('#menu').focus() }
function drag(w) {
  const bar = w.querySelector('.title');
  bar.onpointerdown = e => {
    if (e.target.closest('button') || innerWidth <= 700 || w.classList.contains('max')) return;
    const x = e.clientX - w.offsetLeft, y = e.clientY - w.offsetTop;
    bar.setPointerCapture(e.pointerId);
    bar.onpointermove = m => {
      w.style.left = Math.max(0, Math.min(desk.clientWidth - w.offsetWidth, m.clientX - x)) + 'px';
      w.style.top = Math.max(0, Math.min(desk.clientHeight - w.offsetHeight, m.clientY - y)) + 'px';
    };
    bar.onlostpointercapture = () => bar.onpointermove = null;
  };
}
function terminal(w) {
  const out = w.querySelector('.out'), form = w.querySelector('form'), input = form.querySelector('input');
  let i = hist.length;
  const print = t => { const p = document.createElement('p'); p.textContent = t; out.append(p); out.scrollTop = out.scrollHeight };
  const cmds = ['about', 'skills', 'projects', 'education', 'experience', 'achievements', 'publications', 'contact'];
  form.onsubmit = e => {
    e.preventDefault();
    const c = input.value.trim().toLowerCase(); input.value = ''; if (!c) return;
    hist.push(c); i = hist.length;
    if (c == 'clear') return out.replaceChildren();
    print('$ ' + c);
    if (c == 'help') print(['help', 'whoami', ...cmds, 'clear'].join('\n'));
    else if (c == 'whoami') print('Afnan Shahriar, software developer and CSE graduate.');
    else if (cmds.includes(c)) { print('Opening ' + c + '...'); input.blur(); openApp(c) }
    else print(`Command "${c}" not found. Type help to see the commands.`);
  };
  input.onkeydown = e => {
    if (e.key != 'ArrowUp' && e.key != 'ArrowDown') return;
    e.preventDefault();
    i = Math.max(0, Math.min(hist.length, i + (e.key == 'ArrowUp' ? -1 : 1))); input.value = hist[i] || '';
  };
  input.onfocus = () => document.body.classList.add('typing');
  input.onblur = () => setTimeout(() => document.body.classList.remove('typing'), 150);
}
const vh = () => document.documentElement.style.setProperty('--vh', (window.visualViewport?.height || innerHeight) + 'px');
window.visualViewport?.addEventListener('resize', vh); vh();

$('#icons').innerHTML = Object.keys(APPS).filter(k => !PROJECTS[k] && k != 'welcome').map(k => `<button data-open="${k}">${icon(k)}${APPS[k][0]}</button>`).join('') + `<button data-cv><span class="ic" aria-hidden="true">${window.cvIcon}</span>CV / Resume</button>`;

function search() {
  const q = $('#find').value.toLowerCase();
  $('#results').innerHTML = Object.keys(APPS).filter(k => APPS[k][0].toLowerCase().includes(q)).map(k => `<button data-open="${k}">${APPS[k][1]} ${APPS[k][0]}</button>`).join('') || '<p>No match. Try “projects”.</p>';
}
$('#find').oninput = search;
$('#menu').onclick = () => { $('#find').value = ''; search(); $('#launch').showModal() };
desk.oncontextmenu = e => { if (e.target == desk) { e.preventDefault(); $('#menu').click() } };
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]');
  if (o) { $('#launch').close(); openApp(o.dataset.open) }
  if (e.target.closest('[data-cv]')) window.open(CV, '_blank', 'noopener');
  if (e.target.closest('[data-more]')) $('#more').showModal();
  if (e.target.matches('dialog') || e.target.closest('.x')) e.target.closest('dialog').close();
});
document.addEventListener('keydown', e => {
  if (e.key == 'Escape' && !$('dialog[open]')) { const t = topWin(); if (t) close(Object.keys(wins).find(k => wins[k] == t)) }
});
$('#theme').onclick = () => {
  const d = document.documentElement.dataset, t = d.theme = d.theme == 'dark' ? 'light' : 'dark';
  try { localStorage.theme = t } catch (e) { }
};
const tick = () => $('#clock').textContent = new Date().toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
tick(); setInterval(tick, 15000); sync();

// Boot: once per session, skipped for reduced motion
let booted; try { booted = sessionStorage.booted } catch (e) { }
function start() {
  if (start.done) return; start.done = true; clearInterval(start.timer);
  $('#boot').hidden = true; try { sessionStorage.booted = 1 } catch (e) { }
  if (innerWidth > 700) openApp("welcome");
}
if (booted || matchMedia('(prefers-reduced-motion:reduce)').matches) start();
else {
  const msg = ['Initializing environment...', 'Loading interface components...', 'Preparing applications...', 'Starting desktop services...', "Welcome to Afnan's workspace."];
  let s = 0; $('#boot').hidden = false; $('#skip').onclick = start;
  start.timer = setInterval(() => { if (s == 5) return start(); $('#log').textContent = msg[s]; $('progress').value = ++s }, 420);
}
