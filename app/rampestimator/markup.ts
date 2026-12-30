// Markup for the ramp estimator, ported from the Briklay Ramp Calculator page.
// The numbers, verdicts and drawings are filled in by ramp.js.

export const RAMP_MARKUP = `
<main>
<header>
  <a class="home" href="/" aria-label="Briklay home page"><img src="/ramp/mark.svg" alt=""><b>Briklay</b></a>
  <span class="eyebrow">Ramp estimator</span>
</header>
<div>
  <h1>How high to build, and <em>which ramp</em> to plan</h1>
  <p class="lede">Answer two things. See your floor height and your ramp.</p>
</div>

<section class="card" aria-labelledby="s1">
  <div class="step"><i>1</i><h2 id="s1">Your road</h2></div>
  <div class="lab" id="rtl">What kind of road is in front?</div>
  <div class="roads" role="radiogroup" aria-labelledby="rtl" id="roads">
    <button class="roadb" role="radio" data-road="mud"><svg class="sv" viewBox="0 0 88 24" aria-hidden="true"><rect x="2" y="9" width="84" height="10" rx="2" class="stone"/><circle cx="16" cy="14" r="1.7" class="ink"/><circle cx="32" cy="16" r="1.3" class="ink"/><circle cx="46" cy="13" r="1.7" class="ink"/><circle cx="62" cy="16" r="1.3" class="ink"/><circle cx="76" cy="14" r="1.5" class="ink"/></svg><b>Mud or gravel</b></button>
    <button class="roadb" role="radio" data-road="bt"><svg class="sv" viewBox="0 0 88 24" aria-hidden="true"><rect x="2" y="8" width="84" height="12" rx="2" class="road"/><path d="M10 14h10M27 14h10M44 14h10M61 14h10" stroke="#fff" stroke-width="2"/></svg><b>Tar road</b></button>
    <button class="roadb" role="radio" data-road="cc"><svg class="sv" viewBox="0 0 88 24" aria-hidden="true"><rect x="2" y="8" width="84" height="12" rx="2" class="stone"/><path d="M23 8v12M44 8v12M65 8v12" class="ln" stroke-width="1.5"/></svg><b>Cement road</b></button>
  </div>
  <div class="lab" id="rwl">How wide is it?</div>
  <div class="chips" role="radiogroup" aria-labelledby="rwl" id="widths"></div>
</section>

<section class="card" aria-labelledby="s2">
  <div class="step"><i>2</i><h2 id="s2">Your plot</h2></div>
  <div class="grid2">
    <div class="fld"><span class="lab" id="lpw">Width</span><div class="stp"><button type="button" data-k="pw" data-d="-5" aria-label="Reduce width">−</button><label><input id="pw" type="number" inputmode="numeric" aria-labelledby="lpw"><span>ft</span></label><button type="button" data-k="pw" data-d="5" aria-label="Increase width">+</button></div></div>
    <div class="fld"><span class="lab" id="lpd">Depth</span><div class="stp"><button type="button" data-k="pd" data-d="-5" aria-label="Reduce depth">−</button><label><input id="pd" type="number" inputmode="numeric" aria-labelledby="lpd"><span>ft</span></label><button type="button" data-k="pd" data-d="5" aria-label="Increase depth">+</button></div></div>
  </div>
  <div class="fld"><span class="lab" id="lfr">Space from the gate to the house</span><div class="stp"><button type="button" data-k="front" data-d="-1" aria-label="Reduce front space">−</button><label><input id="front" type="number" inputmode="decimal" aria-labelledby="lfr"><span>ft</span></label><button type="button" data-k="front" data-d="1" aria-label="Increase front space">+</button></div></div>
  <p class="hint" id="plotSum"></p>
</section>

<section class="card" aria-labelledby="s3" aria-live="polite">
  <div class="step"><i>3</i><h2 id="s3">Build your floor this high</h2></div>
  <div><div class="num" id="hBig"></div><p class="sub" id="hRange"></p></div>
  <div class="bar" aria-hidden="true"><i class="a" id="barA"></i><i class="b" id="barB"></i></div>
  <div class="key"><span class="ka"><b id="kRise"></b>the road may rise</span><span class="kb"><b id="kMargin"></b>your floor stays above it</span></div>
  <div>
    <div class="rowb"><label class="lab" for="height">Try another height</label><button class="link" id="reset" type="button" hidden>Use the suggested height</button></div>
    <input type="range" id="height" min="0.5" max="6" step="0.25" aria-describedby="hNote">
    <p class="hint" id="hNote"></p>
  </div>
</section>

<section class="card" aria-labelledby="s4" aria-live="polite" id="rampCard">
  <div class="step"><i>4</i><h2 id="s4">Your ramp</h2></div>
  <div class="verdict" id="verdict"></div>
  <div id="viewWrap"><svg id="view" class="sv" viewBox="0 0 360 262" role="img" aria-label="Side view: road, gate, ramp, car and house"></svg></div>
  <div class="lab">Tap a ramp to see it</div>
  <div class="opts" role="radiogroup" aria-label="Ramp types" id="opts"></div>
</section>

<a class="cta" id="wa" href="https://wa.me/918330972705" target="_blank" rel="noopener noreferrer">Send my numbers to Briklay on WhatsApp</a>
<p class="tel">WhatsApp <b>83309 72705</b></p>
<div class="how">
  <div class="eyebrow">How this is worked out</div>
  <ul>
    <li>Road rise allowed for: <span id="aRise"></span>. Roads <span id="aWide"></span> ft and wider get <span id="aExtra"></span> in more.</li>
    <li>Your floor is kept <span id="aMargin"></span> in above that future road.</li>
    <li>Ramp guide: <span id="aGuide"></span> ft of ramp for every 1 ft of height. Steeper than 1 in <span id="aSteep"></span> is not advised.</li>
    <li>Two-slope ramp: the first and last <span id="aTrans"></span> ft are half as steep as the middle.</li>
  </ul>
  <p>This is a planning guide, not a design drawing. Your car, drain and site levels can change the answer. Decide the ramp before the building starts, and confirm it with your engineer.</p>
</div>
<a class="visit" href="/"><img src="/ramp/mark.svg" alt="">Visit Briklay<span aria-hidden="true">→</span></a>
<div id="dock" aria-live="polite"><div><small>Floor height</small><b id="dH"></b></div><div><small>Ramp</small><b id="dR"></b></div><button type="button" id="dGo">See it</button></div>
</main>
`;
