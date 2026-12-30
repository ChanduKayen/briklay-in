// Behaviour for the ramp estimator, ported from the Briklay Ramp Calculator page.
// startRamp() wires up the controls and returns a cleanup function.

// ---- Rules. Change them here only. ----
const RULE = { riseIn: { mud: 18, bt: 12, cc: 6 }, wideFt: 40, wideExtraIn: 3, marginIn: 12, guide: 8, steep: 6, transFt: 4, carFt: 16 };
const ROADS = { mud: 'mud or gravel', bt: 'tar', cc: 'cement' }, WIDTHS = [20, 30, 40, 60, 80], LIM = { pw: [10, 300], pd: [15, 400], front: [0, 100] };
const TITLES = { gate: 'Ramp from the gate', inward: 'Ramp extended inward', two: 'Two-slope ramp' };
const PILL = { ok: ['ok', 'Works'], care: ['care', 'Works with care'], no: ['no', 'Does not fit'], na: ['no', 'Not needed'] };

const $ = i => document.getElementById(i);
const r1 = v => Math.round(v * 10) / 10, n = v => (Math.abs(v - Math.round(v)) < .05 ? String(Math.round(v)) : r1(v).toFixed(1));
const ftIn = f => { let t = Math.round(f * 12), a = Math.floor(t / 12), b = t % 12; return (a ? a + ' ft' : '') + (a && b ? ' ' : '') + (b ? b + ' in' : '') || '0 in'; };

export function startRamp() {
  let st = { road: 'bt', rw: 30, pw: 30, pd: 50, front: 10, h: null, sel: null };
  const ac = new AbortController(), on = (el, ev, fn) => el && el.addEventListener(ev, fn, { signal: ac.signal });

  function suggest() { const rise = RULE.riseIn[st.road] + (st.rw >= RULE.wideFt ? RULE.wideExtraIn : 0), tot = rise + RULE.marginIn; return { rise, tot, ft: Math.round(tot / 3) * 3 / 12 }; }
  function plan() {
    const H = st.h ?? suggest().ft, F = Math.max(0, st.front || 0), G = RULE.guide, t = RULE.transFt, N = H * G, o = {};
    const gr = F > 0 ? F / H : 0;
    o.gate = { len: F, status: gr >= G - .01 ? 'ok' : gr >= RULE.steep ? 'care' : 'no',
      note: gr >= G - .01 ? `${n(F)} ft long. Easy for a car.` : gr >= RULE.steep ? `${n(F)} ft long. A little steep. Low cars may touch.` : `Too steep. You have ${n(F)} ft, it needs ${n(N)} ft.` };
    const ext = Math.max(0, N - F), need = Math.max(N, F) + RULE.carFt, fits = need <= (st.pd || 0);
    o.inward = { len: Math.max(N, F), ext, status: ext < .05 ? 'na' : fits ? 'ok' : 'no',
      note: ext < .05 ? 'Not needed. The ramp fits in front.' : fits ? `${n(N)} ft long. The last ${n(ext)} ft run inside the house.` : `The plot is too short. It needs ${n(need)} ft, you have ${n(st.pd || 0)} ft.` };
    const mid = F > 2 * t + 2 ? (F - t) / H : 0;
    o.two = { len: F, mid, status: mid >= G - .01 ? 'ok' : mid >= RULE.steep ? 'care' : 'no',
      note: mid >= G - .01 ? `${n(F)} ft long. Soft start and soft finish.` : mid >= RULE.steep ? `${n(F)} ft long. Soft ends, a steeper middle.` : mid ? 'The middle would be too steep here.' : `Needs more than ${2 * t + 2} ft in front.` };
    const best = o.gate.status === 'ok' ? 'gate' : o.inward.status === 'ok' ? 'inward' : o.two.status === 'care' ? 'two' : o.gate.status === 'care' ? 'gate' : null;
    return { H, F, N, o, best };
  }
  function profile(type, p) {
    const { H, F, N } = p, t = RULE.transFt;
    if (type === 'inward') return [[0, 0], [Math.max(N, F), H]];
    if (type === 'two' && p.o.two.mid) { const s = H / (F - t); return [[0, 0], [t, t * s / 2], [F - t, H - t * s / 2], [F, H]]; }
    return [[0, 0], [Math.max(F, .01), H]];
  }
  const yAt = (pts, d) => { for (let i = 1; i < pts.length; i++) if (d <= pts[i][0]) { const a = pts[i - 1], b = pts[i]; return a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0]); } return pts[pts.length - 1][1]; };
  function car(cx, cy, deg, s) { return `<g transform="translate(${cx} ${cy}) rotate(${deg}) scale(${s})"><path d="M-6.6 -1V-2.5Q-6.5 -3.1 -5.6 -3.2L-3.5 -3.4L-2.1 -4.7Q-1.8 -5 -1.3 -5H2.5Q3.1 -5 3.5 -4.6L4.9 -3.3L6.1 -3.1Q6.6 -3 6.6 -2.4V-1Z" class="car"/><path d="M-1.9 -4.5L-3 -3.4H-.1V-4.5Z" class="glass"/><path d="M.4 -4.5V-3.4H4.2L3.1 -4.5Z" class="glass"/><circle cx="-4.1" cy="-1" r="1.05" class="ink"/><circle cx="4.1" cy="-1" r="1.05" class="ink"/><circle cx="-4.1" cy="-1" r=".42" class="stone"/><circle cx="4.1" cy="-1" r=".42" class="stone"/></g>`; }
  function side(type, p, W, Hh, big) {
    const pts = profile(type, p), end = pts[pts.length - 1][0], { H, F } = p, o = p.o[type], bad = o.status === 'no' && type !== 'inward';
    const roadFt = big ? 6 : 4, lead = big ? 9 : 3, span = Math.max(end, F, 8) + lead;
    const s = Math.min((W - (big ? 8 : 4)) / (span + roadFt), big ? 15 : 7), gx = W - (big ? 4 : 2) - roadFt * s, y0 = Hh - (big ? 66 : 9), X = f => gx - f * s, Y = f => y0 - f * s, yF = Y(H);
    const storey = Math.max(8, Math.min(8.5 * s, yF - (big ? 44 : 9))), wallX = X(Math.max(end, F)), sl = big ? 8 : 3;
    let g = `<rect x="0" y="${y0}" width="${W}" height="${big ? 12 : 4}" class="earth"/><rect x="${gx}" y="${y0}" width="${W - gx}" height="${big ? 12 : 4}" class="road"/>`;
    if (big && yF - storey - sl - 30 > 2) g += `<rect x="-2" y="${yF - storey - sl - 30}" width="${X(F) + 2}" height="30" class="wall"/>`;
    g += `<rect x="0" y="${yF}" width="${X(end)}" height="${y0 - yF}" class="stone"/>`;
    g += `<rect x="-2" y="${yF - storey}" width="${wallX + 2}" height="${storey}" class="wall"/>`;
    if (big && wallX > 74) { const dh = Math.min(storey - 8, 6.8 * s); g += `<rect x="${wallX - 30}" y="${yF - dh}" width="18" height="${dh}" class="slab"/><rect x="${Math.max(8, wallX - 78)}" y="${yF - dh}" width="26" height="${dh * .52}" class="glass" stroke="var(--ink)" stroke-width="1.5"/>`; }
    g += `<rect x="-2" y="${yF - storey - sl}" width="${X(F) + 2 + (big ? 5 : 2)}" height="${sl}" class="slab" ${big ? '' : 'stroke-width="1"'}/>`;
    if (end > F + .2) g += `<rect x="${X(F) - (big ? 1.5 : .8)}" y="${yF - storey}" width="${big ? 3 : 1.6}" height="${storey + (H - yAt(pts, F)) * s}" class="ink"/>`;
    g += `<path d="M${X(0)} ${y0} ${pts.slice(1).map(q => `L${X(q[0])} ${Y(q[1])}`).join(' ')} L${X(end)} ${y0}Z" class="ox"/>`;
    g += `<rect x="${gx - (big ? 2.5 : 1)}" y="${y0 - 5 * s}" width="${big ? 5 : 2}" height="${5 * s}" class="ink"/>`;
    g += `<path d="M0 ${y0}H${W}" class="ln" stroke-width="${big ? 2 : 1.4}" stroke-linecap="round"/>`;
    if (end >= 5) { const d = bad ? Math.min(3.2, end / 2) : end / 2, dy = yAt(pts, d), d2 = Math.min(end, d + 3), d1 = Math.max(0, d - 3), ang = Math.atan2((yAt(pts, d2) - yAt(pts, d1)), (d2 - d1)) * 180 / Math.PI; g += car(X(d), Y(dy) + .5, bad ? ang * .5 : ang, s); }
    if (big) {
      const t = (x, y, str, cls, sz, anc = 'middle', ls = 0) => `<text x="${x}" y="${y}" text-anchor="${anc}" font-size="${sz}" class="${cls}" ${ls ? `letter-spacing="${ls}"` : ''}>${str}</text>`;
      g += t((gx + W) / 2, y0 + 9.5, 'ROAD', 'tw', 9, 'middle', 1.5) + t(gx, y0 - 5 * s - 7, 'GATE', 'ts', 10, 'middle', 1.5);
      if (yF - storey - sl - 30 > 2) g += t(Math.max(34, X(F) / 2), yF - storey - sl - 11, 'HOUSE', 'ts', 10, 'middle', 1.5);
      g += `<path d="M${X(0)} ${y0 + 26}H${X(end)}M${X(0)} ${y0 + 20}v12M${X(end)} ${y0 + 20}v12" class="lno" stroke-width="2"/>` + t((X(0) + X(end)) / 2, y0 + 48, `Ramp ${n(end)} ft`, 'to', 16);
      if (type === 'inward' && o.ext > .05) g += t((X(0) + X(end)) / 2, y0 + 62, `${n(o.ext)} ft of it inside the house`, 'ts', 11.5);
      if (type === 'two' && o.mid) g += t((X(0) + X(end)) / 2, y0 + 62, 'soft start, steeper middle, soft finish', 'ts', 11.5);
      { const lb = `Floor ${ftIn(H)}`, w = lb.length * 6.3 + 12, cy = Math.min((y0 + yF) / 2, y0 - 11); g += `<rect x="5" y="${cy - 10}" width="${w}" height="20" rx="10" fill="#fff" stroke="var(--ink)" stroke-width="1.3"/>` + t(5 + w / 2, cy + 4.2, lb, 'ti', 11.5); }
      if (bad) g += `<circle cx="${X(Math.min(1.2, end / 3))}" cy="${y0 - 6}" r="11" fill="none" stroke="var(--ox)" stroke-width="2.5"/>` + t((X(0) + X(end)) / 2, y0 + 62, 'Too steep. The car scrapes here.', 'ts', 11.5);
    }
    return g;
  }
  function render() {
    const sg = suggest(), p = plan(), H = p.H, custom = st.h !== null && Math.abs(st.h - sg.ft) > .01;
    document.querySelectorAll('#roads .roadb').forEach(b => b.setAttribute('aria-checked', b.dataset.road === st.road));
    document.querySelectorAll('#widths .chip').forEach(b => b.setAttribute('aria-checked', +b.dataset.w === st.rw));
    for (const k of ['pw', 'pd', 'front']) if (document.activeElement !== $(k)) $(k).value = st[k] ?? '';
    const area = (st.pw || 0) * (st.pd || 0); $('plotSum').innerHTML = area ? `Your plot is about <b>${Math.round(area / 9)} sq yd</b>.` : 'Set the width and depth.';
    $('hBig').textContent = ftIn(H); $('hRange').textContent = custom ? `above today's road. We suggest ${ftIn(sg.ft)}.` : `above today's road. Anything from ${ftIn(Math.max(.5, sg.ft - .5))} to ${ftIn(sg.ft + .5)} is sensible.`;
    const tot = Math.max(H * 12, 1), a = Math.min(sg.rise, tot), left = Math.round(H * 12 - sg.rise); $('barA').style.width = (a / tot * 100) + '%'; $('barB').style.width = ((tot - a) / tot * 100) + '%';
    $('kRise').textContent = sg.rise + ' in'; $('kMargin').textContent = left > 0 ? left + ' in' : '0 in';
    const hE = $('height'); hE.value = H; hE.style.setProperty('--f', ((H - hE.min) / (hE.max - hE.min) * 100) + '%'); $('reset').hidden = !custom;
    $('hNote').textContent = left <= 0 ? 'Too low. After the road rises, water can run toward the house.' : custom && H < sg.ft ? 'Lower than we suggest. Shorter ramp, less safety.' : custom ? 'Higher than we suggest. More safety, longer ramp.' : '';
    const sel = (st.sel && p.o[st.sel]) ? st.sel : (p.best || 'gate'), v = $('verdict');
    if (p.best) { const b = p.o[p.best]; v.innerHTML = `<b>${TITLES[p.best]}</b><p>${b.note}</p>`; }
    else v.innerHTML = `<b>No ramp fits yet</b><p>With ${n(p.F)} ft in front, keep the floor at ${ftIn(Math.max(0, p.F / RULE.guide))} or lower. Or leave more space in front.</p>`;
    $('view').innerHTML = side(sel, p, 360, 262, true);
    $('opts').innerHTML = ['gate', 'inward', 'two'].map(k => { const x = p.o[k], pl = PILL[x.status]; return `<button class="opt" role="radio" aria-checked="${k === sel}" data-opt="${k}"><svg class="sv" viewBox="0 0 96 56" aria-hidden="true">${side(k, p, 96, 56, false)}</svg><span><span class="pills">${k === p.best ? '<span class="pill best">Best for you</span>' : ''}<span class="pill ${pl[0]}">${pl[1]}</span></span><h3>${TITLES[k]}</h3><p>${x.note}</p></span></button>`; }).join('');
    $('dH').textContent = ftIn(H); $('dR').textContent = p.best ? n(p.o[p.best].len) + ' ft' : 'No fit';
    const msg = `Ramp estimator: plot ${n(st.pw || 0)} x ${n(st.pd || 0)} ft, ${n(st.rw)} ft ${ROADS[st.road]} road, ${n(p.F)} ft from gate to house, floor height ${ftIn(H)}. ${p.best ? TITLES[p.best] + ', ' + n(p.o[p.best].len) + ' ft.' : 'No ramp fits yet.'} I want to check my plot.`;
    $('wa').href = 'https://wa.me/918330972705?text=' + encodeURIComponent(msg);
  }

  if (!$('roads')) return () => {};
  $('widths').innerHTML = WIDTHS.map(w => `<button class="chip" role="radio" data-w="${w}" aria-label="${w} feet">${w}<small>ft</small></button>`).join('');
  $('aRise').textContent = `${RULE.riseIn.mud} in on mud or gravel, ${RULE.riseIn.bt} in on tar, ${RULE.riseIn.cc} in on cement`;
  $('aWide').textContent = RULE.wideFt; $('aExtra').textContent = RULE.wideExtraIn; $('aMargin').textContent = RULE.marginIn; $('aGuide').textContent = RULE.guide; $('aSteep').textContent = RULE.steep; $('aTrans').textContent = RULE.transFt;
  on($('roads'), 'click', e => { const b = e.target.closest('.roadb'); if (b) { st.road = b.dataset.road; st.h = null; render(); } });
  on($('widths'), 'click', e => { const b = e.target.closest('.chip'); if (b) { st.rw = +b.dataset.w; st.h = null; render(); } });
  document.querySelectorAll('.rp .stp button').forEach(b => on(b, 'click', () => { const k = b.dataset.k, [lo, hi] = LIM[k]; st[k] = Math.min(hi, Math.max(lo, (st[k] || 0) + +b.dataset.d)); st.sel = null; render(); }));
  for (const k of ['pw', 'pd', 'front']) on($(k), 'input', e => { const v = parseFloat(e.target.value); st[k] = isNaN(v) ? null : Math.min(LIM[k][1], Math.max(0, v)); st.sel = null; render(); });
  on($('height'), 'input', e => { st.h = +e.target.value; st.sel = null; render(); });
  on($('reset'), 'click', () => { st.h = null; render(); });
  on($('opts'), 'click', e => { const b = e.target.closest('.opt'); if (b) { st.sel = b.dataset.opt; render(); } });
  on($('dGo'), 'click', () => $('rampCard').scrollIntoView({ behavior: 'smooth', block: 'start' }));
  render();
  return () => ac.abort();
}
