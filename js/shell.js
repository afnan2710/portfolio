(() => {
  const q = s => document.querySelector(s), body = document.body, desk = q('#desk');
  const house = 'M3 11l9-8 9 8v10H3z';
  const I = { welcome: [215, house], about: [205, 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-8 15-8 16 0'], projects: [38, 'M3 6h6l2 2h10v11H3z'], skills: [265, 'M8 7l-5 5 5 5M16 7l5 5-5 5'], education: [160, 'M2 9l10-5 10 5-10 5zM6 11v6c3 3 9 3 12 0v-6'], experience: [22, 'M3 8h18v12H3zM9 8V4h6v4'], publications: [190, 'M6 3h9l4 4v14H6zM9 12h7M9 16h7'], achievements: [45, 'M7 4h10v5a5 5 0 01-10 0zM12 14v6M8 20h8'], contact: [130, 'M3 6h18v12H3zM3 7l9 7 9-7'], terminal: [230, 'M4 6l6 6-6 6M13 18h7'], cv: [350, 'M6 3h9l4 4v14H6zM12 10v7M9 14l3 3 3-3'], renthub: [210, house], saferide: [5, 'M12 21s7-6 7-12a7 7 0 00-14 0c0 6 7 12 7 12zM12 9h.1'], legacy: [115, 'M5 19C4 8 11 4 20 4c0 10-5 16-15 15zM5 19l9-9'], rail: [280, 'M8 3L5 21M16 3l3 18M7 8h10M6 14h12'], fire: [15, 'M12 3c1 5 6 6 6 11a6 6 0 01-12 0c0-3 2-4 3-6 0 3 2 3 2 3s2-3 1-8z'] };
  const tile = k => `<i class="g g-${k}" style="--h:${I[k][0]}"><svg viewBox="0 0 24 24"><path d="${I[k][1]}"/></svg></i>`;
  for (const k in APPS) APPS[k][1] = tile(k);
  window.cvIcon = tile('cv');

  body.insertAdjacentHTML('beforeend', `<div id="lock" hidden><time></time><p></p><img class="avatar" src="assets/profile.jpg" alt="" onerror="this.hidden=true"><h1>Afnan Shahriar</h1><p>Software Developer | CSE Graduate</p><button></button></div>
<dialog id="cc" aria-label="Quick settings"><button data-cc="theme">Light / dark</button><button data-cc="wall">Change wallpaper</button><button data-cc="full">Full screen</button><button data-cc="lock">Lock screen</button></dialog>
<button id="home" aria-label="Go to home screen"></button>`);
  q('header>span').id = 'app';
  q('#theme').insertAdjacentHTML('beforebegin', '<button id="status" aria-label="Quick settings"><svg viewBox="0 0 24 24"><path d="M2 9q10-9 20 0M6 13q6-5 12 0M11 18h2"/></svg><span id="bat"></span> ⚙</button>');
  navigator.getBattery?.().then(b => { const f = () => q('#bat').textContent = Math.round(b.level * 100) + '%'; b.onlevelchange = f; f() });

  const lock = q('#lock'), behind = () => [q('header'), desk, q('#dock'), q('#wa'), q('#home')];
  function setLock(on) {
    lock.hidden = !on; behind().forEach(e => e.inert = on);
    try { sessionStorage.unlocked = on ? '' : 1 } catch (e) { }
    const btn = lock.querySelector('button');
    btn.textContent = innerWidth > 700 ? 'Click to unlock' : 'Swipe up or tap to unlock';
    if (on) btn.focus(); else (desk.querySelector('.win.active') || q('#menu')).focus();
  }
  let y; lock.onpointerdown = e => y = e.clientY;
  lock.onpointerup = e => { if (y - e.clientY > 40) setLock(false) };
  lock.querySelector('button').onclick = () => setLock(false);
  document.addEventListener('keydown', e => { if (!lock.hidden && e.key == 'Escape') e.stopPropagation() }, true);

  q('#status').onclick = () => q('#cc').showModal();
  q('#cc').addEventListener('click', e => {
    const a = e.target.dataset.cc; if (!a) return;
    q('#cc').close();
    if (a == 'theme') q('#theme').click();
    if (a == 'wall') window.nextWall();
    if (a == 'full') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
    if (a == 'lock') setLock(true);
  });
  q('#home').onclick = () => desk.querySelectorAll('.win:not([hidden]) [data-act=min]').forEach(b => b.click());
  new MutationObserver(() => {
    body.classList.toggle('inapp', !!desk.querySelector('.win:not([hidden])'));
    q('#app').textContent = desk.querySelector('.win.active:not([hidden])')?.getAttribute('aria-label') || 'Desktop';
  }).observe(desk, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden'] });

  const tick = () => { const d = new Date(); lock.querySelector('time').textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); lock.querySelector('p').textContent = d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' }) };
  tick(); setInterval(tick, 15000);
  addEventListener('DOMContentLoaded', () => {
    q('#icons').insertAdjacentHTML('afterbegin', '<button class="widget" data-open="welcome"><b>Afnan Shahriar</b><span>Software Developer | CSE Graduate</span></button>');
    let u; try { u = sessionStorage.unlocked } catch (e) { }
    if (!u) setLock(true);
  });
})();

(() => {
  const c = document.createElement('canvas'), x = c.getContext('2d'), btn = document.querySelector('[data-cc=wall]');
  c.id = 'code'; c.setAttribute('aria-hidden', 'true'); document.body.prepend(c);
  const names = ['Landscape', 'Code rain', 'Live editor', 'Sorting algorithm'];
  const src = `# shortest path
import heapq

def dijkstra(graph, start):
    dist = {start: 0}
    queue = [(0, start)]
    while queue:
        d, node = heapq.heappop(queue)
        if d > dist[node]:
            continue
        for nxt, cost in graph[node]:
            new = d + cost
            if new < dist.get(nxt, float("inf")):
                dist[nxt] = new
                heapq.heappush(queue, (new, nxt))
    return dist`;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let mode = 0, W, H, drops, bars, n, i, j;
  try { mode = +localStorage.wall || 0 } catch (e) { }
  function reset() {
    W = c.width = innerWidth; H = c.height = innerHeight; n = i = j = 0;
    drops = Array.from({ length: Math.ceil(W / 16) }, () => Math.random() * H / 16 | 0);
    bars = Array.from({ length: Math.min(60, W / 12 | 0) }, () => .1 + Math.random() * .9);
  }
  function draw() {
    if (!mode || document.hidden) return;
    const s = getComputedStyle(document.documentElement), a = s.getPropertyValue('--a'), b = s.getPropertyValue('--b');
    x.font = '14px "Google Sans Code",monospace';
    if (mode == 1) {
      x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#0003'; x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'source-over'; x.fillStyle = a;
      drops.forEach((d, k) => { x.fillText('01{}<>;=+/*'[Math.random() * 11 | 0], k * 16, d * 16); drops[k] = d * 16 > H && Math.random() > .95 ? 0 : d + 1 });
      return;
    }
    x.clearRect(0, 0, W, H);
    if (mode == 2) {
      const lines = src.slice(0, n).split('\n'), left = W > 700 ? W * .42 : 12;
      lines.forEach((l, k) => { x.fillStyle = b; x.fillText(k + 1, left, 90 + k * 22); x.fillStyle = a; x.fillText(l, left + 30, 90 + k * 22) });
      x.fillRect(left + 32 + x.measureText(lines[lines.length - 1]).width, 78 + (lines.length - 1) * 22, 8, 15);
      n = n > src.length + 60 ? 0 : n + 1;
    } else {
      for (let t = 0; t < 3; t++) {
        if (bars[j] > bars[j + 1]) [bars[j], bars[j + 1]] = [bars[j + 1], bars[j]];
        if (++j >= bars.length - 1 - i) { j = 0; if (++i >= bars.length - 1) { i = 0; bars.sort(() => Math.random() - .5) } }
      }
      const w = W / bars.length;
      bars.forEach((v, k) => { x.fillStyle = k == j ? b : a; x.fillRect(k * w + 2, H - v * H * .5, w - 4, v * H * .5) });
      x.fillText('bubbleSort(array)', W / 2 - 60, H * .45);
    }
  }
  function paint() { if (mode == 2) n = src.length; for (let k = 0; k < (mode == 1 ? 30 : 1); k++)draw() }
  function set(m) {
    mode = m % 4; try { localStorage.wall = mode } catch (e) { }
    c.hidden = !mode; document.body.classList.toggle('code', !!mode);
    btn.textContent = 'Wallpaper: ' + names[mode];
    reset(); if (still) paint();
  }
  window.nextWall = () => set(mode + 1);
  addEventListener('resize', () => { if (innerWidth != W) { reset(); if (still) paint() } });
  if (still) new MutationObserver(paint).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  else setInterval(draw, 70);
  set(mode);
})();
