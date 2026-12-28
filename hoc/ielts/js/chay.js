/* Khởi động */
const datNen = () => { const t = Kho.lay('nen'); if (t) document.documentElement.dataset.nen = t; else delete document.documentElement.dataset.nen; };   // mặc định nền sáng, không theo máy
Kho.nap(); datNen(); addEventListener('hashchange', () => { Duong.ve(); scrollTo(0, 0); }); Duong.ve(); Kho.san = Kho.noi(); Kho.san.then(datNen);
if (window.speechSynthesis) speechSynthesis.getVoices();
