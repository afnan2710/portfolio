(() => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  root.classList.add('js');

  // boot sequence is shown once per session
  const booted = root.classList.contains('booted');
  if (!booted) { try { setTimeout(() => sessionStorage.setItem('booted', '1'), 2300); } catch (e) {} }
  const startDelay = booted || reduced ? 0 : 2000;

  // menu + "More" dropdown (touch friendly)
  const burger = $('.burger'), menu = $('#menu'), nav = $('#nav'), more = $('.more'), mb = $('.morebtn');
  if (burger) burger.addEventListener('click', () => {
    const o = menu.classList.toggle('open');
    burger.classList.toggle('open', o); burger.setAttribute('aria-expanded', o);
    document.body.style.overflow = o ? 'hidden' : '';
  });
  if (mb) {
    mb.addEventListener('click', (e) => { e.stopPropagation(); const o = more.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
    document.addEventListener('click', () => { more.classList.remove('open'); mb.setAttribute('aria-expanded', false); });
  }

  // scroll: progress bar, nav shrink, timeline drawing
  const bar = $('#progress'), tls = $$('.tl');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const max = root.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (nav) nav.classList.toggle('scrolled', scrollY > 20);
    tls.forEach((t) => {
      const r = t.getBoundingClientRect();
      t.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight * .75 - r.top) / r.height)));
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  const top = $('#top');
  if (top) top.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  // hero name: letter-by-letter entrance
  const h = $('.hero h1');
  if (h && !reduced) {
    const txt = h.textContent.trim(); h.setAttribute('aria-label', txt); h.textContent = '';
    let i = 0;
    txt.split(' ').forEach((w, wi, arr) => {
      const ws = document.createElement('span'); ws.className = 'w'; ws.setAttribute('aria-hidden', 'true');
      [...w].forEach((c) => { const s = document.createElement('span'); s.className = 'l'; s.textContent = c; s.style.setProperty('--i', i++); ws.append(s); });
      h.append(ws); if (wi < arr.length - 1) h.append(' ');
    });
  }

  // typing + erasing
  const t = $('#typed');
  if (t) {
    let ph = [];
    try { ph = JSON.parse(t.dataset.phrases || '[]'); } catch (e) {}
    const speed = +t.dataset.speed || 90, erase = +t.dataset.erase || 50, pause = +t.dataset.pause || 1400;
    if (!ph.length || reduced || t.dataset.on === 'false') t.textContent = ph[0] || '';
    else {
      let a = 0, j = 0, del = false;
      const tick = () => {
        const w = ph[a]; t.textContent = w.slice(0, j);
        let d = del ? erase : speed;
        if (!del && j === w.length) { del = true; d = pause; }
        else if (del && j === 0) { del = false; a = (a + 1) % ph.length; d = 300; }
        else j += del ? -1 : 1;
        setTimeout(tick, d);
      };
      setTimeout(tick, startDelay + 1200);
    }
  }

  // portrait rotation
  const p = $('#portrait');
  if (p) {
    const cfg = window.SITE_CONFIG || {};
    if (cfg.portraits && cfg.portraits.length) {
      const ph = p.querySelector('.ph'); if (ph) ph.remove();
      cfg.portraits.forEach((src, i) => { const im = new Image(); im.src = src; im.alt = p.dataset.name || ''; im.loading = i ? 'lazy' : 'eager'; if (!i) im.className = 'on'; p.append(im); });
      if (cfg.interval) p.dataset.interval = cfg.interval;
      if (cfg.autoRotate === false) p.dataset.auto = 'false';
    }
    const imgs = [...p.querySelectorAll('img')];
    if (imgs.length > 1 && p.dataset.auto !== 'false' && !reduced) {
      let k = 0, hover = false;
      p.addEventListener('mouseenter', () => hover = true); p.addEventListener('mouseleave', () => hover = false);
      setInterval(() => { if (hover || document.hidden) return; imgs[k].classList.remove('on'); k = (k + 1) % imgs.length; imgs[k].classList.add('on'); }, +p.dataset.interval || 1000);
    }
  }

  // binary rain background
  const rc = $('#rain');
  if (rc && !reduced) {
    const x = rc.getContext('2d'), fs = 18, G = '01{}<>/[]#$=+*';
    let W, H, cols, drops;
    const size = () => { W = rc.width = innerWidth; H = rc.height = innerHeight; cols = Math.ceil(W / fs); drops = Array.from({ length: cols }, () => Math.random() * -80); };
    size(); addEventListener('resize', size);
    const col = getComputedStyle(root).getPropertyValue('--primary').trim() || '#14e0a1';
    let last = 0;
    const frame = (ts) => {
      requestAnimationFrame(frame);
      if (document.hidden || ts - last < 55) return;
      last = ts;
      x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,.13)'; x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'source-over'; x.font = fs + 'px Oswald, sans-serif';
      for (let i = 0; i < cols; i++) {
        if (drops[i] < 0) { drops[i] += 1; continue; }
        x.fillStyle = Math.random() > .985 ? '#ff2d4d' : (Math.random() > .96 ? '#fff' : col);
        x.fillText(G[Math.random() * G.length | 0], i * fs, drops[i] * fs);
        if (drops[i] * fs > H && Math.random() > .975) drops[i] = Math.random() * -30;
        drops[i]++;
      }
    };
    requestAnimationFrame(frame);
  }

  // scroll reveal + "decrypt" headings (start after the boot screen)
  const GL = '01<>/{}[]#$%&*+=';
  const decode = (el) => {
    const s = el.dataset.t || el.textContent; el.dataset.t = s; el.setAttribute('aria-label', s);
    if (reduced) return;
    let f = 0; const N = 22;
    const id = setInterval(() => {
      f++; const done = Math.floor(s.length * f / N);
      el.textContent = [...s].map((c, i) => c === ' ' || i < done ? c : GL[Math.random() * GL.length | 0]).join('');
      if (f >= N) { clearInterval(id); el.textContent = s; }
    }, 34);
  };
  setTimeout(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); if (e.target.classList.contains('decode')) decode(e.target);
      io.unobserve(e.target);
    }), { threshold: .12 });
    $$('.reveal,.decode').forEach((el) => io.observe(el));
    // animated counters
    $$('.kpi b').forEach((b) => {
      const n = +b.dataset.n || 0; if (reduced) return; b.textContent = '0';
      const co = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return; co.disconnect();
        const t0 = performance.now();
        const step = (now) => { const k = Math.min(1, (now - t0) / 1400); b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      })); co.observe(b);
    });
  }, startDelay);

  // pointer effects
  if (fine && !reduced) {
    const g = $('#glow'), cur = $('#cur'), dot = $('#curdot');
    let mx = 0, my = 0, cx = 0, cy = 0;
    addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY; document.body.classList.add('cur-on');
      if (g) { g.style.setProperty('--gx', mx + 'px'); g.style.setProperty('--gy', my + 'px'); }
      if (dot) dot.style.transform = `translate(${mx}px,${my}px)`;
    }, { passive: true });
    (function loop() { cx += (mx - cx) * .18; cy += (my - cy) * .18; if (cur) cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
    document.addEventListener('mouseover', (e) => { if (cur) cur.classList.toggle('big', !!e.target.closest('a,button,.card,input,textarea')); });

    $$('.card').forEach((c) => {
      c.addEventListener('mousemove', (e) => {
        const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', px * 100 + '%'); c.style.setProperty('--my', py * 100 + '%');
        if (!c.classList.contains('form')) { c.style.setProperty('--ry', (px - .5) * 7 + 'deg'); c.style.setProperty('--rx', (.5 - py) * 7 + 'deg'); }
      });
      c.addEventListener('mouseleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
    $$('.btn,.cta').forEach((b) => {
      b.addEventListener('mousemove', (e) => { const r = b.getBoundingClientRect(); b.style.setProperty('--tx', (e.clientX - r.left - r.width / 2) * .15 + 'px'); b.style.setProperty('--ty', (e.clientY - r.top - r.height / 2) * .22 + 'px'); });
      b.addEventListener('mouseleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
    });
    const hero = $('.hero');
    if (hero && p) {
      hero.addEventListener('mousemove', (e) => { const r = hero.getBoundingClientRect(); p.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 14 + 'deg'); p.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 14 + 'deg'); });
      hero.addEventListener('mouseleave', () => { p.style.setProperty('--rx', '0deg'); p.style.setProperty('--ry', '0deg'); });
    }
  }

  // contact form (static site: opens the visitor's email app with the message filled in)
  const f = $('#cf');
  if (f) f.addEventListener('submit', (e) => {
    e.preventDefault();
    const out = $('#msg'), b = f.querySelector('button[type=submit]');
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const d = Object.fromEntries(new FormData(f));
    if (d.website) return; // honeypot
    b.disabled = true; out.textContent = 'Opening your email app…';
    const body = 'Name: ' + d.name + '\nEmail: ' + d.email + '\n\n' + d.message;
    location.href = 'mailto:' + f.dataset.to + '?subject=' + encodeURIComponent(d.subject || 'Message from portfolio') + '&body=' + encodeURIComponent(body);
    setTimeout(() => { out.textContent = 'If your email app did not open, write to ' + f.dataset.to; b.disabled = false; }, 1800);
  });
})();
