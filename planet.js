/* Planets as spheres on a 2D canvas.
   Colour follows the starlight a planet gets. The surface pattern is invented from its size class: nobody has seen these surfaces. */
{
  const EARTH_MASK = "data:image/png;base64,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";
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const css = c => `rgb(${c.map(Math.round).join(",")})`;

  /* ------------------------------------------------------------ colour of starlight */
  const HOT = [[1.6, "#f4dcae"], [8, "#f2b877"], [60, "#ef8b57"], [600, "#e35f4b"], [6000, "#c23f58"]].map(([s, h]) => [Math.log10(s), hex(h)]);
  const RIGHT = hex("#56c7ff"), COLD = hex("#cfd2f0"), NONE = hex("#8a83a3");
  function ramp(s) {
    const x = Math.log10(s);
    if (x <= HOT[0][0]) return HOT[0][1];
    for (let i = 1; i < HOT.length; i++) if (x <= HOT[i][0]) return mix(HOT[i - 1][1], HOT[i][1], (x - HOT[i - 1][0]) / (HOT[i][0] - HOT[i - 1][0]));
    return HOT.at(-1)[1];
  }
  const colour = (zone, s) => zone === 2 ? RIGHT : zone === 3 ? COLD : zone === 1 ? ramp(s) : NONE;

  /* ------------------------------------------------------------ colour of a star, from its temperature */
  const STARS = [[2300, "#ff7a45"], [3200, "#ff9a5c"], [3900, "#ffb876"], [4800, "#ffd3a1"], [5772, "#fff1dc"], [7000, "#f1f3ff"], [10000, "#c9d8ff"], [25000, "#a9c1ff"]].map(([t, h]) => [t, hex(h)]);
  function starColour(t) {
    if (!t) return hex("#ffe2c0");
    if (t <= STARS[0][0]) return STARS[0][1];
    for (let i = 1; i < STARS.length; i++) if (t <= STARS[i][0]) return mix(STARS[i - 1][1], STARS[i][1], (t - STARS[i - 1][0]) / (STARS[i][0] - STARS[i - 1][0]));
    return STARS.at(-1)[1];
  }

  /* ------------------------------------------------------------ value noise */
  const perm = new Uint8Array(512), val = new Float32Array(256);
  function seed(n) {
    let s = n >>> 0 || 1; const rnd = () => (s = Math.imul(s ^ (s >>> 15), 2246822519) + 1640531527 >>> 0, s ^= s >>> 13, s >>>= 0, s / 4294967296);
    for (let i = 0; i < 256; i++) { perm[i] = i; val[i] = rnd(); }
    for (let i = 255; i > 0; i--) { const j = rnd() * (i + 1) | 0, t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
    perm.copyWithin(256, 0, 256);
  }
  function noise(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let u = x - xi, v = y - yi, w = z - zi;
    u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); w *= w * (3 - 2 * w);
    const X = xi & 255, Y = yi & 255, Z = zi & 255, a = perm[X] + Y & 255, b = perm[X + 1 & 255] + Y & 255;
    const aa = perm[a] + Z & 255, ab = perm[a + 1 & 255] + Z & 255, ba = perm[b] + Z & 255, bb = perm[b + 1 & 255] + Z & 255;
    const g = i => val[perm[i & 255]], l = (p, q, t) => p + (q - p) * t;
    return l(l(l(g(aa), g(ba), u), l(g(ab), g(bb), u), v), l(l(g(aa + 1), g(ba + 1), u), l(g(ab + 1), g(bb + 1), u), v), w);
  }
  function fbm(x, y, z, n) { let s = 0, a = 0.5, t = 0; for (let i = 0; i < n; i++) { s += a * noise(x, y, z); t += a; a *= 0.5; x = x * 2.03 + 11.7; y = y * 2.03 + 5.1; z = z * 2.03 + 7.3; } return s / t; }

  /* ------------------------------------------------------------ surfaces, as a picture of width W and height W / 2 */
  const kind = r => r == null ? "unknown" : r <= 1.6 ? "rock" : r <= 4 ? "haze" : r <= 8 ? "soft" : "giant";
  function texture(p, W) {
    const H = W / 2, px = new Uint8ClampedArray(W * H * 3); let h = 2166136261; for (const c of p.name) h = Math.imul(h ^ c.charCodeAt(0), 16777619); seed(h);
    const base = colour(p.zone, p.s), dark = mix(base, p.zone === 1 ? [46, 16, 26] : p.zone === 2 ? [12, 44, 92] : [58, 54, 92], 0.62), lite = mix(base, [255, 250, 240], 0.55);
    const k = kind(p.r), q = (h >>> 8 & 255) / 255, bands = 5 + q * 6, lava = k === "rock" && p.s > 500, oct = W > 200 ? 5 : 3;
    for (let j = 0, i = 0; j < H; j++) {
      const la = (0.5 - (j + 0.5) / H) * Math.PI, y = Math.sin(la), c = Math.cos(la);
      for (let m = 0; m < W; m++) {
        const lo = (m + 0.5) / W * 2 * Math.PI, x = c * Math.cos(lo), z = c * Math.sin(lo); let rgb;
        if (k === "giant" || k === "soft" || k === "haze") {
          const turb = fbm(x * 2.2 + 3, y * 5 + 1, z * 2.2 + 8, oct) - 0.5, amp = k === "giant" ? 1 : k === "soft" ? 0.6 : 0.34;
          const b = 0.5 + 0.5 * Math.sin(y * bands * (k === "giant" ? 1.7 : 1.1) + turb * 4.2 + q * 6), f = fbm(x * 3 + 9, y * 16 + 4, z * 3 + 2, 3) - 0.5;
          const t = clamp(0.5 + (b - 0.5) * amp + f * 0.5 * amp, 0, 1); rgb = t < 0.5 ? mix(dark, base, t * 2) : mix(base, lite, (t - 0.5) * 2 * 0.85);
          if (k === "giant") { const sx = lo - 1.2 - q * 3, d = (sx * sx * c * c * 9 + (la + 0.32) * (la + 0.32) * 70); if (d < 1) rgb = mix(rgb, lite, (1 - d) * 0.8); }
        } else if (k === "rock") {
          const n = fbm(x * 1.9 + 4, y * 1.9 + 9, z * 1.9 + 2, oct + 1), d = fbm(x * 6 + 1, y * 6 + 3, z * 6 + 5, oct); const t = clamp((n - 0.5) * 3.1 + 0.5 + (d - 0.5) * 0.7, 0, 1);
          rgb = t < 0.5 ? mix(dark, base, t * 1.7) : mix(mix(dark, base, 0.85), lite, (t - 0.5) * 1.3);
          if (lava) { const r = 1 - Math.abs(fbm(x * 3.2 + 7, y * 3.2 + 1, z * 3.2 + 3, 5) - 0.5) * 2; rgb = mix(mix([50, 20, 24], [112, 48, 44], t), [255, 196, 96], clamp((r - 0.9) * 13, 0, 1)); }
          else if (p.zone !== 1) { const cl = clamp((fbm(x * 2.6 + 20, y * 4.4, z * 2.6, 5) - 0.52) * 5, 0, 1); rgb = mix(rgb, [244, 249, 255], cl * 0.75); }
        } else { const t = fbm(x * 2, y * 2, z * 2, 3); rgb = mix([72, 66, 94], [150, 143, 172], t); }
        px[i++] = rgb[0]; px[i++] = rgb[1]; px[i++] = rgb[2];
      }
    }
    return { W, H, px };
  }

  let mask = null;
  const earthReady = new Promise(done => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, 512, 256).data; mask = new Uint8Array(512 * 256); for (let i = 0; i < mask.length; i++) mask[i] = d[i * 4] > 127 ? 1 : 0; done(); }; im.onerror = done; im.src = EARTH_MASK; });
  function earthTexture(W) {
    const H = W / 2, px = new Uint8ClampedArray(W * H * 3); seed(77);
    for (let j = 0, i = 0; j < H; j++) {
      const la = (0.5 - (j + 0.5) / H) * Math.PI, y = Math.sin(la), c = Math.cos(la), deg = Math.abs(la) * 57.3;
      for (let m = 0; m < W; m++) {
        const lo = (m + 0.5) / W * 2 * Math.PI, x = c * Math.cos(lo), z = c * Math.sin(lo), land = mask && mask[(j * 256 / H | 0) * 512 + (m * 512 / W | 0)], n = fbm(x * 4, y * 4, z * 4, 4);
        let rgb = land ? mix([62, 122, 66], [196, 164, 106], clamp(1.25 - Math.abs(deg - 24) / 13 + (n - 0.5) * 1.6, 0, 1)) : mix([18, 74, 150], [34, 112, 190], n);
        if (deg > 62) rgb = mix(rgb, [238, 246, 252], clamp((deg - 62 + (n - 0.5) * 16) / (land ? 6 : 14), 0, 1));
        rgb = mix(rgb, [255, 255, 255], clamp((fbm(x * 2.4 + 30, y * 5.5, z * 2.4 + 2, 5) - 0.53) * 5.2, 0, 1) * 0.9); px[i++] = rgb[0]; px[i++] = rgb[1]; px[i++] = rgb[2];
      }
    }
    return { W, H, px };
  }

  /* ------------------------------------------------------------ a lit sphere; the geometry is worked out once per radius */
  class Globe {
    constructor(R, tilt = 0.32) {
      this.R = R; const n = this.n = Math.ceil(R * 2) + 4, c = n / 2, L = [-0.62, 0.44, 0.65], ct = Math.cos(tilt), st = Math.sin(tilt); this.at = []; const at = [], u = [], v = [], sh = [], al = [], rim = [];
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const x = (i + 0.5 - c) / R, y = -(j + 0.5 - c) / R, d = Math.hypot(x, y), a = clamp((1 - d) * R + 0.5, 0, 1); if (a <= 0) continue;
        const f = d > 0.9995 ? 0.9995 / d : 1, X = x * f, Y = y * f, Z = Math.sqrt(1 - X * X - Y * Y), x2 = X * ct + Y * st, y2 = -X * st + Y * ct;
        const l = X * L[0] + Y * L[1] + Z * L[2]; at.push(j * n + i); u.push(Math.atan2(x2, Z) / (2 * Math.PI) + 1); v.push(0.5 - Math.asin(clamp(y2, -1, 1)) / Math.PI);
        sh.push(clamp(l * 1.12 + 0.1, 0.035, 1.06)); al.push(a); rim.push(Math.pow(1 - Z, 3) * clamp(l + 0.35, 0, 1));
      }
      this.at = Uint32Array.from(at); this.u = Float32Array.from(u); this.v = Float32Array.from(v); this.sh = Float32Array.from(sh); this.al = Float32Array.from(al); this.rim = Float32Array.from(rim);
      this.canvas = document.createElement("canvas"); this.canvas.width = this.canvas.height = n; this.g = this.canvas.getContext("2d"); this.im = this.g.createImageData(n, n);
    }
    paint(tex, turn, tint = [255, 255, 255], air = [255, 255, 255]) {
      const { W, H, px } = tex, D = this.im.data, tr = tint[0] / 255, tg = tint[1] / 255, tb = tint[2] / 255; turn = ((turn % 1) + 1) % 1;
      for (let k = 0; k < this.at.length; k++) {
        const fx = (this.u[k] + turn) % 1 * W - 0.5 + W, fy = clamp(this.v[k] * H - 0.5, 0, H - 1.001), xf = fx | 0, x0 = xf % W, x1 = (x0 + 1) % W, y0 = fy | 0, y1 = y0 + 1, a = fx - xf, b = fy - y0;
        const p = (y0 * W + x0) * 3, q = (y0 * W + x1) * 3, r = (y1 * W + x0) * 3, s = (y1 * W + x1) * 3, w0 = (1 - a) * (1 - b), w1 = a * (1 - b), w2 = (1 - a) * b, w3 = a * b, l = this.sh[k], m = this.rim[k] * 0.55, o = this.at[k] * 4;
        D[o] = (px[p] * w0 + px[q] * w1 + px[r] * w2 + px[s] * w3) * l * tr + air[0] * m; D[o + 1] = (px[p + 1] * w0 + px[q + 1] * w1 + px[r + 1] * w2 + px[s + 1] * w3) * l * tg + air[1] * m;
        D[o + 2] = (px[p + 2] * w0 + px[q + 2] * w1 + px[r + 2] * w2 + px[s + 2] * w3) * l * tb + air[2] * m; D[o + 3] = this.al[k] * 255;
      }
      this.g.putImageData(this.im, 0, 0); return this.canvas;
    }
  }
  const small = new Map(), globes = new Map();
  function sprite(p, R) {                                     // a still picture of a planet, kept for reuse
    const key = p.name + "|" + R; if (small.has(key)) return small.get(key);
    if (!globes.has(R)) globes.set(R, new Globe(R)); const g = globes.get(R), src = g.paint(p.name === "Earth" ? earthTexture(192) : texture(p, 128), p.name === "Earth" ? 0.03 : 0.2, [255, 255, 255], colour(p.zone, p.s));
    const c = document.createElement("canvas"); c.width = c.height = g.n; c.getContext("2d").drawImage(src, 0, 0); small.set(key, c); return c;
  }
  window.Planet = { colour, starColour, css, mix, hex, texture, earthTexture, earthReady, Globe, sprite, kind, clamp };
}
