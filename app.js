/* Exoplanet explorer: the chart of all planets, the chosen planet, the ranking. Data: planets.json (first row = column names). */
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], { clamp, css, mix, hex } = Planet;
  const nf = new Intl.NumberFormat("en-US"), still = matchMedia("(prefers-reduced-motion:reduce)").matches, FONT = 'Jost,"Century Gothic",Futura,sans-serif';
  const lg = Math.log10, dpr = () => Math.min(devicePixelRatio || 1, 2);
  const EARTH = { name: "Earth", r: 1, s: 1, zone: 2 };
  const HOW = { T: ["Transit", "Its star dimmed each time it passed in front"], R: ["Star's wobble", "Its pull made the star wobble"], M: ["Microlensing", "Its gravity bent the light of a star behind it"], I: ["Direct image", "Seen directly next to its star"], V: ["Other timing methods", "It tugged at a neighbour planet and shifted its timing"], E: ["Other timing methods", "It shifted the timing of eclipses in a double star"], A: ["Astrometry", "The star's position in the sky moved in a small loop"], B: ["Other methods", "The brightness of the star changed as it went round"], P: ["Other timing methods", "It shifted the pulses of a dead star"], U: ["Other timing methods", "It shifted the pulsations of its star"], K: ["Other methods", "It left a mark in the gas disc of a young star"] };
  const WHO = { "Transiting Exoplanet Survey Satellite (TESS)": "TESS" };

  /* ================================================================ words */
  const sig = (v, d) => { if (v === 0) return "0"; const e = Math.floor(lg(Math.abs(v))); return e >= d - 1 ? nf.format(Math.round(v / 10 ** (e - d + 1)) * 10 ** (e - d + 1)) : v.toFixed(d - 1 - e); };
  const times = v => v < 0.001 ? "less than 0.001" : v < 10 ? v.toFixed(v < 0.1 ? 3 : 2) : sig(v, 3);
  function year(p) { return p < 1 ? `${sig(p * 24, 2)} hours` : p < 100 ? `${sig(p, 2)} days` : p < 1000 ? `${Math.round(p)} days` : p / 365.25 < 10 ? `${(p / 365.25).toFixed(1)} years` : `${sig(p / 365.25, 2)} years`; }
  const far = ly => ly < 100 ? `${sig(ly, 3)} light-years` : `${sig(ly, ly < 1000 ? 3 : 2)} light-years`;
  function starWord(p) {
    if (/^PSR/.test(p.host)) return "pulsar"; if (p.rStar && p.rStar < 0.03) return "white dwarf"; const t = p.tStar;
    if (!t) return p.mStar && p.mStar < 0.075 ? "brown dwarf" : p.mStar && p.mStar < 0.6 ? "red dwarf" : "star"; if (t < 2300 && p.mStar && p.mStar < 0.08) return "brown dwarf"; if (p.rStar > 4) return t < 5000 ? "red giant" : "giant star";
    return t < 3900 ? "red dwarf" : t < 5300 ? "orange star" : t < 6000 ? "Sun-like star" : t < 7500 ? "yellow-white star" : "hot white star";
  }
  function sizeSay(r) { return r == null ? "Its size is not known." : r < 0.5 ? "Less than half as wide as Earth." : r < 0.8 ? "Smaller than Earth." : r <= 1.25 ? "About as wide as Earth." : r <= 1.6 ? "A little wider than Earth." : r < 3.4 ? `${r.toFixed(1)} times as wide as Earth, smaller than Neptune.` : r <= 4.5 ? "About as wide as Neptune." : r < 8.4 ? "Between Neptune and Saturn in size." : r <= 10 ? "About as wide as Saturn." : r <= 13 ? "About as wide as Jupiter." : `${(r / 11.21).toFixed(1)} times as wide as Jupiter.`; }
  function lightSay(s) { return s == null ? "" : s > 1.95 ? `gets ${s < 9.5 ? sig(s, 2) : sig(s, 2)} times Earth's starlight` : s > 1.02 ? `gets ${Math.round((s - 1) * 100)}% more light than Earth` : s >= 0.98 ? "gets the same amount of light as Earth" : s >= 0.1 ? `gets ${Math.round(s * 100)}% of the light Earth gets` : s >= 0.001 ? `gets only ${sig(s * 100, 2)}% of the light Earth gets` : "gets almost no light from its star"; }
  function verdict(p) { const w = starWord(p), a = /^[aeiou]/.test(w) ? "an" : "a", l = lightSay(p.s), o = p.p ? `circles ${a} ${w} once every ${year(p.p)}` : `belongs to ${a} ${w}`; return `${sizeSay(p.r)} It ${l ? l + " and " : ""}${o}.`; }
  const celsius = s => Math.round(254.6 * s ** 0.25 - 273.15), deg = c => `${c < 0 ? "−" : ""}${nf.format(Math.abs(c))} °C`;

  /* ================================================================ data */
  let all = [], bySlug = new Map(), ranked = [], sel = null;
  const state = { view: "chart", filter: "all", crit: { size: true, light: true, star: false, year: false }, shown: 10 };
  const REF = { size: 1, light: 1, star: 5772, year: 365.25 }, GET = { size: p => p.r, light: p => p.s, star: p => p.tStar, year: p => p.p }, LABEL = { size: "Size", light: "Starlight", star: "The star", year: "Year" };
  const apart = (v, ref) => Math.abs(v - ref) / (v + ref);
  function score(p) { let q = 0, n = 0; for (const k in REF) if (state.crit[k]) { const v = GET[k](p); if (v == null) return null; q += apart(v, REF[k]) ** 2; n++; } return 1 - Math.sqrt(q / n); }
  function rankAll() { for (const p of all) p.esi = score(p); ranked = all.filter(p => p.esi != null).sort((a, b) => b.esi - a.esi); all.forEach(p => p.rank = null); ranked.forEach((p, i) => p.rank = i + 1); }
  const FILTER = { all: () => true, small: p => p.r != null && p.r <= 1.6, light: p => p.zone === 2, both: p => p.r != null && p.r <= 1.6 && p.zone === 2 };
  let passes = FILTER.all;

  async function load() {
    const res = await fetch("planets.json"); if (!res.ok) throw new Error(res.status); const read = res.body.getReader(), parts = []; let n = 0;
    for (;;) { const { done, value } = await read.read(); if (done) break; parts.push(value); n += value.length; $("#wait").textContent = `Loading 6,488 planets, ${Math.round(n / 1024)} KB`; }
    const [cols, ...rows] = JSON.parse(await new Blob(parts).text());
    all = rows.map((r, i) => { const p = { i }; cols.forEach((c, k) => p[c] = r[k]); p.slug = p.name.normalize("NFD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); p.key = squash(p.name); p.col = css(Planet.colour(p.zone, p.s)); return p; });
    all.forEach(p => bySlug.set(p.slug, p));
  }

  /* ================================================================ the chart */
  const cv = $("#sky"), g = cv.getContext("2d"), box = $("#field"); let W = 0, H = 0, N = 0, now, from, to, t0 = 0, moving = false, seenView = null;
  const make = n => ({ x: new Float32Array(n), y: new Float32Array(n), r: new Float32Array(n) });
  const SOLAR = [["Mercury", 0.383, 6.67], ["Venus", 0.949, 1.911], ["Mars", 0.532, 0.431], ["Jupiter", 11.21, 0.037], ["Saturn", 9.45, 0.011], ["Uranus", 4.01, 0.0027], ["Neptune", 3.88, 0.0011]];
  const pad = () => ({ l: W < 520 ? 42 : 46, r: 14, t: 26, b: W < 520 ? 44 : 48 });
  const DOM = { chart: { x0: 4.35, x1: -3.05, y0: lg(0.27), y1: lg(34) }, near: { x0: lg(2.45), x1: lg(0.17), y0: lg(0.63), y1: lg(1.72) } };
  const scale = v => { const m = pad(), d = DOM[v]; return { x: s => m.l + (d.x0 - lg(s)) / (d.x0 - d.x1) * (W - m.l - m.r), y: r => m.t + (d.y1 - lg(r)) / (d.y1 - d.y0) * (H - m.t - m.b), m }; };
  const unit = () => clamp(Math.min(W * 0.75, H) * 0.029, 8, 17);                                    // pixels per Earth radius in the close-up
  const tray = () => Math.floor(Math.min(150, W * 0.2) / (dot() * 2.5));                              // columns of the block of planets without data
  const dot = () => clamp(Math.min(W, H * 1.4) / 330, 1.7, 2.7);

  function place(view, out) {
    const r0 = dot(), m = pad(), near = [];
    if (view === "chart" || view === "near") {
      const s = scale(view); let k = 0; const per = tray();
      for (const p of all) {
        const i = p.i;
        if (p.r == null || p.s == null) { if (view === "chart") { out.x[i] = W - m.r - 4 - (k % per) * r0 * 2.5; out.y[i] = H - m.b - 8 - Math.floor(k / per) * r0 * 2.5; k++; } else { out.x[i] = W + 60; out.y[i] = H + 60; } out.r[i] = r0; continue; }
        if (view === "chart") { out.x[i] = clamp(s.x(p.s), m.l + 3, W - m.r - 3); out.y[i] = clamp(s.y(p.r), m.t + 3, H - m.b - 3); out.r[i] = r0; }
        else { const x = s.x(p.s), y = s.y(p.r), inside = x > m.l && x < W && y > m.t - 12 && y < H - m.b; out.x[i] = x <= m.l ? -70 : x >= W ? W + 70 : x; out.y[i] = y <= m.t - 12 ? -70 : y >= H - m.b ? H + 70 : y; if (inside) { out.r[i] = p.r * unit(); near.push(i); } else { out.r[i] = r0; if (out.x[i] > 0 && out.x[i] < W && out.y[i] > 0 && out.y[i] < H) out.y[i] = -70; } }
      }
      if (view === "near") apartFrom(near, out, s);
    } else if (view === "map") {
      const c = centre(); let k = 0;
      for (const p of all) { const i = p.i; out.r[i] = r0 * 0.94; if (p.ly == null) { out.x[i] = W - m.r - 4 - (k % 14) * r0 * 2.5; out.y[i] = H - 14 - Math.floor(k / 14) * r0 * 2.5; k++; continue; } const a = p.gl * Math.PI / 180, q = c.r(p.ly); out.x[i] = c.x - Math.sin(a) * q; out.y[i] = c.y - Math.cos(a) * q; }
    } else {
      const c = columns(), n = {}; for (const p of order) { const j = n[p.year] = (n[p.year] ?? -1) + 1, x0 = c.x(p.year); out.x[p.i] = x0 + (j % c.per + 0.5) * c.d + (c.w - c.per * c.d) / 2; out.y[p.i] = c.base - (Math.floor(j / c.per) + 0.5) * c.dy; out.r[p.i] = c.d * 0.45; }
    }
  }
  /* planets that would hide each other in the close-up are moved apart a little; Earth keeps its place */
  function apartFrom(ids, out, s) {
    const n = ids.length, X = ids.map(i => out.x[i]), Y = ids.map(i => out.y[i]), R = ids.map(i => out.r[i]), hx = [...X], hy = [...Y], e = unit(), ex = s.x(1), ey = s.y(1);
    for (let t = 0; t < 160; t++) for (let a = 0; a < n; a++) {
      let dx = X[a] - ex, dy = Y[a] - ey, d = Math.hypot(dx, dy) || 1, over = R[a] + e + 2 - d; if (over > 0) { X[a] += dx / d * over; Y[a] += dy / d * over; }
      for (let b = a + 1; b < n; b++) { dx = X[a] - X[b]; dy = Y[a] - Y[b]; d = Math.hypot(dx, dy) || 1; over = (R[a] + R[b] + 1 - d) / 2; if (over > 0) { X[a] += dx / d * over; Y[a] += dy / d * over; X[b] -= dx / d * over; Y[b] -= dy / d * over; } }
      X[a] += (hx[a] - X[a]) * 0.02; Y[a] += (hy[a] - Y[a]) * 0.02; Y[a] = Math.min(Y[a], H - s.m.b - R[a] - 1); X[a] = clamp(X[a], s.m.l + R[a], W - R[a] - 2); Y[a] = Math.max(Y[a], s.m.t + 20);
    }
    ids.forEach((i, k) => { out.x[i] = X[k]; out.y[i] = Y[k]; });
  }
  const centre = () => { const R = Math.min(W * 0.5 - 12, H * 0.5 - 20), a = lg(3), b = lg(32000); return { x: W / 2, y: H / 2 + 13, R, r: ly => (lg(Math.max(ly, 3.2)) - a) / (b - a) * R }; };
  let order = [], perYear = {};
  function columns() { const y0 = 1992, n = 35, l = 10, w = (W - 20) / n, base = H - 30, top = 34, max = 1503; let d = 7; for (; d > 1; d -= 0.05) { const per = Math.max(1, Math.floor((w - (w > 14 ? 3 : 1.4)) / d)); if (Math.ceil(max / per) * d <= base - top) return { x: y => l + (y - y0) * w, w, per, d, dy: Math.min((base - top) / Math.ceil(max / per), d * 1.3), base, y0 }; } return { x: y => l + (y - y0) * w, w, per: 4, d: 1, dy: 1, base, y0 }; }

  function size() {
    const b = box.getBoundingClientRect(); W = b.width; H = b.height; const k = dpr(); cv.width = Math.round(W * k); cv.height = Math.round(H * k); g.setTransform(k, 0, 0, k, 0, 0);
    if (!N) return; place(state.view, to); if (!moving) { now.x.set(to.x); now.y.set(to.y); now.r.set(to.r); } draw(moving ? 0.5 : 1);
  }
  function go(view, quick) {
    seenView = state.view; state.view = view; from.x.set(now.x); from.y.set(now.y); from.r.set(now.r); place(view, to); if (still || quick) { now.x.set(to.x); now.y.set(to.y); now.r.set(to.r); moving = false; draw(1); return; }
    t0 = performance.now(); if (!moving) { moving = true; requestAnimationFrame(step); }
  }
  function step(ms) {
    const t = (ms - t0) / 1250; if (t >= 1) { now.x.set(to.x); now.y.set(to.y); now.r.set(to.r); moving = false; draw(1); return; }
    for (let i = 0; i < N; i++) { let u = clamp((t - (i * 0.618 % 1) * 0.32) / 0.68, 0, 1); u = u * u * (3 - 2 * u); now.x[i] = from.x[i] + (to.x[i] - from.x[i]) * u; now.y[i] = from.y[i] + (to.y[i] - from.y[i]) * u; now.r[i] = from.r[i] + (to.r[i] - from.r[i]) * u; }
    draw(clamp((t - 0.62) / 0.38, 0, 1)); requestAnimationFrame(step);
  }

  const txt = (s, x, y, o = {}) => { g.font = `${o.w || 500} ${o.s || 14}px ${FONT}`; g.textAlign = o.a || "left"; g.textBaseline = o.b || "alphabetic"; if (o.halo) { g.lineJoin = "round"; g.lineWidth = 4; g.strokeStyle = o.halo; g.strokeText(s, x, y); } g.fillStyle = o.c || "#c0b7d6"; g.fillText(s, x, y); };
  const line = (x0, y0, x1, y1, c, w = 1, dash = []) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]); };
  const BG = "#0b0813";

  function backdrop(view) {
    const small = W < 520;
    if (view === "chart" || view === "near") {
      const s = scale(view), m = s.m, b = H - m.b, close = view === "near"; const zg = g.createLinearGradient(s.x(1.95), 0, s.x(0.2), 0); zg.addColorStop(0, "#56c7ff00"); zg.addColorStop(0.1, "#56c7ff2b"); zg.addColorStop(0.8, "#56c7ff2b"); zg.addColorStop(1, "#56c7ff00"); g.fillStyle = zg; g.fillRect(s.x(1.95), m.t, s.x(0.2) - s.x(1.95), b - m.t);
      for (const v of close ? [2, 1.5, 1, 0.7, 0.5, 0.3, 0.2] : small ? [1e4, 100, 1, 0.01] : [1e4, 1e3, 100, 10, 1, 0.1, 0.01]) { line(s.x(v), m.t, s.x(v), b, v === 1 ? "#ffffff40" : "#ffffff14"); txt(v >= 1 ? nf.format(v) + "×" : v + "×", s.x(v), b + 18, { a: "center", c: v === 1 ? "#fff" : undefined }); }
      for (const v of close ? [0.7, 0.8, 0.9, 1, 1.2, 1.4, 1.6] : [0.5, 1, 2, 4, 8, 16]) { line(m.l, s.y(v), W - m.r, s.y(v), v === 1 ? "#ffffff40" : "#ffffff14"); txt(v + "×", m.l - 6, s.y(v), { a: "right", b: "middle", c: v === 1 ? "#fff" : undefined }); }
      txt("starlight, Earth = 1", (m.l + W - m.r) / 2, b + 38, { a: "center" }); txt("size, Earth = 1", 8, 16);
      if (!close) { txt("right light", s.x(0.62), m.t + 16, { a: "center", c: "#8adaff", w: 600 }); txt("too much light", s.x(small ? 300 : 900), m.t + 16, { a: "center" }); if (!small) txt("too little", s.x(0.03), m.t + 16, { a: "center" }); const top = b - 14 - Math.ceil(383 / tray()) * dot() * 2.5; const long = "383 with no size or starlight"; g.font = `500 13.5px ${FONT}`; const fits = W - m.r - 2 - g.measureText(long).width > s.x(1) + 70; txt(fits ? long : "383 unknown", W - m.r - 2, top, { a: "right", s: 13.5 }); if (!small) txt("less", W - m.r, b + 18, { a: "right" }); }
      else txt("right light for liquid water", s.x(0.6), b - 12, { a: "center", c: "#8adaff", w: 600, s: 15 });
    } else if (view === "map") {
      const c = centre(); for (const v of [10, 100, 1000, 10000]) { g.strokeStyle = "#ffffff26"; g.lineWidth = 1; g.beginPath(); g.arc(c.x, c.y, c.r(v), 0, 7); g.stroke(); }
    } else { const c = columns(); line(8, c.base + 1, W - 8, c.base + 1, "#ffffff40"); for (let y = 1992; y <= 2026; y++) if (small ? y % 10 === 0 || y === 2026 && 0 : y % 5 === 0 || y === 1992 && 0) txt(y, c.x(y) + c.w / 2, c.base + 19, { a: "center" }); }
  }

  function overlay(view) {
    const small = W < 520, tag = (n, x, y, o) => txt(n, x, y, { halo: BG, ...o });
    if (view === "chart") {
      const s = scale(view); for (const [n, r, f] of SOLAR) { const x = s.x(f), y = s.y(r); g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 4, 0, 7); g.stroke(); const left = /Ven|Ura|Nep/.test(n); if (!small || /Jup|Ven/.test(n)) tag(n, x + (left ? -8 : 8), y + (n === "Neptune" ? 21 : n === "Uranus" ? -7 : 5), { s: 13.5, c: "#fff", a: left ? "right" : "left" }); }
      const x0 = s.x(1.62), x1 = s.x(0.21), y0 = s.y(1.6), y1 = s.y(0.6); g.strokeStyle = "#8adaff"; g.lineWidth = 1.6; g.beginPath(); g.roundRect(x0, y0, x1 - x0, y1 - y0, 6); g.stroke(); small ? tag("32 close to Earth", x0 - 7, y1 - 3, { c: "#8adaff", w: 600, s: 14, a: "right" }) : tag("32 close to Earth", x1 + 7, y0 + 15, { c: "#8adaff", w: 600, s: 14.5 });
      home(s.x(1), s.y(1), 6);
    }
    if (view === "near") {
      const s = scale(view), k = unit(), outside = []; for (const [n, r, f] of SOLAR.slice(1, 3)) { const x = s.x(f), y = s.y(r); if (y > H - s.m.b + 4) continue; g.strokeStyle = "#fff"; g.lineWidth = 1.6; g.setLineDash([4, 3]); g.beginPath(); g.arc(x, y, r * k, 0, 7); g.stroke(); g.setLineDash([]); outside.push([n, x, y, r * k]); }
      const ex = s.x(1), ey = s.y(1); g.drawImage(Planet.sprite(EARTH, 48), ex - k * 52 / 48, ey - k * 52 / 48, k * 104 / 48, k * 104 / 48); const taken = [[ex - k - 2, ey - k - 2, ex + k + 2, ey + k + 2]];
      const near = ranked.length ? all.filter(p => passes(p) && now.r[p.i] > dot() * 1.8 && now.x[p.i] > s.m.l && now.x[p.i] < W).sort((a, b) => (b === sel) - (a === sel) || size2(b) - size2(a)) : []; near.forEach(p => { const r = now.r[p.i]; taken.push([now.x[p.i] - r, now.y[p.i] - r, now.x[p.i] + r, now.y[p.i] + r]); });
      const label = (t, x, y, r, o) => { g.font = `600 ${o.s}px ${FONT}`; const w = g.measureText(t).width; for (const [bx, by] of [[x + r + 5, y - 8], [x - w / 2, y + r + 2], [x - r - 5 - w, y - 8], [x - w / 2, y - r - 18], [x + r * 0.7 + 3, y - r - 13], [x + r * 0.7 + 3, y + r * 0.7]]) { const q = [bx - 1, by, bx + w + 1, by + 16]; if (q[0] < s.m.l || q[2] > W - 4 || q[1] < s.m.t || q[3] > H - s.m.b || taken.some(z => q[0] < z[2] && q[2] > z[0] && q[1] < z[3] && q[3] > z[1])) continue; taken.push(q); tag(t, bx, by + 13, { ...o, w: 600 }); return true; } return false; };
      outside.forEach(([n, x, y, r]) => taken.push([x - r, y - r, x + r, y + r])); label("Earth", ex, ey, k, { c: "#fff", s: 17 }); outside.forEach(([n, x, y, r]) => label(n, x, y, r, { c: "#fff", s: 14 })); near.slice(0, small ? 16 : 46).forEach(p => label(p.name, now.x[p.i], now.y[p.i], now.r[p.i], { c: p === sel ? "#fff" : p.zone === 2 ? "#bfe8ff" : "#e6d9c3", s: small ? 13 : 14 }));
    }
    if (view === "map") {
      const c = centre(); let own = null; if (sel) { const x = now.x[sel.i], y = now.y[sel.i], r = Math.max(now.r[sel.i] + 3, 7); g.font = `600 16px ${FONT}`; const w = g.measureText(sel.name).width; own = x > W * 0.7 ? [x - r - 6 - w, x - r - 6, y] : [x + r + 6, x + r + 6 + w, y]; }
      for (const v of [10, 100, 1000, 10000]) { const t = `${nf.format(v)} light-years`, d = c.r(v) * 0.72; g.font = `500 13px ${FONT}`; const w = g.measureText(t).width / 2 + 4, hit = own && c.x + d + w > own[0] && c.x + d - w < own[1] && Math.abs(c.y + d - own[2] + 6) < 20, k = hit ? -1 : 1; tag(t, c.x + d * k, c.y + d * k + 4, { s: 13, a: "center", c: "#fff" }); }
      const at = (l, ly) => [c.x - Math.sin(l * Math.PI / 180) * c.r(ly), c.y - Math.cos(l * Math.PI / 180) * c.r(ly)], bold = { w: 600, c: "#fff", s: small ? 14 : 15.5 };
      tag(small ? "to the galactic centre" : "towards the centre of the Milky Way", c.x, Math.max(15, c.y - c.r(29000) - 12), { ...bold, a: "center" }); const [kx, ky] = at(76, 11000); g.font = `600 ${bold.s}px ${FONT}`; if (kx - 10 < g.measureText("The Kepler telescope").width) { const [x, y] = at(70, 9000); tag("Kepler stared", x + 6, y - 38, { ...bold, a: "center" }); tag("this way", x + 6, y - 21, { ...bold, a: "center" }); } else { tag("The Kepler telescope", kx - 6, ky - 4, { ...bold, a: "right" }); tag("stared this way", kx - 6, ky + 14, { ...bold, a: "right" }); }
      txt("28 with no distance", W - 16, H - 14 - 2 * dot() * 2.5 - 5, { a: "right", s: 13.5 }); home(c.x, c.y, 5, "Sun");
    }
    if (view === "years") { const c = columns(); for (const y of small ? [2016] : [2014, 2016, 2021]) { const n = perYear[y], x = c.x(y) + c.w / 2, top = c.base - Math.ceil(n.all / c.per) * c.dy; const over = y === 2021, lx = over ? x : x - c.w / 2 - 6, ly = over ? top - 26 : top + 14, a = over ? "center" : "right"; tag(`${y}: ${nf.format(n.all)}`, lx, ly, { a, c: "#fff", w: 600, s: 16 }); if (n.kepler / n.all > 0.5) tag(`${nf.format(n.kepler)} by Kepler`, lx, ly + 18, { a, s: 14 }); } }
  }
  const size2 = p => p.esi ?? 0;
  function home(x, y, r, name = "Earth") { g.fillStyle = name === "Sun" ? "#ffe9b8" : "#fff"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = name === "Sun" ? "#ffb84d" : "#1c78c8"; g.lineWidth = 3; g.stroke(); txt(name, x + r + 5, y + (name === "Sun" ? 5 : 19), { c: "#fff", w: 600, s: 16, halo: BG }); }

  const want = [];
  function draw(a) {
    g.clearRect(0, 0, W, H); g.globalAlpha = a; backdrop(state.view); g.globalAlpha = 1; const groups = new Map(), balls = [], lim = dot() * 1.8;
    for (const p of all) { const x = now.x[p.i], y = now.y[p.i]; if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue; const ok = passes(p); if (now.r[p.i] > lim) { balls.push(p); continue; } const k = ok ? p.col : "dim"; (groups.get(k) || groups.set(k, []).get(k)).push(p.i); }
    const paint = (k, ids) => { g.fillStyle = k === "dim" ? "#8a83a33a" : k; g.beginPath(); for (const i of ids) { const r = now.r[i]; g.moveTo(now.x[i] + r, now.y[i]); g.arc(now.x[i], now.y[i], r, 0, 6.2832); } g.fill(); };
    if (groups.has("dim")) paint("dim", groups.get("dim")); g.globalAlpha = 0.92; for (const [k, ids] of groups) if (k !== "dim") paint(k, ids); g.globalAlpha = 1;
    balls.sort((p, q) => q.r - p.r); let made = 0; if (state.view === "near" && !moving) { const m = pad(); g.save(); g.beginPath(); g.rect(m.l, m.t - 26, W, H - m.b - m.t + 26); g.clip(); } for (const p of balls) { const r = now.r[p.i], x = now.x[p.i], y = now.y[p.i], ok = passes(p), key = p.name + "|48"; g.globalAlpha = ok ? 1 : 0.14; if (p.pic || (!moving && made++ < 9)) { p.pic ||= Planet.sprite(p, 48); g.drawImage(p.pic, x - r * 52 / 48, y - r * 52 / 48, r * 104 / 48, r * 104 / 48); } else { g.fillStyle = p.col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
    if (state.view === "near" && !moving) g.restore(); g.globalAlpha = a; overlay(state.view); g.globalAlpha = 1; if (!moving && made > 9) requestAnimationFrame(() => !moving && draw(1));
    if (sel) { const x = now.x[sel.i], y = now.y[sel.i], r = Math.max(now.r[sel.i] + 3, 7); g.strokeStyle = "#fff"; g.lineWidth = 2.4; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); if (!moving && state.view === "chart" && Math.hypot(x - scale("chart").x(1), y - scale("chart").y(1)) < 95) { const top = scale("chart").y(1.6) - 12, lx = Math.min(x + 26, W - 160); line(x + 3, y - r, lx - 3, top + 3, "#ffffffb0", 1.4); txt(sel.name, lx, top, { c: "#fff", w: 600, s: 16, halo: BG }); } else if (!moving && state.view !== "near") { const right = x > W * 0.7; txt(sel.name, x + (right ? -r - 6 : r + 6), y - 7, { a: right ? "right" : "left", c: "#fff", w: 600, s: 16, halo: BG }); } }
  }
  function hit(e, reach) { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = null, bd = 1e9; for (const p of all) { if (!passes(p)) continue; const d = Math.hypot(now.x[p.i] - x, now.y[p.i] - y) - now.r[p.i]; if (d < bd) { bd = d; best = p; } } return bd <= reach ? { p: best, x: now.x[best.i], y: now.y[best.i] } : null; }
  cv.addEventListener("pointermove", e => {
    if (e.pointerType === "touch" || moving || !N) return; const h = hit(e, 7), tip = $("#tip"); if (!h) { tip.hidden = true; return; }
    tip.replaceChildren(Object.assign(document.createElement("b"), { textContent: h.p.name }), document.createTextNode([h.p.r != null && `${times(h.p.r)}× Earth's size`, h.p.s != null && `${times(h.p.s)}× its light`, state.view === "map" && h.p.ly && far(h.p.ly), state.view === "years" && `found in ${h.p.year}`].filter(Boolean).join(", ") || "size and light unknown"));
    tip.hidden = false; const w = tip.offsetWidth, th = tip.offsetHeight; tip.style.left = clamp(h.x + 14 + w > W ? h.x - w - 14 : h.x + 14, 4, W - w - 4) + "px"; tip.style.top = clamp(h.y - th - 10, 4, H - th - 4) + "px";
  });
  cv.addEventListener("pointerleave", () => $("#tip").hidden = true);
  cv.addEventListener("click", e => { const h = hit(e, 22); if (h) { $("#tip").hidden = true; choose(h.p); } });

  const SAY = { chart: "Every dot is a planet. Further left means more starlight, higher up means bigger. Blue dots get the right amount of light for liquid water.", near: "The same chart, zoomed in on Earth, with the planets to scale. Earth has company, but almost all of it circles red dwarfs. Planets that would overlap are moved apart a little.", map: "The Sun is in the middle and each ring is ten times farther. We have looked hard in only a few directions, most of all where Kepler was pointed.", years: "One column per year. The two tall columns are large batches from the Kepler space telescope." };
  function setView(v) { $$("#views button").forEach(b => b.setAttribute("aria-pressed", b.dataset.view === v)); $("#say").textContent = SAY[v]; $("#tip").hidden = true; go(v); }
  $("#views").addEventListener("click", e => { const b = e.target.closest("button"); if (b && b.dataset.view !== state.view) setView(b.dataset.view); });
  function setFilter(id, fn, el) { state.filter = id; passes = fn; $$("#filters .chip,.hbar").forEach(b => b.setAttribute("aria-pressed", b === el)); if (!el) $('[data-filter="all"]').setAttribute("aria-pressed", true); const bar = el?.classList.contains("hbar"); $("#only").hidden = !bar; if (bar) { $("#only").setAttribute("aria-pressed", true); $("#only").firstChild.textContent = id + " "; $("#only b").textContent = el.querySelector("b").textContent; } if (!moving) draw(1); }
  $("#only").onclick = e => { e.stopPropagation(); setFilter("all", FILTER.all, null); };
  $("#filters").addEventListener("click", e => { const b = e.target.closest(".chip"); if (b) setFilter(b.dataset.filter, FILTER[b.dataset.filter], b); });

  /* ================================================================ the chosen planet */
  const globeCv = $("#globes"), gg = globeCv.getContext("2d"), ringCv = $("#orbit"), og = ringCv.getContext("2d"); let pair = null, sys = null, turn = 0;
  function choose(p, quiet) {
    if (!p) return; sel = p; $("#name").textContent = p.name; $("#verdict").textContent = verdict(p) + (p.disputed ? " Some astronomers doubt that it exists." : "");
    $("#rank").textContent = p.rank ? p.rank === 1 ? `Closest match of ${nf.format(ranked.length)} planets` : `Number ${nf.format(p.rank)} of ${nf.format(ranked.length)} by similarity to Earth` : "No score: too little is known"; $("#score").textContent = p.esi == null ? "?" : p.esi.toFixed(2);
    $("#parts").innerHTML = Object.keys(REF).filter(k => state.crit[k]).map(k => { const v = GET[k](p), l = v == null ? null : 1 - apart(v, REF[k]); return `<div><span>${LABEL[k]}</span><i style="--w:${l == null ? 0 : l * 100}%"></i><span>${l == null ? "?" : l.toFixed(2)}</span></div>`; }).join("");
    $("#prev").disabled = !p.rank || p.rank === 1; $("#next").disabled = !p.rank || p.rank === ranked.length;
    facts(p); heroPrep(); orbitPrep(); $$("#list .row").forEach(r => r.setAttribute("aria-current", r.dataset.slug === p.slug)); if (!moving && N) draw(1); if (!quiet) try { history.replaceState(null, "", "#" + p.slug); } catch { }
  }
  function facts(p) {
    const c = p.s != null ? celsius(p.s) : null, m = p.m, w = starWord(p), rows = [];
    rows.push(["Size", p.r == null ? "unknown" : `${times(p.r)} × Earth`, p.r == null ? "" : p.rEst ? "estimated from its mass" : "measured"]);
    rows.push(["Mass", m == null ? "unknown" : `${{ min: "at least ", max: "less than ", est: "about ", ok: "" }[p.mKind]}${times(m)} × Earth`, m == null ? "" : { min: "the least it can be; the tilt of the orbit is unknown", max: "an upper limit", est: "estimated from its size", ok: "measured" }[p.mKind]]);
    rows.push(["Starlight", p.s == null ? "unknown" : `${times(p.s)} × Earth`, p.s == null ? "" : `${deg(c)} without any warming by air. Earth by this rule: −18 °C`]);
    rows.push(["Its year", p.p ? year(p.p) : "unknown", !p.a ? "" : p.a < 0.95 ? `${sig(1 / p.a, 2)} times closer to its star than Earth is to the Sun` : p.a <= 1.05 ? "about as far from its star as Earth is from the Sun" : `${sig(p.a, 2)} times farther from its star than Earth is from the Sun`]);
    rows.push(["Its star", (w[0].toUpperCase() + w.slice(1)) + (p.tStar ? `, ${nf.format(Math.round(p.tStar - 273))} °C` : ""), [p.rStar && `${sig(p.rStar, 2)} × as wide as the Sun`, p.nPlanets > 1 && `${p.nPlanets} known planets`, p.nStars > 1 && `${p.nStars} stars in the system`].filter(Boolean).join(", ")]);
    const left = p.ly ? Math.round(2026 - p.ly) : 0; rows.push(["Distance", p.ly == null ? "unknown" : far(p.ly), [`in the constellation ${p.con}`, p.ly && p.ly < 2000 && left > 0 && `its light set out in ${left < 1000 ? "AD " : ""}${left}`].filter(Boolean).join(", ")]);
    rows.push(["Found", `${p.year}, ${WHO[p.where] || p.where}`, HOW[p.how][1]]);
    $("#facts").replaceChildren(...rows.map(([a, b, d]) => { const r = document.createElement("div"), t = document.createElement("dt"), v = document.createElement("dd"); t.textContent = a; v.textContent = b; if (d) { const s = document.createElement("small"); s.textContent = d; v.append(s); } r.append(t, v); return r; }));
  }
  const fit = (c, x) => { const b = c.getBoundingClientRect(), k = dpr(); c.width = Math.max(2, Math.round(b.width * k)); c.height = Math.max(2, Math.round(b.height * k)); x.setTransform(k, 0, 0, k, 0, 0); return { w: b.width, h: b.height, k }; };
  function heroPrep() {
    if (!sel) return; const f = fit(globeCv, gg), two = f.h > 330 && sel.a && sel.rStar, hp = two ? f.h * 0.6 : f.h, r = sel.r ?? 1, gap = Math.max(24, f.w * 0.06), u = Math.min((hp * 0.5 - 27) / Math.max(r, 1), (f.w - 30 - gap) / (2 * r + 2)), rp = Math.max(r * u, 1.5), re = Math.max(u, 1.5), x0 = (f.w - rp * 2 - re * 2 - gap) / 2;
    pair = { ...f, rp, re, y: hp * 0.5 - 8, hp, px: x0 + rp, ex: x0 + rp * 2 + gap + re, a: new Planet.Globe(rp * f.k), b: new Planet.Globe(re * f.k, 0.4), ta: Planet.texture(sel, 512), tb: Planet.earthTexture(512), tint: mix(Planet.starColour(sel.tStar), [255, 255, 255], 0.55), air: Planet.colour(sel.zone, sel.s), suns: two ? sel.rStar / sel.a : 0 }; hero();
  }
  const names = (s, x, y, o = {}) => { gg.font = `${o.w || 500} ${o.s || 16}px ${FONT}`; gg.textAlign = o.a || "center"; gg.fillStyle = o.c || "#fff"; gg.fillText(s, x, y); return gg.measureText(s).width; };
  function disc(x, y, r, c) { const h = gg.createRadialGradient(x, y, r * 0.9, x, y, r + 14); h.addColorStop(0, `rgba(${c.map(Math.round)},.5)`); h.addColorStop(1, `rgba(${c.map(Math.round)},0)`); gg.fillStyle = h; gg.beginPath(); gg.arc(x, y, r + 14, 0, 7); gg.fill(); const b = gg.createRadialGradient(x, y, 0, x, y, r); b.addColorStop(0, css(mix(c, [255, 255, 255], 0.55))); b.addColorStop(1, css(c)); gg.fillStyle = b; gg.beginPath(); gg.arc(x, y, r, 0, 7); gg.fill(); }
  function hero() {
    const q = pair; if (!q) return; gg.clearRect(0, 0, q.w, q.h); const y = q.y, a = q.a.paint(q.ta, -turn * 0.8 + 0.2, q.tint, q.air); gg.drawImage(a, q.px - q.a.n / 2 / q.k, y - q.a.n / 2 / q.k, q.a.n / q.k, q.a.n / q.k); const b = q.b.paint(q.tb, -turn + 0.52, [255, 255, 255], [150, 205, 255]); gg.drawImage(b, q.ex - q.b.n / 2 / q.k, y - q.b.n / 2 / q.k, q.b.n / q.k, q.b.n / q.k);
    const by = Math.min(q.hp - 6, y + Math.max(q.rp, q.re) + 23); names("Earth", clamp(q.ex, 26, q.w - 26), by); gg.font = `500 16px ${FONT}`; const n = sel.r == null ? sel.name + ", size unknown" : sel.name, w = gg.measureText(n).width; names(n, clamp(q.px, w / 2 + 10, Math.max(w / 2 + 10, clamp(q.ex, 26, q.w - 26) - 34 - w / 2)), by);
    if (!q.suns) return; const s = q.suns, H2 = q.h - q.hp, top = Math.min(H2 * 0.3, 46), us = Math.min(top / Math.max(s, 1), 30), rs = Math.max(s * us, 1), ro = Math.max(us, 1), cy = q.hp + H2 * 0.42, l = q.w * 0.3, r = q.w * 0.76; gg.strokeStyle = "#ffffff24"; gg.lineWidth = 1; gg.beginPath(); gg.moveTo(20, q.hp + 2); gg.lineTo(q.w - 20, q.hp + 2); gg.stroke();
    disc(l, cy, rs, Planet.starColour(sel.tStar)); disc(r, cy, ro, Planet.starColour(5772)); names("its sun in its sky", l, q.h - 30); names(`${sig(s, 2)}× as wide as ours`, l, q.h - 12, { s: 14.5, c: "#c0b7d6", w: 400 }); names("our Sun in our sky", r, q.h - 30);
  }

  const ZONE = [[1.776, 2.136e-4, 2.533e-8, -1.332e-11, -3.097e-15], [0.320, 5.547e-5, 1.526e-9, -2.874e-12, -5.011e-16]];
  function zoneOf(p) { if (!p.tStar || !p.rStar) return null; const L = p.rStar ** 2 * (p.tStar / 5772) ** 4, t = clamp(p.tStar, 2600, 7200) - 5780; return ZONE.map(([s, a, b, c, d]) => Math.sqrt(L / (s + a * t + b * t * t + c * t ** 3 + d * t ** 4))); }
  function orbitPrep() {
    if (!sel) return; const f = fit(ringCv, og), fam = all.filter(p => p.host === sel.host && p.a), z = zoneOf(sel), say = $("#orbitSay"); $("#orbitTitle").textContent = `${sel.host} from above`;
    if (!sel.a) { sys = { ...f, none: true }; say.textContent = "The size of its orbit is not known."; ringCv.setAttribute("aria-label", "Orbit unknown"); return orbit(); }
    const amax = Math.max(...fam.map(p => p.a)); let ext = sel.a * 1.28; if (amax < sel.a * 9) ext = Math.max(ext, amax * 1.16); if (z && z[1] < sel.a * 7) ext = Math.max(ext, z[1] * 1.14); if (z && z[0] < sel.a * 7) ext = Math.max(ext, z[0] * 1.4);
    sys = { ...f, fam: fam.filter(p => p.a < ext), z, ext, k: (Math.min(f.w, f.h) / 2 - 14) / ext, cx: f.w / 2, cy: f.h / 2, star: starWord(sel) };
    const inZone = sel.zone === 2 ? "It moves inside the blue ring, where the light is right for liquid water." : z ? sel.a < z[0] ? `The blue ring of right light starts ${sig(z[0] / sel.a, 2)} times farther out${z[0] > ext ? ", outside this picture" : ""}.` : "It moves outside the blue ring of right light, in the cold." : ""; const merc = amax < 0.387 * 0.9 ? ` ${fam.length > 1 ? "All its known planets" : "Its orbit"} would fit inside the orbit of Mercury.` : "";
    say.textContent = inZone + merc; ringCv.setAttribute("aria-label", `${sel.host} seen from above. ${say.textContent}`); orbit();
  }
  const kepler = (M, e) => { let E = M; for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return E; };
  function orbit() {
    const q = sys; if (!q) return; og.clearRect(0, 0, q.w, q.h); const say = (s, x, y, c = "#c0b7d6", a = "left", w = 500, z = 14.5) => { og.font = `${w} ${z}px ${FONT}`; og.textAlign = a; og.lineJoin = "round"; og.lineWidth = 4; og.strokeStyle = "#1d182d"; og.strokeText(s, x, y); og.fillStyle = c; og.fillText(s, x, y); };
    const cx = q.w / 2, cy = q.h / 2; if (q.none) { star(cx, cy, 16); return; }
    if (q.z) { const [a, b] = q.z.map(v => v * q.k); og.fillStyle = "#56c7ff33"; og.beginPath(); og.arc(cx, cy, b, 0, 2 * Math.PI); og.moveTo(cx + a, cy); og.arc(cx, cy, a, 0, 2 * Math.PI); og.fill("evenodd"); }
    for (const [n, a] of [["Mercury's orbit", 0.387], ["Earth's orbit", 1], ["Jupiter's orbit", 5.2]]) { const r = a * q.k, lim = Math.hypot(q.w, q.h) / 2 - 20; if (r < 26 || r > lim) continue; og.strokeStyle = "#ffffff66"; og.lineWidth = 1.2; og.setLineDash([3, 5]); og.beginPath(); og.arc(cx, cy, r, 0, 7); og.stroke(); og.setLineDash([]); const ang = r < q.h / 2 - 8 ? -Math.PI / 2 : -Math.asin(clamp((q.h / 2 - 22) / r, -1, 1)), lx = cx + Math.cos(ang) * r, ly = cy + Math.sin(ang) * r; say(n, clamp(lx, 60, q.w - 60), ly - 5, "#e9e3f7", "center"); }
    star(cx, cy, clamp((sel.rStar || 0.6) ** 0.45 * 13, 6, 24));
    for (const p of q.fam) {
      const mine = p === sel, e = clamp(p.ecc || 0, 0, 0.9), a = p.a * q.k, b = a * Math.sqrt(1 - e * e), rot = p.i * 2.4; og.save(); og.translate(cx, cy); og.rotate(rot); og.strokeStyle = mine ? "#fff" : "#ffffff59"; og.lineWidth = mine ? 2 : 1.2; og.beginPath(); og.ellipse(-a * e, 0, a, b, 0, 0, 7); og.stroke(); og.restore();
      const E = kepler((turn * 7.5 * Math.pow(sel.a / p.a, 1.5) + p.i * 1.7) % 6.28318 * -1, e), x = a * (Math.cos(E) - e), y = b * Math.sin(E), X = cx + x * Math.cos(rot) - y * Math.sin(rot), Y = cy + x * Math.sin(rot) + y * Math.cos(rot), r = clamp(3 + (p.r || 2) ** 0.6 * 1.9, 4, 12); og.fillStyle = p.col; og.beginPath(); og.arc(X, Y, r, 0, 7); og.fill(); p.ox = X; p.oy = Y; p.or = r;
      if (mine) { og.strokeStyle = "#fff"; og.lineWidth = 2; og.beginPath(); og.arc(X, Y, r + 3.5, 0, 7); og.stroke(); } if (q.fam.length > 1 || !mine) { const s = p.name.replace(p.host, "").trim(); if (s.length < 4) say(s, X + r + 6, Y + 5, mine ? "#fff" : "#d8d0ea", "left", 600); }
    }
    const au = q.ext * 0.42, nice = [1, 2, 5].flatMap(v => [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(n => v * 10 ** n)).sort((a, b) => a - b).filter(v => v <= au).at(-1), len = nice * q.k, x = 18, y = q.h - 16; og.strokeStyle = "#fff"; og.lineWidth = 2; og.beginPath(); og.moveTo(x, y); og.lineTo(x + len, y); og.stroke(); const mk = nice * 149.6; say(`${sig(mk, 2)} million km`, x, y - 8, "#fff");
  }
  function star(x, y, r) { const c = Planet.starColour(sel.tStar), gr = og.createRadialGradient(x, y, r * 0.5, x, y, r * 3.2); gr.addColorStop(0, `rgba(${c.map(Math.round).join(",")},.75)`); gr.addColorStop(1, `rgba(${c.map(Math.round).join(",")},0)`); og.fillStyle = gr; og.beginPath(); og.arc(x, y, r * 3.2, 0, 7); og.fill(); og.fillStyle = css(mix(c, [255, 255, 255], 0.35)); og.beginPath(); og.arc(x, y, r, 0, 7); og.fill(); }
  ringCv.addEventListener("click", e => { if (!sys?.fam) return; const b = ringCv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, p = sys.fam.find(p => Math.hypot(p.ox - x, p.oy - y) < p.or + 12); if (p) choose(p); });

  const onScreen = { globes: true, orbit: true }, seen = new IntersectionObserver(es => es.forEach(e => onScreen[e.target.id] = e.isIntersecting)); seen.observe(globeCv); seen.observe(ringCv);
  let last = 0; function spin(ms) { if (ms - last > 32) { turn += clamp((ms - last) / 1000, 0, 0.1) / 26; last = ms; if (onScreen.globes) hero(); if (onScreen.orbit) orbit(); } requestAnimationFrame(spin); }

  $("#prev").onclick = () => sel?.rank && choose(ranked[sel.rank - 2]); $("#next").onclick = () => sel?.rank && choose(ranked[sel.rank]); $("#random").onclick = () => { choose(all[Math.random() * N | 0]); };

  /* ================================================================ search */
  const q = $("#q"), hits = $("#hits"); let found = [], at = -1;
  function squash(s) { return s.normalize("NFD").toLowerCase().replace(/centauri|centaur/g, "cen").replace(/pegasi/g, "peg").replace(/cancri/g, "cnc").replace(/eridani/g, "eri").replace(/andromedae/g, "and").replace(/pictoris/g, "pic").replace(/gliese|gl(?=\s?\d)/g, "gj").replace(/[^a-z0-9]/g, ""); }
  const NICK = { luytenb: "GJ 273 b", earth: "Teegarden's Star b", tatooine: "Kepler-16 b", dimidium: "51 Peg b", osiris: "HD 209458 b", janssen: "55 Cnc e", hottest: "KELT-9 b" };
  function look() {
    const s = squash(q.value); at = -1; if (!s) { hits.hidden = true; q.setAttribute("aria-expanded", false); return; } const nick = NICK[s] && all.find(p => p.name === NICK[s]);
    found = all.filter(p => p.key.includes(s)).sort((a, b) => b.key.startsWith(s) - a.key.startsWith(s) || (a.rank ?? 1e5) - (b.rank ?? 1e5)); if (nick) found.unshift(nick); found = found.slice(0, 7);
    hits.replaceChildren(...(found.length ? found.map((p, i) => { const li = document.createElement("li"); li.setAttribute("role", "option"); li.id = "hit" + i; const a = document.createElement("span"), b = document.createElement("span"); a.textContent = p.name; b.textContent = p.r == null ? starWord(p) : `${times(p.r)}× Earth, ${starWord(p)}`; li.append(a, b); li.onpointerdown = e => { e.preventDefault(); take(i); }; return li; }) : [Object.assign(document.createElement("li"), { textContent: "No planet with this name in the archive" })]));
    hits.hidden = false; q.setAttribute("aria-expanded", true);
  }
  function take(i) { const p = found[i]; if (!p) return; hits.hidden = true; q.setAttribute("aria-expanded", false); q.value = p.name; choose(p); }
  q.addEventListener("input", look); q.addEventListener("blur", () => setTimeout(() => hits.hidden = true, 120)); q.addEventListener("focus", () => { q.select(); });
  q.addEventListener("keydown", e => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); at = clamp(at + (e.key === "ArrowDown" ? 1 : -1), 0, found.length - 1); [...hits.children].forEach((l, i) => l.setAttribute("aria-selected", i === at)); q.setAttribute("aria-activedescendant", "hit" + at); } else if (e.key === "Enter") { e.preventDefault(); if (hits.hidden) look(); take(Math.max(at, 0)); } else if (e.key === "Escape") hits.hidden = true; });

  /* ================================================================ ranking */
  function list() {
    const lim = +$("#within").value, only = $("#measured").checked, rows = ranked.filter(p => (!lim || p.ly != null && p.ly <= lim) && (!only || !p.rEst)), top = rows.slice(0, state.shown); $("#list").replaceChildren(...top.map(p => {
      const li = document.createElement("li"), b = document.createElement("button"); b.type = "button"; b.className = "row"; b.dataset.slug = p.slug; b.setAttribute("aria-current", p === sel); const w = starWord(p), el = (t, c, s) => Object.assign(document.createElement(t), { className: c || "", textContent: s ?? "" });
      const pic = document.createElement("canvas"); pic.width = pic.height = 104; pic.getContext("2d").drawImage(Planet.sprite(p, 48), 0, 0, 100, 100, 2, 2, 100, 100); const who = el("span", "who", p.name), sm = el("small", "", [p.disputed && "disputed", p.rEst && "size estimated"].filter(Boolean).join(", ")), m2 = el("small", "more2", `${times(p.r)}× size, ${times(p.s)}× light, ${p.p ? year(p.p) + " a year" : ""}${p.ly ? ", " + far(p.ly) : ""}`); if (sm.textContent) who.append(sm); who.append(m2);
      const mt = el("span", "meter"), i = el("i"); i.style.setProperty("--w", p.esi * 100 + "%"); mt.append(i, el("span", "", p.esi.toFixed(2))); const sun = el("span", "sun"), dotc = el("i"); dotc.style.background = css(Planet.starColour(p.tStar)); sun.append(dotc, el("span", "", w));
      b.append(el("span", "no", p.rank), pic, who, mt, el("span", "num", times(p.r) + "×"), el("span", "num", times(p.s) + "×"), el("span", "num", p.p ? year(p.p) : "?"), sun, el("span", "num", p.ly == null ? "?" : far(p.ly).replace("light-years", "ly"))); b.onclick = () => { choose(p); $(".card").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "nearest" }); }; li.append(b); return li;
    })); $("#count").textContent = `${nf.format(top.length)} of ${nf.format(rows.length)} planets`; $("#more").hidden = top.length >= rows.length || state.shown >= 100;
  }
  $("#crit").addEventListener("click", e => { const b = e.target.closest("[data-crit]"); if (!b) return; const k = b.dataset.crit; if (state.crit[k] && Object.values(state.crit).filter(Boolean).length === 1) return; state.crit[k] = !state.crit[k]; b.setAttribute("aria-pressed", state.crit[k]); rankAll(); list(); choose(sel, true); });
  $("#measured").onchange = $("#within").onchange = () => { state.shown = 10; list(); }; $("#more").onclick = () => { state.shown += 10; list(); };

  /* ================================================================ at a glance */
  function glance() {
    const bars = (id, items) => { const top = Math.max(...items.map(i => i[1])); $(id).replaceChildren(...items.map(([n, v, fn]) => { const b = document.createElement("button"), s = document.createElement("span"), t = document.createElement("span"), c = document.createElement("b"), i = document.createElement("i"); b.type = "button"; b.className = "hbar"; b.setAttribute("aria-pressed", false); t.textContent = n; c.textContent = nf.format(v); s.append(t, c); i.style.setProperty("--w", v / top * 100 + "%"); b.append(s, i); b.onclick = () => { const on = b.getAttribute("aria-pressed") === "true"; setFilter(on ? "all" : n, on ? FILTER.all : fn, on ? null : b); if (!on) $("#field").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" }); }; return b; })); };
    const count = fn => all.filter(fn).length, sizes = [["Rocky size, up to 1.6 Earths", p => p.r != null && p.r <= 1.6], ["Small Neptunes, 1.6 to 4", p => p.r > 1.6 && p.r <= 4], ["Neptune to Saturn, 4 to 8", p => p.r > 4 && p.r <= 8], ["Giants, over 8", p => p.r > 8], ["Size unknown", p => p.r == null]]; bars("#bySize", sizes.map(([n, f]) => [n, count(f), f]));
    const names = [...new Set(Object.values(HOW).map(h => h[0]))], how = names.map(n => [n, p => HOW[p.how][0] === n]).map(([n, f]) => [n, count(f), f]).sort((a, b) => b[1] - a[1]); bars("#byHow", how);
    const w = {}; all.forEach(p => w[p.where] = (w[p.where] || 0) + 1); const main = Object.entries(w).filter(([n]) => n !== "Multiple Observatories").sort((a, b) => b[1] - a[1]).slice(0, 5).map(q => q[0]), LONG = { Kepler: "Kepler space telescope", K2: "Kepler's second mission, K2", "Transiting Exoplanet Survey Satellite (TESS)": "TESS space telescope" };
    bars("#byWho", [...main.map(n => [LONG[n] || n, w[n], p => p.where === n]), ["All others", count(p => !main.includes(p.where)), p => !main.includes(p.where)]]);
  }

  /* ================================================================ start */
  addEventListener("hashchange", () => { const p = bySlug.get(location.hash.slice(1)); if (p && p !== sel) choose(p, true); });
  new ResizeObserver(size).observe(box); let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { heroPrep(); orbitPrep(); }, 60); }).observe(document.body);
  load().then(() => Promise.all([Planet.earthReady, document.fonts?.load?.(`600 16px ${FONT}`).catch(() => { })])).then(() => {
    N = all.length; now = make(N); from = make(N); to = make(N); order = [...all].sort((a, b) => a.year - b.year || (a.how === "T" ? 0 : 1) - (b.how === "T" ? 0 : 1) || (b.s ?? 0) - (a.s ?? 0)); for (const p of all) { const y = perYear[p.year] ||= { all: 0, kepler: 0 }; y.all++; if (p.where === "Kepler") y.kepler++; }
    $("#wait").hidden = true; rankAll(); glance(); size(); const first = bySlug.get(location.hash.slice(1)) || ranked[0]; for (let i = 0; i < N; i++) { const a = i * 2.39996, r = Math.sqrt(i / N) * Math.min(W, H) * 0.46; now.x[i] = W / 2 + Math.cos(a) * r; now.y[i] = H / 2 + Math.sin(a) * r; now.r[i] = dot(); }
    choose(first, true); list(); go("chart"); if (!still) requestAnimationFrame(spin); document.documentElement.dataset.ready = "1";
  }).catch(e => { $("#wait").textContent = "The list of planets did not load. Reload the page to try again."; console.error(e); });
}
