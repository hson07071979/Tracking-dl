/* Sơn Study OS · bộ xếp lịch.
   base(ngày) trả khung cố định; build() rải bài vào khung, bài chưa xong tự trôi sang buổi sau.
   Sửa giờ mặc định ở base(); sửa thứ tự bài ở lo-trinh.js. */
(function (G) {
const D = typeof window === 'undefined' ? require('./lo-trinh.js') : window.KH_DATA;
const START = '2026-12-29', PV_END = '2027-01-06', IELTS_THI = '2027-03-13', CFA_THI = '2027-11-13', END = '2028-01-31', ON_TU = '2027-08-07';
const z = n => String(n).padStart(2, '0');
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const iso = d => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
const add = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return iso(d); };
const dow = s => pd(s).getDay();
const dd = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
const mon = s => add(s, -((dow(s) + 6) % 7));
const m = t => { const [h, p] = t.split(':').map(Number); return h * 60 + p; };
const hm = n => z(Math.floor(n / 60) % 24) + ':' + z(n % 60);

const PVU = 'https://claude.ai/artifact/BRZHniaeKJpQJxRkuSHoTq';
const pv = (k, t, p) => ({ id: 'pv:' + k, t, p, u: PVU + '#' + k });
/* ôn phỏng vấn: ban ngày học và nói, buổi tối chỉ đọc nhẹ */
const PV = [pv('bai-1', 'Bài 1. Ba báo cáo nối với nhau', 90), pv('bai-2', 'Bài 2. Từ doanh thu tới FCFF', 90), pv('bai-3', 'Bài 3. WACC từng bước', 90), pv('bai-4', 'Bài 4 và 5. DCF, EV, bội số', 60), pv('doc-truoc', 'Năm điểm phải thủ sẵn', 30), pv('to-1', 'Tờ 1. Định giá và kế toán', 60), pv('tap-1', 'Bài tập Ngày 1, không mở đáp án', 60), pv('bai-6', 'Bài 6. Tự sửa model định giá trong Excel', 120), pv('noi-hag', 'Ghi âm bài nói 3 phút, Việt và Anh', 60), pv('backtest', 'Thống nhất số backtest giữa CV, web, LinkedIn', 30), pv('bai-7', 'Bài 7. Model bán lẻ: đúng số, sai lý do', 45), pv('bai-8', 'Bài 8. SOTP thật', 45), pv('bai-9', 'Bài 9. Hệ thống giao dịch và backtest', 90), pv('bai-9b', 'Bài 9b. Sáu câu đào sâu', 30), { ...pv('backtest', 'Viết tay 3 công thức và 1 điều kiện mua', 30), id: 'pv:cong-thuc' }, pv('tap-2', 'Bài tập Ngày 2', 60), pv('ba-bao-cao', '11 câu hỏi xoáy, mỗi câu dưới 60 giây', 60), pv('bai-10', 'Bài 10 tới 12. IB, IPO, tăng vốn', 80), pv('bai-13', 'Bài 13 tới 15. Trái phiếu, M&A, tình huống', 100), pv('to-2', 'Tờ 2. Sản phẩm IB, lớp sâu hơn', 60), pv('rui-ro', 'Riêng vị trí quản lý rủi ro', 90), pv('pe', 'Riêng vị trí private equity', 90), pv('thu', 'Phỏng vấn thử một mạch, quay video', 120), { ...pv('thu', 'Sửa đúng 3 lỗi nặng nhất', 60), id: 'pv:sua-loi' }, { ...pv('so-thuoc', 'Viết tay một trang ghi nhớ', 60), id: 'pv:ghi-nho' }];
const PV2 = [pv('so-thuoc', 'Đọc bảng số phải thuộc', 30), pv('tieng-anh', 'Nói tiếng Anh thành tiếng', 30), pv('ib', 'Đọc cách trả lời điểm yếu và 90 giây mở đầu', 40), { ...pv('noi-hag', 'Nói lại bài 3 phút, không nhìn giấy', 30), id: 'pv:noi-lai' }, pv('to-3', 'Tờ 3. Quỹ, LBO, công ty chứng khoán', 45), pv('to-4', 'Tờ 4. Câu chuyện, CV, câu hỏi hai chiều', 45), pv('nghiep-vu', 'Kể 2 thương vụ, mỗi vụ 90 giây', 40), pv('tap-3', 'Bài tập Ngày 3', 45), { ...pv('so-thuoc', 'Lướt bảng số lần cuối, ngủ sớm', 20), id: 'pv:luot' }];

/* 30 bài IELTS: ngày cố định để thi thử không trôi; thứ Bảy trống là chỗ bù */
const IL = '01-08 01-11 01-13 01-15 01-16 01-18 01-20 01-22 01-25 01-27 01-29 01-30 02-01 02-03 02-12 02-13 02-15 02-17 02-19 02-20 02-22 02-24 02-26 02-27 03-01 03-03 03-05 03-08 03-10 03-12'.split(' ').map(x => '2027-' + x);
const BU = ['2027-01-09', '2027-01-23', '2027-03-06'];
const W = 'hoc/', IE = D.ielts.map(([n, ten, v]) => ({ n, ten, v: v.map(([k, ky, t, p, h]) => ({ id: 'ie:' + k, k, ky, t, p, u: W + 'ielts/' + h })) }));
const ZH = D.zh.flatMap(([n, ten, mt, v]) => v.map(([k, ky, t, p, h]) => ({ id: 'zh:' + k, k, ky, w: n, t, p, u: h[0] === '#' ? W + 'hsk4/' + h : h })));
const CF = D.cfa.map((L, i) => ({ id: 'cf:' + (i + 1), n: i + 1, t: L.map(l => `${l[0]}: ${l[2]}`).join(' · '), p: 120, u: W + 'cfa/' + L[0][1], bai: L.map(l => ({ m: l[0], h: l[1], t: l[2], vi: l[3], p: l[4], ph: l[5] })) }));
const CFON = D.cfaOn.flatMap((t, i) => [1, 2, 3, 4, 5].map(j => ({ id: `cf:on${i + 1}-${j}`, t: `${t} (buổi ${j}/5)`, p: 120, u: W + 'cfa/#' + (i < 5 ? 'luyen-trongtam-20' : 'thi'), on: 1 })));

const VM = D.vimo.map((x, i) => ({ id: 'vm:' + (i + 1), n: i + 1, ...x, p: 75, u: '#vi-mo-' + (i + 1) }));
/* giữa lúc học xong bài và vòng ôn: mỗi tuần một môn, làm câu chính thức của viện, vì trang chỉ có 447 câu */
const LES = [['Fixed Income', 'fi'], ['FSA', 'fsa'], ['Equity', 'eq'], ['Quant', 'quant'], ['Ethics', 'eth'], ['Derivatives', 'der'], ['Portfolio', 'pc'], ['Corporate và Alternatives', 'corp'], ['Economics', 'econ'], ['FSA lần hai', 'fsa']], LES_TU = '2027-04-13';
const cauLes = (d, id, n) => d < LES_TU ? { id, t: '30 câu bài trọng tâm, chữa ngay câu sai', p: 60, u: W + 'cfa/#luyen-trongtam-20' } : { id, t: `${n} câu trong LES, kho chính thức: câu chưa làm trước, rồi câu từng sai`, p: 60, u: W + 'cfa/#san-sang' };
/* luyện thêm 15:30: xoay vòng theo thứ, nghe là kỹ năng thấp điểm nhất nên có mặt nhiều hơn */
const THEM = { 1: [['Nghe một bài, chép lại câu sai', 35, 'ielts/#nghe'], ['Chép chính tả', 25, 'ielts/#chepta']], 2: [['Lập dàn ý hai đề Task 2', 40, 'ielts/#khung-viet'], ['Sửa câu', 20, 'ielts/#suacau']], 3: [['Nghe một bài, chép lại câu sai', 35, 'ielts/#nghe'], ['Chép chính tả', 25, 'ielts/#chepta']], 5: [['Viết một bài Task 1, 20 phút, rồi tự chấm', 40, 'ielts/#viet-1'], ['Ghép câu', 20, 'ielts/#ghepcau']] };
const MOC = [['2027-01-08', 'Bắt đầu IELTS bằng bài thi chẩn đoán', 'ielts'], ['2027-02-04', 'Nghỉ Tết tới hết 10/2, chỉ giữ tiếng Trung và ôn thẻ', 'nghi'], ['2027-02-09', 'Mở đơn học bổng CFA Access', 'cfa', 'https://www.cfainstitute.org/en/programs/cfa/scholarships/access'], ['2027-02-22', 'Thi thử IELTS số 3. Đủ 7.0 thì đặt ngày thi thật', 'ielts'], ['2027-03-02', 'Hạn nộp học bổng CFA Access', 'cfa', 'https://www.cfainstitute.org/en/programs/cfa/scholarships/access'], [IELTS_THI, 'Thi IELTS, ngày dự kiến', 'ielts'], ['2027-04-12', 'Hạn đăng ký CFA phí sớm cho đợt tháng 11', 'cfa', W + 'cfa/#lich'], [ON_TU, 'CFA chuyển sang ôn vòng 2 và thi thử', 'cfa'], ['2027-10-17', 'Mở bảng Sẵn sàng: cần đạt đủ 5 mốc, thiếu mốc nào thì 4 tuần cuối dồn vào đó', 'cfa', W + 'cfa/#san-sang'], [CFA_THI, 'Thi CFA Level I, đợt 13–19/11', 'cfa']].map(([d, t, k, u]) => ({ d, t, k, u }));

const LINK = { live: 'https://www.youtube.com/live_dashboard', yt: 'https://studio.youtube.com', tt: 'https://www.tiktok.com/tiktokstudio/upload', bao: 'https://cafef.vn', tim: 'https://www.linkedin.com/jobs/' };
const on = (id, t, p, u) => ({ id, t, p, u: W + u });
function base(d) {
  const w = dow(d), o = [], b = (key, s, dur, kind, t, x) => o.push({ key, s: m(s), dur, kind, t, ...x });
  const pvp = d <= PV_END, tet = d >= '2027-02-04' && d <= '2027-02-10', le = d === '2027-01-01', thi = d === IELTS_THI, sau = d > IELTS_THI, het = d > CFA_THI;
  /* ngày có live: live 07:45, đọc báo 08:45, việc chính 09:15 */
  const lv = !le && !tet && !thi && [1, 3, 4, 5].includes(w), sang = lv ? '09:15' : '08:30', dai = lv && ((pvp && !le) || IL.includes(d));
  b('khoa1', '16:30', 150, 'lock', 'Giờ riêng'); b('khoa2', '22:00', 120, 'lock', 'Về nhà, nghỉ');
  b('antoi', '19:00', 45, 'an', 'Ăn tối'); b('zh', '19:45', 60, 'zh', 'Tiếng Trung HSK 4');
  if (pvp) b('pv2', '20:45', 45, 'pv2', 'Phỏng vấn, đọc nhẹ');
  else if (!het && d !== CFA_THI) b('on', '20:45', 30, 'on', sau ? 'Ôn nhẹ CFA' : 'Ôn nhẹ IELTS', { units: sau ? [on('on:' + d + ':1', 'Thẻ nhớ đến hạn', 15, 'cfa/#the-hom'), on('on:' + d + ':2', 'Chữa sổ lỗi', 15, 'cfa/#soloi')] : [on('on:' + d + ':1', 'Thẻ từ vựng đến hạn', 15, 'ielts/#tu'), on('on:' + d + ':2', 'Chữa sổ lỗi', 15, 'ielts/#soloi')] });
  if (w !== 2) b('trua', dai ? '12:15' : '11:30', dai ? 45 : 90, 'an', 'Ăn trưa, chợp mắt 20 phút'); else { b('trua', '11:30', 30, 'an', 'Ăn trưa'); b('t3', '12:00', 210, 'fix', 'Lịch cố định thứ Ba'); }
  if (tet) return o;
  if (thi) { b('thi', '08:00', 210, 'thi', 'Thi IELTS, ngày dự kiến'); return o; }
  if (lv) { b('cb', '07:15', 30, 'an', 'Dậy, xem số liệu, chuẩn bị live'); b('live', '07:45', 60, 'live', 'Livestream sáng'); }
  if (!le && w >= 1 && w <= 5) b('bao', lv ? '08:45' : '08:00', 30, 'bao', 'Đọc báo');
  if (pvp) {
    const T = { '2026-12-29': [['08:30', 180]], '2026-12-30': [['08:30', 180], ['13:00', 60]], '2026-12-31': [['08:30', 180]], '2027-01-01': [['09:00', 90]], '2027-01-02': [['08:30', 180], ['13:00', 60]], '2027-01-03': [['09:00', 120]], '2027-01-04': [['08:30', 180], ['13:00', 60]], '2027-01-05': [['08:30', 180]], '2027-01-06': [['08:30', 180], ['13:00', 60]] }[d];
    T.forEach(([s, n], i) => b('pv' + 'ab'[i], s === '08:30' ? sang : s, n, 'pv', 'Ôn phỏng vấn'));
    const C = { '2026-12-30': ['tt1', '14:30'], '2026-12-31': ['yt1', '13:00'], '2027-01-01': ['tt2', '14:00'], '2027-01-02': ['tt3', '14:30'], '2027-01-03': ['yt2', '14:00'], '2027-01-04': ['tt1', '14:30'], '2027-01-06': ['tt2', '14:30'] }[d];
    if (C) clip(b, ...C);
  } else {
    const nang = w === 1 || w === 3 || w === 5, i = IL.indexOf(d);
    if (!sau) { if (i >= 0) b('ielts', sang, 180, 'ielts', '', { n: i + 1 }); else if (BU.includes(d)) b('ielts', '08:30', 180, 'ielts', '', { bu: 1 }); }
    if (w === 2) { clip(b, 'yt1', '08:30'); b('tim', '10:45', 45, 'tim', 'Tìm việc, trả lời nhà tuyển dụng'); }
    if (w === 4) { clip(b, 'yt2', sang); if (!het) b('cfa', '13:00', 120, 'cfa', 'CFA Level I'); b('tim', '15:15', 45, 'tim', 'Tìm việc, trả lời nhà tuyển dụng'); }
    if (nang) { if (sau && !het) b('cfa', sang, 120, 'cfa', 'CFA Level I'); clip(b, 'tt' + (w + 1) / 2, '13:00'); b('tim', '14:45', 45, 'tim', 'Tìm việc, trả lời nhà tuyển dụng'); }
    if (w === 6 && d !== CFA_THI) clip(b, 'tt4', '13:00', 1);
    if (d === '2027-01-10') clip(b, 'yt1', '14:00');   // bù vì sáng 5/1 dành ôn phỏng vấn
    if (w === 0 && !het) b('cfa', '09:00', 120, 'cfa', 'CFA Level I');
  }
  /* lấp giờ trống từ 7/1/2027 */
  if (!pvp && !het && d !== CFA_THI) {
    if (THEM[w]) b('them', '15:30', 60, 'them', sau ? 'Luyện câu CFA' : 'Luyện thêm IELTS', { units: sau ? [{ ...on('them:' + d + ':1', '', 60, ''), ...cauLes(d, 'them:' + d + ':1', 30) }] : THEM[w].map(([t, p, u], i) => on('them:' + d + ':' + (i + 1), t, p, u)) });
    if (w === 6) { b('cfa3', '14:30', 120, 'cfa', 'CFA Level I'); if (!IL.includes(d)) { const n = BU.includes(d) ? { neuBu: 1 } : {}; b('cfa2', '08:30', 120, 'cfa', 'CFA Level I', n); b('them', '10:30', 60, 'them', 'Luyện câu CFA', { ...n, units: [{ ...on('them:' + d + ':1', '', 60, ''), ...cauLes(d, 'them:' + d + ':1', 30) }] }); } }
    if (w === 0 && d !== '2027-01-10') b('vimo', '14:00', 150, 'vimo', 'Vĩ mô và mô hình kinh doanh');
  }
  if (d === CFA_THI) b('thi', '08:00', 210, 'thi', 'Thi CFA Level I, đợt 13–19/11');
  if (w === 0) b('tong', '13:15', 30, 'tong', 'Xem lại tuần, chọn chủ đề clip tuần sau');
  return o;
}
function clip(b, key, s, phu) { const yt = key[0] === 'y'; b(key, s, yt ? 120 : 90, yt ? 'yt' : 'tt', yt ? 'Clip YouTube ' + key[2] : 'Clip TikTok ' + key[2], { phu }); }

const CUNG = { pv: 1, pv2: 1, ielts: 1, zh: 1, cfa: 1, live: 1, yt: 1, tt: 1, on: 1, them: 1, vimo: 1, bao: 1, tim: 1, tong: 1 };   // việc tick được
function build(S, today) {
  const days = {}, all = [], done = id => S.done[id];
  for (let d = START; d <= END; d = add(d, 1)) days[d] = [];
  for (const d in days) for (const b of base(d)) {
    const id = d + '|' + b.key, t = S.tpl[b.key + '@' + dow(d)];
    if (t !== undefined && t.tu <= d) b.s = t.s;
    if (S.skip[id]) { if (b.kind === 'ielts' && b.n) b.bo = 1; else continue; }
    const mv = S.mv[id], x = { ...b, id, goc: d, d }; if (mv && days[mv.d]) { x.d = mv.d; x.s = mv.s; x.doi = 1; }
    x.e = x.s + x.dur; all.push(x); if (!x.bo) days[x.d].push(x);
  }
  for (const t of S.task) if (days[t.d]) { const x = { id: 't|' + t.id, kind: 'viec', t: t.t, d: t.d, s: t.s, dur: t.dur, e: t.s + t.dur, task: t, units: [{ id: 'tk:' + t.id, t: t.t, p: t.dur, u: t.u || '' }] }; days[t.d].push(x); }
  for (const d in days) days[d].sort((a, b) => a.s - b.s || a.e - b.e);
  const slots = k => { const o = []; for (const d in days) for (const b of days[d]) if (b.kind === k) o.push(b); return o; };
  const rai = (kind, Q, du) => { const A = slots(kind), cu = {}; for (const u of Q) if (done(u.id)) (cu[done(u.id)] ||= []).push(u);
    const con = Q.filter(u => !done(u.id) || done(u.id) >= today); let i = 0;
    for (const b of A) { if (b.d < today) { if (!b.units) { b.units = cu[b.d] || []; cu[b.d] = []; } continue; } b.units = []; let c = b.dur; while (i < con.length && (con[i].p <= c + du || !b.units.length)) { c -= con[i].p; b.units.push(con[i++]); if (c <= 5) break; } }
    return con.length - i; };
  const du = { pv: rai('pv', PV, 0), pv2: rai('pv2', PV2, 5), vimo: rai('vimo', VM, 0), zh: rai('zh', ZH, 12) };
  /* IELTS: bài trễ nhảy vào thứ Bảy trống gần nhất */
  { const A = all.filter(b => b.kind === 'ielts'), tre = [], dl = L => L.v.filter(u => !done(u.id)); 
    for (const b of A) if (b.n) { const L = IE[b.n - 1]; b.units = L.v; b.t = 'IELTS ngày ' + L.n + '. ' + L.ten; if ((b.d < today || b.bo) && dl(L).length) tre.push(L); }
    const o = tre.slice(); for (const b of A) if (b.bu) { if (b.d < today) { b.an = 1; continue; } const L = o.shift(); if (L) { b.t = 'Bù IELTS ngày ' + L.n + '. ' + L.ten; b.units = L.v.filter(u => !done(u.id) || done(u.id) === today); } else b.an = 1; }
    du.ielts = o.length; }
  for (const d of BU) { const co = days[d].some(b => b.kind === 'ielts' && b.bu && !b.an) || days[d].some(b => b.kind === 'ielts' && b.n && !b.bo); if (co) days[d] = days[d].filter(b => !b.neuBu); }
  /* CFA: học hết bài rồi mới sang vòng ôn */
  { const A = slots('cfa'), cu = {}; for (const u of [...CF, ...CFON]) if (done(u.id)) (cu[done(u.id)] ||= []).push(u); const con = CF.filter(u => !done(u.id) || done(u.id) >= today); let i = 0, lt = ''; const dem = {}, gd = {};
    for (const b of A) { const tu = Math.floor(dd(ON_TU, b.d) / 7), j = dem[tu] = (dem[tu] || 0) + 1; if (b.d < today) { b.units = cu[b.d] || []; continue; } if (i < con.length) b.units = [con[i++]]; else if (tu >= 0 && tu < 14 && j <= 5) b.units = [CFON[tu * 5 + j - 1]]; else if (tu < 0) { const g = LES[(lt = lt || b.d, Math.floor(dd(lt, b.d) / 7)) % LES.length], z = (gd[g[0]] = (gd[g[0]] || 0) + 1), thu = z % 7 === 0; b.units = [{ id: 'cf:les:' + b.id, t: thu ? '45 câu trộn, bấm giờ 67 phút, rồi chữa' : `${g[0]}: 30 câu trong LES, chữa kỹ cả câu đoán đúng`, p: 120, u: W + 'cfa/#' + (thu ? 'thi' : 'mon-' + g[1]) }]; } else { b.units = [{ id: 'cf:luyen:' + b.id, t: '40 câu trộn, ưu tiên câu chưa làm trong LES, rồi chữa sổ lỗi', p: 120, u: W + 'cfa/#luyen-tron-15' }]; } }
    du.cfa = con.length - i; du.cfaXong = i ? A.filter(b => b.units && b.units.some(u => u.n)).pop()?.d : ''; }
  for (const d in days) { days[d] = days[d].filter(b => !b.an); for (const b of days[d]) { if (!b.units && CUNG[b.kind]) { const k = b.kind; b.units = [{ id: 'b:' + b.id, t: S.topic[b.id] || { live: 'Mở phòng live', yt: 'Kịch bản, quay, dựng, đăng', tt: 'Kịch bản, quay, dựng, đăng', bao: 'Đọc tin sáng, chọn 1 tin làm clip', tim: 'Xem tin mới và trả lời email', tong: 'Đếm clip, live, buổi học; chọn chủ đề' }[k], p: b.dur, u: S.link[k] || LINK[k] || '#clip', o1: 1 }]; } b.xong = b.units && b.units.length ? b.units.every(u => done(u.id)) : false; } }
  return { days, du };
}
/* chỗ trống đầu tiên trong ngày, không bao giờ đè lên khung khác */
function choTrong(B, d, s, dur, boqua) { const L = (B.days[d] || []).filter(b => b.id !== boqua && b.kind !== 'an').concat((B.days[d] || []).filter(b => b.id !== boqua && b.kind === 'an')).sort((a, b) => a.s - b.s); const thu = c => { for (const b of L) if (c < b.e && c + dur > b.s) return b.e; return -1; };
  for (const [tu, den] of [[s, 1440], [390, s]]) { let c = tu; while (c + dur <= 1440 && (tu === s || c < den)) { const k = thu(c); if (k < 0) return c; c = k; } } return -1; }
const API = { LES, START, END, PV_END, IELTS_THI, CFA_THI, IL, IE, ZH, CF, CFON, VM, PV, PV2, MOC, LINK, CUNG, base, build, choTrong, iso, pd, add, dow, dd, mon, m, hm, trong: () => ({ v: 1, done: {}, mv: {}, skip: {}, tpl: {}, topic: {}, st: {}, link: {}, task: [] }) };
if (typeof module !== 'undefined') module.exports = API; else G.KH = API;
})(typeof window === 'undefined' ? globalThis : window);
