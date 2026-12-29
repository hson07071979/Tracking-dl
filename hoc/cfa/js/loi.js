/* Lõi: tiện ích, kho lưu (máy + tài khoản), định tuyến, đồng hồ, sổ lỗi (chung khung với web IELTS và tiếng Trung) */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NGAY = 864e5, MA = ['eth', 'quant', 'econ', 'fsa', 'corp', 'eq', 'fi', 'der', 'alt', 'pc'], SK = { eth: 'Ethics', quant: 'Quantitative Methods', econ: 'Economics', fsa: 'Financial Statement Analysis', corp: 'Corporate Finance', eq: 'Equities', fi: 'Fixed Income', der: 'Derivatives', alt: 'Alternatives', pc: 'Portfolio Construction' }, NGAN = { eth: 'Ethics', quant: 'Quant', econ: 'Economics', fsa: 'FSA', corp: 'Corporate', eq: 'Equities', fi: 'Fixed Income', der: 'Derivatives', alt: 'Alternatives', pc: 'Portfolio' }, TS = { eth: [10, 15], quant: [11, 14], econ: [6, 9], fsa: [11, 14], corp: [6, 9], eq: [11, 14], fi: [11, 14], der: [6, 9], alt: [6, 9], pc: [8, 12] };
const ngayHom = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const lech = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / NGAY);
const vnNgay = s => s.split('-').reverse().join('/');
const xao = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
let _b; const bao = (t, ms = 2600) => { const e = $('#bao'); e.textContent = t; e.classList.add('on'); clearTimeout(_b); _b = setTimeout(() => e.classList.remove('on'), ms); };
function hoi(tieu, noidung, nut) {   // hộp thoại trong trang; nut = [[nhãn, giá trị, phụ?]]
  return new Promise(xong => { const h = $('#hop'), cu = document.activeElement; h.hidden = false;
    h.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${esc(tieu)}"><h3>${esc(tieu)}</h3><p>${noidung}</p><div class="hang">${nut.map((n, i) => `<button class="nut ${n[2] ? 'phu' : ''}" data-i="${i}">${esc(n[0])}</button>`).join('')}</div></div>`;
    const dong = v => { h.hidden = true; h.innerHTML = ''; document.removeEventListener('keydown', k); cu && cu.focus && cu.focus(); xong(v); }, k = e => { if (e.key === 'Escape') dong(null); if (e.key === 'Tab') { const B = $$('button', h), i = B.indexOf(document.activeElement); e.preventDefault(); B[(i + (e.shiftKey ? -1 : 1) + B.length) % B.length].focus(); } };
    h.onclick = e => { const b = e.target.closest('[data-i]'); if (b) dong(nut[+b.dataset.i][1]); else if (e.target === h) dong(null); };
    document.addEventListener('keydown', k); $('button', h).focus(); });
}
/* ---------- gộp khi học trên nhiều máy: gộp theo từng câu, từng thẻ, không lấy cả cục ---------- */
const GOPK = new Set(['ch', 'srs', 'loi', 'gio', 'xong', 'daxem', 'may', 'les']);
const laO = x => x && typeof x === 'object' && !Array.isArray(x);
function gopKV(k, a, b, ta, tb) { if (a == null) return b; if (b == null) return a; const moi = ta >= tb ? a : b, cu = ta >= tb ? b : a;
  if (k === 'loi') { const M = new Map(); for (const L of [cu, moi]) for (const x of Array.isArray(L) ? L : []) { const y = M.get(x.id); if (!y || (x.u || x.t || 0) >= (y.u || y.t || 0)) M.set(x.id, x); } return [...M.values()].sort((x, y) => (x.t || 0) - (y.t || 0)); }
  if (!laO(a) || !laO(b)) return moi; const o = {}; for (const i of new Set([...Object.keys(cu), ...Object.keys(moi)])) { const x = moi[i], y = cu[i]; if (x === undefined || y === undefined) { o[i] = x === undefined ? y : x; continue; } if (k === 'gio') { o[i] = { ...y }; for (const j in x) o[i][j] = Math.max(+x[j] || 0, +(y[j] || 0)); } else if (laO(x) && laO(y)) o[i] = (x.t || x.u || 0) >= (y.t || y.u || 0) ? x : y; else o[i] = x; } return o; }
/* ---------- kho lưu: localStorage ngay lập tức, tài khoản Claude sau 1,5 giây ---------- */
const Kho = {
  m: {}, cho: {}, tt: 'máy này',
  nap() { try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('cfa:')) try { this.m[k.slice(4)] = JSON.parse(localStorage.getItem(k)); } catch (e) { /* bỏ bản hỏng */ } } } catch (e) { /* trình duyệt chặn lưu */ } },
  lay(k, md) { const x = this.m[k]; return x && x.v !== undefined && x.v !== null ? x.v : md; },
  dat(k, v) { const x = this.m[k] = { v, t: Date.now() }; try { localStorage.setItem('cfa:' + k, JSON.stringify(x)); } catch (e) { this.hong = 1; if (!this.db) { this.tt = 'chưa lưu được, đóng trang là mất'; if (!this.nhac) { this.nhac = 1; bao('Trình duyệt đang chặn lưu. Tải bản sao trong Cài đặt trước khi đóng trang.', 7000); } } } this.day(k); },
  ghiMay(k) { try { localStorage.setItem('cfa:' + k, JSON.stringify(this.m[k])); } catch (e) { /* trình duyệt chặn lưu */ } },
  xoa(k) { this.dat(k, null); },
  khoa(p) { return Object.keys(this.m).filter(k => k.startsWith(p) && this.m[k].v != null); },
  day(k) { if (!this.db) return; clearTimeout(this.cho[k]); this.cho[k] = setTimeout(async () => { try { let x = this.m[k]; const D = this.db.doc(this.goc + '/' + k); if (GOPK.has(k) && x.v != null) { const s = await D.get().catch(() => null), r = s && s.data && s.data(); if (r && r.t && r.t !== x.t && r.s && r.s !== 'null') { try { const v = gopKV(k, this.m[k].v, JSON.parse(r.s), this.m[k].t, r.t); x = this.m[k] = { v, t: Math.max(this.m[k].t, r.t) + 1 }; this.ghiMay(k); } catch (e) { /* bản trên tài khoản hỏng, giữ bản máy này */ } } } await D.set({ s: JSON.stringify(x.v), t: x.t }); this.tt = 'tài khoản Claude của bạn'; } catch (e) { this.tt = 'máy này (tài khoản tạm không lưu được, đang thử lại)'; clearTimeout(this.cho[k]); this.cho[k] = setTimeout(() => this.day(k), 30000); } }, 1500); },
  async noi() {
    try {
      if (!window.claude || !claude.use) return;
      const [db, u] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !u) return;
      const id = await u.id(); if (!id) return; this.goc = 'data/users/' + id;
      const s = await db.collection(this.goc).get(); if (s.metadata && s.metadata.fromCache && !s.docs.length) return;
      let moi = 0; const co = new Set();
      for (const d of s.docs) { const x = d.data(), k = d.id; if (!x || !x.t) continue; co.add(k); const c = this.m[k]; if (GOPK.has(k) && c && c.v != null && c.t !== x.t && x.s && x.s !== 'null') { try { const v = gopKV(k, c.v, JSON.parse(x.s), c.t, x.t); if (JSON.stringify(v) !== JSON.stringify(c.v)) moi++; this.m[k] = { v, t: Math.max(c.t, x.t) + (JSON.stringify(v) === x.s ? 0 : 1) }; if (JSON.stringify(v) !== x.s) co.delete(k); this.ghiMay(k); } catch (e) { /* bản hỏng */ } continue; } if (!c || c.t < x.t || (k === 'hoso' && c.v && c.v.moi1 && c.t !== x.t && x.s !== 'null')) { try { this.m[k] = { v: JSON.parse(x.s), t: x.t }; moi++; } catch (e) { continue; /* bỏ bản hỏng */ } try { localStorage.setItem('cfa:' + k, JSON.stringify(this.m[k])); } catch (e) { /* trình duyệt chặn lưu, vẫn dùng bản trong bộ nhớ */ } } else if (c.t > x.t) co.delete(k); }
      this.db = db; this.tt = 'tài khoản Claude của bạn'; for (const k in this.m) if (!co.has(k)) this.day(k);
      if (moi && !document.body.classList.contains('thi') && !Duong.ban && !$('#lat,#s,#noi-dung [data-i],#noi-dung textarea')) Duong.ve();
    } catch (e) { /* giữ bản trên máy */ }
  },
};
addEventListener('storage', e => { if (e.key && e.key.startsWith('cfa:') && e.newValue) try { const k = e.key.slice(4), x = JSON.parse(e.newValue); if (!Kho.m[k] || Kho.m[k].t < x.t) Kho.m[k] = x; } catch (z) { /* bỏ bản hỏng */ } });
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
    for (const [mau, ham] of this.t) { const k = h.match(mau); if (k) { try { await ham(m, ...k.slice(1)); if (luot !== this.luot) return; document.title = ($('h1', m)?.innerText || 'CFA').slice(0, 60) + ' · CFA Level I'; if (!dau && !m.contains(document.activeElement)) m.focus({ preventScroll: true }); } catch (e) { console.error(e); if (luot === this.luot) m.innerHTML = `<h1>Chưa mở được phần này</h1><p>Mạng chập chờn hoặc thiếu dữ liệu. Bài làm của bạn vẫn còn.</p><button class="nut" onclick="Duong.ve()">Thử lại</button>`; } return; } }
    location.hash = 'hom-nay';
  },
  di(h) { if (location.hash.slice(1) === h) this.ve(); else location.hash = h; },
};
const MENU = [['hom-nay', 'Hôm nay'], ['ke-hoach', 'Kế hoạch tới ngày thi'], ['san-sang', 'Đủ sức thi chưa'], ['cach-hoc', 'Cách học và mẹo'], 0, ['mon', '10 môn'], ['luyen', 'Luyện câu hỏi'], ['the', 'Thẻ nhớ'], ['cong-thuc', 'Công thức'], ['may', 'Máy tính tài chính'], ['lop', 'Lớp CFA Together'], 0, ['thi', 'Thi thử'], ['soloi', 'Sổ lỗi'], ['ket-qua', 'Kết quả'], ['lich', 'Lịch thi và phí'], ['cai-dat', 'Cài đặt']];
function veMenu(h) {
  const on = k => h === k || h.startsWith(k + '-') || (k === 'mon' && h.startsWith('bai-')), n = loiDenHan().length;
  $('#ben').innerHTML = `<a class="ten" href="#hom-nay"><b>L1</b><span>CFA Level I<small>Sổ tự học 2027</small></span></a>` + MENU.filter(x => !x || x[0] !== 'lop' || Kho.lay('lop') || window.__LOP).map(x => x ? `<a href="#${x[0]}" class="${on(x[0]) ? 'on' : ''}" ${on(x[0]) ? 'aria-current="page"' : ''}>${x[1]}${x[0] === 'soloi' && n ? `<span class="nhan">${n}</span>` : ''}</a>` : '<hr>').join('');
  $('#day').innerHTML = [['hom-nay', 'Hôm nay', /^(hom-nay|ke-hoach|lich|cach-hoc)/, 'M4 5h16v15H4zM4 10h16M9 3v4M15 3v4'], ['mon', 'Môn', /^(mon|bai|cong-thuc|may|lop)/, 'M5 4h11l3 3v13H5zM8 10h8M8 14h8'], ['luyen', 'Luyện', /^(luyen|the)/, 'M4 12l5 5L20 6'], ['thi', 'Thi', /^(thi|chan-doan)/, 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18'], ['ket-qua', 'Kết quả', /^(ket-qua|soloi|cai-dat)/, 'M4 20h16M7 20v-7M12 20V6M17 20v-10']].map(x => `<a href="#${x[0]}" class="${x[2].test(h) ? 'on' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${x[3]}"/></svg>${x[1]}</a>`).join('');
}
/* ---------- đồng hồ đếm ngược theo mốc giờ thật ---------- */
class DongHo {
  constructor(giay, ve, het) { this.con = giay; this.ve = ve; this.het = het; }
  chay() { if (this.id) return this; this.moc = Date.now() + this.con * 1000; const n = () => { this.con = Math.max(0, Math.round((this.moc - Date.now()) / 1000)); this.ve(this.con); if (!this.con) { this.dung(); this.het && this.het(); } }; n(); this.id = this.con ? setInterval(n, 500) : 0; return this; }
  dung() { clearInterval(this.id); this.id = 0; return this; }
}
const phut = s => `${s < 0 ? '-' : ''}${Math.floor(Math.abs(s) / 60)}:${String(Math.abs(s) % 60).padStart(2, '0')}`;
/* ---------- hồ sơ học ---------- */
/* ngày bắt đầu chốt lại ở lần học thật đầu tiên, nếu không kế hoạch cứ lùi theo ngày mở web */
const batDau = () => { if (!Kho.lay('hoso')) (Kho.san || Promise.resolve()).then(() => { if (!Kho.lay('hoso')) Kho.dat('hoso', { ...HoSo() }); }); };
/* bài trọng tâm: chọn theo tỷ trọng đề, số bài khác dựa vào nó và khả năng ra câu tính. Bài đổi 2027 theo thông báo của CFA Institute */
const LOI1 = { eth: [2, 3, 4, 5, 6, 7, 8, 9, 10], quant: [1, 4, 5, 7, 8, 10], econ: [1, 2, 4, 8], fsa: [2, 3, 4, 5, 6, 7, 9, 11], corp: [4, 5, 6], eq: [3, 5, 6, 7, 8, 12], fi: [6, 7, 9, 10, 11, 12, 14, 19], der: [2, 5, 7, 8, 9, 10], alt: [1, 2, 3, 4], pc: [1, 2, 4, 5] }, DOI27 = { eth: [3, 4, 5, 6, 7, 8, 9], quant: [7, 8, 9, 11], eq: [8, 11, 12] };
const laTT = (x, n) => LOI1[x].includes(+n), nhanBai = (x, n) => (laTT(x, n) ? ' <span class="nhan tt">Trọng tâm</span>' : '') + ((DOI27[x] || []).includes(+n) ? ' <span class="nhan">Đổi 2027</span>' : '');
const HoSo = () => ({ batdau: ngayHom() < '2027-01-10' ? '2027-01-10' : ngayHom(), thi: '2027-08-15', gio: 12, moi: 10, ...Kho.lay('hoso', {}) });
const luuBai = o => { const k = 'bai-' + Date.now(); Kho.dat(k, { ...o, luc: Date.now() }); return k; };
const cacBai = ky => Kho.khoa('bai-').map(k => ({ k, ...Kho.lay(k) })).filter(b => !ky || b.ky === ky).sort((a, b) => a.luc - b.luc);
const MAY = (() => { try { let m = localStorage.getItem('may-id'); if (!m) localStorage.setItem('may-id', m = Math.random().toString(36).slice(2, 6)); return m; } catch (e) { return 'x'; } })();   // mỗi máy cộng giờ riêng để gộp không đè nhau
const ghiGio = (ky, giay) => { if (giay < 20) return; batDau(); const g = Kho.lay('gio', {}), d = ngayHom(); ky += '@' + MAY; (g[d] ||= {})[ky] = (g[d][ky] || 0) + Math.round(giay / 60 * 10) / 10; Kho.dat('gio', g); };
/* ---------- sổ lỗi ---------- */
const cacLoi = () => Kho.lay('loi', []).filter(x => !x.xoa), ghiLoi = L => { const n = Date.now(), co = new Set(L.map(x => x.id)); Kho.dat('loi', [...L.map(x => x.u ? x : { ...x, u: n }), ...Kho.lay('loi', []).filter(x => !co.has(x.id)).map(x => x.xoa ? x : { id: x.id, xoa: 1, t: x.t, u: n }).filter(x => n - x.u < 90 * NGAY)]); };
const hen = n => new Date().setHours(3, 0, 0, 0) + n * NGAY;
function themLoi(ds) { const L = cacLoi(), n = Date.now(); for (const x of ds) { const i = L.findIndex(z => z.id === x.id); if (i < 0) L.push({ ...x, t: n, u: n, n: 0, d: hen(1) }); else L[i] = { ...L[i], ...x, u: n, n: 0, d: hen(1) }; } if (ds.length) ghiLoi(L); return ds.length; }
const loiDenHan = () => cacLoi().filter(x => x.d <= Date.now() && x.n < 5 && !x.xem);
const LICH_ON = [1, 3, 7, 16, 30];
