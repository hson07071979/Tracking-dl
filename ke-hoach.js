/* Sơn Study OS · bộ xếp lịch.
   base(ngày) trả khung cố định; build() rải bài vào khung, bài chưa xong tự trôi sang buổi sau.
   Sửa giờ mặc định ở base(); sửa thứ tự bài ở lo-trinh.js. */
(function (G) {
const D = typeof window === 'undefined' ? require('./lo-trinh.js') : window.KH_DATA;
const START = '2026-12-29', PV_END = '2027-01-06', IELTS_THI = '2027-03-06', HSK_THI = '2027-06-26', CFA_THI = '2027-08-21', END = '2027-12-31';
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

/* 30 bài IELTS: ngày cố định để thi thử không trôi; Chủ nhật trống là chỗ bù. Gói trong 2 tháng */
const IL = '01-08 01-09 01-11 01-13 01-15 01-16 01-18 01-20 01-22 01-23 01-24 01-25 01-27 01-29 01-30 02-01 02-03 02-12 02-13 02-15 02-17 02-19 02-20 02-21 02-22 02-24 02-26 02-27 03-01 03-03'.split(' ').map(x => '2027-' + x);
const BU = ['2027-01-17', '2027-01-31', '2027-02-14', '2027-02-28'];
const W = 'hoc/', IE = D.ielts.map(([n, ten, v]) => ({ n, ten, v: v.map(([k, ky, t, p, h]) => ({ id: 'ie:' + k, k, ky, t, p, u: W + 'ielts/' + h })) }));
const ZH = D.zh.flatMap(([n, ten, mt, v]) => v.filter(x => x[0] !== 'm20-7-1').map(([k, ky, t, p, h]) => ({ id: 'zh:' + k, k, ky, w: n, t: k === 'm19-2-4' ? 'Mở Sẵn sàng thi, chốt đợt 26/6. Hạn đăng ký thi máy là 16/6' : t, p, u: h[0] === '#' ? W + 'hsk4/' + h : h })));
/* giờ mỗi môn CFA: môn đã học ở đại học thì đi nhanh, môn chưa học hoặc nặng điểm thì kéo dài */
const HESO = { econ: .6, corp: .6, der: .65, quant: .7, eq: .8, pc: .9, alt: 1, fsa: 1.15, fi: 1.15, eth: 1.15 };
const CF = (() => { const B = []; for (const l of D.cfa.flat()) { const c = B.find(x => x.h === l[1]); c ? c.p += l[4] : B.push({ m: l[0], h: l[1], t: l[2], vi: l[3], p: l[4] }); }
  for (const b of B) { const g = HESO[b.h.split('-')[1]]; b.p = Math.max(20, Math.round(b.p * g / 5) * 5); b.nh = g < .75 ? 'Đã học ở trường, đi nhanh' : g > 1 ? 'Môn nặng, học kỹ' : ''; }
  const O = [[]]; let c = 120; for (const b of B) { let con = b.p, cat = 0; while (con > 0) { if (c < 15) { O.push([]); c = 120; } let k = Math.min(con, c); if (con - k > 0 && con - k < 15) k = con - k + k <= c + 10 ? con : k; O.at(-1).push({ m: b.m, h: b.h, t: b.t, vi: (b.nh ? b.nh + '. ' : '') + b.vi, p: k, ph: con - k > 0 && !cat ? 'phần đầu' : cat ? 'tiếp' : '' }); c -= k; con -= k; cat = 1; } }
  return O.filter(x => x.length).map((bai, i) => ({ id: 'cf:' + (i + 1), n: i + 1, t: bai.map(l => `${l.m}: ${l.t}`).join(' · '), p: 120, u: W + 'cfa/' + bai[0].h, bai })); })();
const CFON = D.cfaOn.flatMap((t, i) => [1, 2, 3].map(j => ({ id: `cf:on${i + 1}-${j}`, t: `${t} (buổi ${j}/3)`, p: 120, u: W + 'cfa/#' + (i < 5 ? 'luyen-trongtam-20' : 'thi'), on: 1 })));

const VM = D.vimo.map((x, i) => ({ id: 'vm:' + (i + 1), n: i + 1, ...x, p: 75, u: '#vi-mo-' + (i + 1) }));
/* giữa lúc học xong bài và vòng ôn: mỗi buổi một môn, làm câu chính thức của viện, vì trang chỉ có 447 câu */
const LES = [['Fixed Income', 'fi'], ['FSA', 'fsa'], ['Equity', 'eq'], ['Quant', 'quant'], ['Ethics', 'eth'], ['Derivatives', 'der'], ['Portfolio', 'pc'], ['Corporate và Alternatives', 'corp'], ['Economics', 'econ'], ['FSA lần hai', 'fsa']], LES_TU = '2027-01-21';
/* luyện thêm 15:30: xoay vòng theo thứ, nghe là kỹ năng thấp điểm nhất nên có mặt nhiều hơn */
const CAU = d => [{ id: 'them:' + d + ':1', t: '30 câu môn đang học, ưu tiên câu trong LES, chữa ngay câu sai', p: 60, u: W + 'cfa/#luyen-trongtam-20' }];
const THEM = { 4: [['Nói một chủ đề Part 2, thu âm, nghe lại', 35, 'ielts/#noi'], ['Luyện phát âm chỗ vừa vấp', 25, 'ielts/#phat-am']], 1: [['Nghe một bài, chép lại câu sai', 35, 'ielts/#nghe'], ['Chép chính tả', 25, 'ielts/#chepta']], 2: [['Lập dàn ý hai đề Task 2', 40, 'ielts/#khung-viet'], ['Sửa câu', 20, 'ielts/#suacau']], 3: [['Nghe một bài, chép lại câu sai', 35, 'ielts/#nghe'], ['Chép chính tả', 25, 'ielts/#chepta']], 5: [['Viết một bài Task 1, 20 phút, rồi tự chấm', 40, 'ielts/#viet-1'], ['Ghép câu', 20, 'ielts/#ghepcau']] };
const MOC = [['2027-01-08', 'Chặng 1 bắt đầu: IELTS, mở bằng bài thi chẩn đoán', 'ielts'], ['2027-01-20', 'Hạn đăng ký CFA tháng 8 với phí sớm 1.140 USD. Đăng ký xong mới mở được LES', 'cfa', W + 'cfa/#lich'], ['2027-01-27', 'Cửa kiểm IELTS 1: thi thử số 2 từ 6.5', 'ielts'], ['2027-02-04', 'Nghỉ Tết tới hết 10/2, chỉ giữ tiếng Trung và ôn thẻ', 'nghi'], ['2027-02-17', 'Cửa kiểm IELTS 2: thi thử số 3 từ 7.0 thì đặt ngày thi thật', 'ielts'], [IELTS_THI, 'Thi IELTS, ngày dự kiến', 'ielts'], ['2027-03-07', 'Chặng 2 bắt đầu: tiếng Trung và CFA cùng tăng', 'zh'], ['2027-04-29', 'Hạn chót đăng ký CFA tháng 8, phí 1.490 USD', 'cfa', W + 'cfa/#lich'], ['2027-05-02', 'Cửa kiểm HSK: đề thử từ 210/300 thì thi luôn đợt 16/5, hạn đăng ký 6/5', 'zh', W + 'hsk4/#de'], ['2027-05-30', 'Cửa kiểm CFA 1: nửa đề 90 câu từ 60%', 'cfa', W + 'cfa/#thi'], ['2027-06-16', 'Hạn đăng ký HSK 4 thi máy, đợt 26/6. Điểm thi có thể đóng sớm hơn', 'zh', 'https://hsk.hcmue.edu.vn'], [HSK_THI, 'Thi HSK 4. Lỡ thì còn đợt 18/7', 'zh'], ['2027-06-27', 'Chặng 3 bắt đầu: dồn cho CFA, thi thử', 'cfa'], ['2027-07-25', 'Cửa kiểm CFA 2: đề đủ từ 65%, mở bảng Sẵn sàng xem còn thiếu mốc nào', 'cfa', W + 'cfa/#san-sang'], ['2027-08-08', 'Cửa kiểm CFA 3: hai đề gần nhất đều từ 70%', 'cfa', W + 'cfa/#san-sang'], [CFA_THI, 'Thi CFA Level I, đợt 15–22/8', 'cfa'], ['2027-08-23', 'Chặng 4 bắt đầu: viết báo cáo mẫu, học nốt vĩ mô, nộp đơn', 'vimo']].map(([d, t, k, u]) => ({ d, t, k, u }));

const LINK = { live: 'https://www.youtube.com/live_dashboard', yt: 'https://studio.youtube.com', tt: 'https://www.tiktok.com/tiktokstudio/upload', bao: 'https://cafef.vn', tim: 'https://www.linkedin.com/jobs/', quay: '#clip' };
const on = (id, t, p, u) => ({ id, t, p, u: W + u });
const BC = (d, p) => [{ id: 'bc:' + d, t: 'Viết báo cáo phân tích mẫu: luận điểm, mô hình, rủi ro', p, u: '#vi-mo-37' }];
/* bốn chặng: 1 IELTS · 2 tiếng Trung và CFA · 3 dồn CFA · 4 ứng tuyển */
const chang = d => d <= PV_END ? 0 : d <= IELTS_THI ? 1 : d <= HSK_THI ? 2 : d <= CFA_THI ? 3 : 4;
function base(d) {
  const w = dow(d), o = [], b = (key, s, dur, kind, t, x) => o.push({ key, s: m(s), dur, kind, t, ...x });
  const c = chang(d), pvp = c === 0, tet = d >= '2027-02-04' && d <= '2027-02-10', le = d === '2027-01-01', thi = { [IELTS_THI]: ['Thi IELTS, ngày dự kiến', 210], [HSK_THI]: ['Thi HSK 4, đợt 26/6', 210], [CFA_THI]: ['Thi CFA Level I, đợt 15–22/8', 330] }[d];
  /* ngày có live: live 07:45, đọc báo 08:45, việc chính 09:15 */
  const lv = !le && !tet && !thi && [1, 3, 4, 5].includes(w), nang = w === 1 || w === 3 || w === 5, sang = lv ? '09:15' : '08:30', dai = lv;
  b('khoa1', '16:30', 150, 'lock', 'Giờ riêng'); b('khoa2', '22:00', 120, 'lock', 'Về nhà, nghỉ');
  b('antoi', '19:00', 45, 'an', 'Ăn tối'); b('zh', '19:45', c === 2 && w === 0 ? 60 : [60, 90, 120, 30, 45][c], 'zh', 'Tiếng Trung HSK 4');
  if (pvp) b('pv2', '20:45', 45, 'pv2', 'Phỏng vấn, đọc nhẹ');
  else if (c === 1) b('on', '21:15', 30, 'on', 'Ôn nhẹ IELTS', { units: [on('on:' + d + ':1', 'Thẻ từ vựng đến hạn', 15, 'ielts/#tu'), on('on:' + d + ':2', 'Chữa sổ lỗi', 15, 'ielts/#soloi')] });
  else if (c === 2) b('on', w === 0 ? '20:45' : '21:45', 15, 'on', 'Thẻ CFA', { units: [on('on:' + d + ':1', 'Thẻ nhớ đến hạn', 15, 'cfa/#the-hom')] });
  else if (c === 3) b('on', '20:15', 45, 'on', 'Ôn nhẹ CFA', { units: [on('on:' + d + ':1', 'Thẻ và công thức đến hạn', 30, 'cfa/#the-hom'), on('on:' + d + ':2', 'Chữa sổ lỗi', 15, 'cfa/#soloi')] });
  if (thi) { b('thi', '08:00', thi[1], 'thi', thi[0]); dang(b, 'tt3', '14:30'); return o; }
  if (w !== 2) b('trua', dai ? '12:15' : '11:30', dai ? 45 : 90, 'an', 'Ăn trưa, chợp mắt 20 phút'); else { b('trua', '11:30', 30, 'an', 'Ăn trưa'); b('t3', '12:00', 210, 'fix', 'Lịch cố định thứ Ba'); }
  if (tet) return o;
  if (lv) { b('cb', '07:15', 30, 'an', 'Dậy, xem số liệu, chuẩn bị live'); b('live', '07:45', 60, 'live', 'Livestream sáng'); }
  if (!le && w >= 1 && w <= 5) b('bao', lv ? '08:45' : '08:00', 30, 'bao', 'Đọc báo');
  if (pvp) {
    const T = { '2026-12-29': [['08:30', 180]], '2026-12-30': [['08:30', 180], ['13:00', 60]], '2026-12-31': [['08:30', 180]], '2027-01-01': [['09:00', 90]], '2027-01-02': [['08:30', 180], ['13:00', 60]], '2027-01-03': [['09:00', 120]], '2027-01-04': [['08:30', 180], ['13:00', 60]], '2027-01-05': [['08:30', 180]], '2027-01-06': [['08:30', 180], ['13:00', 60]] }[d];
    T.forEach(([s, n], i) => b('pv' + 'ab'[i], s === '08:30' ? sang : s, n, 'pv', 'Ôn phỏng vấn'));
    if (d === '2026-12-30') b('tt1', '14:30', 90, 'tt', 'Clip TikTok 1');
    if (d === '2026-12-31') quay(b, 'yt', '13:00'); if (d === '2027-01-02') quay(b, 'tt', '14:00');
    const Z = { '2027-01-01': ['14:15', 90], '2027-01-03': ['14:15', 120], '2027-01-04': ['14:15', 120], '2027-01-05': ['15:30', 60], '2027-01-06': ['14:15', 120] }[d]; if (Z) b('zh2', Z[0], Z[1], 'zh', 'Tiếng Trung HSK 4');
    if (d === '2027-01-01') dang(b, 'yt1', '14:00'); if (d === '2027-01-03') dang(b, 'yt2', '14:00'); if (d === '2027-01-06') dang(b, 'tt1', '14:00');
  } else {
    const i = IL.indexOf(d), tim = (s, n) => b('tim', s, n, 'tim', 'Tìm việc, trả lời nhà tuyển dụng'), cf = (k, s, x) => b(k, s, 120, 'cfa', 'CFA Level I', x), zh = (k, s, n) => b(k, s, n, 'zh', 'Tiếng Trung HSK 4'), bc = (s, n) => b('bc', s, n, 'bc', 'Báo cáo phân tích mẫu', { units: BC(d, n) }), cau = (k, s) => b(k, s, 60, 'them', 'Luyện câu CFA', { units: CAU(d + (k === 'them' ? '' : k)) });
    if (i >= 0) b('ielts', sang, 180, 'ielts', '', { n: i + 1 }); else if (BU.includes(d)) b('ielts', '08:30', 180, 'ielts', '', { bu: 1 });
    if (w === 2) { quay(b, 'tt', '08:30'); tim('11:00', 30); if (c === 2) zh('zh2', '15:30', 60); if (c === 3) cau('them', '15:30'); }
    if (w === 4) { quay(b, 'yt', sang); if (c < 4) cf('cfa', '13:00'); else bc('13:00', 120); dang(b, 'tt2', '15:00'); if (c === 2 || c === 3) cau('them', '15:30'); }
    if (nang) { if (c === 2 || c === 3 || (c === 1 && i < 0)) cf('cfa', sang); if (c === 2) zh('zh2', '11:15', 60); if (c === 3) cau('them2', '11:15'); if (c === 4) b('vimo', sang, 150, 'vimo', 'Vĩ mô và mô hình kinh doanh');
      if (c === 1 || c === 2) zh('zh3', '13:00', 90); if (c === 3) { if (w === 5) b('nghi', '13:00', 90, 'an', 'Nghỉ, để đầu óc trống'); else cf('cfa2', '13:00'); } if (c === 4) bc('13:00', 90);
      if (w === 3) dang(b, 'tt1', c === 3 ? '15:00' : '14:30'); if (w === 5) dang(b, 'yt1', '14:30'); tim(c === 3 && w !== 5 ? '15:15' : '14:45', c === 3 && w !== 5 ? 30 : 45); if (c === 2 && w !== 5) cau('them', '15:30'); if ((c === 2 || c === 3) && w === 5) bc('15:30', 60); }
    if (w === 6) { if (c === 2 || c === 3) cf('cfa', '08:30'); if (c === 2) zh('zh2', '10:30', 60); if (c === 3) cau('them', '10:30'); dang(b, 'tt3', '13:00'); b('vimo', '13:15', 75, 'vimo', 'Vĩ mô và mô hình kinh doanh'); if (c === 1 || c === 2) cf('cfa2', '14:30'); }
    if (w === 0) { if (c < 4 && i < 0) cf('cfa', '09:00', BU.includes(d) ? { neuBu: 1 } : {}); dang(b, 'yt2', '13:45'); if (c === 1 || c === 2) zh('zh2', '14:00', 120); }
    if (c === 1 && THEM[w]) b('them', '15:30', 60, 'them', 'Luyện thêm IELTS', { units: THEM[w].map(([t, p, u], i) => on('them:' + d + ':' + (i + 1), t, p, u)) });
  }
  if (w === 0) b('tong', '13:15', 30, 'tong', 'Xem lại tuần, chọn chủ đề clip tuần sau');
  return o;
}
/* quay dồn một buổi, đăng rải trong tuần */
const quay = (b, k, s) => b('q' + k, s, k === 'yt' ? 180 : 150, 'quay', k === 'yt' ? 'Quay dồn 2 clip YouTube' : 'Quay dồn 3 clip TikTok');
const dang = (b, key, s) => b(key, s, 15, key.slice(0, 2), (key[0] === 'y' ? 'Đăng YouTube ' : 'Đăng TikTok ') + key[2]);

const CUNG = { pv: 1, pv2: 1, ielts: 1, zh: 1, cfa: 1, live: 1, yt: 1, tt: 1, on: 1, them: 1, bc: 1, quay: 1, vimo: 1, bao: 1, tim: 1, tong: 1 };   // việc tick được
/* việc làm trước ngày thì rời lịch, để lại ô trống cho việc khác nhảy vào */
const ROI = { quay: 1, live: 1, tt: 1, yt: 1, them: 1, bc: 1, tim: 1, tong: 1, viec: 1 }, TUAN_NAY = { quay: 1, live: 1, tt: 1, yt: 1, viec: 1 };
const NOI = { live: 'Mở phòng live', quay: 'Mở danh sách clip, quay hết trong một buổi', bao: 'Đọc tin sáng, chọn 1 tin làm clip', tim: 'Xem tin mới và trả lời email', tong: 'Đếm clip, live, buổi học; chọn chủ đề' };
function build(S, today, now = 0) {
  const days = {}, all = [], done = id => S.done[id], khe = [], roi = {}, nghi = S.nghi || {};
  const cd = b => { const k = b.kind; return [{ id: 'b:' + b.id, t: S.topic[b.id] || NOI[k] || (b.dur > 15 ? 'Kịch bản, quay, dựng, đăng' : 'Đăng clip và trả lời bình luận'), p: b.dur, u: S.link[k] || LINK[k] || '#clip', o1: 1 }]; };
  const som = b => { const U = b.kind === 'cfa' ? [{ id: 'cf:les:' + b.id }] : ROI[b.kind] ? b.units || cd(b) : []; return U.length > 0 && U.every(u => done(u.id) && done(u.id) < b.d); };
  const trong = b => { if (b.d >= today) khe.push({ d: b.d, s: b.s, e: b.s + b.dur, tu: b.id }); };
  for (let d = START; d <= END; d = add(d, 1)) days[d] = [];
  for (const d in days) for (const b of base(d)) {
    const id = d + '|' + b.key, t = S.tpl[b.key + '@' + dow(d)];
    if (t !== undefined && t.tu <= d) b.s = t.s;
    if (S.skip[id]) { if (b.kind === 'ielts' && b.n) b.bo = 1; else continue; }
    const mv = S.mv[id], x = { ...b, id, goc: d, d }; if (mv && days[mv.d]) { x.d = mv.d; x.s = mv.s; x.doi = 1; }
    x.e = x.s + x.dur; if (!x.bo && som(x)) { x.units ||= x.kind === 'cfa' ? [] : cd(x); x.xong = true; (roi[x.d] ||= []).push(x); trong(x); continue; } all.push(x); if (!x.bo) days[x.d].push(x);
  }
  for (const t of S.task) if (days[t.d]) { const x = { id: 't|' + t.id, kind: 'viec', t: t.t, d: t.d, s: t.s, dur: t.dur, e: t.s + t.dur, task: t, units: [{ id: 'tk:' + t.id, t: t.t, p: t.dur, u: t.u || '' }] }; if (som(x)) { x.xong = true; (roi[x.d] ||= []).push(x); trong(x); } else { all.push(x); days[t.d].push(x); } }
  /* ô trống: việc lỡ trong tuần trước, rồi IELTS, rồi bài kế tiếp của các môn khác */
  let duIe = 0;
  function xepKhe() {
    const them = (k, dur, x) => { const n = k.n = (k.n || 0) + 1, id = 'k|' + k.tu + '|' + n, b = { key: 'k' + n, id, d: k.d, goc: k.d, s: k.s, dur, lap: 1, tu: k.tu, ...x }; if (S.skip[id]) { k.s += dur; return; } const mv = S.mv[id]; if (mv && days[mv.d]) { b.d = mv.d; b.s = mv.s; b.doi = 1; } b.e = b.s + dur; k.s += dur; all.push(b); days[b.d].push(b); return b; };
    const con = k => k.e - k.s, ngayTrong = k => k.s < 990, K = () => khe.filter(k => !nghi[k.tu]).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.s - b.s);
    /* 1. việc lỡ trong tuần này; hết tuần thì bỏ */
    const tuan = mon(today), M = all.filter(b => TUAN_NAY[b.kind] && !b.lap && !b.bo && mon(b.d) === tuan && (b.d < today || ((b.kind === 'quay' || b.kind === 'live') && b.d === today && b.e <= now && !done((b.units || cd(b))[0].id)))).sort((a, b) => (b.kind === 'quay') - (a.kind === 'quay') || (a.d < b.d ? -1 : a.d > b.d ? 1 : a.s - b.s));   // buổi quay dài nhất nên được chọn ô trước
    for (const g of M) { const U = g.units || cd(g), xg = done(U[0].id); if (xg && xg < today) continue;
      const k = K().find(k => mon(k.d) === tuan && con(k) >= g.dur && (xg ? k.d === today : g.d < today || k.d > today || k.s >= now) && (g.kind === 'live' ? k.s + 60 <= 690 && !days[k.d].some(b => b.kind === 'live') : ngayTrong(k) || (g.kind === 'viec' && g.dur <= 60)));
      if (k) { const b = them(k, g.dur, { kind: g.kind, t: g.t, units: U, bu: 0, cu: g.id }); if (b) g.sang = b.d; } }
    /* 2. IELTS: bài trễ vào ô trống trước rồi mới tới Chủ nhật bù; bài làm sớm thì cả chuỗi dồn lên */
    const dl = L => L.v.filter(u => !done(u.id)), rua = L => L.v.every(u => done(u.id)), cuoi = L => L.v.reduce((m, u) => done(u.id) > m ? done(u.id) : m, '');
    const dat = (b, L, bu) => { b.t = (bu ? 'Bù IELTS ngày ' : 'IELTS ngày ') + L.n + '. ' + L.ten; b.units = bu ? L.v.filter(u => !done(u.id) || done(u.id) === today) : L.v; };
    const A = all.filter(b => b.kind === 'ielts' && b.n).sort((a, b) => a.d < b.d ? -1 : 1), tre = [], F = [], X = [];
    for (const b of A) { const L = IE[b.n - 1];
      if (b.d >= today && !b.bo) { F.push(b); if (!rua(L) || cuoi(L) >= today) X.push(L); }
      else { if (dl(L).length || cuoi(L) >= today) tre.push(L); const kh = IE.find(z => z !== L && z.v.some(u => done(u.id) === b.d)); dat(b, !rua(L) || L.v.some(u => done(u.id) === b.d) || !kh ? L : kh); } }
    const o = tre.filter(L => dl(L).length);
    if (today <= IELTS_THI) for (const k of K()) { if (con(k) < 180 || !ngayTrong(k) || k.d >= IELTS_THI) continue; const co = k.d === today ? tre : tre.filter(L => dl(L).length); let L = co.shift(); if (L) { const j = o.indexOf(L); if (j >= 0) o.splice(j, 1); const b = them(k, 180, { kind: 'ielts' }); if (b) dat(b, L, 1); else { o.unshift(L); tre.unshift(L); } } else if (F.some(b => b.d > k.d)) { const b = them(k, 180, { kind: 'ielts' }); if (b) F.push(b); } }
    F.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.s - b.s);
    for (const b of F) { let L; if (b.d === today) L = X.shift(); else { while (X.length && rua(X[0])) X.shift(); L = X.shift(); } if (L) { dat(b, L); continue; } days[b.d] = days[b.d].filter(z => z !== b); b.an = 1; khe.push({ d: b.d, s: b.s, e: b.e, tu: b.id }); }
    for (const b of all) if (b.kind === 'ielts' && b.bu === 1 && !b.lap) { if (b.d < today) { b.an = 1; continue; } const L = o.shift(); if (L) dat(b, L, 1); else b.an = 1; }
    duIe = o.length;
    /* 3. bài kế tiếp: thêm một buổi cho môn đang chạy, cả chuỗi bài phía sau tự dồn lên */
    const buoi = (k, kind, dur, t) => them(k, dur, { kind, t });
    for (const k of K()) { const c = chang(k.d), toi = !ngayTrong(k); for (let v = 0; v < 4 && con(k) >= 45; v++) { const n = con(k);
      if (c === 0) buoi(k, 'pv', Math.min(n, 180), 'Ôn phỏng vấn');
      else if (toi) buoi(k, 'zh', Math.min(n, 90), 'Tiếng Trung HSK 4');
      else if (c === 1) n >= 45 && n < 240 ? buoi(k, 'zh', Math.min(n, 180), 'Tiếng Trung HSK 4') : buoi(k, 'cfa', 120, 'CFA Level I');
      else if ((c === 2 || c === 3) && n >= 120) buoi(k, 'cfa', 120, 'CFA Level I');
      else if (c === 2) buoi(k, 'zh', n, 'Tiếng Trung HSK 4');
      else if (c === 4 && n >= 75) buoi(k, 'vimo', Math.min(n, 150), 'Vĩ mô và mô hình kinh doanh');
      else break; } }
  }
  const slots = k => { const o = []; for (const d in days) for (const b of days[d]) if (b.kind === k) o.push(b); return o; };
  const rai = (kind, Q, du) => { const A = slots(kind), cu = {}; for (const u of Q) if (done(u.id)) (cu[done(u.id)] ||= []).push(u);
    let con = Q.filter(u => !done(u.id) || done(u.id) >= today), i = 0, mai = 0;
    for (const b of A) { if (b.d > today && !mai) { mai = 1; con = con.slice(i).filter(u => !done(u.id)); i = 0; } if (b.d < today) { if (!b.units) { b.units = cu[b.d] || []; cu[b.d] = []; } continue; } b.units = []; let c = b.dur; while (i < con.length && (con[i].p <= c + du || !b.units.length)) { c -= con[i].p; b.units.push(con[i++]); if (c <= 5) break; } }
    return con.length - i; };
  xepKhe();
  for (const d in days) days[d].sort((a, b) => a.s - b.s || a.e - b.e);
  const du = { pv: rai('pv', PV, 0), pv2: rai('pv2', PV2, 5), vimo: rai('vimo', VM, 0), zh: rai('zh', ZH, 12) };
  du.ielts = duIe;
  for (const d of BU) { const co = days[d].some(b => b.kind === 'ielts' && b.bu && !b.an) || days[d].some(b => b.kind === 'ielts' && b.n && !b.bo); if (co) days[d] = days[d].filter(b => !b.neuBu); }
  /* CFA: học hết bài rồi mới sang vòng ôn */
  { const A = slots('cfa'), cu = {}; for (const u of [...CF, ...CFON]) if (done(u.id)) (cu[done(u.id)] ||= []).push(u); const A0 = A.filter(b => b.d >= today); let hoc = 0, con = CF.filter(u => !done(u.id) || done(u.id) >= today), onCon = CFON.filter(u => !done(u.id) || done(u.id) >= today);
    const chia = (toi, nhan) => { const dem2 = Math.max(0, toi.length - con.length - onCon.length); let i = 0, j = 0;   // dem2: số buổi dư để làm câu theo môn
      toi.forEach((b, k) => { if (!nhan(b)) return; if (k < con.length) { b.units = [con[k]]; i = k + 1; hoc++; return; } const q = k - con.length; if (q < dem2) { const g = LES[q % LES.length]; b.units = [{ id: 'cf:les:' + b.id, t: `${g[0]}: 30 câu trong LES, chữa kỹ cả câu đoán đúng`, p: 120, u: W + 'cfa/#mon-' + g[1] }]; } else if (onCon[q - dem2]) { b.units = [onCon[q - dem2]]; j = q - dem2 + 1; } else b.units = []; }); con = con.slice(i).filter(u => !done(u.id)); onCon = onCon.slice(j).filter(u => !done(u.id)); };
    chia(A0, b => b.d === today); chia(A0.filter(b => b.d > today), () => true);
    for (const b of A) if (b.d < today) b.units = cu[b.d] || [];
    du.cfa = con.length; du.cfaXong = hoc ? A.filter(b => b.units && b.units.some(u => u.n)).pop()?.d : ''; }
  for (const b of all) if (b.d >= today && b.units && !b.units.length) { if (b.lap || (b.kind === 'zh' && b.d < HSK_THI && b.key !== 'zh' && dow(b.d) !== 0)) b.an = 1; /* học hết bài rồi thì ban ngày để trống làm giờ bù */ else if (b.kind === 'zh') { const de = b.d < HSK_THI, dai = b.dur >= 120; b.t = de ? 'Tiếng Trung, làm đề' : 'Tiếng Trung, giữ nhịp'; b.units = [de ? { id: 'zh:nhip:' + b.id, t: dai ? 'Làm một đề HSK 4 có bấm giờ, chữa từng câu sai' : 'Vá từ và ngữ pháp sai ở đề vừa làm', p: b.dur, u: W + 'hsk4/#' + (dai ? 'de' : 'san-sang') } : { id: 'zh:nhip:' + b.id, t: 'Ôn thẻ đến hạn, nghe một bài ngắn', p: b.dur, u: W + 'hsk4/#tu' }]; } else if (b.kind === 'vimo') b.an = 1; }
  for (const d in days) { days[d] = days[d].filter(b => !b.an); for (const b of days[d]) { if (!b.units && CUNG[b.kind]) b.units = cd(b); b.xong = b.units && b.units.length ? b.units.every(u => done(u.id)) : false; } }
  /* những việc làm trong ngày mà không nằm ở ô nào của ngày đó */
  const lam = {}, ten = {}; for (const b of [...Object.values(roi).flat(), ...all]) if (!b.lap) for (const u of b.units || []) ten[u.id] ||= { id: u.id, t: b.kind === 'cfa' || b.kind === 'zh' || b.kind === 'pv' || b.kind === 'vimo' || b.kind === 'ielts' ? u.t : b.kind === 'viec' ? b.t : b.t + (b.kind === 'them' ? ': ' + u.t : ''), p: u.p, u: u.u, cu: b.d };
  for (const u of [...PV, ...PV2, ...IE.flatMap(l => l.v), ...ZH, ...CF, ...CFON, ...VM]) ten[u.id] = { id: u.id, t: u.t, p: u.p, u: u.u };
  for (const id in S.done) { const d = done(id); if (days[d] && ten[id] && !days[d].some(b => (b.units || []).some(u => u.id === id))) (lam[d] ||= []).push(ten[id]); }
  return { days, du, roi, lam, khe: khe.filter(k => nghi[k.tu]) };
}
/* chỗ trống đầu tiên trong ngày, không bao giờ đè lên khung khác */
function choTrong(B, d, s, dur, boqua) { const L = (B.days[d] || []).filter(b => b.id !== boqua && b.kind !== 'an').concat((B.days[d] || []).filter(b => b.id !== boqua && b.kind === 'an')).sort((a, b) => a.s - b.s); const thu = c => { for (const b of L) if (c < b.e && c + dur > b.s) return b.e; return -1; };
  for (const [tu, den] of [[s, 1440], [390, s]]) { let c = tu; while (c + dur <= 1440 && (tu === s || c < den)) { const k = thu(c); if (k < 0) return c; c = k; } } return -1; }
const API = { LES, START, END, PV_END, IELTS_THI, HSK_THI, CFA_THI, chang, IL, IE, ZH, CF, CFON, VM, PV, PV2, MOC, LINK, CUNG, base, build, choTrong, iso, pd, add, dow, dd, mon, m, hm, trong: () => ({ v: 1, done: {}, mv: {}, skip: {}, tpl: {}, topic: {}, st: {}, link: {}, nghi: {}, task: [] }) };
if (typeof module !== 'undefined') module.exports = API; else G.KH = API;
})(typeof window === 'undefined' ? globalThis : window);
