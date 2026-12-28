/* Lõi: tiện ích, kho lưu (máy + tài khoản), định tuyến, đồng hồ, quy đổi band */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NGAY = 864e5, SK = { L: 'Listening', R: 'Reading', W: 'Writing', S: 'Speaking' };
const tronBand = x => Math.floor(x * 2 + .5) / 2, soB = x => x == null ? '–' : (+x).toFixed(1);
const ngayHom = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const lech = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / NGAY);
const vnNgay = s => s.split('-').reverse().join('/');
const xao = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const demTu = s => (String(s).match(/[A-Za-z0-9À-ỹ][A-Za-z0-9À-ỹ'’.,%-]*/g) || []).length;
let _b; const bao = (t, ms = 2600) => { const e = $('#bao'); e.textContent = t; e.classList.add('on'); clearTimeout(_b); _b = setTimeout(() => e.classList.remove('on'), ms); };
function hoi(tieu, noidung, nut) {   // hộp thoại trong trang; nut = [[nhãn, giá trị, phụ?]]
  return new Promise(xong => { const h = $('#hop'), cu = document.activeElement; h.hidden = false;
    h.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${esc(tieu)}"><h3>${esc(tieu)}</h3><p>${noidung}</p><div class="hang">${nut.map((n, i) => `<button class="nut ${n[2] ? 'phu' : ''}" data-i="${i}">${esc(n[0])}</button>`).join('')}</div></div>`;
    const dong = v => { h.hidden = true; h.innerHTML = ''; document.removeEventListener('keydown', k); cu && cu.focus && cu.focus(); xong(v); }, k = e => { if (e.key === 'Escape') dong(null); if (e.key === 'Tab') { const B = $$('button', h), i = B.indexOf(document.activeElement); e.preventDefault(); B[(i + (e.shiftKey ? -1 : 1) + B.length) % B.length].focus(); } };
    h.onclick = e => { const b = e.target.closest('[data-i]'); if (b) dong(nut[+b.dataset.i][1]); else if (e.target === h) dong(null); };
    document.addEventListener('keydown', k); $('button', h).focus(); });
}
/* ---------- gộp khi học trên nhiều máy: gộp theo từng câu, từng thẻ, không lấy cả cục ---------- */
const GOPK = new Set(['srs', 'loi', 'gio', 'xong', 'chepta']);
const laO = x => x && typeof x === 'object' && !Array.isArray(x);
function gopKV(k, a, b, ta, tb) { if (a == null) return b; if (b == null) return a; const moi = ta >= tb ? a : b, cu = ta >= tb ? b : a;
  if (k === 'loi') { const M = new Map(); for (const L of [cu, moi]) for (const x of Array.isArray(L) ? L : []) { const y = M.get(x.id); if (!y || (x.u || x.t || 0) >= (y.u || y.t || 0)) M.set(x.id, x); } return [...M.values()].sort((x, y) => (x.t || 0) - (y.t || 0)); }
  if (!laO(a) || !laO(b)) return moi; const o = {}; for (const i of new Set([...Object.keys(cu), ...Object.keys(moi)])) { const x = moi[i], y = cu[i]; if (x === undefined || y === undefined) { o[i] = x === undefined ? y : x; continue; } if (k === 'gio') { o[i] = { ...y }; for (const j in x) o[i][j] = Math.max(+x[j] || 0, +(y[j] || 0)); } else if (laO(x) && laO(y)) o[i] = (x.t || x.u || 0) >= (y.t || y.u || 0) ? x : y; else o[i] = x; } return o; }
/* ---------- kho lưu: localStorage ngay lập tức, tài khoản Claude sau 1,5 giây ---------- */
const Kho = {
  m: {}, cho: {}, tt: 'máy này',
  nap() { try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('ielts:')) try { this.m[k.slice(6)] = JSON.parse(localStorage.getItem(k)); } catch (e) { /* bỏ bản hỏng */ } } } catch (e) { /* trình duyệt chặn lưu */ } },
  lay(k, md) { const x = this.m[k]; return x && x.v !== undefined && x.v !== null ? x.v : md; },
  dat(k, v) { const x = this.m[k] = { v, t: Date.now() }; try { localStorage.setItem('ielts:' + k, JSON.stringify(x)); } catch (e) { this.hong = 1; if (!this.db) { this.tt = 'chưa lưu được, đóng trang là mất'; if (!this.nhac) { this.nhac = 1; bao('Trình duyệt đang chặn lưu. Tải bản sao trong Cài đặt trước khi đóng trang.', 7000); } } } this.day(k); },
  ghiMay(k) { try { localStorage.setItem('ielts:' + k, JSON.stringify(this.m[k])); } catch (e) { /* trình duyệt chặn lưu */ } },
  xoa(k) { this.dat(k, null); },
  khoa(p) { return Object.keys(this.m).filter(k => k.startsWith(p) && this.m[k].v != null); },
  day(k) { if (!this.db) return; clearTimeout(this.cho[k]); this.cho[k] = setTimeout(async () => { try { let x = this.m[k]; const D = this.db.doc(this.goc + '/' + k); if (GOPK.has(k) && x.v != null) { const s = await D.get().catch(() => null), r = s && s.data && s.data(); if (r && r.t && r.t !== x.t && r.s && r.s !== 'null') { try { const v = gopKV(k, this.m[k].v, JSON.parse(r.s), this.m[k].t, r.t); x = this.m[k] = { v, t: Math.max(this.m[k].t, r.t) + 1 }; this.ghiMay(k); } catch (e) { /* bản trên tài khoản hỏng, giữ bản máy này */ } } } await D.set({ s: JSON.stringify(x.v), t: x.t }); this.tt = 'tài khoản Claude của bạn'; } catch (e) { this.tt = 'máy này (tài khoản tạm không lưu được, đang thử lại)'; clearTimeout(this.cho[k]); this.cho[k] = setTimeout(() => this.day(k), 30000); } }, 1500); },
  async noi() {
    try {
      if (!window.claude || !claude.use) return;
      const [db, u] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !u) return;
      const id = await u.id(); if (!id) return; this.goc = 'data/users/' + id;
      const s = await db.collection(this.goc).get(); if (s.metadata && s.metadata.fromCache && !s.docs.length) return;
      let moi = 0, nhap = 0; const co = new Set();
      for (const d of s.docs) { const x = d.data(), k = d.id; if (!x || !x.t) continue; co.add(k); const c = this.m[k]; if (GOPK.has(k) && c && c.v != null && c.t !== x.t && x.s && x.s !== 'null') { try { const v = gopKV(k, c.v, JSON.parse(x.s), c.t, x.t); if (JSON.stringify(v) !== JSON.stringify(c.v)) moi++; this.m[k] = { v, t: Math.max(c.t, x.t) + (JSON.stringify(v) === x.s ? 0 : 1) }; if (JSON.stringify(v) !== x.s) co.delete(k); this.ghiMay(k); } catch (e) { /* bản hỏng */ } continue; } if (!c || c.t < x.t || (k === 'hoso' && c.v && c.v.moi && c.t !== x.t && x.s !== 'null')) { try { this.m[k] = { v: JSON.parse(x.s), t: x.t }; moi++; if (k === 'nhap-' + Duong.nay.slice(8)) nhap = 1; } catch (e) { continue; /* bỏ bản hỏng */ } try { localStorage.setItem('ielts:' + k, JSON.stringify(this.m[k])); } catch (e) { /* trình duyệt chặn lưu, vẫn dùng bản trong bộ nhớ */ } } else if (c.t > x.t) co.delete(k); }
      this.db = db; this.tt = 'tài khoản Claude của bạn'; for (const k in this.m) if (!co.has(k)) this.day(k);
      if (moi && !document.body.classList.contains('thi') && (/^viet-de-/.test(Duong.nay) ? nhap && !Duong.ban : !/^noi-/.test(Duong.nay) && !$('#lat,#s,#gio,#lai,#dungcham,#noi-dung [data-i]'))) Duong.ve();
    } catch (e) { /* giữ bản trên máy */ }
  },
};
addEventListener('storage', e => { if (e.key && e.key.startsWith('ielts:') && e.newValue) try { const k = e.key.slice(6), x = JSON.parse(e.newValue); if (!Kho.m[k] || Kho.m[k].t < x.t) Kho.m[k] = x; } catch (z) { /* bỏ bản hỏng */ } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - (Kho.luc || 0) > 6e4) { Kho.luc = Date.now(); Kho.noi(); } });
addEventListener('pagehide', () => { try { Duong.luu && Duong.luu(); } catch (e) { /* đang đóng */ } });
/* ---------- dữ liệu nội dung ---------- */
const _du = {}; const duLieu = f => { const l = Duong.luot, treo = new Promise(() => {}); return napDu(f).then(x => l === Duong.luot ? x : treo, e => { if (l !== Duong.luot) return treo; throw e; }); };   // trang đã rời thì không vẽ tiếp
const napDu = f => _du[f] ||= (window.__DU && window.__DU[f]) ? Promise.resolve(window.__DU[f]) : fetch(`data/${f}.json`).then(r => { if (!r.ok) throw Error(f); return r.json(); }).catch(e => { delete _du[f]; throw e; });
/* ---------- định tuyến ---------- */
const Duong = {
  t: [], nay: '', don: null, luu: null, ban: 0, luot: 0,
  them(mau, ham) { this.t.push([mau, ham]); },
  async ve() {
    const h = (location.hash.slice(1) || 'hom-nay').replace(/^noi-dung$/, this.nay ? 'noi-dung' : 'hom-nay'), m = $('#noi-dung'), dau = !this.nay; if (h === 'noi-dung') return; const hop = $('#hop'); if (!hop.hidden && hop.onclick) hop.onclick({ target: hop }); if (this.don) { const d = this.don; this.don = null; d(); } this.luu = null; this.ban = 0; const luot = ++this.luot;
    document.body.classList.remove('thi'); this.nay = h; veMenu(h);
    for (const [mau, ham] of this.t) { const k = h.match(mau); if (k) { try { await ham(m, ...k.slice(1)); if (luot !== this.luot) return; document.title = ($('h1', m)?.innerText || 'IELTS').slice(0, 60) + ' · IELTS 30 ngày'; if (!dau && !m.contains(document.activeElement)) m.focus({ preventScroll: true }); } catch (e) { console.error(e); if (luot === this.luot) m.innerHTML = `<h1>Chưa mở được phần này</h1><p>Mạng chập chờn hoặc thiếu dữ liệu. Bài làm của bạn vẫn còn.</p><button class="nut" onclick="Duong.ve()">Thử lại</button>`; } return; } }
    location.hash = 'hom-nay';
  },
  di(h) { if (location.hash.slice(1) === h) this.ve(); else location.hash = h; },
};
const MENU = [['hom-nay', 'Hôm nay', 'T'], ['lo-trinh', 'Lộ trình 30 ngày', 'T'], 0, ['nghe', 'Listening', 'L'], ['doc', 'Reading', 'R'], ['viet', 'Writing', 'W'], ['noi', 'Speaking', 'S'], 0, ['de-that', 'Phòng thi đề thật', 'M'], ['tu', 'Thẻ từ vựng', 'T'], ['soloi', 'Sổ lỗi', 'W'], ['meo', 'Mẹo từng dạng', 'R'], ['ket-qua', 'Kết quả', 'L'], ['cai-dat', 'Cài đặt', '']];
const NHOM = { nghe: /^(nghe|chepta)/, doc: /^doc/, viet: /^(viet|khung-viet|suacau|ghepcau|cham)/, noi: /^(noi|khung-noi|phat-am)/ };
function veMenu(h) {
  const on = k => h === k || (NHOM[k] ? NHOM[k].test(h) : h.startsWith(k + '-')), n = loiDenHan().length;
  $('#ben').innerHTML = `<div class="ten"><svg viewBox="0 0 30 30" aria-hidden="true"><rect x="3" y="4" width="24" height="5" rx="1" fill="#8fd6ff"/><rect x="3" y="10" width="18" height="5" rx="1" fill="#c8f169"/><rect x="3" y="16" width="22" height="5" rx="1" fill="#ffb59c"/><rect x="3" y="22" width="13" height="5" rx="1" fill="#d6c1ff"/></svg>IELTS 30 ngày</div>` + MENU.map(x => x ? `<a href="#${x[0]}" class="${on(x[0]) ? 'on' : ''} c-${x[2]}" ${on(x[0]) ? 'aria-current="page"' : ''}><i></i>${x[1]}${x[0] === 'soloi' && n ? ` <span class="nhan">${n}</span>` : ''}</a>` : '<hr>').join('');
  $('#day').innerHTML = [['hom-nay', 'Hôm nay', 'T', /^(hom-nay|lo-trinh)/], ['luyen', 'Luyện', 'R', /^(luyen|nghe|doc|viet|noi|khung|suacau|ghepcau|chepta|phat-am|meo|cham)/], ['de-that', 'Đề thật', 'L', /^de-that/], ['tu', 'Từ + lỗi', 'S', /^(tu|soloi)/], ['ket-qua', 'Kết quả', 'W', /^(ket-qua|cai-dat)/]].map(x => `<a href="#${x[0]}" class="${x[3].test(h) ? 'on' : ''} c-${x[2]}"><i></i>${x[1]}</a>`).join('');
}
/* ---------- đồng hồ đếm ngược theo mốc giờ thật ---------- */
class DongHo {
  constructor(giay, ve, het) { this.con = giay; this.ve = ve; this.het = het; }
  chay() { if (this.id) return this; this.moc = Date.now() + this.con * 1000; const n = () => { this.con = Math.max(0, Math.round((this.moc - Date.now()) / 1000)); this.ve(this.con); if (!this.con) { this.dung(); this.het && this.het(); } }; n(); this.id = this.con ? setInterval(n, 500) : 0; return this; }
  dung() { clearInterval(this.id); this.id = 0; return this; }
}
const phut = s => `${s < 0 ? '-' : ''}${Math.floor(Math.abs(s) / 60)}:${String(Math.abs(s) % 60).padStart(2, '0')}`;
/* ---------- quy đổi điểm thô sang band: mốc 5/6/7/8 là số IELTS công bố, các dòng giữa là bảng ước tính phổ biến ---------- */
const BANG = { L: [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [6, 3.5], [4, 3], [0, 2.5]], R: [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [0, 2.5]] };
const bandTho = (ky, n) => BANG[ky].find(x => n >= x[0])[1];
const khoang = (ky, n) => { const a = bandTho(ky, Math.max(0, n - 1)), b = bandTho(ky, Math.min(40, n + 1)); return a === b ? soB(a) : `${soB(a)}–${soB(b)}`; };
/* ---------- hồ sơ học ---------- */
const HoSo = () => ({ batdau: ngayHom(), thi: '', dich: { L: 7.5, R: 7.5, W: 6.5, S: 7 }, gio: 150, ...Kho.lay('hoso', {}) });
const luuBai = o => { const k = 'bai-' + Date.now(); Kho.dat(k, { ...o, luc: Date.now() }); return k; };
const cacBai = ky => Kho.khoa('bai-').map(k => ({ k, ...Kho.lay(k) })).filter(b => !ky || b.ky === ky).sort((a, b) => a.luc - b.luc);
function bandNay(ky) { const tb = B => B.length ? B.reduce((s, x) => s + (x.tb || x.band), 0) / B.length : null, b = cacBai(ky).filter(x => x.band && x.tinh !== false); if (ky === 'W') { const a = tb(b.filter(x => x.task === 1).slice(-3)), c = tb(b.filter(x => x.task !== 1).slice(-3)); return a === null && c === null ? null : tronBand(a === null ? c : c === null ? a : (a + 2 * c) / 3); } const z = tb(b.slice(-3)); return z === null ? null : tronBand(z); }
const MAY = (() => { try { let m = localStorage.getItem('may-id'); if (!m) localStorage.setItem('may-id', m = Math.random().toString(36).slice(2, 6)); return m; } catch (e) { return 'x'; } })();   // mỗi máy cộng giờ riêng để gộp không đè nhau
const ghiGio = (ky, giay) => { if (giay < 20) return; const g = Kho.lay('gio', {}), d = ngayHom(); ky += '@' + MAY; (g[d] ||= {})[ky] = (g[d][ky] || 0) + Math.round(giay / 60 * 10) / 10; Kho.dat('gio', g); };
/* ---------- sổ lỗi ---------- */
const cacLoi = () => Kho.lay('loi', []).filter(x => !x.xoa), ghiLoi = L => { const n = Date.now(), co = new Set(L.map(x => x.id)); Kho.dat('loi', [...L.map(x => x.u ? x : { ...x, u: n }), ...Kho.lay('loi', []).filter(x => !co.has(x.id)).map(x => x.xoa ? x : { id: x.id, xoa: 1, t: x.t, u: n }).filter(x => n - x.u < 90 * NGAY)]); };
const hen = n => new Date().setHours(3, 0, 0, 0) + n * NGAY;
function themLoi(ds) { const L = cacLoi(), n = Date.now(); for (const x of ds) { const i = L.findIndex(z => z.id === x.id); if (i < 0) L.push({ ...x, t: n, u: n, n: 0, d: hen(1) }); else L[i] = { ...L[i], ...x, u: n, n: 0, d: hen(1) }; } if (ds.length) ghiLoi(L); return ds.length; }
const loiDenHan = () => cacLoi().filter(x => x.d <= Date.now() && x.n < 5 && !x.xem);
const LICH_ON = [1, 3, 7, 16, 30];
/* ---------- giọng đọc: Claude, không có thì giọng máy ---------- */
const Doc = {
  async noi(t, o = {}) {
    try { this.c ??= window.claude && claude.use ? await claude.use('tts') : null; if (this.c) { await this.c.speak(t, { language: 'en', rate: o.rate || 1, voice: o.voice || 'glassy' }); return true; } } catch (e) { if (e && ['viewer_stopped', 'cancelled'].includes(e.code)) return false; }
    if (!window.speechSynthesis) return false;
    return new Promise(x => { const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; u.rate = (o.rate || 1) * .95; const v = speechSynthesis.getVoices().filter(v => /^en[-_](GB|AU|US)/.test(v.lang)); if (v.length) u.voice = v.find(q => /GB/.test(q.lang)) || v[0]; u.onend = () => x(true); u.onerror = () => x(false); speechSynthesis.cancel(); speechSynthesis.speak(u); });
  },
  im() { try { this.c && this.c.stop(); } catch (e) { /* chưa nói */ } window.speechSynthesis && speechSynthesis.cancel(); },
};
