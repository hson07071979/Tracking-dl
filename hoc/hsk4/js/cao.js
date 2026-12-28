/* Cao độ: đo F0 bằng tự tương quan chuẩn hoá, vẽ đường thanh, đoán thanh */
const Cao = {
  f0(x, sr) { // -> [{t, st}] nửa cung so với 100 Hz, chỉ khung có thanh
    const k = Math.max(1, Math.round(sr / 8000)), n = Math.floor(x.length / k), y = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < k; j++) s += x[i * k + j]; y[i] = s / k; } sr /= k;
    const W = Math.round(sr * .036), H = Math.round(sr * .01), a = Math.floor(sr / 480), b = Math.ceil(sr / 65), ra = []; let mx = 0; const nl = [];
    for (let i = 0; i + W + b < n; i += H) { let e = 0; for (let j = 0; j < W; j++) e += y[i + j] * y[i + j]; nl.push(e); if (e > mx) mx = e; }
    for (let q = 0; q < nl.length; q++) { if (nl[q] < mx * .012) continue; const i = q * H; let tot = 0, tl = 0; const R = new Float32Array(b + 2);
      for (let l = a; l <= b; l++) { let c = 0, e2 = 0; for (let j = 0; j < W; j++) { c += y[i + j] * y[i + j + l]; e2 += y[i + j + l] ** 2; } R[l] = c / Math.sqrt(nl[q] * e2 + 1e-9); if (R[l] > tot) { tot = R[l]; tl = l; } }
      if (tot < .55) continue; for (let l = a + 1; l < tl; l++) if (R[l] > tot * .9 && R[l] >= R[l - 1] && R[l] >= R[l + 1]) { tl = l; break; }
      let p = tl; if (tl > a && tl < b) { const u = R[tl - 1], v = R[tl], w = R[tl + 1], m = u - 2 * v + w; if (m) p += .5 * (u - w) / m; } ra.push({ t: q * .01, st: 12 * Math.log2(sr / p / 100), e: nl[q] / mx }); }
    let u = 0, v = ra.length; while (u < v - 8 && ra[u].e < .15) u++; while (v > u + 8 && ra[v - 1].e < .06 && (Math.abs(ra[v - 1].st - ra[v - 4].st) > 2.5)) v--; return this.muot(ra.slice(u, v));
  },
  muot(r) { // bỏ nhảy quãng tám, giữ đoạn hữu thanh chính, lọc trung vị
    if (r.length < 6) return []; const tv = a => [...a].sort((x, y) => x - y)[a.length >> 1], m = tv(r.map(x => x.st)); r = r.filter(x => x.st < m + 16 && x.st > m - 22); let g = 0; r.forEach((x, i) => { if (Math.abs(x.st - m) < Math.abs(r[g].st - m)) g = i; });
    const noi = (i, c) => { for (; r[i]; i += c) { const q = r[i - c].st, d = r[i].st - q; if (Math.abs(d) > 7.5) r[i].st = q + d - 12 * Math.round(d / 12); } }; r = r.map(x => ({ ...x })); noi(g + 1, 1); noi(g - 1, -1);
    return r.map((x, i) => ({ ...x, st: tv(r.slice(Math.max(0, i - 2), i + 3).map(z => z.st)) })).slice(1, -1);
  },
  mau(r, n = 24) { if (r.length < 5) return null; const a = r[0].t, b = r[r.length - 1].t, o = []; let j = 0; for (let i = 0; i < n; i++) { const t = a + (b - a) * i / (n - 1); while (j < r.length - 2 && r[j + 1].t < t) j++; const u = r[j], v = r[j + 1], k = v.t > u.t ? (t - u.t) / (v.t - u.t) : 0; o.push(u.st + (v.st - u.st) * Math.max(0, Math.min(1, k))); } return o; },
  MAU: { 1: [4.6, 4.6, 4.6, 4.6], 2: [2.6, 2.7, 3.6, 5], 3: [2.4, 1.2, 1, 2.4], 4: [5, 4.4, 2.8, 1] },
  // giong = {thap, cao}: khoảng giọng (nửa cung) của người nói
  doan(r, giong) { const m = this.mau(r, 24); if (!m) return null; const w = Math.max(4, giong.cao - giong.thap), c = m.map(x => 1 + 4 * (x - giong.thap) / w), dai = r[r.length - 1].t - r[0].t, tb = a => a.reduce((x, y) => x + y, 0) / a.length, dau = tb(c.slice(1, 5)), cuoi = tb(c.slice(-4, -1)), giua = tb(c.slice(9, 15)), day = Math.min(...c.slice(2, 22)), vt = c.indexOf(day) / 23, doc = cuoi - dau;
    const d = { 1: Math.abs(doc) * 1.5 + Math.abs(giua - (dau + cuoi) / 2) * .8 + Math.max(0, 3.9 - tb(c)) * 1.3, 2: Math.max(0, 1.3 - (cuoi - Math.min(dau, day))) * 1.8 + Math.max(0, 3.7 - cuoi) * .9 + Math.max(0, 2 - day) * .9 + Math.max(0, vt - .5) * 1.5, 3: Math.max(0, tb(c.slice(6, 18)) - 1.7) * 1.7 + Math.max(0, cuoi - 4) * .6 + Math.max(0, dau - 3.8) * .5, 4: Math.max(0, doc + 1.1) * 1.3 + Math.max(0, 3.9 - Math.max(...c.slice(0, 9))) * 1 + Math.max(0, cuoi - 3) * .5 };
    const xep = Object.entries(d).sort((a, b) => a[1] - b[1]); return { thanh: +xep[0][0], d, chac: xep[1][1] - xep[0][1], c, dai }; },
  khoang(ds) { const a = ds.flat().sort((x, y) => x - y); return { thap: a[Math.floor(a.length * .06)], cao: a[Math.floor(a.length * .94)] }; },
};
if (typeof module !== 'undefined') module.exports = Cao;
