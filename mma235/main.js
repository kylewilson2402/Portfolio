/* Kyle Wilson · MMA 235 portfolio */
(() => {
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C = { ink: [42, 32, 27], green: [31, 117, 86], gold: [243, 198, 75], faint: [222, 208, 178] };
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;

  /* ---------- nav ---------- */
  const nav = document.querySelector('.nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  /* ---------- hero dot field (brand dot matrix, reacts to the cursor) ---------- */
  function dotField(canvas) {
    const ctx = canvas.getContext('2d');
    const host = canvas.parentElement;
    let w, h, dpr, dots = [], mouse = { x: -9999, y: -9999 }, t0 = performance.now(), running = false;
    const GAP = 26;
    function build() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = host.clientWidth; h = host.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      const ox = (w % GAP) / 2 + GAP / 2, oy = (h % GAP) / 2 + GAP / 2;
      for (let y = oy; y < h; y += GAP) for (let x = ox; x < w; x += GAP)
        dots.push({ x, y, v: 0, gold: Math.random() < 0.18 });
      kick();
    }
    function frame(now) {
      ctx.clearRect(0, 0, w, h);
      const wave = reduce ? -1 : (now - t0) * 0.9; // intro ripple radius in px
      const cx = w * 0.72, cy = h * 0.5;
      let active = wave < Math.hypot(w, h) + 200;
      for (const d of dots) {
        const md = Math.hypot(d.x - mouse.x, d.y - mouse.y);
        let target = Math.max(0, 1 - md / 150);
        if (wave > 0) {
          const rd = Math.abs(Math.hypot(d.x - cx, d.y - cy) - wave);
          target = Math.max(target, Math.max(0, 1 - rd / 70) * 0.7);
        }
        d.v += (target - d.v) * 0.14;
        if (Math.abs(target - d.v) > 0.005) active = true;
        const r = 1.5 + d.v * 3.6;
        ctx.fillStyle = d.v < 0.02 ? mix(C.faint, C.faint, 0) : mix(C.faint, d.gold ? C.gold : C.green, Math.min(1, d.v * 1.6));
        ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.fill();
      }
      if (active) requestAnimationFrame(frame); else running = false;
    }
    function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }
    host.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; kick();
    });
    host.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; kick(); });
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 150); });
    build();
  }
  const heroCanvas = document.querySelector('.hero__dots');
  if (heroCanvas) dotField(heroCanvas);

  /* ---------- footer KW in dots (from the personal card back) ---------- */
  function kwMatrix(canvas) {
    const ctx = canvas.getContext('2d');
    const K = ['1...1', '1..1.', '1.1..', '11...', '1.1..', '1..1.', '1...1'];
    const W = ['1...1', '1...1', '1...1', '1.1.1', '1.1.1', '11.11', '1...1'];
    const COLS = 15, ROWS = 17;
    const on = new Map();
    K.forEach((row, y) => [...row].forEach((c, x) => c === '1' && on.set(`${x + 2},${y + 2}`, 'green')));
    W.forEach((row, y) => [...row].forEach((c, x) => c === '1' && on.set(`${x + 8},${y + 9}`, 'gold')));
    let w, h, dpr, gap, ox, oy, start = 0, mouse = { x: -9999, y: -9999 }, running = false, shown = false;
    const delay = new Map([...on.keys()].map((k) => [k, Math.random() * 900]));
    const vals = new Map();
    function size() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gap = Math.min(w / (COLS + 1), h / (ROWS + 1));
      ox = (w - gap * (COLS - 1)) / 2; oy = (h - gap * (ROWS - 1)) / 2;
      kick();
    }
    function frame(now) {
      ctx.clearRect(0, 0, w, h);
      let active = false;
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        const key = `${x},${y}`, px = ox + x * gap, py = oy + y * gap, kind = on.get(key);
        const near = Math.max(0, 1 - Math.hypot(px - mouse.x, py - mouse.y) / 120);
        let target = near * 0.6;
        if (kind && shown) target = Math.max(target, (reduce || now - start > delay.get(key)) ? 1 : 0);
        const v = vals.get(key) ?? 0, nv = v + (target - v) * 0.12;
        vals.set(key, nv);
        if (Math.abs(target - nv) > 0.004) active = true;
        const base = gap * 0.11, r = base + nv * gap * (kind ? 0.2 : 0.1);
        const col = kind ? (kind === 'green' ? C.green : C.gold) : C.gold;
        ctx.fillStyle = mix([70, 58, 50], col, Math.min(1, nv));
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
      if (shown && now - start < 1200) active = true;
      if (active) requestAnimationFrame(frame); else running = false;
    }
    function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }
    new IntersectionObserver(([e], obs) => {
      if (e.isIntersecting) { shown = true; start = performance.now(); kick(); obs.disconnect(); }
    }, { threshold: 0.3 }).observe(canvas);
    const host = canvas.parentElement;
    host.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; kick();
    });
    host.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; kick(); });
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 150); });
    size();
  }
  const kw = document.querySelector('.about__kw');
  if (kw) kwMatrix(kw);

  /* ---------- contents: floating preview ---------- */
  const peek = document.querySelector('.peek');
  if (peek && matchMedia('(hover: hover)').matches) {
    let px = 0, py = 0, tx = 0, ty = 0, raf;
    const loop = () => { px += (tx - px) * 0.18; py += (ty - py) * 0.18; peek.style.left = px + 'px'; peek.style.top = py + 'px'; raf = requestAnimationFrame(loop); };
    document.querySelectorAll('.index__list a').forEach((a) => {
      new Image().src = a.dataset.preview;
      a.addEventListener('mouseenter', (e) => {
        peek.src = a.dataset.preview; tx = px = e.clientX + 170; ty = py = e.clientY;
        peek.classList.add('on'); cancelAnimationFrame(raf); loop();
      });
      a.addEventListener('mousemove', (e) => { tx = e.clientX + 170; ty = e.clientY; });
      a.addEventListener('mouseleave', () => { peek.classList.remove('on'); cancelAnimationFrame(raf); });
    });
  }

  /* ---------- book strip: drag, arrows, progress ---------- */
  const strip = document.querySelector('.strip');
  if (strip) {
    const bar = document.querySelector('.strip__bar span');
    const update = () => {
      const max = strip.scrollWidth - strip.clientWidth;
      const vis = strip.clientWidth / strip.scrollWidth;
      bar.style.width = vis * 100 + '%';
      bar.style.transform = `translateX(${max ? (strip.scrollLeft / max) * ((1 - vis) / vis) * 100 : 0}%)`;
    };
    strip.addEventListener('scroll', update, { passive: true }); addEventListener('resize', update); update();
    document.querySelectorAll('.strip__ctrl .arrow').forEach((b) =>
      b.addEventListener('click', () => strip.scrollBy({ left: +b.dataset.dir * strip.clientWidth * 0.8, behavior: 'smooth' })));
    strip.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); strip.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * 360, behavior: 'smooth' }); }
    });
    let down = false, sx = 0, sl = 0, moved = false;
    strip.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = strip.scrollLeft; });
    addEventListener('pointermove', (e) => {
      if (!down) return; const dx = e.clientX - sx;
      if (Math.abs(dx) > 5) { moved = true; strip.classList.add('dragging'); }
      strip.scrollLeft = sl - dx;
    });
    addEventListener('pointerup', () => { if (!down) return; down = false; setTimeout(() => strip.classList.remove('dragging'), 0); });
    strip.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  }

  /* ---------- lightbox (grouped by project) ---------- */
  const lb = document.querySelector('.lightbox');
  const lbImg = lb.querySelector('img'), lbCap = lb.querySelector('figcaption');
  let group = [], idx = 0, lastFocus = null;
  const show = (i) => {
    idx = (i + group.length) % group.length;
    const img = group[idx];
    lbImg.src = img.dataset.full || img.src; lbImg.alt = img.alt;
    const title = img.closest('section')?.querySelector('h2')?.textContent || '';
    lbCap.textContent = `${title}  ·  ${idx + 1} / ${group.length}`;
    const multi = group.length > 1;
    lb.querySelectorAll('.lightbox__nav').forEach((b) => (b.style.visibility = multi ? 'visible' : 'hidden'));
  };
  const open = (img) => {
    group = [...img.closest('section, footer').querySelectorAll('img[data-full]')];
    lastFocus = document.activeElement;
    show(group.indexOf(img)); lb.hidden = false; document.body.style.overflow = 'hidden';
    lb.querySelector('.lightbox__close').focus();
  };
  const close = () => { lb.hidden = true; document.body.style.overflow = ''; lastFocus?.focus(); };
  document.querySelectorAll('img[data-full]').forEach((img) => {
    img.tabIndex = 0; img.setAttribute('role', 'button');
    img.addEventListener('click', () => open(img));
    img.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); } });
  });
  lb.querySelector('.lightbox__close').addEventListener('click', close);
  lb.querySelector('.lightbox__prev').addEventListener('click', () => show(idx - 1));
  lb.querySelector('.lightbox__next').addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target.tagName === 'FIGURE') close(); });
  addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(idx + 1);
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'Tab') { // keep focus inside
      const f = [...lb.querySelectorAll('button')].filter((b) => b.style.visibility !== 'hidden');
      const i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  let tsx = 0;
  lb.addEventListener('touchstart', (e) => (tsx = e.touches[0].clientX), { passive: true });
  lb.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - tsx; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); });
})();
