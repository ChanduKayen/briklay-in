// Behaviour for the home page: scroll-scrubbed hero, reveals, pinned gallery, estimator.
export function startHome() {
  const pg = document.getElementById('pg');
  if (!pg) return () => {};
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const cleanups = [];
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); cleanups.push(() => t.removeEventListener(e, f, o)); };
  let vh = innerHeight, vw = innerWidth;

  /* ---- reveal on scroll ---- */
  pg.querySelectorAll('.grid3').forEach((g) => g.querySelectorAll('.pcard, .tcard').forEach((c, i) => c.style.setProperty('--d', i * 0.1 + 's')));
  pg.querySelectorAll('.cmp-r').forEach((r, i) => r.style.setProperty('--d', i * 0.09 + 's'));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  pg.querySelectorAll('.rv, .cmp').forEach((el) => io.observe(el));
  cleanups.push(() => io.disconnect());

  /* ---- pillar cards: a soft light follows the pointer ---- */
  pg.querySelectorAll('.tcard').forEach((c) => on(c, 'pointermove', (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px');
    c.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  /* ---- hero entrance ---- */
  const hero = $('hero');
  const raf0 = requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('on')));
  cleanups.push(() => cancelAnimationFrame(raf0));

  /* ---- statement words ---- */
  const stmt = $('stmt');
  let words = [];
  if (stmt) {
    const text = stmt.textContent.trim();
    stmt.setAttribute('aria-label', text);
    stmt.innerHTML = text.split(/\s+/).map((w) => '<span class="w" aria-hidden="true">' + w + '</span>').join(' ');
    words = [...stmt.querySelectorAll('.w')];
    if (calm) words.forEach((w) => w.classList.add('lit'));
  }

  /* ---- stats count-up ---- */
  const statEls = [...pg.querySelectorAll('[data-count]')];
  const sio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    sio.unobserve(e.target);
    if (calm) return;
    const el = e.target, to = +el.dataset.count, suf = el.dataset.suf || '', t0 = performance.now();
    (function f(now) {
      const p = clamp((now - t0) / 1100), q = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * q) + suf;
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }), { threshold: 0.6 });
  statEls.forEach((el) => { sio.observe(el); });
  cleanups.push(() => sio.disconnect());

  /* ---- quality log ticking ---- */
  const log = $('log');
  if (log) {
    const sts = [...log.querySelectorAll('.lrow:not(.lh) .st')];
    const cnt = $('cnt');
    const lio = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      lio.disconnect();
      log.classList.add('run');
      sts.forEach((st, i) => setTimeout(() => {
        st.classList.add('ok'); st.querySelector('u').textContent = 'Passed';
        cnt.textContent = i + 1 + ' of ' + sts.length + ' passed';
      }, calm ? 0 : 700 + i * 480));
    }, { threshold: 0.4 });
    lio.observe(log);
    cleanups.push(() => lio.disconnect());
  }

  /* ---- chat arrival ---- */
  const phone = $('phone');
  if (phone) {
    const msgs = [...phone.querySelectorAll('.msg')], typing = $('typing');
    const pio = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      pio.disconnect();
      const show = (m) => { m.classList.add('show'); };
      if (calm) { msgs.forEach(show); return; }
      [300, 1200, 2000].forEach((t, i) => setTimeout(() => show(msgs[i]), t));
      setTimeout(() => typing.classList.add('show'), 3000);
      setTimeout(() => { typing.classList.remove('show'); show(msgs[3]); }, 4200);
    }, { threshold: 0.4 });
    pio.observe(phone);
    cleanups.push(() => pio.disconnect());
  }

  /* ---- pinned horizontal gallery ---- */
  const hpin = $('hpin'), htrack = $('htrack'), hbar = $('hbar');
  let dist = 0, pinned = false;
  const cardImgs = [...pg.querySelectorAll('.card img')];
  const cards = [...htrack.querySelectorAll('.card')], dots2 = $('dots2'), swipe = $('swipe');
  dots2.innerHTML = cards.map(() => '<i></i>').join('');
  const dotEls = [...dots2.children];
  dotEls.forEach((d, i) => on(d, 'click', () => {
    const c = cards[i];
    htrack.scrollTo({ left: c.offsetLeft - (htrack.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' });
  }));
  let nraf = 0;
  function updateNative() {
    if (pinned) return;
    const mid = htrack.scrollLeft + htrack.clientWidth / 2;
    let best = 0, bd = 1e9;
    cards.forEach((c, i) => {
      const cx = c.offsetLeft + c.offsetWidth / 2, d = Math.abs(cx - mid);
      c.style.setProperty('--a', clamp(1 - d / (c.offsetWidth * 1.15)).toFixed(3));
      const img = c.querySelector('img');
      if (img) img.style.transform = 'translate3d(' + clamp(-(cx - mid) / c.offsetWidth * 26, -22, 22).toFixed(1) + 'px,0,0)';
      if (d < bd) { bd = d; best = i; }
    });
    dotEls.forEach((d, i) => d.classList.toggle('on', i === best));
    if (htrack.scrollLeft > 24) swipe.classList.add('gone');
  }
  on(htrack, 'scroll', () => { if (!nraf) nraf = requestAnimationFrame(() => { nraf = 0; updateNative(); }); }, { passive: true });
  function layoutGallery() {
    pinned = vw >= 900 && matchMedia('(hover:hover)').matches && !calm;
    hpin.classList.toggle('native', !pinned);
    if (!pinned) { hpin.style.height = ''; htrack.style.transform = ''; updateNative(); return; }
    cards.forEach((c) => { c.style.removeProperty('--a'); });
    const pad = parseFloat(getComputedStyle(htrack).paddingLeft) || 0;
    dist = Math.max(0, htrack.scrollWidth - vw + pad * 0.4);
    hpin.style.height = vh + dist + 'px';
  }

  /* ---- "More" card morphs into the WhatsApp prompt once it is in view ---- */
  const morecard = $('morecard');
  if (morecard) {
    const mio = new IntersectionObserver((es) => es.forEach((e) => {
      morecard.classList.toggle('ask', e.isIntersecting && e.intersectionRatio > 0.75);
    }), { threshold: [0, 0.75, 1] });
    mio.observe(morecard);
    cleanups.push(() => mio.disconnect());
  }

  /* ---- estimator ---- */
  const RATES = { stilt: 2000, part: 2100, none: 2200 }, NAMES = { stilt: 'stilt', part: 'part stilt', none: 'no stilt' };
  const COVER = 0.6933;
  const st = { w: 30, d: 40, f: 2, p: 'stilt' };
  let touched = false, shown = null, totalRaf = 0;
  const wIn = $('w'), dIn = $('d'), fab = $('fab'), fabP = $('fabP');
  const fmt = (n) => n.toLocaleString('en-IN');
  const money = (n) => (n >= 1e7 ? ['₹' + (n / 1e7).toFixed(2), 'crore'] : ['₹' + (n / 1e5).toFixed(1), 'lakh']);
  const paint = (n) => { const [v, u] = money(n); $('total').innerHTML = v + '<small>' + u + '</small>'; };
  function showTotal(to) {
    cancelAnimationFrame(totalRaf);
    if (shown === null || calm) { shown = to; paint(to); return; }
    const from = shown, t0 = performance.now();
    (function f(now) {
      const e = Math.min(1, (now - t0) / 460), q = 1 - Math.pow(1 - e, 3);
      shown = from + (to - from) * q; paint(e < 1 ? shown : to);
      if (e < 1) totalRaf = requestAnimationFrame(f);
    })(t0);
  }
  function slide(seg) {
    const sl = seg.querySelector('.slide'), b = seg.querySelector('button.on');
    if (!sl || !b || !b.offsetWidth) return;
    sl.style.width = b.offsetWidth + 'px';
    sl.style.transform = 'translateX(' + (b.offsetLeft - 4) + 'px)';
  }
  function render() {
    const area = Math.round(st.w * st.d * COVER) * st.f, rate = RATES[st.p], total = area * rate;
    const [v, u] = money(total), fl = st.f === 1 ? 'G' : 'G+' + (st.f - 1);
    showTotal(total);
    $('area').textContent = fmt(area) + ' sq ft';
    $('rate').textContent = '₹' + fmt(rate) + ' / sq ft';
    $('sum').textContent = fl + ' on ' + st.w + ' × ' + st.d + ' ft, ' + NAMES[st.p];
    const href = 'https://wa.me/918330972705?text=' + encodeURIComponent('Hi Briklay, I used the estimator: ' + fl + ' on a ' + st.w + ' x ' + st.d + ' ft plot, ' + NAMES[st.p] + ' parking. Estimate: ' + v + ' ' + u + '. Please get in touch.');
    $('send').href = href;
    if (touched) { fab.href = href; fabP.textContent = v + ' ' + u + ' · ' + fl; fab.classList.add('est-on'); }
    pg.querySelectorAll('#chips .pill').forEach((c) => c.classList.toggle('on', +c.dataset.w === st.w && +c.dataset.d === st.d));
  }
  pg.querySelectorAll('#chips .pill').forEach((c) => on(c, 'click', () => {
    touched = true; st.w = +c.dataset.w; st.d = +c.dataset.d; wIn.value = st.w; dIn.value = st.d; render();
  }));
  function readDims() {
    const w = parseInt(wIn.value, 10), d = parseInt(dIn.value, 10);
    touched = true;
    if (w >= 10 && w <= 300) st.w = w;
    if (d >= 10 && d <= 300) st.d = d;
    render();
  }
  on(wIn, 'input', readDims); on(dIn, 'input', readDims);
  [['floors', 'f', Number], ['park', 'p', String]].forEach(([id, key, cast]) => {
    const seg = $(id);
    seg.querySelectorAll('button').forEach((b) => on(b, 'click', () => {
      seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      touched = true; st[key] = cast(b.dataset.v); slide(seg); render();
    }));
  });
  const slideAll = () => { slide($('floors')); slide($('park')); };

  /* ---- scroll-driven frame ---- */
  const prog = $('prog'), nav = $('nav'), herowrap = $('top'), art = $('art'), night = $('night');
  const copy = $('copy'), late = $('late'), hint = $('hint'), rail = $('rail');
  const steps = [...pg.querySelectorAll('.step')], stepsEl = $('steps');
  const cost = $('cost'), foot = pg.querySelector('.foot');
  const parBg = [...pg.querySelectorAll('.upbg img')];
  let lastY = scrollY, away = false, ticking = false, lastLit = -1;
  const lit = new Set();

  function frame() {
    ticking = false;
    const y = scrollY;
    const maxY = document.documentElement.scrollHeight - vh;
    prog.style.transform = 'scaleX(' + (maxY > 0 ? clamp(y / maxY) : 0) + ')';
    nav.classList.toggle('stuck', y > 40);
    const goingDown = y > lastY + 3, goingUp = y < lastY - 3;
    if (goingDown && y > vh * 0.9 && !away) { away = true; nav.classList.add('away'); }
    else if ((goingUp || y < vh * 0.9) && away) { away = false; nav.classList.remove('away'); }
    if (goingDown || goingUp) lastY = y;

    // hero: scroll turns day into night
    if (!calm && y < herowrap.offsetHeight) {
      const k = clamp(y / (vh * 0.8)), e = k * k * (3 - 2 * k);
      night.style.opacity = e.toFixed(3);
      art.style.transform = 'translate3d(0,' + (e * vh * 0.05).toFixed(1) + 'px,0)';
      const fade = 1 - clamp((k - 0.06) / 0.38);
      copy.style.opacity = fade.toFixed(3);
      copy.style.transform = 'translate3d(0,' + (-k * 50).toFixed(1) + 'px,0)';
      hint.style.opacity = fade.toFixed(3);
      const l = clamp((k - 0.5) / 0.3);
      late.style.opacity = l.toFixed(3);
      late.style.transform = 'translate3d(0,' + ((1 - l) * 16).toFixed(1) + 'px,0)';
    }

    // statement words
    if (words.length && !calm) {
      const r = stmt.getBoundingClientRect();
      const p = clamp((vh * 0.88 - r.top) / (vh * 0.42 + r.height * 0.6));
      const n = Math.round(p * words.length * 1.05);
      words.forEach((w, i) => w.classList.toggle('lit', i < n));
    }

    // horizontal gallery
    if (pinned) {
      const r = hpin.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, dist));
      htrack.style.transform = 'translate3d(' + (-p * dist).toFixed(1) + 'px,0,0)';
      hbar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    }
    if (!calm) {
      if (pinned) {
        cardImgs.forEach((img) => {
          const r = img.parentElement.getBoundingClientRect();
          const off = ((r.left + r.width / 2) - vw / 2) / vw;
          img.style.transform = 'translate3d(' + clamp(-off * 60, -22, 22).toFixed(1) + 'px,0,0)';
        });
      }
      parBg.forEach((img) => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < -50 || r.top > vh + 50) return;
        const off = (r.top + r.height / 2 - vh / 2);
        img.style.transform = 'translate3d(0,' + clamp(-off * 0.1, -50, 50).toFixed(1) + 'px,0)';
      });
    }

    // process rail
    if (stepsEl) {
      const r = stepsEl.getBoundingClientRect();
      rail.style.transform = 'scaleY(' + clamp((vh * 0.62 - r.top) / r.height).toFixed(3) + ')';
      steps.forEach((s) => s.classList.toggle('lit', s.getBoundingClientRect().top < vh * 0.62 || calm));
    }

    // floating pill
    const cr = cost.getBoundingClientRect(), fr = foot.getBoundingClientRect();
    const gr = hpin.getBoundingClientRect();
    const hide = y < vh * 1.4 || (gr.top < vh * 0.7 && gr.bottom > vh * 0.3) || (cr.top < vh * 0.85 && cr.bottom > vh * 0.15) || fr.top < vh * 0.95;
    fab.classList.toggle('show', !hide);
  }
  const tick = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  on(window, 'scroll', tick, { passive: true });
  on(window, 'resize', () => { vh = innerHeight; vw = innerWidth; layoutGallery(); slideAll(); tick(); });

  layoutGallery(); render(); slideAll(); frame();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layoutGallery(); slideAll(); frame(); });
  on(window, 'load', () => { layoutGallery(); slideAll(); frame(); });
  return () => cleanups.forEach((f) => f());
}
