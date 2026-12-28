/* Tiếng: gói âm, pinyin, tô màu thanh, thu âm và đo cao độ, lặp lại ngắt quãng */
const _goi = {}; const goi = f => _goi[f] ||= (window.__GOI && window.__GOI[f]) ? Promise.resolve(window.__GOI[f]) : fetch(f + '.json').then(r => { if (!r.ok) throw Error(f); return r.json(); }).catch(e => { delete _goi[f]; throw e; });
const tong = s => [...s].reduce((a, c) => a + c.codePointAt(0), 0);
const Am = {
  b: null, l: 0,
  url: x => URL.createObjectURL(new Blob([Uint8Array.from(atob(x), c => c.charCodeAt(0))], { type: 'audio/mpeg' })),
  im() { this.l++; if (this.b) { this.b.pause(); this.b = null; } window.speechSynthesis && speechSynthesis.cancel(); },
  phat(x, toc = 1, cat = 0) { const l = this.l; return new Promise(xong => { const u = this.url(x), a = this.b = new Audio(u); a.playbackRate = toc; a.preservesPitch = true; let da = 0; const het = v => { if (da) return; da = 1; clearInterval(t); URL.revokeObjectURL(u); xong(v); }, t = setInterval(() => { if (l !== this.l) het(false); else if (cat && a.duration && a.currentTime > a.duration - cat) { a.pause(); het(true); } }, 40); a.onended = () => het(true); a.onerror = () => het(false); a.play().catch(() => het(false)); }); },
  async layTu(h) { const G = await goi('am/t' + tong(h) % 48); return G[h] ? [G[h], 0] : G['~' + h] ? [G['~' + h], 1] : null; },
  async layTiet(s) { const G = await goi('am/s-' + s[0]).catch(() => ({})); return G[s] || null; },
  async layCau(h, g = '') { const G = await goi('am/c' + tong(h) % 32).catch(() => ({})); return G[g + h] || G['f' + h] || G['m' + h] || G['k' + h] || null; },
  async tu(h, toc = 1) { this.im(); const x = await this.layTu(h).catch(() => null); if (x) return this.phat(x[0], toc); const l = this.l, D = await cacTu().catch(() => null), t = D && D.h.get(h), S = t && t.s ? t.s.split(' ').filter(s => s !== 'r5') : []; if (S.length && l === this.l && (await Promise.all(S.map(s => this.layTiet(s).catch(() => null)))).every(Boolean)) return this.chuoi(S, toc); return l === this.l ? this.may(h, toc) : false; },
  async tiet(s, toc = 1) { this.im(); const x = await this.layTiet(s).catch(() => null); return x ? this.phat(x, toc) : false; },
  /* chữ đa âm: phát đúng âm tiết của thẻ, không dùng bản ghi chung của chữ */
  async the(t, toc = 1) { if (t.da) { const S = t.s.split(' '); if (S.length === 1 ? await this.tiet(S[0], toc) : await this.chuoi(S, toc)) return true; } return this.tu(t.h, toc); },
  async chuoi(ds, toc = 1) { this.im(); const l = this.l; for (const s of ds) { if (l !== this.l) return false; const x = await this.layTiet(s).catch(() => null); if (x && l === this.l) await this.phat(x, toc, .09); } return true; },
  async cau(h, toc = 1, g = '') { this.im(); const x = await this.layCau(h, g).catch(() => null) || (h.length < 7 ? (await this.layTu(h.replace(/[。！？]/g, '')).catch(() => null) || [])[0] : null); return x ? this.phat(x, toc) : this.may(h, toc); },
  async may(h, toc = 1) {     // không có bản ghi: giọng máy của trình duyệt, rồi tới giọng của Claude
    const v = window.speechSynthesis ? speechSynthesis.getVoices().filter(v => /^(zh|cmn)/i.test(v.lang) && !/HK|yue/i.test(v.lang)) : [];
    if (v.length) return new Promise(x => { const u = new SpeechSynthesisUtterance(h); u.lang = 'zh-CN'; u.voice = v.find(q => /CN/.test(q.lang)) || v[0]; u.rate = toc * .9; u.onend = () => x(true); u.onerror = () => x(false); speechSynthesis.speak(u); });
    try { this.c ??= window.claude && claude.use ? await claude.use('tts') : null; if (this.c) { await this.c.speak(h, { language: 'zh', rate: toc }); return true; } } catch (e) { /* không đọc được */ }
    bao('Máy này chưa có giọng tiếng Trung cho đoạn này.'); return false; },
};
if (window.speechSynthesis) speechSynthesis.getVoices();
/* nút nghe dùng chung: data-ngtu, data-ngcau, data-ngtiet; giữ Shift hoặc bấm nút chậm để nghe chậm */
const LOA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>';
const nghe = (k, x, t = '', g = '') => `<button type="button" class="loa1" data-ng${k}="${esc(x)}"${g ? ` data-g="${g}"` : ''} aria-label="Nghe ${esc(x)}" title="Nghe (giữ Shift để nghe chậm)">${LOA}${t}</button>`;
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ngtu],[data-ngcau],[data-ngtiet]'); if (!b) return; e.stopPropagation(); e.preventDefault(); const d = b.dataset, toc = e.shiftKey || b.dataset.cham ? .7 : 1; b.classList.add('dang'); (d.ngtu ? Am.tu(d.ngtu, toc) : d.ngcau ? Am.cau(d.ngcau, toc, d.g || '') : Am.tiet(d.ngtiet, toc)).then(() => b.classList.remove('dang')); }, true);
/* ---------- pinyin ---------- */
const DAU = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 }, NA = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', v: 'ǖǘǚǜ' };
const khongDau = s => s.toLowerCase().normalize('NFD').replace(/u\u0308/g, 'v').replace(/ü/g, 'v').replace(/[\u0300-\u036f]/g, '');
/* 'ni3' -> 'nǐ' */
const coDau = s => { const t = +s.slice(-1), x = s.slice(0, -1); if (!(t >= 1 && t <= 4)) return x.replace(/v/g, 'ü'); const i = /[ae]/.test(x) ? x.search(/[ae]/) : x.includes('ou') ? x.indexOf('o') : Math.max(...['i', 'o', 'u', 'v'].map(c => x.lastIndexOf(c))); return (x.slice(0, i) + NA[x[i]][t - 1] + x.slice(i + 1)).replace(/v/g, 'ü'); };
/* tô màu pinyin của một từ theo thanh, dựa vào chuỗi 'ni3 hao3' */
const mauPy = (p, s) => { const T = String(s || '').split(' ').filter(Boolean); if (!T.length) return esc(p); const c = [...p.normalize('NFC')]; let i = 0, o = ''; for (const t of T) { let con = t.length - 1, b = ''; while (i < c.length && /[^\p{L}]/u.test(c[i])) o += esc(c[i++]); while (con > 0 && i < c.length) { if (!/\p{L}/u.test(c[i])) break; b += c[i++]; con--; } o += `<span class="t${t.slice(-1)}">${esc(b)}</span>`; } return o + esc(c.slice(i).join('')); };
/* tách phần gõ của người học thành âm trơn + dãy thanh; chấp nhận 'ni3hao3', 'nǐ hǎo', 'ni hao' */
function docPy(x) { let tron = '', th = []; for (const c of x.toLowerCase().normalize('NFD').replace(/ü|u\u0308|u:/g, 'v')) { if (DAU[c]) th.push(DAU[c]); else if (/[1-4]/.test(c)) th.push(+c); else if (/[05]/.test(c)) th.push(0); else if (/[a-z]/.test(c)) tron += c; } return { tron, th }; }
const _biendieu = h => /[不一]/.test(h);
/* so phần gõ với từ: âm đúng? thanh đúng? (不, 一 chấp nhận cả thanh từ điển lẫn thanh đã biến điệu; thanh nhẹ gõ hay bỏ đều được) */
function soPy(x, tu) { const a = docPy(x), S = tu.s.split(' '), tron = S.map(t => t.slice(0, -1)).join(''), am = a.tron === tron || a.tron.replace(/v/g, 'u') === tron.replace(/v/g, 'u'); const chuan = S.map(t => +t.slice(-1) % 5), chu = [...tu.h].filter(c => /\p{Script=Han}/u.test(c)); const co = a.th.length > 0; const cho = (i, t) => t === chuan[i] || (chu.length === S.length && (chu[i] === '不' ? [2, 4] : chu[i] === '一' ? [1, 2, 4] : []).includes(t)) || (chuan[i] === 3 && chuan[i + 1] === 3 && t === 2); const ds = a.th.length === S.length ? a.th : a.th.filter(t => t), ch2 = a.th.length === S.length ? S.map((_, i) => i) : S.map((_, i) => i).filter(i => chuan[i]); return { am, co, u: am && a.tron !== tron, thanh: co && ds.length === ch2.length && ds.every((t, k) => cho(ch2[k], t)) }; }
const chiChu = s => String(s || '').replace(/[^\p{Script=Han}\p{L}\p{N}]/gu, '');
/* ---------- lặp lại ngắt quãng ---------- */
const SRS = {
  lay: () => Kho.lay('srs', {}),
  cham(id, d) { const S = this.lay(), x = S[id] || { e: 2.4, i: 0, n: 0 }; if (d === 0) { x.i = 0; x.n = 0; x.s = (x.s || 0) + 1; x.e = Math.max(1.4, x.e - .2); x.d = Date.now() + 6e5; } else { x.i = x.n === 0 ? (d === 2 ? 4 : 1) : Math.max(x.i + 1, Math.round(x.i * (d === 1 ? 1.4 : d === 2 ? x.e * 1.25 : x.e))); x.n++; x.e = Math.max(1.4, x.e + (d === 1 ? -.12 : d === 2 ? .1 : 0)); x.d = new Date().setHours(3, 0, 0, 0) + x.i * NGAY; } x.t = Date.now(); S[id] = x; Kho.dat('srs', S); },
  han: () => { const S = SRS.lay(), n = Date.now(); return Object.keys(S).filter(k => S[k].d <= n); },
};
let _T; const cacTu = async () => _T ||= await napDu('tu').then(D => { D.m = new Map(D.tu.map(t => [t.i, t])); D.h = new Map(); for (const t of D.tu) { const c = D.h.get(t.h); if (!c) D.h.set(t.h, t); else if (c.s !== t.s) c.da = t.da = 1; } return D; });
/* ---------- thu âm + đường cao độ ---------- */
const Thu = {
  async bat() { this.st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); this.m = []; this.mr = new MediaRecorder(this.st); this.mr.ondataavailable = e => e.data.size && this.m.push(e.data); this.mr.start(250); },
  async tat() { if (!this.mr) return null; await new Promise(x => { this.mr.onstop = x; this.mr.state !== 'inactive' ? this.mr.stop() : x(); }); this.st.getTracks().forEach(t => t.stop()); const b = new Blob(this.m, { type: this.mr.mimeType }); this.mr = null; return { url: URL.createObjectURL(b), am: await this.giai(await b.arrayBuffer()).catch(() => null) }; },
  huy() { const h = this.huyCu; this.huyCu = null; h && h(); try { this.mr && this.mr.state !== 'inactive' && this.mr.stop(); this.st && this.st.getTracks().forEach(t => t.stop()); } catch (e) { /* đã tắt */ } this.mr = null; },
  async giai(b) { const C = this.c ||= new (window.AudioContext || window.webkitAudioContext)(); const x = await C.decodeAudioData(b); return { x: x.getChannelData(0), sr: x.sampleRate }; },
  tuGoi(x) { return this.giai(Uint8Array.from(atob(x), c => c.charCodeAt(0)).buffer); },
};
const duong = a => a ? Cao.f0(a.x, a.sr) : [];
/* vẽ một hay nhiều đường cao độ, mỗi đường tự co theo khoảng giọng của người đó */
function veDuong(ds, W = 300, H = 130) {
  const D = ds.map(d => { const v = d.r.map(x => x.st); if (v.length < 5) return null; const lo = d.gi ? d.gi.thap : Math.min(...v), hi = d.gi ? d.gi.cao : Math.max(...v), k = Math.max(5, hi - lo), t0 = d.r[0].t, T = d.r[d.r.length - 1].t - t0 || 1; return { ...d, p: d.r.map(x => [12 + (x.t - t0) / T * (W - 24), H - 12 - Math.max(-.06, Math.min(1.06, (x.st - lo) / k)) * (H - 24), x.t]) }; }).filter(Boolean);
  const line = p => p.map((q, i) => (i && q[2] - p[i - 1][2] < .09 ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('');
  return `<svg class="duong" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(ds.map(d => d.ten).join(' và '))}">${[0, 1, 2, 3, 4].map(i => `<line x1="0" x2="${W}" y1="${12 + i * (H - 24) / 4}" y2="${12 + i * (H - 24) / 4}"/>`).join('')}${D.map(d => `<path d="${line(d.p)}" style="stroke:${d.mau}${d.dut ? ';stroke-dasharray:7 6' : ''}"/>`).join('')}</svg><p class="chuthich">${ds.map(d => `<span><i style="background:${d.mau}"></i>${esc(d.ten)}</span>`).join('')}</p>`;
}
const giongToi = () => Kho.lay('giong', null);
function nhoGiong(r) { const v = r.map(x => x.st); if (v.length < 8) return giongToi(); const c = Kho.lay('giongmau', []).concat(v.filter((_, i) => i % 3 === 0)).slice(-400); Kho.dat('giongmau', c); const k = Cao.khoang([c]); if (k.cao - k.thap < 5) { const g = (k.cao + k.thap) / 2; k.thap = g - 3.5; k.cao = g + 3.5; } Kho.dat('giong', k); return k; }
/* giống nhau bao nhiêu phần trăm: so hình dáng 24 điểm đã chuẩn hoá theo khoảng giọng */
function giongNhau(a, ga, b, gb) { const x = Cao.mau(a, 24), y = Cao.mau(b, 24); if (!x || !y) return null; const c = (m, g) => m.map(v => (v - g.thap) / Math.max(5, g.cao - g.thap)), p = c(x, ga), q = c(y, gb), tb = v => v.reduce((s, z) => s + z, 0) / v.length, u = tb(p), w = tb(q); let s1 = 0, s2 = 0, s3 = 0, lech = 0; for (let i = 0; i < 24; i++) { s1 += (p[i] - u) * (q[i] - w); s2 += (p[i] - u) ** 2; s3 += (q[i] - w) ** 2; lech += Math.abs(p[i] - q[i]); } lech /= 24; const dong = Math.sqrt(s2 / 24) < .1 && Math.sqrt(s3 / 24) < .1 ? 1 : s1 / Math.sqrt(s2 * s3 + 1e-9); return Math.round(Math.max(0, Math.min(1, .5 * Math.max(0, dong) + .5 * (1 - lech * 1.8))) * 100); }
/* ---------- nhận dạng lời nói tiếng Trung ---------- */
class ChepLoi {
  async bat(chu) { this.chu = ''; this.on = 1; const R = window.SpeechRecognition || window.webkitSpeechRecognition; this.co = 0;
    if (R) { const lam = () => { const r = this.r = new R(); r.lang = 'zh-CN'; r.continuous = true; r.interimResults = true; r.onresult = e => { let t = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) this.chu += x[0].transcript.trim(); else t += x[0].transcript; } this.tam = t; chu(this.chu + t); }; r.onerror = e => { if (['not-allowed', 'service-not-allowed', 'audio-capture', 'language-not-supported'].includes(e.error)) this.on = 0; }; r.onend = () => { if (this.on) try { lam(); } catch (e) { /* thôi */ } }; r.start(); }; try { lam(); this.co = 1; } catch (e) { /* không có */ } }
    if (!this.co) try { const d = window.claude && claude.use ? await claude.use('dictation') : null; if (d) { this.d = d; d.onFinal(({ text }) => { this.chu += text; chu(this.chu); }); d.start({ language: 'zh' }).catch(() => { }); this.co = 1; } } catch (e) { /* không có */ } return this.co; }
  async tat() { this.on = 0; try { this.r && this.r.stop(); } catch (e) { /* đã dừng */ } try { this.d && await this.d.stop(); } catch (e) { /* đã dừng */ } await new Promise(x => setTimeout(x, 600)); if (this.tam && !this.chu.endsWith(this.tam)) this.chu += this.tam; return this.chu; }
}
