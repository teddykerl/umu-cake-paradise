/* Umu Cake Paradise: motion and interactions (built on the Town Bakery template).
   Effects adapted from the web-effects skill: particle portrait (sugar logo), liquid distortion,
   before/after, spiral gallery, image accordion, venom button. */
(function () {
  const PHONE = '+231775556954';
  const WHATSAPP = '231775556954'; // their posts say "Call / WhatsApp: 0775556954"

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const phone = () => innerWidth < 700;
  $('#year').textContent = new Date().getFullYear();

  /* run a frame loop only while its element is on screen and the tab is visible */
  function onScreenLoop(el, fn, margin = '100px') {
    let raf = 0, vis = false;
    const loop = t => { fn(t); raf = requestAnimationFrame(loop); };
    const go = () => { if (!raf && vis && !document.hidden) raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; vis ? go() : stop(); }, { rootMargin: margin }).observe(el);
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : go());
  }


  /* ---------------- nav, sheet, dock ---------------- */
  const nav = $('#nav'), dock = $('.dock');
  let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('is-solid', y > 40);
    nav.classList.toggle('is-hidden', y > lastY && y > innerHeight * 1.2 && !document.body.classList.contains('menu-open'));
    dock && dock.classList.toggle('is-on', y > innerHeight);
    lastY = y;
  }, { passive: true });
  const burger = $('#burger'), sheet = $('#sheet');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
    if (open) { sheet.hidden = false; requestAnimationFrame(() => sheet.classList.add('is-open')); }
    else { sheet.classList.remove('is-open'); setTimeout(() => { if (!sheet.classList.contains('is-open')) sheet.hidden = true; }, 700); }
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', sheet).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); } });

  /* ================= 1. FLOUR LOGO (particle portrait, adapted) ================= */
  const hero = $('.hero'), cv = $('#flourLogo'), ctx = cv.getContext('2d');
  const HERO = { explode: 0 };   // driven by scroll
  (function flourLogo() {
    if (reduce) return;                                  // the static logo <img> stays
    const logo = new Image(); logo.src = 'assets/img/umu-mark.png';   // cupcake + 'Umu'; the small caps line is real text (.hero__tag)
    let P = [], D = [], W, H, dpr, scale, cx, cy, mx = -9999, my = -9999, t0 = 0, groups;
    // icing-sugar tones: mostly the logo's pink, lifted with blush and white
    const TONES = [[228,39,143], [232,70,161], [244,140,199], [255,206,232], [255,244,250]];
    const WEIGHTS = [.4, .24, .16, .12, .08];
    const pickTone = () => { let r = Math.random(), i = 0; while (r > WEIGHTS[i]) { r -= WEIGHTS[i]; i++; } return i; };

    function size() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      const b = cv.getBoundingClientRect(); W = b.width; H = b.height;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // fit the mark by width and height
      const boxW = phone() ? W * .62 : Math.min(W * .4, 520), boxH = H * (phone() ? .36 : .46);
      // 764 = the full logo's width including the caps line, which must fit too
      scale = Math.min(boxW / logo.naturalWidth, boxH / logo.naturalHeight, W * .8 / 764);
      cx = W / 2; cy = H * (phone() ? .38 : .43);
      // CAKE PARADISE sits under the particle mark at the logo's own proportions (54px caps on the 764px logo)
      hero.style.setProperty('--tag-y', `${cy + logo.naturalHeight * scale / 2 + 34 * scale}px`);
      hero.style.setProperty('--tag-fs', `${Math.max(11, 54 * scale)}px`);
    }
    function build() {
      const iw = logo.naturalWidth, ih = logo.naturalHeight;
      const MAX = phone() ? 4200 : 10000;
      const off = document.createElement('canvas'); off.width = iw; off.height = ih;
      const o = off.getContext('2d'); o.drawImage(logo, 0, 0);
      const d = o.getImageData(0, 0, iw, ih).data;
      let count = 0; for (let k = 3; k < d.length; k += 4) if (d[k] > 120) count++;
      const GAP = Math.max(2, Math.sqrt(count / MAX));
      P = [];
      for (let y = 0; y < ih; y += GAP) for (let x = 0; x < iw; x += GAP) {
        const xi = Math.round(x + (Math.random() - .5) * GAP * .6), yi = Math.round(y + (Math.random() - .5) * GAP * .6);
        if (xi < 0 || yi < 0 || xi >= iw || yi >= ih || d[(yi * iw + xi) * 4 + 3] < 120) continue;
        const nx = xi / iw;
        P.push({
          hx: xi - iw / 2, hy: yi - ih / 2, hz: (Math.random() - .5) * 60,
          x: Math.random() * W, y: H * (.55 + Math.random() * .6), vx: 0, vy: 0,
          dx: (Math.random() - .5) * .6, dy: -Math.random() * .4,
          delay: .15 + nx * 1.1 + Math.random() * .45,       // a left-to-right dusting sweep
          tone: pickTone(), s: GAP * .82 * (.7 + Math.random() * .6),
          ex: Math.random() - .5, ey: -Math.random() * .9 - .1, ek: .5 + Math.random()
        });
      }
      groups = TONES.map((c, i) => ({ fill: `rgb(${c})`, list: P.filter(p => p.tone === i) }));
      D = Array.from({ length: phone() ? 70 : 170 }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random(), ph: Math.random() * 6 }));
    }
    cv.parentElement.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; }, { passive: true });
    cv.parentElement.addEventListener('pointerleave', () => { mx = my = -9999; });

    function frame(now) {
      if (!t0) t0 = now;
      const t = (now - t0) / 1000, e = HERO.explode, ee = e * e;
      ctx.clearRect(0, 0, W, H);
      // ambient sugar: drifts sideways more than it falls
      ctx.fillStyle = 'rgb(255,226,242)';
      for (const q of D) {
        q.x += (.12 + q.z * .35) + Math.sin(t * .7 + q.ph) * .2; q.y += .05 + q.z * .18 - ee * 6 * q.z;
        if (q.x > W + 5) q.x = -5; if (q.y > H + 5) q.y = -5; if (q.y < -10) q.y = H + 5;
        ctx.globalAlpha = (.12 + q.z * .4) * (1 - e * .5); const s = .8 + q.z * 2.4; ctx.fillRect(q.x, q.y, s, s);
      }
      const ry = Math.sin(t * .33) * .16, rx = Math.sin(t * .26) * .07;
      const cyr = Math.cos(ry), syr = Math.sin(ry), cxr = Math.cos(rx), sxr = Math.sin(rx), FOV = 1100;
      ctx.globalAlpha = Math.max(0, 1 - e * 1.05);
      if (ctx.globalAlpha > 0) for (const g of groups) {
        ctx.fillStyle = g.fill;
        for (const p of g.list) {
          if (t < p.delay) {                                // still a loose cloud of flour
            p.x += p.dx + Math.sin(t * 2 + p.hz) * .3; p.y += p.dy;
          } else {
            const x1 = p.hx * cyr + p.hz * syr, z1 = -p.hx * syr + p.hz * cyr;
            const y1 = p.hy * cxr - z1 * sxr, z2 = p.hy * sxr + z1 * cxr;
            const f = FOV / (FOV - z2) * scale;
            // scroll blows the logo apart: outward and upward, like sugar off a bench
            const tx = cx + x1 * f + (p.hx * scale * 1.6 + p.ex * W) * ee * p.ek;
            const ty = cy + y1 * f + (p.hy * scale * 1.6 + p.ey * H * 1.2) * ee * p.ek;
            const ddx = p.x - mx, ddy = p.y - my, d2 = ddx * ddx + ddy * ddy;
            if (d2 < 13000) { const k = (13000 - d2) / 13000 * 5.5, dd = Math.sqrt(d2) || 1; p.vx += ddx / dd * k; p.vy += ddy / dd * k; }
            p.vx += (tx - p.x) * .055; p.vy += (ty - p.y) * .055; p.vx *= .8; p.vy *= .8;
            p.x += p.vx; p.y += p.vy;
          }
          const s = p.s * scale * (1 + ee * 2); ctx.fillRect(p.x, p.y, s, s);
        }
      }
      ctx.globalAlpha = 1;
    }
    function start() {
      try { size(); build(); hero.classList.add('ready'); onScreenLoop(hero, frame, '0px'); }
      catch (err) { console.warn('Flour logo fallback', err); }
    }
    let rw = innerWidth;
    addEventListener('resize', () => { if (!P.length) return; const wide = Math.abs(innerWidth - rw) > 60; size(); if (wide) { rw = innerWidth; build(); P.forEach(p => p.delay = 0); } });
    logo.complete && logo.naturalWidth ? start() : logo.addEventListener('load', start);
  })();

  /* ================= 3. BEFORE / AFTER (then & now) ================= */
  (function beforeAfter() {
    const ba = $('#ba'), knob = $('#baKnob'); let pos = 50, target = 50, raf = 0;
    const render = () => { pos += (target - pos) * (reduce ? 1 : .22); ba.style.setProperty('--pos', pos + '%'); knob.setAttribute('aria-valuenow', Math.round(pos)); raf = Math.abs(target - pos) > .05 ? requestAnimationFrame(render) : 0; };
    const set = v => { target = Math.max(0, Math.min(100, v)); raf || (raf = requestAnimationFrame(render)); };
    const fromX = x => { const r = ba.getBoundingClientRect(); set((x - r.left) / r.width * 100); };
    ba.addEventListener('pointerdown', e => { ba.setPointerCapture(e.pointerId); fromX(e.clientX); });
    ba.addEventListener('pointermove', e => { if (ba.hasPointerCapture(e.pointerId)) fromX(e.clientX); });
    knob.addEventListener('keydown', e => {
      const step = e.shiftKey ? 10 : 2, k = e.key;
      if (k === 'ArrowLeft') set(target - step); else if (k === 'ArrowRight') set(target + step);
      else if (k === 'Home') set(0); else if (k === 'End') set(100); else return;
      e.preventDefault();
    });
    // a one-time nudge when it scrolls into view, so people know it moves
    if (!reduce) new IntersectionObserver(([en], ob) => { if (en.isIntersecting) { ob.disconnect(); set(72); setTimeout(() => set(32), 650); setTimeout(() => set(50), 1300); } }, { threshold: .6 }).observe(ba);
  })();

  /* ================= 4. SPIRAL GALLERY (the counter) ================= */
  (function spiral() {
    const stage = $('#counter'), helix = $('#helix');
    const IMGS = ['p016', 'p281', 'p071', 'p003', 'p224', 'p162', 'p036', 'p210', 'p099',
                  'p018', 'p068', 'p226', 'p158', 'p072'].map(n => n + '-sm');
    const cards = IMGS.map(n => { const d = document.createElement('div'); d.className = 'card'; d.innerHTML = `<img alt="" decoding="async" draggable="false">`; d.firstChild.dataset.src = `assets/img/${n}.webp`; helix.appendChild(d); return d; });
    // the photos only download once the spiral is about a screen away, so they don't hold up the top of the page
    new IntersectionObserver(([en], ob) => { if (!en.isIntersecting) return; ob.disconnect(); cards.forEach(c => { c.firstChild.src = c.firstChild.dataset.src; }); }, { rootMargin: '120% 0px' }).observe(stage);
    let R, STEP = 360 / Math.ceil(IMGS.length / 2), RISE;   // two turns of the helix
    const layout = () => { const w = Math.min(innerWidth, 1500); R = Math.max(phone() ? 140 : 240, w * (phone() ? .4 : .29)); RISE = Math.min(innerHeight * .05, 46); helix.style.setProperty('--w', Math.max(phone() ? 100 : 140, w * (phone() ? .27 : .12)) + 'px'); };
    let rot = 0, vel = reduce ? 0 : .07, drag = null, scrollV = 0;
    const draw = () => {
      if (!drag) rot += vel + scrollV; vel += ((reduce ? 0 : .07) - vel) * .03; scrollV *= .9;
      const mid = (cards.length - 1) / 2;
      cards.forEach((c, i) => {
        const a = i * STEP + rot, facing = Math.cos(a * Math.PI / 180);
        c.style.transform = `translateY(${(i - mid) * RISE}px) rotateY(${a}deg) translateZ(${R}px)`;
        c.style.opacity = (.3 + .7 * Math.max(0, facing)).toFixed(2);
        c.style.zIndex = Math.round(facing * 100) + 100;
      });
    };
    stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, r: rot }; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', e => { if (drag) { const nr = drag.r + (e.clientX - drag.x) * .25; vel = nr - rot; rot = nr; } });
    stage.addEventListener('pointerup', () => drag = null); stage.addEventListener('pointercancel', () => drag = null);
    stage.addEventListener('wheel', e => { scrollV += e.deltaY * .004; }, { passive: true });
    addEventListener('resize', layout); layout(); draw();
    if (!reduce) onScreenLoop(stage, draw);
  })();

  /* ================= 5. IMAGE ACCORDION (menu) ================= */
  (function accordion() {
    const panels = $$('#acc .acc__panel');
    const open = p => panels.forEach(q => { const on = q === p; q.classList.toggle('open', on); q.setAttribute('aria-expanded', on); });
    panels.forEach(p => {
      if (!coarse) p.addEventListener('pointerenter', () => open(p));
      p.addEventListener('focus', () => open(p)); p.addEventListener('click', () => open(p));
    });
  })();

  /* ================= 6. VENOM BUTTON (order) ================= */
  (function venom() {
    const section = $('#visit'), wrap = $('.venom'), g = $('#gooG'), rect = $('#gooRect'), NS = 'http://www.w3.org/2000/svg';
    const fit = () => { const w = wrap.offsetWidth, h = wrap.offsetHeight; rect.setAttribute('x', -w / 2); rect.setAttribute('y', -h / 2); rect.setAttribute('width', w); rect.setAttribute('height', h); rect.setAttribute('rx', h / 2); };
    fit(); addEventListener('resize', fit);
    if (reduce) return;
    const TENDRILS = 6, SEGS = 14, RANGE = 480;
    const tendrils = Array.from({ length: TENDRILS }, (_, t) => {
      const ax = (t - (TENDRILS - 1) / 2) * (wrap.offsetWidth / TENDRILS) * .85;
      const segs = Array.from({ length: SEGS }, (_, s) => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', 18 - s * .85); g.appendChild(c); return { c, x: ax, y: 0 }; });
      return { ax, segs, phase: Math.random() * 6 };
    });
    let px = 0, py = 0, near = 0, nearT = 0;
    section.addEventListener('pointermove', e => {
      const r = wrap.getBoundingClientRect(), s = section.getBoundingClientRect();
      px = e.clientX - (r.left + r.width / 2); py = e.clientY - (r.top + r.height / 2);
      nearT = Math.max(0, 1 - Math.hypot(px, py) / RANGE);
      section.style.setProperty('--mx', (e.clientX - s.left) + 'px'); section.style.setProperty('--my', (e.clientY - s.top) + 'px');
    });
    section.addEventListener('pointerleave', () => nearT = 0);
    onScreenLoop(wrap, now => {
      const t = now / 1000; near += (nearT - near) * .08;
      section.style.setProperty('--venom', near.toFixed(3));
      for (const td of tendrils) {
        const idle = (coarse ? .3 : .1) + (coarse ? .22 : .06) * Math.sin(t * 1.4 + td.phase);
        const reach = Math.max(Math.sqrt(near), idle);
        // with no pointer nearby (touch), tendrils drip downward like soft dough
        const aimX = coarse ? td.ax * 1.4 : px, aimY = coarse ? 120 + Math.sin(t + td.phase) * 40 : py;
        const tx = td.ax + (aimX - td.ax) * reach * .95 + Math.sin(t * 3 + td.phase) * 14;
        const ty = (aimY) * reach * .95 + Math.cos(t * 2.4 + td.phase) * 10;
        td.segs.forEach((s, i) => {
          const k = i / (SEGS - 1), gx = td.ax + (tx - td.ax) * k, gy = ty * k, ease = .08 + .14 * (1 - k);
          s.x += (gx - s.x) * ease; s.y += (gy - s.y) * ease;
          s.c.setAttribute('cx', s.x.toFixed(1)); s.c.setAttribute('cy', s.y.toFixed(1));
        });
      }
    }, '200px');
  })();

  /* ---------------- order builder ---------------- */
  (function order() {
    const form = $('#orderForm'), preview = $('#orderPreview'), err = $('#orderError'), send = $('#orderSend'), copy = $('#orderCopy');
    if (WHATSAPP) send.textContent = 'Send on WhatsApp';
    const msg = () => {
      const f = new FormData(form), items = f.getAll('item'), d = (f.get('details') || '').trim(), n = (f.get('name') || '').trim();
      const l = ['Hello Umu Cake Paradise,', items.length ? `I'd like to order: ${items.join(', ')}.` : "I'd like to place an order."];
      if (d) l.push(d); l.push(`Needed: ${f.get('when')}.`); if (n) l.push(`Thanks, ${n}`);
      return { text: l.join('\n'), any: items.length || d, name: n };
    };
    const refresh = () => { const m = msg(); preview.textContent = m.text; if (!err.hidden && m.any && m.name) { err.hidden = true; $('#oName').removeAttribute('aria-invalid'); } };
    form.addEventListener('input', refresh); form.addEventListener('change', refresh); refresh();
    const check = () => {
      const m = msg(), nm = $('#oName');
      if (!m.any) { err.textContent = 'Pick at least one item, or add some details.'; err.hidden = false; return null; }
      if (!m.name) { err.textContent = 'Add your name so the team knows who the order is for.'; err.hidden = false; nm.setAttribute('aria-invalid', 'true'); nm.focus(); return null; }
      err.hidden = true; nm.removeAttribute('aria-invalid'); return m;
    };
    const copyText = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };
    const flash = (b, t) => { const o = b.dataset.label || b.textContent; b.dataset.label = o; b.textContent = t; setTimeout(() => b.textContent = o, 2400); };
    form.addEventListener('submit', async e => {
      e.preventDefault(); const m = check(); if (!m) return;
      const body = encodeURIComponent(m.text);
      if (!coarse && !WHATSAPP) { await copyText(m.text); flash(send, 'Copied. Text it to 0775 556 954'); }
      location.href = WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${body}` : `sms:${PHONE}?&body=${body}`;
    });
    copy.addEventListener('click', async () => { const m = check(); if (m) flash(copy, (await copyText(m.text)) ? 'Copied' : 'Select the text below'); });
  })();

  /* ================= GSAP: hero scroll, marquee, liquid melt, reveals ================= */
  function motion() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    // exploded cupcake: where each layer floats to (y/x in % of the stage, rotation in deg)
    const XP = { fruit: [-45, 3, -7], cream: [-30, -2, 3], drizzle: [-17, 1.5, -2], coat: [-8, 0, 1], sponge: [18, -1, -1.5], case: [38, 1, 2], caseback: [38, 1, 2] };
    const xpLayer = n => document.querySelector(`.xp__layer[data-l="${n}"]`);
    const xpTags = gsap.utils.toArray('.xp__tag').sort((a, b) => a.dataset.n - b.dataset.n);
    const xpExploded = { duration: 4, ease: 'power3.inOut' };

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // intro: copy arrives as the sugar settles
      gsap.timeline({ defaults: { ease: 'expo.out' }, delay: .6 })
        .from('.hero__top > *', { y: 16, opacity: 0, duration: 1.2, stagger: .1 })
        .from('.hero__lede', { y: 30, opacity: 0, duration: 1.4 }, .5)
        .from('.hero__ctas > *', { y: 24, opacity: 0, duration: 1.2, stagger: .1 }, .7)
        .from('.hero__hint', { opacity: 0, duration: 1.5 }, 1.6)
        .from('.hero__tag', { opacity: 0, duration: 1.6 }, 1.3);

      // scroll: blow the flour logo apart and bring the shop into focus
      const bgFocus = { b: 28, o: .32, br: .5 };
      const bg = $('.hero__bg');
      gsap.timeline({ scrollTrigger: { trigger: '.hero__pin', start: 'top top', end: '+=130%', pin: true, scrub: .7, anticipatePin: 1 } })
        .to('.hero__top, .hero__bottom, .hero__hint, .hero__tag', { opacity: 0, y: -40, duration: .25, ease: 'power1.in' }, 0)
        .to(HERO, { explode: 1, duration: .6, ease: 'power2.in' }, 0)
        .to('.hero__fallback', { opacity: 0, scale: 1.3, duration: .5 }, 0)
        .to(bgFocus, { b: 0, o: .75, br: .55, duration: .6, ease: 'power1.inOut', onUpdate: () => { bg.style.filter = `blur(${bgFocus.b}px) saturate(1.15) brightness(${bgFocus.br})`; bg.style.opacity = bgFocus.o; } }, .15)
        .fromTo('.hero__after', { opacity: 0, scale: .92 }, { opacity: 1, scale: 1, duration: .3, ease: 'power2.out' }, .55)
        .to({}, { duration: .15 });

      // marquee: runs on its own, speeds up and skews with scroll velocity
      const row = $('.marquee__row'); let x = 0, boost = 0, skew = 0;
      ScrollTrigger.create({ trigger: '.marquee', start: 'top bottom', end: 'bottom top', onUpdate: s => { boost = Math.min(18, Math.abs(s.getVelocity()) / 140) * (s.direction || 1); } });
      gsap.ticker.add(() => {
        const half = row.scrollWidth / 2; x -= 1.1 + boost; boost *= .92;
        if (x < -half) x += half; if (x > 0) x -= half;
        skew += ((-boost * .6) - skew) * .1;
        row.style.transform = `translate3d(${x}px,0,0) skewX(${skew.toFixed(2)}deg)`;
      });

      // liquid melt: pinned photo story. Each photo gets a clear hold; the melt is quick (~30% of each step).
      const imgs = $$('#meltFrames img'), words = $$('.melt__words p'), disp = $('#disp'), turb = $('#turb'), num = $('#meltNum'), amb = $('.melt__ambient'), card = $('.melt__card');
      const melt = { s: 0 }; let curMelt = 0;
      const LEAD = .5, STEP = 2.2, SWITCH = .3;                 // timeline units: hold before the first melt, length of each step, when a photo becomes "current"
      // melt strength follows the card's size (about a quarter of its width), so small screens aren't smeared beyond recognition
      let K = 0; const setK = () => { K = card.offsetWidth * .26; }; setK(); addEventListener('resize', setK);
      // the counter follows the timeline itself (not the scroll position), so it stays right while the scrub catches up
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.melt__stage', start: 'top top', end: `+=${(imgs.length - 1) * 110 + 50}%`, pin: true, scrub: .25 },
        onUpdate: () => {
          const i = Math.max(0, Math.min(imgs.length - 1, Math.floor((tl.time() - LEAD - SWITCH) / STEP) + 1));
          if (i !== curMelt) { curMelt = i; num.textContent = String(i + 1).padStart(2, '0'); amb.style.setProperty('--amb', `url("${imgs[i].src.replace('.webp', '-sm.webp')}")`); }
        } });
      gsap.set(words.slice(1), { opacity: 0, y: 60 });
      for (let i = 1; i < imgs.length; i++) {
        const at = LEAD + (i - 1) * STEP;
        tl.to(melt, { s: 1, duration: .25, ease: 'power2.in' }, at)
          .to(melt, { s: 0, duration: .4, ease: 'power2.out' }, at + .28)
          .to(imgs[i], { opacity: 1, duration: .2, ease: 'none' }, at + .15)
          .to(imgs[i - 1], { opacity: 0, duration: .2, ease: 'none' }, at + .22)
          .to(words[i - 1], { opacity: 0, y: -60, duration: .2 }, at + .05)
          .to(words[i], { opacity: 1, y: 0, duration: .35, ease: 'power3.out' }, at + .3);
      }
      tl.to({}, { duration: .9 });                           // hold on the last photo
      gsap.fromTo('.melt__card', { scale: .82, rotate: -3 }, { scale: 1, rotate: 0, ease: 'none', scrollTrigger: { trigger: '.melt', start: 'top bottom', end: 'top top', scrub: true } });
      gsap.ticker.add(t => {
        disp.setAttribute('scale', (melt.s * K).toFixed(1));
        if (melt.s > .01) turb.setAttribute('baseFrequency', `${(0.008 + Math.sin(t * .6) * .002).toFixed(4)} ${(0.012 + Math.cos(t * .5) * .002).toFixed(4)}`);
      });

      // then & now: the frame rises into place, copy follows
      gsap.from('.ba', { clipPath: 'inset(18% 10% 18% 10% round 6px)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '.ba', start: 'top 80%', once: true } });
      gsap.from('.then__text > *', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.then', start: 'top 70%', once: true } });

      // spiral title scales in from the depth of the helix
      gsap.from('.spiral__title', { scale: .7, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.spiral', start: 'top 60%', once: true } });

      // anatomy: pin, pull the cupcake apart, label each layer, hold, put it back together
      if ($('.xp')) {
        const xl = gsap.timeline({ scrollTrigger: { trigger: '.xp__pin', start: 'top top', end: '+=260%', pin: true, scrub: .8, anticipatePin: 1 } });
        xl.to('.xp__stage', { scale: .76, ...xpExploded }, 0);
        Object.entries(XP).forEach(([n, [y, x, r]]) => xl.to(xpLayer(n), { yPercent: y, xPercent: x, rotate: r, ...xpExploded }, 0));
        xl.fromTo(xpTags, { opacity: 0 }, { opacity: 1, duration: .7, stagger: .28, ease: 'none' }, 2.4)
          .fromTo(xpTags.map(t => t.querySelector('s')), { scaleX: 0 }, { scaleX: 1, duration: .8, stagger: .28, ease: 'power2.out' }, 2.4)
          .to({}, { duration: 2.6 })
          .to(xpTags, { opacity: 0, duration: .6, stagger: .06, ease: 'none' })
          .to(Object.keys(XP).map(xpLayer), { yPercent: 0, xPercent: 0, rotate: 0, duration: 3.4, ease: 'power3.inOut' }, '<.3')
          .to('.xp__stage', { scale: 1, duration: 3.4, ease: 'power2.inOut' }, '<')
          .to({}, { duration: .8 });
        gsap.from('.xp__copy > *', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.xp', start: 'top 70%', once: true } });
      }

      // accordion panels deal in like cards on a counter
      gsap.from('.acc__panel', { y: 120, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '.acc', start: 'top 85%', once: true } });
      gsap.from('.menu__head > *', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.menu', start: 'top 75%', once: true } });

      // inside: neon flickers on
      ScrollTrigger.create({ trigger: '.inside', start: 'top 55%', once: true, onEnter: () => $('.neon').classList.add('flicker') });
      gsap.from('.inside__list li', { x: -30, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '.inside__list', start: 'top 85%', once: true } });
      gsap.from('.reel__frame', { y: 100, rotate: 4, opacity: 0, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: '.reel', start: 'top 85%', once: true } });

      // visit: the big title stretches up like dough
      gsap.from('.visit__title', { scaleY: .4, opacity: 0, transformOrigin: '50% 100%', duration: 1.4, ease: 'elastic.out(1, .55)', scrollTrigger: { trigger: '.visit', start: 'top 70%', once: true } });
      gsap.from('.facts > div', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '.facts', start: 'top 88%', once: true } });

      // footer: wordmark rolls out like pastry
      gsap.from('.foot__logo', { clipPath: 'inset(0 100% 0 0)', duration: 1.8, ease: 'expo.inOut', scrollTrigger: { trigger: '.foot', start: 'top 80%', once: true } });
    });

    // reduced motion: show the cupcake already taken apart, labelled, and still
    mm.add('(prefers-reduced-motion: reduce)', () => {
      if (!$('.xp')) return;
      gsap.set('.xp__stage', { scale: .76 });
      Object.entries(XP).forEach(([n, [y, x, r]]) => gsap.set(xpLayer(n), { yPercent: y, xPercent: x, rotate: r }));
      gsap.set(xpTags, { opacity: 1 });
    });

    addEventListener('load', () => ScrollTrigger.refresh());
  }
  if (window.gsap) motion(); else addEventListener('load', motion);
})();
