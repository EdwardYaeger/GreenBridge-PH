/* =========================================================
   GreenBridge PH · main.js
   Vanilla JS: loader, reveals, hero canvas, targets explorer,
   tabs, budget chart, impact calculator, Gantt chart.
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutExpo = t => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const peso = n => '₱' + Math.round(n).toLocaleString('en-PH');
  const fmt = (n, d = 0) => Number(n).toLocaleString('en-PH', { minimumFractionDigits: d, maximumFractionDigits: d });

  /* ---------------- Loader ---------------- */
  function runLoader(onDone) {
    const loader = $('#loader');
    const countEl = $('#loaderCount');
    const bar = $('#loaderBar');
    if (reduceMotion) { loader.classList.add('is-done'); onDone(); return; }
    const minTime = 1700, maxTime = 4500;
    const start = performance.now();
    let loaded = document.readyState === 'complete';
    window.addEventListener('load', () => { loaded = true; });
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    let fonts = false; fontsReady.then(() => { fonts = true; });

    let shown = 0;
    (function tick(now) {
      const elapsed = now - start;
      const ready = (loaded && fonts && elapsed > minTime) || elapsed > maxTime;
      const target = ready ? 100 : Math.min(92, (elapsed / minTime) * 92);
      shown = lerp(shown, target, ready ? 0.18 : 0.08);
      const v = Math.min(100, Math.round(shown));
      countEl.textContent = v;
      bar.style.width = v + '%';
      if (ready && v >= 99) {
        countEl.textContent = 100; bar.style.width = '100%';
        setTimeout(() => { loader.classList.add('is-done'); onDone(); }, 250);
        return;
      }
      requestAnimationFrame(tick);
    })(start);
  }

  /* ---------------- Split text ---------------- */
  function splitText() {
    $$('[data-split]').forEach(el => {
      const words = el.textContent.trim().split(/\s+/);
      el.innerHTML = words.map((w, i) => `<span class="split-word"><span style="--i:${i}">${w}</span></span>`).join(' ');
    });
  }

  /* ---------------- Reveal on scroll ---------------- */
  function initReveal() {
    $$('[data-reveal-stagger]').forEach(g => Array.from(g.children).forEach((c, i) => c.style.setProperty('--i', i)));
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        if (e.target.matches('[data-split]')) e.target.classList.add('is-in');
        $$('[data-count]', e.target).forEach(countUp);
        if (e.target.matches('[data-count]')) countUp(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal], [data-reveal-stagger], [data-split]').forEach(el => io.observe(el));
  }

  /* ---------------- Counters ---------------- */
  function countUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const to = parseFloat(el.dataset.count);
    const d = parseInt(el.dataset.decimals || '0', 10);
    if (reduceMotion) { el.textContent = to.toFixed(d); return; }
    const dur = 1800, t0 = performance.now();
    (function step(now) {
      const p = clamp((now - t0) / dur, 0, 1);
      el.textContent = (to * easeOutExpo(p)).toFixed(d);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------------- Nav + progress ---------------- */
  function initNav() {
    const nav = $('#nav');
    const progress = $('#progress');
    const toggle = $('#navToggle');
    let lastY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      nav.classList.toggle('is-scrolled', y > 30);
      if (!nav.classList.contains('is-open')) {
        nav.classList.toggle('is-hidden', y > lastY && y > 500);
      }
      lastY = y;
      updateVision();
      parallaxHero(y);
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
    onScroll();

    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open);
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    $$('#navLinks a').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }));

    // active link
    const links = new Map($$('#navLinks a').map(a => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting && links.has(e.target.id)) {
          links.forEach(l => l.classList.remove('is-active'));
          links.get(e.target.id).classList.add('is-active');
        }
        if (e.target.id === 'calculator') $('#navCta').classList.toggle('is-active', e.isIntersecting);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => io.observe(s));
  }

  /* ---------------- Cursor, magnetic, spotlight ---------------- */
  function initPointer() {
    if (!finePointer) return;
    const cursor = $('#cursor');
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    window.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; cursor.classList.add('is-on'); }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
    (function loop() {
      cx = lerp(cx, x, 0.2); cy = lerp(cy, y, 0.2);
      cursor.style.transform = `translate(${cx}px, ${cy}px)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener('pointerover', e => {
      if (e.target.closest('a, button, input, .tcard, .g-bar, .donut__seg')) cursor.classList.add('is-hover');
    });
    document.addEventListener('pointerout', e => {
      if (e.target.closest('a, button, input, .tcard, .g-bar, .donut__seg')) cursor.classList.remove('is-hover');
    });

    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.25;
        const dy = (e.clientY - r.top - r.height / 2) * 0.35;
        if (el.classList.contains('btn')) { el.style.setProperty('--mx', dx + 'px'); el.style.setProperty('--my', dy + 'px'); }
        else el.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--mx', '0px'); el.style.setProperty('--my', '0px'); el.style.transform = '';
      });
    });

    document.addEventListener('pointermove', e => {
      const s = e.target.closest('.spot');
      if (!s) return;
      const r = s.getBoundingClientRect();
      s.style.setProperty('--sx', (e.clientX - r.left) + 'px');
      s.style.setProperty('--sy', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---------------- Hero canvas: the bridge ---------------- */
  let parallaxHero = () => {};
  function initHeroCanvas() {
    const canvas = $('#bridgeCanvas');
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, DPR = 1;
    let A, B, deckY, arcTop;
    let providers = [], communities = [], stars = [], particles = [];
    let mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let running = true, lastSpawn = 0;
    const SKY = [91, 182, 255], GREEN = [62, 228, 160];

    function layout() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * DPR; canvas.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const mobile = W < 880;
      deckY = H * (mobile ? 0.92 : 0.9);
      arcTop = H * (mobile ? 0.7 : 0.4);
      A = { x: W * (mobile ? 0.1 : 0.06), y: deckY };
      B = { x: W * (mobile ? 0.9 : 0.92), y: deckY };
      const R = Math.min(W, H) * (mobile ? 0.12 : 0.1);
      const mk = (c, n, color) => Array.from({ length: n }, () => {
        const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * R;
        return { bx: c.x + Math.cos(a) * d, by: c.y - Math.abs(Math.sin(a) * d) * 0.9 - 6, r: 1.4 + Math.random() * 2.4, ph: Math.random() * 6.28, glow: 0, color };
      });
      providers = mk(A, mobile ? 14 : 22, SKY).map(n => ({ ...n, glow: 0.8 }));
      communities = mk(B, mobile ? 14 : 22, GREEN).map(n => ({ ...n, glow: 0.05 }));
      stars = Array.from({ length: Math.round((W * H) / 9000) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.1 + 0.2, a: Math.random() * 0.5 + 0.1, s: Math.random() * 0.15 + 0.03 }));
    }

    // cubic bezier helpers for the main cable (arc) and deck
    const arcPt = (t, lift = 0) => {
      const p0 = A, p3 = B;
      const p1 = { x: lerp(A.x, B.x, 0.25), y: arcTop - lift };
      const p2 = { x: lerp(A.x, B.x, 0.75), y: arcTop - lift };
      const u = 1 - t;
      return {
        x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
        y: u * u * u * p0.y + 3 * u * u * t * (p1.y - (deckY - arcTop) * 0.33) + 3 * u * t * t * (p2.y - (deckY - arcTop) * 0.33) + t * t * t * p3.y
      };
    };
    const deckPt = t => ({ x: lerp(A.x, B.x, t), y: deckY + Math.sin(t * Math.PI) * -6 });
    const paths = [t => arcPt(t), t => arcPt(t, 26), deckPt];

    function spawn() {
      const path = Math.random() < 0.55 ? 0 : Math.random() < 0.5 ? 1 : 2;
      particles.push({ t: 0, v: 0.0022 + Math.random() * 0.0035, path, size: 1.2 + Math.random() * 1.8 });
    }

    const mix = (a, b, t) => `${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))}`;

    function drawCurve(fn, alpha, width, dash) {
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) { const p = fn(i / 80); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
      const g = ctx.createLinearGradient(A.x, 0, B.x, 0);
      g.addColorStop(0, `rgba(${SKY},${alpha})`); g.addColorStop(1, `rgba(${GREEN},${alpha})`);
      ctx.strokeStyle = g; ctx.lineWidth = width; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]);
    }

    function frame(now) {
      if (!running) return;
      mouse.x = lerp(mouse.x, mouse.tx, 0.05); mouse.y = lerp(mouse.y, mouse.ty, 0.05);
      ctx.clearRect(0, 0, W, H);

      // stars
      for (const s of stars) {
        s.x += s.s; if (s.x > W) s.x = 0;
        ctx.fillStyle = `rgba(200,230,240,${s.a * (0.6 + 0.4 * Math.sin(now / 1200 + s.x))})`;
        ctx.beginPath(); ctx.arc(s.x + mouse.x * 6, s.y + mouse.y * 6, s.r, 0, 6.283); ctx.fill();
      }

      ctx.save();
      ctx.translate(mouse.x * -14, mouse.y * -10);

      // suspenders
      ctx.strokeStyle = 'rgba(160,210,220,0.08)'; ctx.lineWidth = 1;
      for (let i = 1; i < 24; i++) {
        const t = i / 24, p = arcPt(t), d = deckPt(t);
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(d.x, d.y); ctx.stroke();
      }
      drawCurve(paths[1], 0.12, 1, [3, 6]);
      drawCurve(paths[0], 0.32, 1.6);
      drawCurve(paths[2], 0.22, 1.2);

      // particles
      ctx.globalCompositeOperation = 'lighter';
      if (now - lastSpawn > 90) { spawn(); lastSpawn = now; }
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.t += pt.v;
        if (pt.t >= 1) {
          const c = communities[(Math.random() * communities.length) | 0];
          c.glow = 1;
          particles.splice(i, 1); continue;
        }
        const fn = paths[pt.path];
        const p = fn(pt.t), q = fn(Math.max(0, pt.t - 0.035));
        const col = mix(SKY, GREEN, pt.t);
        const lg = ctx.createLinearGradient(q.x, q.y, p.x, p.y);
        lg.addColorStop(0, `rgba(${col},0)`); lg.addColorStop(1, `rgba(${col},0.9)`);
        ctx.strokeStyle = lg; ctx.lineWidth = pt.size; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(p.x, p.y); ctx.stroke();
        ctx.fillStyle = `rgba(${col},1)`;
        ctx.beginPath(); ctx.arc(p.x, p.y, pt.size * 0.9, 0, 6.283); ctx.fill();
      }

      // clusters
      const drawCluster = (nodes, center) => {
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const a = nodes[i], b = nodes[j];
            const dx = a.bx - b.bx, dy = a.by - b.by, d = Math.hypot(dx, dy);
            if (d < 60) {
              ctx.strokeStyle = `rgba(${a.color},${0.12 * (1 - d / 60) * (0.4 + Math.max(a.glow, b.glow))})`;
              ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.bx, a.by); ctx.lineTo(b.bx, b.by); ctx.stroke();
            }
          }
        }
        for (const n of nodes) {
          const wob = Math.sin(now / 900 + n.ph) * 2;
          const x = n.bx + wob, y = n.by + Math.cos(now / 1100 + n.ph) * 2;
          const glow = n === undefined ? 0 : n.glow;
          if (nodes === communities) n.glow = Math.max(0.12, n.glow * 0.985);
          const rg = ctx.createRadialGradient(x, y, 0, x, y, n.r * 7);
          rg.addColorStop(0, `rgba(${n.color},${0.5 * glow})`); rg.addColorStop(1, `rgba(${n.color},0)`);
          ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, n.r * 7, 0, 6.283); ctx.fill();
          ctx.fillStyle = `rgba(${n.color},${0.35 + 0.65 * glow})`;
          ctx.beginPath(); ctx.arc(x, y, n.r, 0, 6.283); ctx.fill();
        }
        // base glow
        const bg = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, 140);
        bg.addColorStop(0, `rgba(${nodes[0].color},0.10)`); bg.addColorStop(1, `rgba(${nodes[0].color},0)`);
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(center.x, center.y, 140, 0, 6.283); ctx.fill();
      };
      drawCluster(providers, A);
      drawCluster(communities, B);
      ctx.globalCompositeOperation = 'source-over';
      ctx.restore();

      requestAnimationFrame(frame);
    }

    layout();
    let rT; window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(layout, 150); });
    window.addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth - 0.5; mouse.ty = e.clientY / innerHeight - 0.5; }, { passive: true });

    if (reduceMotion) { // draw a single still frame
      for (let i = 0; i < 40; i++) particles.push({ t: Math.random(), v: 0, path: i % 3, size: 1.5 });
      communities.forEach(c => (c.glow = 0.6));
      running = true; requestAnimationFrame(t => { frame(t); running = false; });
      return;
    }

    const io = new IntersectionObserver(([e]) => {
      const vis = e.isIntersecting && !document.hidden;
      if (vis && !running) { running = true; requestAnimationFrame(frame); }
      else if (!vis) running = false;
    });
    io.observe(canvas);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) running = false;
      else if (canvas.getBoundingClientRect().bottom > 0 && !running) { running = true; requestAnimationFrame(frame); }
    });
    requestAnimationFrame(frame);

    const content = $('.hero__content');
    parallaxHero = y => {
      if (y > innerHeight * 1.2) return;
      canvas.style.transform = `translateY(${y * 0.25}px)`;
      content.style.transform = `translateY(${y * 0.12}px)`;
      content.style.opacity = String(clamp(1 - y / (innerHeight * 0.85), 0, 1));
    };
  }

  /* ---------------- Targets explorer ---------------- */
  function initTargets() {
    const grid = $('#targetGrid');
    const chipsEl = $('#targetChips');
    const search = $('#targetSearch');
    const areas = ['All', 'Finance', 'Technology', 'Capacity building', 'Trade', 'Systemic issues'];
    let area = 'All', q = '';

    chipsEl.innerHTML = areas.map(a => {
      const n = a === 'All' ? GB.targets.length : GB.targets.filter(t => t.area === a).length;
      return `<button class="chip${a === 'All' ? ' is-active' : ''}" role="tab" aria-selected="${a === 'All'}" data-area="${a}">${a}<small>${n}</small></button>`;
    }).join('');

    grid.innerHTML = GB.targets.map(t => `
      <article class="tcard${t.ours ? ' tcard--ours' : ''}" data-area="${t.area}" data-id="${t.id}">
        ${t.ours ? '<span class="ours-badge">Our target</span>' : ''}
        <div class="tcard__top"><span class="tcard__id">${t.id}</span><span class="tcard__area">${t.area}</span></div>
        <p class="tcard__text">${t.text}</p>
        ${!t.ours && t.text.length > 170 ? '<button class="tcard__more" type="button">Read more</button>' : ''}
      </article>`).join('') + '<p class="targets__empty" hidden>No targets match your search.</p>';

    grid.addEventListener('click', e => {
      const b = e.target.closest('.tcard__more');
      if (!b) return;
      const card = b.closest('.tcard');
      const open = card.classList.toggle('is-open');
      b.textContent = open ? 'Show less' : 'Read more';
    });

    const apply = () => {
      let shown = 0;
      $$('.tcard', grid).forEach(c => {
        const t = GB.targets.find(x => x.id === c.dataset.id);
        const match = (area === 'All' || t.area === area) && (!q || (t.id + ' ' + t.text + ' ' + t.area).toLowerCase().includes(q));
        if (match) {
          shown++;
          if (c.hidden) { c.hidden = false; c.classList.add('is-hiding'); requestAnimationFrame(() => requestAnimationFrame(() => c.classList.remove('is-hiding'))); }
        } else if (!c.hidden) {
          c.classList.add('is-hiding');
          setTimeout(() => { if (c.classList.contains('is-hiding')) c.hidden = true; }, 280);
        }
      });
      $('.targets__empty', grid).hidden = shown > 0;
    };

    chipsEl.addEventListener('click', e => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      $$('.chip', chipsEl).forEach(c => { c.classList.toggle('is-active', c === chip); c.setAttribute('aria-selected', c === chip); });
      area = chip.dataset.area; apply();
    });
    search.addEventListener('input', () => { q = search.value.trim().toLowerCase(); apply(); });
  }

  /* ---------------- Tabs ---------------- */
  function initTabs() {
    const tabs = $$('#solutionTabs .tab');
    const ink = $('#tabInk');
    const place = t => { ink.style.width = t.offsetWidth + 'px'; ink.style.transform = `translateX(${t.offsetLeft}px)`; };
    const activate = (t, focus) => {
      tabs.forEach(x => {
        const on = x === t;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-selected', on);
        x.tabIndex = on ? 0 : -1;
        const p = document.getElementById(x.getAttribute('aria-controls'));
        p.hidden = !on; p.classList.toggle('is-active', on);
      });
      place(t);
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => activate(t));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') activate(tabs[(i + 1) % tabs.length], true);
        if (e.key === 'ArrowLeft') activate(tabs[(i - 1 + tabs.length) % tabs.length], true);
      });
    });
    requestAnimationFrame(() => place($('#solutionTabs .tab.is-active')));
    window.addEventListener('resize', () => place($('#solutionTabs .tab.is-active')));
    document.fonts && document.fonts.ready.then(() => place($('#solutionTabs .tab.is-active')));
  }

  /* ---------------- Budget ---------------- */
  function initBudget() {
    const svg = $('#donut');
    const tbody = $('#budgetTable tbody');
    const tfoot = $('#budgetTable tfoot');
    const lab = $('#donutLabel'), val = $('#donutValue'), pct = $('#donutPct');

    const cats = GB.budget.map(c => ({ ...c, total: c.items.reduce((s, i) => s + i.amt, 0) }));
    const subtotal = cats.reduce((s, c) => s + c.total, 0);
    const contingency = Math.round(subtotal * GB.contingencyRate);
    const total = subtotal + contingency;
    const segs = [...cats, { cat: 'Contingency (10%)', color: '#9fb3bf', total: contingency, items: [] }];

    // table
    tbody.innerHTML = cats.map((c, ci) => `
      <tr class="cat" data-cat="${ci}"><td colspan="2"><span class="sw" style="background:${c.color}"></span>${c.cat}</td><td class="r">${fmt(c.total)}</td></tr>
      ${c.items.map(i => `<tr data-cat="${ci}"><td>${i.name}</td><td>${i.calc}</td><td class="r">${fmt(i.amt)}</td></tr>`).join('')}
    `).join('');
    tfoot.innerHTML = `
      <tr><td colspan="2">Subtotal</td><td class="r">${fmt(subtotal)}</td></tr>
      <tr data-cat="${cats.length}"><td colspan="2">Contingency (10% of subtotal)</td><td class="r">${fmt(contingency)}</td></tr>
      <tr class="total"><td colspan="2">Total project cost</td><td class="r">₱${fmt(total)}</td></tr>`;

    // donut
    const r = 90, C = 2 * Math.PI * r, gap = 4;
    let offset = 0;
    svg.innerHTML = `<circle cx="120" cy="120" r="${r}" fill="none" stroke="rgba(11,26,38,.06)" stroke-width="30"/>` +
      segs.map((s, i) => {
        const len = (s.total / total) * C;
        const el = `<circle class="donut__seg" data-cat="${i}" cx="120" cy="120" r="${r}" stroke="${s.color}"
          stroke-dasharray="0 ${C}" data-len="${Math.max(0, len - gap)}" data-off="${-offset}"
          stroke-dashoffset="${-offset}" transform="rotate(-90 120 120)" style="transition: stroke-dasharray 1.4s cubic-bezier(.22,1,.36,1) ${i * 0.12}s, stroke-width .4s, opacity .4s"><title>${s.cat}: ${peso(s.total)}</title></circle>`;
        offset += len;
        return el;
      }).join('');

    const setCenter = (i) => {
      if (i == null) { lab.textContent = 'Total budget'; val.textContent = peso(total); pct.textContent = '12-month pilot'; return; }
      const s = segs[i];
      lab.textContent = s.cat; val.textContent = peso(s.total); pct.textContent = ((s.total / total) * 100).toFixed(1) + '% of total';
    };
    const highlight = (i) => {
      $$('.donut__seg', svg).forEach(c => { c.classList.toggle('is-hot', +c.dataset.cat === i); c.classList.toggle('is-dim', i != null && +c.dataset.cat !== i); });
      $$('#budgetTable tr[data-cat]').forEach(tr => tr.classList.toggle('is-hot', +tr.dataset.cat === i));
      tbody.classList.toggle('is-dimmed', i != null);
      setCenter(i);
    };
    svg.addEventListener('pointerover', e => { const s = e.target.closest('.donut__seg'); if (s) highlight(+s.dataset.cat); });
    svg.addEventListener('pointerleave', () => highlight(null));
    $('#budgetTable').addEventListener('pointerover', e => { const tr = e.target.closest('tr[data-cat]'); highlight(tr ? +tr.dataset.cat : null); });
    $('#budgetTable').addEventListener('pointerleave', () => highlight(null));

    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      $$('.donut__seg', svg).forEach(c => c.setAttribute('stroke-dasharray', `${c.dataset.len} ${C}`));
      const t0 = performance.now();
      (function step(now) {
        const p = clamp((now - t0) / 1600, 0, 1);
        if (lab.textContent === 'Total budget') val.textContent = peso(total * easeOutExpo(p));
        if (p < 1) requestAnimationFrame(step);
      })(t0);
      io.disconnect();
    }, { threshold: 0.4 });
    io.observe(svg);
    val.textContent = peso(0);
  }

  /* ---------------- Calculator ---------------- */
  function initCalculator() {
    const PR = 0.78, COST_PER_KWP = 45000, EF = 0.6836; // tCO2/MWh
    const ins = { schools: $('#inSchools'), kwp: $('#inKwp'), sun: $('#inSun'), rate: $('#inRate') };
    const outs = { schools: $('#outSchools'), kwp: $('#outKwp'), sun: $('#outSun'), rate: $('#outRate') };
    const res = { kwh: $('#resKwh'), peso: $('#resPeso'), co2: $('#resCo2'), pay: $('#resPay') };
    const meter = $('#payMeter');
    const cur = { kwh: 0, peso: 0, co2: 0, pay: 0 };
    let target = { ...cur }, anim;

    const fill = el => el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min)) * 100 + '%');

    function compute() {
      const s = +ins.schools.value, k = +ins.kwp.value, h = +ins.sun.value, r = +ins.rate.value;
      outs.schools.textContent = s; outs.kwp.textContent = k; outs.sun.textContent = h.toFixed(1); outs.rate.textContent = r.toFixed(2);
      Object.values(ins).forEach(fill);
      const kwh = s * k * h * 365 * PR;
      const pesoSaved = kwh * r;
      const co2 = (kwh / 1000) * EF;
      const pay = (s * k * COST_PER_KWP) / pesoSaved;
      target = { kwh, peso: pesoSaved, co2, pay };
      meter.style.width = clamp((pay / 25) * 100, 2, 100) + '%';
      cancelAnimationFrame(anim);
      const from = { ...cur }, t0 = performance.now();
      (function step(now) {
        const p = clamp((now - t0) / 600, 0, 1), e = easeOutExpo(p);
        for (const key in cur) cur[key] = lerp(from[key], target[key], e);
        res.kwh.textContent = fmt(cur.kwh);
        res.peso.textContent = fmt(cur.peso);
        res.co2.textContent = fmt(cur.co2, 1);
        res.pay.textContent = fmt(cur.pay, 1);
        if (p < 1) anim = requestAnimationFrame(step);
      })(t0);
    }
    Object.values(ins).forEach(el => el.addEventListener('input', compute));
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { compute(); io.disconnect(); } }, { threshold: 0.3 });
    io.observe($('.calc'));
    Object.values(ins).forEach(fill);
  }

  /* ---------------- Gantt ---------------- */
  function initGantt() {
    const g = $('#gantt');
    let html = '<div class="g-head g-head--task">Activity</div>' + GB.months.map(m => `<div class="g-head"><span class="m-long">${m}</span><span class="m-short">${m[0]}</span></div>`).join('');
    GB.gantt.forEach((row, ri) => {
      html += `<div class="g-task"><small>${row.group}</small>${row.task}</div><div class="g-row">`;
      row.bars.forEach(([s, e], bi) => {
        const tip = s === e ? GB.months[s - 1] + ' 2027' : `${GB.months[s - 1]}–${GB.months[e - 1]} 2027`;
        html += `<div class="g-bar${e >= 11 ? ' g-bar--end' : s <= 2 ? ' g-bar--start' : ''}" style="grid-column:${s} / ${e + 1}; background:${row.color}; transition-delay:${ri * 0.08 + bi * 0.05}s" data-tip="${tip}"></div>`;
      });
      if (row.milestone) html += `<div class="g-ms${row.milestone >= 9 ? ' g-ms--left' : ''}" style="left:calc(${row.milestone / 12 * 100}% - ${row.milestone === 12 ? 16 : 4}px)"><span>${row.mlabel}</span></div>`;
      html += '</div>';
    });
    g.innerHTML = html;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { g.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(g);
  }

  /* ---------------- Vision words ---------------- */
  let visionWords = [], visionEl;
  function initVision() {
    visionEl = $('#visionText');
    const hl = new Set(['access,', 'afford', 'maintain', 'Filipino', 'IT', 'talent']);
    visionEl.innerHTML = visionEl.textContent.trim().split(/\s+/).map(w => `<span class="vw${hl.has(w) ? ' hl' : ''}">${w}</span>`).join(' ');
    visionWords = $$('.vw', visionEl);
    if (reduceMotion) visionWords.forEach(w => w.classList.add('lit'));
  }
  function updateVision() {
    if (!visionEl || reduceMotion) return;
    const r = visionEl.getBoundingClientRect();
    const vh = innerHeight;
    const p = clamp((vh * 0.9 - r.top) / (r.height + vh * 0.35), 0, 1);
    const lit = Math.round(p * visionWords.length * 1.15);
    visionWords.forEach((w, i) => w.classList.toggle('lit', i < lit));
  }

  /* ---------------- References ---------------- */
  function initRefs() {
    $('#refList').innerHTML = GB.refs.map(r => `<li class="ref"><p>${r.t} <a href="${r.u}" target="_blank" rel="noopener">${r.u}</a></p><span class="ref__type">${r.type}</span></li>`).join('');
    const types = new Set(GB.refs.map(r => r.type)).size;
    $('#refCount').textContent = `${GB.refs.length} references from ${types} types of sources.`;
    const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.style.opacity = 1; e.target.style.transform = 'none'; io.unobserve(e.target); } }), { threshold: 0.1 });
    $$('.ref').forEach((li, i) => {
      li.style.opacity = 0; li.style.transform = 'translateY(16px)';
      li.style.transition = `opacity .7s var(--ease) ${(i % 5) * 0.05}s, transform .7s var(--ease) ${(i % 5) * 0.05}s, background .3s, padding .4s var(--ease)`;
      io.observe(li);
    });
  }

  /* ---------------- Boot ---------------- */
  document.addEventListener('DOMContentLoaded', () => {
    splitText();
    initVision();
    initTargets();
    initTabs();
    initBudget();
    initCalculator();
    initGantt();
    initRefs();
    initNav();
    initPointer();
    initHeroCanvas();
    runLoader(() => {
      document.body.classList.remove('is-loading');
      document.body.classList.add('is-ready');
      initReveal();
    });
  });
})();
