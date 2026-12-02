// ---------- animated background: network with data packets ----------
(function () {
  const c = document.getElementById('bg'), x = c.getContext('2d');
  let W, H, nodes = [], packets = [];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size() {
    W = c.width = innerWidth; H = c.height = innerHeight;
    const n = Math.min(70, Math.floor(W * H / 22000));
    nodes = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3
    }));
  }
  function near(a) { return nodes.filter(b => b !== a && Math.hypot(a.x - b.x, a.y - b.y) < 150); }
  function spawn() {
    const a = nodes[Math.floor(Math.random() * nodes.length)]; if (!a) return;
    const nb = near(a); if (!nb.length) return;
    packets.push({ a, b: nb[Math.floor(Math.random() * nb.length)], t: 0, gold: Math.random() < .25 });
  }
  function draw() {
    x.clearRect(0, 0, W, H);
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    }
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
      if (d < 150) {
        x.strokeStyle = `rgba(34,211,238,${.14 * (1 - d / 150)})`;
        x.beginPath(); x.moveTo(nodes[i].x, nodes[i].y); x.lineTo(nodes[j].x, nodes[j].y); x.stroke();
      }
    }
    x.fillStyle = 'rgba(154,166,214,.5)';
    for (const n of nodes) { x.beginPath(); x.arc(n.x, n.y, 1.8, 0, 7); x.fill(); }
    packets = packets.filter(p => (p.t += .02) < 1);
    for (const p of packets) {
      const px = p.a.x + (p.b.x - p.a.x) * p.t, py = p.a.y + (p.b.y - p.a.y) * p.t;
      x.fillStyle = p.gold ? '#f5c451' : '#00e0a4';
      x.shadowColor = x.fillStyle; x.shadowBlur = 12;
      x.beginPath(); x.arc(px, py, 3, 0, 7); x.fill(); x.shadowBlur = 0;
    }
    if (Math.random() < .08) spawn();
    if (!still) requestAnimationFrame(draw);
  }
  size(); addEventListener('resize', size); draw();
})();

// ---------- typing roles ----------
(function () {
  const roles = ['Finacle Developer', 'Core Banking Engineer', 'Event-Driven Lending Solutions', 'Kafka + Avro Integrations'];
  const el = document.getElementById('typed'); let r = 0, i = 0, del = false;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = roles[0];
    return;
  }
  (function tick() {
    const w = roles[r];
    el.textContent = w.slice(0, i);
    if (!del && i === w.length) { del = true; return setTimeout(tick, 1400); }
    if (del && i === 0) { del = false; r = (r + 1) % roles.length; }
    i += del ? -1 : 1;
    setTimeout(tick, del ? 35 : 80);
  })();
})();

// ---------- loan lifecycle card ----------
(function () {
  const steps = [...document.querySelectorAll('#steps li')];
  const feed = document.getElementById('stream'); if (!steps.length) return;
  const msg = ['Loan facility created', 'Drawdown posted', 'Repayment schedule updated', 'Interest cycle closed'];
  let i = 0, n = 1000;
  function go() {
    steps.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('done', k < i); });
    const d = document.createElement('div'); d.className = 'toast';
    d.innerHTML = '<span>✓ ' + msg[i] + '</span><em>SAMPLE-' + (n++) + ' → Kafka</em>';
    feed.appendChild(d); while (feed.children.length > 2) feed.removeChild(feed.firstChild);
    i = (i + 1) % steps.length;
  }
  go();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(go, 2200);
})();

// ---------- city skyline ----------
(function () {
  const el = document.getElementById('skyline'); if (!el) return;
  let x = 0, svg = '', seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  while (x < 1400) {
    const w = 30 + rnd() * 50, hgt = 50 + rnd() * 130;
    svg += '<rect x="' + x + '" y="' + (200 - hgt) + '" width="' + w + '" height="' + hgt + '" fill="#0b1550"/>';
    for (let wy = 200 - hgt + 10; wy < 190; wy += 16) for (let wx = x + 6; wx < x + w - 8; wx += 12)
      if (rnd() < .45) svg += '<rect class="win' + (rnd() < .3 ? ' tw' : '') + '" x="' + wx + '" y="' + wy + '" width="5" height="7" fill="' + (rnd() < .3 ? '#f5c451' : '#22d3ee') + '" style="animation-delay:' + (rnd() * 4).toFixed(1) + 's"/>';
    x += w + 4;
  }
  el.innerHTML = '<svg viewBox="0 0 1400 200" preserveAspectRatio="xMidYMax slice">' + svg + '</svg>';
})();

// ---------- counters ----------
(function () {
  const els = document.querySelectorAll('[data-count]');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach(el => {
      const count = parseFloat(el.dataset.count);
      const decimals = (el.dataset.count.split('.')[1] || '').length;
      el.textContent = count.toFixed(decimals) + (el.dataset.suffix || '');
    });
    return;
  }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const el = e.target, to = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length;
    const suf = el.dataset.suffix || ''; let s = null;
    (function step(ts) {
      s = s || ts; const p = Math.min((ts - s) / 1400, 1);
      el.textContent = (to * (1 - Math.pow(1 - p, 3))).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }), { threshold: .5 });
  els.forEach(e => io.observe(e));
})();

// ---------- reveal + scrollspy + menu ----------
(function () {
  const rv = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('show')), { threshold: .12 });
  document.querySelectorAll('.rv').forEach(e => rv.observe(e));
  const links = [...document.querySelectorAll('nav ul a')];
  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  const sp = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section[id]').forEach(s => sp.observe(s));
  const ul = document.querySelector('#main-menu');
  const menuButton = document.querySelector('.burger');
  menuButton.addEventListener('click', () => {
    const isOpen = ul.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });
  anchorLinks.forEach(a => a.addEventListener('click', event => {
    const href = a.getAttribute('href');
    const target = href && document.getElementById(href.slice(1));
    if (target) {
      event.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 104;
      window.scrollTo({
        top,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      });
      if (window.location.hash !== href) history.pushState(null, '', href);
    }
    if (links.includes(a)) {
      ul.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
    }
  }));
})();

// ---------- reliable nav scrolling ----------
(function () {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1);
    const t = id ? document.getElementById(id) : null;
    if (id && !t) return;
    e.preventDefault();
    const y = t && id !== 'home' ? t.getBoundingClientRect().top + window.scrollY - 100 : 0;
    window.scrollTo({ top: Math.max(0, y), behavior: reduced ? 'auto' : 'smooth' });
    if (id) history.replaceState(null, '', '#' + id);
  }));
})();
