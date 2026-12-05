/* ======================= الرئيسية (لوحة)، التقارير، البحث الشامل، الإعدادات، رمز الدخول ======================= */
document.head.insertAdjacentHTML('beforeend', '<style>' +
  'body[data-sec="r"]{--c:#9A4D00;--c2:#C9730A;--cl:#FBEEDD}body[data-sec="x"]{--c:#37474F;--c2:#5B6F7A;--cl:#ECEFF1}' +
  '.tile.r{background:linear-gradient(135deg,#9A4D00,#C9730A)}' +
  '.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:10px;margin:0 0 16px}' +
  '.kpi{background:#fff;border:1px solid var(--bd);border-radius:16px;padding:12px 14px;box-shadow:var(--sh);border-top:4px solid var(--k)}' +
  '.kpi span{display:block;font-size:12.5px;color:var(--mut);font-weight:700}.kpi b{display:block;font-size:21px;font-variant-numeric:tabular-nums}.kpi small{font-size:12px;color:var(--mut)}.kpi b span{display:inline;font-size:inherit;font-weight:inherit}.kpi b span:not(.neg){color:inherit}.kpi b small.cs{display:inline;font-size:.6em;color:inherit}' +
  '.srch{display:flex;gap:8px;margin:0 0 16px}.srch input{flex:1;border-radius:14px;min-height:50px;background:#fff;box-shadow:var(--sh)}.srch .btn{border-radius:14px}' +
  '.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;margin-top:14px}' +
  '.lst{list-style:none;margin:0;padding:0}.lst li{display:flex;justify-content:space-between;gap:10px;padding:9px 2px;border-top:1px solid var(--bd);cursor:pointer}.lst li:first-child{border-top:0}.lst b{font-variant-numeric:tabular-nums}' +
  '.leg{display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:var(--mut);margin-top:6px}.leg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-left:5px;vertical-align:middle}' +
  '.thumbs{display:flex;flex-wrap:wrap;gap:10px}.thumbs img{height:150px;max-width:100%;border-radius:10px;border:1px solid var(--bd);object-fit:cover}' +
  '.chips2{display:flex;flex-wrap:wrap;gap:8px}.chips2 button{border:1px solid var(--bd);background:#fff;border-radius:99px;padding:6px 14px;font-weight:700;color:var(--c)}.chips2 button.on{background:var(--c);color:#fff;border-color:var(--c)}' +
  /* بطاقات الموردين في الرئيسية (مثل بطاقات الحسابات في غدق) */
  '.sbar{display:flex;gap:10px;margin:16px 0 12px;flex-wrap:wrap}.sbar input{flex:1;min-width:180px}.sbar select{width:auto;min-width:170px}' +
  '.scards{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}' +
  '.sacc{background:linear-gradient(180deg,#F5EBF2,#FCF8FB);border:1px solid #E6D3E0;border-radius:12px;padding:14px;cursor:pointer;border-top:4px solid #6D2E5B;box-shadow:0 2px 8px rgba(109,46,91,.12)}.sacc:hover{border-color:#6D2E5B}' +
  '.sacc .n{font-weight:700;font-size:16px}.sacc .bal{font-size:21px;font-weight:700;margin:6px 0;font-variant-numeric:tabular-nums}.sacc .m{display:flex;justify-content:space-between;color:var(--mut);font-size:12px}' +
  'body.dark .sacc,html.ui-dark .sacc{background:linear-gradient(180deg,#3a2436,#1b2530);border-color:#4a3047}' +
  /* الجوال: بطاقتان في كل صف */
  '@media (max-width:600px){.scards{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.sacc{padding:10px}.sacc .n{font-size:14px;overflow-wrap:anywhere}.sacc .bal{font-size:17px;margin:4px 0}.sacc .m{font-size:11px;flex-direction:column;gap:1px}}' +
  '</style>');
$('#homeBtn').insertAdjacentHTML('beforebegin', '<button onclick="go(\'settings\')" title="الإعدادات">⚙︎</button>');

ICON.r = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>';
var MN = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
SECTIONS.p.tabs = [['inv', 'إدخال فاتورة'], ['pinv', 'الفواتير'], ['psearch', 'بحث وتقارير'], ['plog', 'سجل المشتريات'], ['items', 'الأصناف'], ['pprice', 'مقارنة الأسعار'], ['sup', 'الموردين']];
SECTIONS.x = { title: '', tabs: [] };
VIEW_SEC.pinv = 'p'; VIEW_SEC.pprice = 'p'; VIEW_SEC.prep = 'p'; VIEW_SEC.jrep = 'j'; VIEW_SEC.supr = 's';
/* 3.7: التقارير داخل أقسامها (الشراء ← prep، اليومية ← jrep، المبيعات ← srep)؛ القسم r القديم بقي للروابط القديمة فقط */
SECTIONS.p.tabs.splice(3, 0, ['prep', 'التقارير']); SECTIONS.j.tabs.splice(3, 0, ['jrep', 'التقارير']); SECTIONS.s.tabs.splice(3, 0, ['supr', 'التقارير']);
/* 3.8 إزالة التكرار: قائمة الموردين في «قيود الموردين» فقط؛ «بحث وتقارير» + «سجل اليومية» = «بحث وسجل اليومية»؛ «سجل التعديلات» صار ضمن «سجل العمليات» العام في الإعدادات؛ القسم r القديم حُذف */
SECTIONS.p.tabs = SECTIONS.p.tabs.filter(function (t) { return t[0] !== 'sup'; }); VIEW_SEC.sup = 's';
SECTIONS.j.tabs = SECTIONS.j.tabs.filter(function (t) { return t[0] !== 'jlog'; }).map(function (t) { return t[0] === 'jsearch' ? ['jsearch', 'بحث وسجل اليومية'] : t; }); VIEW_SEC.jlog = 'j';
SECTIONS.s.tabs = SECTIONS.s.tabs.filter(function (t) { return t[0] !== 'saudit'; }); VIEW_SEC.rmon = 'j'; VIEW_SEC.ryear = 'j'; VIEW_SEC.settings = 'x'; VIEW_SEC.gsearch = 'x';
var XTITLE = { settings: 'الإعدادات', gsearch: 'البحث الشامل' };

/* ======================= المبيعات (3.0) =======================
   الشاشات: «بيع» vPos (الكاميرا/البحث/أزرار الأكثر مبيعًا، تعمل دون اتصال)، «فواتير البيع» vSInv، «الأسعار والباركود» vSPrice.
   البيانات: webSalesBoot (محفوظة في الجهاز «pos_sb» وتُحدَّث في الخلفية). الفاتورة تُحفظ بـ webSaleSave بمعرّف من الجهاز
   (صندوق الإرسال في core.js يرسلها عند عودة الاتصال، والخادم يتجاهل المكرر). الترقيم لكل جهاز: «A7-0001».
   الباركود المجهول يُربط مرة واحدة بالصنف (webItemBarcode) ويُحفظ في الجهاز فورًا «safa_pos_bcl». */
SECTIONS.b = { title: 'المبيعات', tabs: [['pos', 'بيع'], ['sinv', 'فواتير البيع'], ['stock', 'المخزون'], ['srep', 'التقارير'], ['sins', 'تحليلات'], ['sprice', 'الأسعار والباركود']] };
VIEW_SEC.pos = 'b'; VIEW_SEC.sinv = 'b'; VIEW_SEC.stock = 'b'; VIEW_SEC.srep = 'b'; TAB_PERM.srep = ['sales', 'v']; VIEW_SEC.sins = 'b'; TAB_PERM.sins = ['sales', 'v']; VIEW_SEC.sprice = 'b';
TAB_PERM.pos = ['sales', 'a']; TAB_PERM.sinv = ['sales', 'v']; TAB_PERM.stock = ['sales', 'v']; TAB_PERM.sprice = ['sales', 'e'];
ICON.b = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5V3h2M19 3h2v2M21 19v2h-2M5 21H3v-2"/><path d="M7 7v10M10 7v10M13 7v10M16 7v7M17 17h.01"/></svg>';
document.head.insertAdjacentHTML('beforeend', '<style>' +
  'body[data-sec="b"]{--c:#8E2440;--c2:#B23A48;--cl:#F8E6EA}.tile.b{background:linear-gradient(135deg,#8E2440,#B23A48)}' +
  '.posbar{display:flex;gap:8px;align-items:stretch;margin-bottom:10px}.posscan{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:16px;padding:8px 16px}' +
  '.posq{position:relative;flex:1;min-width:0}.posq input{background:#fff;min-height:50px;border-radius:13px}' +
  '.posr{position:absolute;top:100%;right:0;left:0;z-index:40;background:#fff;border:1px solid var(--bd);border-radius:13px;box-shadow:0 10px 30px rgba(0,0,0,.15);max-height:55vh;overflow:auto;margin-top:4px}' +
  '.posr:empty{display:none}.posr div{padding:10px 12px;border-top:1px solid var(--bd);cursor:pointer;display:flex;justify-content:space-between;gap:10px}.posr div:first-child{border-top:0}.posr div:active{background:var(--cl)}.posr small{color:var(--mut)}.posr b{white-space:nowrap;font-variant-numeric:tabular-nums}' +
  '.postop{display:flex;gap:7px;overflow-x:auto;padding:2px 0 10px;scrollbar-width:none}.postop::-webkit-scrollbar{display:none}.postop button{flex:0 0 auto;border:1px solid var(--bd);background:#fff;border-radius:12px;padding:6px 12px;font-weight:700;color:var(--c);max-width:170px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '.posh{display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap}.posh input[type=date]{width:auto;flex:0 0 150px;min-height:40px;padding:6px 10px}' +
  '.pchip{border:1.5px solid var(--c);background:#fff;color:var(--c);border-radius:99px;padding:5px 14px;font-weight:800;min-height:38px}.pchip.on{background:var(--c);color:#fff}.pchip.ret{background:var(--red);border-color:var(--red)}' +
  '#poscu2{flex:1;min-width:140px;min-height:40px;padding:6px 10px}' +
  '.pl{display:grid;grid-template-columns:minmax(0,1fr) auto 100px 92px 30px;gap:8px;align-items:center;padding:9px 0;border-top:1px solid var(--bd)}.pl:first-child{border-top:0}' +
  '.pl .pn{font-weight:700;line-height:1.35;overflow-wrap:anywhere}.pl .pn small{display:block;color:var(--mut);font-weight:500;font-size:12px}' +
  '.pq{display:flex;align-items:center;border:1px solid var(--bd);border-radius:11px;overflow:hidden;background:#F8FAFC}.pq button{border:0;background:none;width:36px;min-height:40px;font-size:20px;font-weight:800;color:var(--c)}.pq input{width:46px;min-height:40px;border:0;border-radius:0;padding:4px;text-align:center;background:transparent}' +
  '.pl .pp{min-height:40px;padding:6px 8px;text-align:center}.pl .pp.low{border-color:var(--red);color:var(--red)}.pl .pt{text-align:left;font-variant-numeric:tabular-nums;white-space:nowrap}.pl .x{padding:4px}' +
  '@media(max-width:600px){.pl{grid-template-columns:auto minmax(64px,1fr) minmax(78px,auto);grid-template-areas:"n n x" "q p t"}.pl .x{justify-self:end}.pl .pn{grid-area:n}.pl .pq{grid-area:q}.pl .pp{grid-area:p}.pl .pt{grid-area:t;min-width:84px}.pl .x{grid-area:x}}' +
  '.posem{color:var(--mut);text-align:center;padding:22px 6px;line-height:1.9}' +
  /* 3.57 الكاشير */
  '.csh{display:grid;gap:12px;margin-bottom:14px}.csh .card{margin:0}.csl{min-width:0}.csr{min-width:0}' +
  '@media(min-width:900px){.csh{grid-template-columns:minmax(0,1fr) 400px;align-items:start}.csr{position:sticky;top:76px;max-height:calc(100vh - 170px);overflow:auto}}' +
  '.cshd{display:flex;gap:6px;align-items:center;margin-bottom:8px;flex-wrap:wrap}.cshd b{flex:1;font-size:16px;min-width:120px}.cshd .pchip{min-height:34px;padding:3px 12px;font-size:13px}' +
  '.csr .pl{grid-template-columns:auto minmax(64px,1fr) minmax(78px,auto);grid-template-areas:"n n x" "q p t"}.csr .pl .pn{grid-area:n}.csr .pl .pq{grid-area:q}.csr .pl .pp{grid-area:p}.csr .pl .pt{grid-area:t;min-width:84px}.csr .pl .x{grid-area:x;justify-self:end}' +
  '#pcats button.on{background:var(--c);color:#fff;border-color:var(--c)}' +
  '.pgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}@media(min-width:600px){.pgrid{grid-template-columns:repeat(4,minmax(0,1fr))}}@media(min-width:1200px){.pgrid{grid-template-columns:repeat(5,minmax(0,1fr))}}' +
  '@media(max-width:899px){.pgrid:not(.all) .ptile:nth-child(n+7){display:none}}@media(min-width:900px){.pgrid:not(.all) .ptile:nth-child(n+21){display:none}}' +
  '.ptile{display:flex;flex-direction:column;align-items:stretch;gap:3px;border:1px solid var(--bd);background:#fff;border-radius:13px;padding:6px;text-align:right;min-height:0;font:inherit;color:inherit;cursor:pointer}.ptile:active{transform:scale(.97);background:var(--cl)}' +
  '.ptile img,.ptile i{height:52px;border-radius:9px;object-fit:cover;width:100%;background:var(--cl);display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:800;font-size:22px;color:var(--c)}' +
  '.ptile span{font-size:13px;font-weight:700;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:35px}.ptile b{font-size:14px;color:var(--c);font-variant-numeric:tabular-nums}.ptile b small{color:var(--red);font-size:11px}.ptile.out{opacity:.6}' +
  '@media(max-width:599px){.ptile img,.ptile i{display:none}}' +
  '.pmore{grid-column:1/-1;border:1px dashed var(--c);background:var(--cl);color:var(--c);border-radius:12px;min-height:40px;font-weight:800}' +
  '@media(min-width:900px){.pmore.w{display:none}}' +
  '.pbig{min-height:54px;font-size:18px;font-weight:800;padding:8px 30px}.bar .tot b{font-size:24px}' +
  '.ppay{display:flex;flex-direction:column;gap:10px}.pyb,.pyc{display:flex;justify-content:space-between;align-items:baseline;border-radius:14px;padding:10px 14px;background:#F3F6F9}.pyb span,.pyc span{font-weight:800;color:var(--mut)}.pyb b,.pyc b{font-size:28px;font-variant-numeric:tabular-nums}.pyb b{color:var(--c)}.pyb small,.pyc small{font-size:13px}' +
  '.pyc{background:#E8F5E9}.pyc span,.pyc b{color:var(--grn)}.pyc.less{background:#FDECEA}.pyc.less span,.pyc.less b{color:var(--red)}' +
  '.pym,.pyo{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pym button{min-height:44px;border:1.5px solid var(--bd);background:#fff;border-radius:12px;font-weight:800}.pym button.on{border-color:var(--c);background:var(--cl);color:var(--c)}' +
  '.pyl{font-weight:800;color:var(--mut);font-size:13px}.pyl input{font-size:26px;font-weight:800;min-height:52px;margin-top:4px;text-align:center}' +
  '.pyq{display:flex;gap:6px;flex-wrap:wrap}.pyq button{border:1px solid var(--bd);background:#fff;border-radius:99px;padding:6px 14px;font-weight:800;min-height:38px}' +
  '.pyk{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.pyk button{min-height:46px;border:1px solid var(--bd);background:#fff;border-radius:12px;font-size:20px;font-weight:800}.pyk button:active{background:var(--cl)}' +
  '@media(max-height:700px){.pyk{display:none}}' +
  '.puc{display:inline-block;border:1px solid var(--c);color:var(--c);background:var(--cl);border-radius:99px;padding:0 9px;font-size:12.5px;font-weight:800;min-height:0;line-height:1.7;vertical-align:middle}' +
  '.spu{display:grid;grid-template-columns:1fr 70px 100px;gap:6px;align-items:center;padding:8px 0;border-top:1px solid var(--bd)}.spu input{min-height:40px;padding:6px 8px}.spu .u4{grid-column:1/3}.spu .x{justify-self:end}' +
  '.bar .tot b small{font-size:13px;color:var(--mut)}' +
  '.phl{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:9px 2px;border-top:1px solid var(--bd);cursor:pointer}.phl:first-child{border-top:0}.phl b{font-variant-numeric:tabular-nums;white-space:nowrap}.phl small{color:var(--mut);display:block}' +
  '.pst{font-size:12px;border-radius:99px;padding:1px 9px;font-weight:700;background:#E8F5E9;color:var(--grn)}.pst.q{background:#FFF3E0;color:#E65100}' +
  '.scan{position:fixed;inset:0;z-index:95;background:#000;display:flex;flex-direction:column}.scan video{flex:1;width:100%;object-fit:cover;min-height:0}' +
  '.scan .sfr{position:absolute;left:10%;right:10%;top:30%;height:22%;border:3px solid rgba(255,255,255,.85);border-radius:16px;box-shadow:0 0 0 100vmax rgba(0,0,0,.35);pointer-events:none}.scan .sfr.hit{border-color:#69F0AE}' +
  '.scan .sb{position:absolute;bottom:0;left:0;right:0;padding:14px 14px calc(14px + env(safe-area-inset-bottom));display:flex;gap:10px;align-items:center;background:linear-gradient(transparent,rgba(0,0,0,.75))}' +
  '.scan .sb span{flex:1;color:#fff;font-weight:700;font-size:16px;line-height:1.4}.scan .sb button{border:0;border-radius:14px;padding:12px 22px;font-size:17px;font-weight:800;background:#fff;color:#8E2440}' +
  '.scan .stop{position:absolute;top:calc(12px + env(safe-area-inset-top));right:12px;left:12px;display:flex;justify-content:space-between}.scan .stop button{border:0;border-radius:12px;background:rgba(0,0,0,.5);color:#fff;font-size:15px;font-weight:700;padding:8px 14px}' +
  '.spi{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;padding:10px 2px;border-top:1px solid var(--bd);cursor:pointer}.spi:first-child{border-top:0}.spi b{font-variant-numeric:tabular-nums}.spi small{color:var(--mut)}.spi .m{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap}' +
  '.spi .m span{font-size:12px;background:var(--cl);color:var(--c);border-radius:99px;padding:1px 9px;font-weight:700}.spi .m span.w{background:#FFF3E0;color:#E65100}' +
  '</style>');

var SB = null, SBX = null, SBP = null, POSD = null;
function lsJ(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function lsS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* */ } }
function ls0(n) { return Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 }); }
/* بيانات البيع: من الجهاز فورًا، ثم من الخادم في الخلفية (cb يُستدعى مرة أو مرتين) */
function sbLoad(cb, force) {
  var done = function (v, fresh) { if (!v || !v.items) return; if (fresh) RT.kset('pos_sb', JSON.stringify(v)); SB = v; sbIndex(); if (cb) cb(fresh); };
  var net = function () { if (SBP) return SBP; var ft = Date.now(); SBP = call('webSalesBoot').then(function (v) { SBP = null; if (v) v._ft = ft; done(v, true); return v; }, function (e) { SBP = null; throw e; }); return SBP; };
  if (SB && !force) { cb && cb(false); if (Date.now() - (SB._t || 0) > 120000) net().then(function () { SB._t = Date.now(); }).catch(function () { }); return Promise.resolve(SB); }
  return RT.kget('pos_sb').then(function (v) {
    if (v && !force) { done(JSON.parse(v), false); net().then(function () { SB._t = Date.now(); }).catch(function () { }); return SB; }
    return net().then(function () { SB._t = Date.now(); return SB; });
  });
}
function sbIndex() {
  var X = { bc: {}, c: {}, n: {} };
  /* X.bc[باركود] = { x: الصنف، k: قطع الوحدة، u: اسمها، p: سعرها الثابت أو 0 } */
  SB.items.forEach(function (x) {
    if (x.c) X.c[x.c.toLowerCase()] = x; X.n[x.n.toLowerCase()] = x; x.un = x.un || [];
    (x.bc || []).forEach(function (b) { X.bc[b] = { x: x, k: 1, u: 'حبة', p: 0 }; });
    x.un.forEach(function (un) { (un.bc || []).forEach(function (b) { X.bc[b] = { x: x, k: un.n, u: un.u, p: un.p || 0 }; }); });
  });
  /* روابط باركود أُضيفت على هذا الجهاز (قبل وصولها للخادم) */
  var L = lsJ('safa_pos_bcl', {}); Object.keys(L).forEach(function (b) {
    var v = typeof L[b] === 'string' ? { c: L[b] } : L[b], x = X.c[String(v.c).toLowerCase()] || X.n[String(v.c).toLowerCase()], k = Number(v.k) > 1 ? Number(v.k) : 1;
    if (!x || (X.bc[b] && X.bc[b].x === x && X.bc[b].k === k)) return;
    X.bc[b] = { x: x, k: k, u: k > 1 ? v.u : 'حبة', p: Number(v.p) || 0 };
    if (k === 1) { if ((x.bc || []).indexOf(b) < 0) x.bc = (x.bc || []).concat([b]); }
    else { var un = x.un.filter(function (y) { return y.n === k && y.u === v.u; })[0]; if (!un) { un = { u: v.u, n: k, p: Number(v.p) || 0, bc: [] }; x.un.push(un); } if (un.bc.indexOf(b) < 0) un.bc.push(b); }
  });
  SBX = X;
  sbApply();
}
/* المخزون في الجهاز: قيمة الخادم + عمليات هذا الجهاز التي لم تصل للخادم بعد (بانتظار الإرسال، أو بعد آخر جلب) */
function posOp(o) { var L = lsJ('safa_pos_ops', []), pend = posPending(), old = Date.now() - 3 * 864e5; L = L.filter(function (x) { return x.at > old || pend[x.id]; }); L.push(o); lsS('safa_pos_ops', L.slice(-400)); }
function sbApply() {
  if (!SB || !SBX) return;
  var pend = posPending();
  SB.items.forEach(function (x) { if (x._s0 === undefined) x._s0 = x.st === undefined ? null : x.st; x.st = x._s0; });
  lsJ('safa_pos_ops', []).forEach(function (o) {
    if (!(pend[o.id] || o.at > (SB._ft || 0))) return;
    var x = (o.c && SBX.c[o.c.toLowerCase()]) || SBX.n[String(o.n || '').toLowerCase()]; if (!x) return;
    if (o.k === 'c') x.st = o.q; else if (x.st !== null) x.st = Math.round((x.st - o.q) * 1000) / 1000;
  });
}
function sbFind(q, n) {
  q = en(q).toLowerCase(); if (!q) return [];
  var w = q.split(/\s+/), out = [];
  for (var i = 0; i < SB.items.length && out.length < (n || 30); i++) {
    var x = SB.items[i], h = (x.n + ' ' + x.c + ' ' + (x.bc || []).join(' ')).toLowerCase();
    if (w.every(function (t) { return h.indexOf(t) > -1; })) out.push(x);
  }
  return out;
}
/* رقم الجهاز للفواتير (حرف + رقم، ثابت على الجهاز) والعدّاد */
function posDev() {
  var d = ''; try { d = localStorage.getItem('safa_pos_dev') || ''; } catch (e) { /* */ }
  if (!d) { d = 'ABCDEFGHJKLMNPRSTUVWXYZ'.charAt(Math.floor(Math.random() * 23)) + Math.floor(Math.random() * 10); try { localStorage.setItem('safa_pos_dev', d); } catch (e) { /* */ } }
  return d;
}
/* 3.41 البيع من عدة أجهزة: العدّاد لا يقل عن أعلى رقم وصل للخادم لهذه البادئة (لو مُسحت بيانات الجهاز)، ووسم الجهاز يميّز الأجهزة المتشابهة */
function posTag() { var d = secDev(); return (d.n + ' #' + String(d.id).slice(-4)).slice(0, 40); }
function posNo() { var pf = posDev(), sv = SB && SB.nx && Number(SB.nx[pf]) || 0, n = Math.max(Number(lsJ('safa_pos_n', 0)) || 0, sv) + 1; lsS('safa_pos_n', n); return pf + '-' + ('000' + n).slice(-4); }
/* بادئة الجهاز مستعملة من جهاز آخر؟ اختر بادئة جديدة غير مستعملة (قبل أول فاتورة بالبادئة الجديدة) */
function posPfxCheck() {
  if (!SB || !SB.pd) return; var pf = posDev(), me = posTag(), L = SB.pd[pf] || [];
  if (!L.some(function (x) { return /#\w{4}$/.test(x) && x !== me; })) return;
  var used = Object.keys(SB.nx || {}), A = 'ABCDEFGHJKLMNPRSTUVWXYZ', d = '';
  for (var i = 0; i < 300 && (!d || used.indexOf(d) > -1); i++) d = A.charAt(Math.floor(Math.random() * 23)) + Math.floor(Math.random() * 10);
  try { localStorage.setItem('safa_pos_dev', d); } catch (e) { /* */ } lsS('safa_pos_n', 0);
}
/* لوحة «كل الأجهزة اليوم» في شاشة البيع */
function posAll() {
  var box = $('#posall'); if (!box) return;
  call('webSalesToday').then(function (r) {
    box = $('#posall'); if (!box || CUR !== 'pos' || !r) return; var D = r.devs || [];
    box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>📡 كل الأجهزة اليوم</b><b>' + ls0(r.s) + ' <small>ل.س · ' + r.n + ' فاتورة</small></b></div>' +
      (D.length ? D.map(function (x) { return '<div class="phl" style="cursor:default"><span>' + esc(x.dev) + (x.user ? ' — ' + esc(x.user) : '') + '<small>' + x.n + ' فاتورة' + (x.last ? ' · آخرها ' + esc(x.last) : '') + '</small></span><b>' + ls0(x.s) + '</b></div>'; }).join('') : '<div class="note" style="margin:4px 0 0">لا مبيعات اليوم بعد.</div>');
  }).catch(function () { });
}
/* جهاز آخر غيّر البيانات وأنت في شاشة البيع: حدّث المخزون والأرقام بهدوء دون لمس السلة (يُستدعى من core.js) */
window.RT_DV = function () {
  if (CUR !== 'pos') return false;
  sbLoad(function (fresh) { if (fresh && CUR === 'pos') { posTop(); posLines(); posAll(); } }, true).catch(function () { });
  return true;
};
function posCart() { if (!POSD) POSD = lsJ('safa_pos_cart', null) || { lines: [], cust: '', date: '' }; return POSD; }
function posKeep() { lsS('safa_pos_cart', POSD); }
function todayStr() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

/* 3.57 واجهة الكاشير: يمين = البحث/الكاميرا + أقسام + مربعات الأصناف، يسار = الفاتورة الحالية (على الآيباد عمودان، على الجوال تحت بعض)،
   الشريط السفلي = الإجمالي + «الدفع» (نافذة الدفع: المبلغ المستلم، الباقي، حفظ/طباعة/واتساب)، و«تعليق» يحفظ فاتورة جانبًا */
var POSCAT = '', POSALL = false;
function vPos() {
  var C = posCart(), held = lsJ('safa_pos_held', []).length;
  $('#view').innerHTML = '<div class="csh"><div class="csl">' +
    '<div class="posbar"><button class="btn posscan" onclick="posScan()">📷 <span>مسح</span></button>' +
    '<div class="posq"><input id="posq" placeholder="امسح الباركود أو اكتب اسم الصنف" autocomplete="off" enterkeyhint="search" oninput="posFind()" onkeydown="if(event.key===\'Enter\'){event.preventDefault();posEnter()}"><div id="posr" class="posr"></div></div></div>' +
    '<div id="pcats" class="postop"></div><div id="postop" class="pgrid"></div></div>' +
    '<div class="card csr"><div class="cshd"><b id="poscn">الفاتورة الحالية</b>' +
    '<button class="pchip' + (C.ret ? ' on ret' : '') + '" id="posret" onclick="posRet()">↩︎ مرتجع</button>' +
    '<button class="pchip" onclick="posHold()">⏸ ' + (held ? 'المعلّقة (' + held + ')' : 'تعليق') + '</button></div>' +
    '<div class="posh"><input type="date" id="posd" value="' + esc(C.date || todayStr()) + '" onchange="posCart().date=this.value===todayStr()?\'\':this.value;posKeep()">' +
    '<input id="posdc" class="' + (C.ret ? 'hide' : '') + '" placeholder="خصم (مبلغ أو %)" inputmode="text" value="' + esc(C.disc || '') + '" oninput="posCart().disc=this.value.trim();posKeep();posLines()" style="flex:1 1 120px;min-height:40px;padding:6px 10px"></div>' +
    (C.ret ? '<div class="note" style="margin:0 0 6px;color:var(--red)"><b>فاتورة مرتجع:</b> الكميات ترجع للمخزون، والمبلغ يُخصم من مبيعات اليوم في اليومية.</div>' : '') +
    '<div id="posl"></div></div></div>' +
    '<div class="card"><h2>فواتير اليوم على هذا الجهاز</h2><div id="posh"></div></div>' +
    '<div class="card" id="posall"></div>' +
    '<div class="bar"><div class="tot">الإجمالي<b id="post">0</b></div><button class="btn grn pbig" id="possv" onclick="posPay()">الدفع</button></div>';
  posLines(); posHist(); posHistSync();
  $('#posl').innerHTML = '<div class="posem"><span class="spin"></span> جارٍ تجهيز الأصناف…</div>';
  posAll();
  sbLoad(function () { posPfxCheck(); if (CUR !== 'pos') return; posTop(); posLines(); }).catch(function (e) { if (!SB) $('#posl').innerHTML = '<div class="posem">' + esc(errMsg(e)) + '</div>'; });
  bcWarm();
}
/* الأقسام (من تصنيف الأصناف) ومربعات الأصناف */
function posTop() {
  var cb = $('#pcats'), box = $('#postop'); if (!box || !SB) return;
  var cnt = {}; SB.items.forEach(function (x) { if (x.cat) cnt[x.cat] = (cnt[x.cat] || 0) + 1; });
  var cats = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 12);
  if (POSCAT && cats.indexOf(POSCAT) < 0) POSCAT = '';
  cb.innerHTML = [['', '⭐ الأكثر مبيعًا']].concat(cats.map(function (c) { return [c, c]; })).map(function (c, i) {
    return '<button class="' + (c[0] === POSCAT ? 'on' : '') + '" onclick="POSCAT=POSCATS[' + i + '];POSALL=false;posTop()">' + esc(c[1]) + '</button>';
  }).join('');
  POSCATS = [''].concat(cats);
  var L = POSCAT ? SB.items.filter(function (x) { return x.cat === POSCAT; }).sort(function (a, b) { return a.n.localeCompare(b.n, 'ar'); }).slice(0, 120)
    : (SB.top || []).map(function (k) { k = String(k).toLowerCase(); return SBX.c[k] || SBX.n[k]; }).filter(Boolean).slice(0, 24);
  POSTL = L;
  box.className = 'pgrid' + (POSALL ? ' all' : '');
  box.innerHTML = L.length ? L.map(function (x, i) {
    var u = window.IMG && IMG.url(x.c, x.n), out = x.st !== null && x.st !== undefined && x.st <= 0;
    return '<button class="ptile' + (out ? ' out' : '') + '" onclick="posAdd(POSTL[' + i + '])">' +
      (u ? '<img alt="" loading="lazy" src="' + u + '" onerror="this.outerHTML=\'<i>' + esc(String(x.n).trim().charAt(0)) + '</i>\'">' : '<i>' + esc(String(x.n).trim().charAt(0)) + '</i>') +
      '<span>' + esc(x.n) + '</span><b>' + (x.sp ? ls0(x.sp) : '—') + (out ? ' <small>نفد</small>' : '') + '</b></button>';
  }).join('') + (L.length > 6 ? '<button class="pmore' + (L.length > 20 ? '' : ' w') + '" onclick="POSALL=!POSALL;posTop()">' + (POSALL ? 'عرض أقل' : 'عرض الكل (' + L.length + ')') + '</button>' : '')
    : '<div class="posem">لا أصناف هنا بعد</div>';
}
var POSCATS = [''];
/* تعليق الفاتورة: تُحفظ جانبًا وتبدأ فاتورة جديدة؛ القائمة تعيد أي واحدة (والحالية تُعلَّق مكانها) */
function posHold() {
  var C = posCart(), H = lsJ('safa_pos_held', []);
  if (C.lines.length && !H.length) { H.unshift(Object.assign({ t: Date.now() }, C)); lsS('safa_pos_held', H.slice(0, 10)); POSD = { lines: [], cust: '', date: '' }; posKeep(); toast('عُلّقت الفاتورة — تجدها في «المعلّقة»', 'ok'); vPos(); return; }
  if (!H.length) { toast('الفاتورة فارغة', 'err'); return; }
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'phold';
  o.innerHTML = '<div class="dbox" style="max-width:480px"><div class="dhd" style="background:linear-gradient(135deg,#8E2440,#B23A48)"><button onclick="this.closest(\'.dpop\').remove()">✕</button><b>الفواتير المعلّقة</b><span style="min-width:40px"></span></div><div class="dbd">' +
    (C.lines.length ? '<button class="btn sec" style="width:100%;margin-bottom:8px" onclick="posHoldPut()">⏸ علّق الفاتورة الحالية أيضًا</button>' : '') +
    H.map(function (x, i) {
      var t = new Date(x.t), s = x.lines.reduce(function (a, l) { return a + (Number(l.q) || 0) * (Number(l.p) || 0); }, 0);
      return '<div class="phl" onclick="posHoldGet(' + i + ')"><span><b>' + esc(x.cust || 'نقدي') + (x.ret ? ' — مرتجع' : '') + '</b><small>' + ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2) + ' · ' + x.lines.length + ' صنف · ' + esc(x.lines.slice(0, 3).map(function (l) { return l.n; }).join('، ')) + '</small></span><b>' + ls0(s) + '</b></div>';
    }).join('') + '<div class="note">الضغط على فاتورة يفتحها' + (C.lines.length ? '، والحالية تُعلَّق مكانها' : '') + '.</div></div></div>';
  o.onclick = function (e) { if (e.target === o) o.remove(); };
  document.body.appendChild(o);
}
function posHoldPut() { var C = posCart(), H = lsJ('safa_pos_held', []); H.unshift(Object.assign({ t: Date.now() }, C)); lsS('safa_pos_held', H.slice(0, 10)); POSD = { lines: [], cust: '', date: '' }; posKeep(); var p = $('#phold'); if (p) p.remove(); vPos(); }
function posHoldGet(i) {
  var C = posCart(), H = lsJ('safa_pos_held', []), x = H.splice(i, 1)[0]; if (!x) return;
  if (C.lines.length) H.unshift(Object.assign({ t: Date.now() }, C));
  delete x.t; lsS('safa_pos_held', H.slice(0, 10)); POSD = x; posKeep(); var p = $('#phold'); if (p) p.remove(); vPos();
}
/* نافذة الدفع: المطلوب، نقدي/باسم عميل، المبلغ المستلم (أزرار سريعة + لوحة أرقام)، الباقي، ثم الحفظ */
function posNet() { var C = posCart(), s = C.lines.reduce(function (a, l) { return a + (Number(l.q) || 0) * (Number(l.p) || 0); }, 0); return s - posDisc(s); }
function posPay() {
  var C = posCart();
  if (!C.lines.length) { toast('الفاتورة فارغة', 'err'); return; }
  var bad = C.lines.filter(function (l) { return !(l.p > 0); })[0];
  if (bad) { toast('اكتب سعر «' + bad.n + '»', 'err'); return; }
  if (C.ret) { posSave(); return; }
  var net = posNet(), q = [];
  [1000, 5000, 10000, 50000, 100000].forEach(function (m) { var v = Math.ceil(net / m) * m; if (v > net && q.indexOf(v) < 0 && q.length < 3) q.push(v); });
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'ppay';
  o.innerHTML = '<div class="dbox" style="max-width:460px"><div class="dhd" style="background:linear-gradient(135deg,#8E2440,#B23A48)"><button onclick="this.closest(\'.dpop\').remove()">✕</button><b>الدفع</b><span style="min-width:40px"></span></div><div class="dbd ppay">' +
    '<div class="pyb"><span>المطلوب</span><b>' + ls0(net) + ' <small>ل.س</small></b></div>' +
    '<div class="pym"><button class="' + (C.cust ? '' : 'on') + '" onclick="posPayCu(0)">💵 نقدي</button><button class="' + (C.cust ? 'on' : '') + '" onclick="posPayCu(1)">👤 باسم عميل</button></div>' +
    '<input id="pycu" class="' + (C.cust ? '' : 'hide') + '" placeholder="اسم العميل" value="' + esc(C.cust || '') + '" oninput="posCart().cust=this.value.trim();posKeep()">' +
    '<label class="pyl">المبلغ المستلم<input id="pyr" inputmode="numeric" placeholder="' + ls0(net) + '" oninput="posPayCh()"></label>' +
    '<div class="pyq"><button onclick="posPaySet(' + net + ')">بالضبط</button>' + q.map(function (v) { return '<button onclick="posPaySet(' + v + ')">' + ls0(v) + '</button>'; }).join('') + '</div>' +
    '<div class="pyk">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', '⌫'].map(function (k) { return '<button onclick="posPayKey(\'' + k + '\')">' + k + '</button>'; }).join('') + '</div>' +
    '<div class="pyc" id="pyc"></div>' +
    '<button class="btn grn pbig" style="width:100%" id="pysv" onclick="posPayDo(\'\')">تأكيد وحفظ الفاتورة</button>' +
    '<div class="pyo"><button class="btn sec" onclick="posPayDo(\'print\')">حفظ + طباعة إيصال</button><button class="btn sec" onclick="posPayDo(\'wa\')">حفظ + واتساب</button></div></div></div>';
  o.onclick = function (e) { if (e.target === o) o.remove(); };
  document.body.appendChild(o); posPayCh();
}
function posPayCu(on) { var i = $('#pycu'), b = $$('#ppay .pym button'); b[0].classList.toggle('on', !on); b[1].classList.toggle('on', !!on); i.classList.toggle('hide', !on); if (on) i.focus(); else { i.value = ''; posCart().cust = ''; posKeep(); } }
function pnum(v) { return num(String(v || '').replace(/[,،]/g, '')); }
function posPaySet(v) { $('#pyr').value = ls0(v); posPayCh(); }
function posPayKey(k) { var i = $('#pyr'), v = String(pnum(i.value) || '').replace(/^0$/, ''); v = k === '⌫' ? v.slice(0, -1) : v + k; i.value = v ? ls0(Number(v)) : ''; posPayCh(); }
function posPayCh() {
  var i = $('#pyr'), c = $('#pyc'); if (!i || !c) return;
  var r = pnum(i.value), net = posNet();
  if (!(r > 0)) { c.className = 'pyc'; c.innerHTML = '<span>الباقي للزبون</span><b>—</b>'; return; }
  c.className = 'pyc' + (r < net ? ' less' : '');
  c.innerHTML = r < net ? '<span>ناقص</span><b>' + ls0(net - r) + ' <small>ل.س</small></b>' : '<span>الباقي للزبون</span><b>' + ls0(r - net) + ' <small>ل.س</small></b>';
}
function posPayDo(after) {
  var r = pnum(($('#pyr') || {}).value || ''), net = posNet();
  if (r > 0 && r < net && !confirm('المبلغ المستلم أقل من المطلوب بـ ' + ls0(net - r) + ' ل.س. حفظ الفاتورة رغم ذلك؟')) return;
  var p = $('#ppay'); if (p) p.remove();
  posSave(after, r > net ? r - net : 0);
}
/* إيصال للطباعة (إطار مخفي ثم نافذة الطباعة في الجهاز) */
function posPrint(x, ch) {
  var h = '<html dir="rtl"><head><meta charset="utf-8"><title>' + esc(x.no) + '</title><style>body{font:14px system-ui,sans-serif;width:72mm;margin:0 auto;padding:6px}h3{text-align:center;margin:4px 0}.c{text-align:center;color:#444;font-size:12px}table{width:100%;border-collapse:collapse;margin-top:8px}td{padding:3px 0;border-bottom:1px dashed #bbb;font-size:13px}td:last-child{text-align:left;white-space:nowrap}.t td{font-weight:800;font-size:16px;border:0;padding-top:8px}</style></head><body>' +
    '<h3>مكتبة الصفاء</h3><div class="c">' + (x.total < 0 ? 'مرتجع ' : 'فاتورة ') + esc(x.no) + ' · ' + esc(x.date) + '<br>' + esc(x.cust || 'نقدي') + '</div><table>' +
    x.lines.map(function (l) { return '<tr><td>' + esc(l.n) + (l.c === '#DISC' ? '' : (l.k > 1 ? ' — ' + esc(unitLbl(l)) : '') + '<br><small>' + esc(l.q) + ' × ' + ls0(l.p) + '</small>') + '</td><td>' + ls0(l.q * l.p) + '</td></tr>'; }).join('') +
    '<tr class="t"><td>الإجمالي</td><td>' + ls0(x.total) + '</td></tr>' + (ch ? '<tr><td>الباقي للزبون</td><td>' + ls0(ch) + '</td></tr>' : '') + '</table><div class="c" style="margin-top:10px">شكرًا لزيارتكم</div></body></html>';
  var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;left:-9999px'; document.body.appendChild(f);
  var d = f.contentWindow.document; d.open(); d.write(h); d.close();
  setTimeout(function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { toast('تعذّرت الطباعة من هذا الجهاز', 'err'); } setTimeout(function () { f.remove(); }, 60000); }, 300);
}
function posRet() { var C = posCart(); C.ret = !C.ret; if (C.ret) C.disc = ''; posKeep(); vPos(); }
/* الخصم: «2000» مبلغ، «10%» نسبة من مجموع الأسطر */
function posDisc(sub) { var C = posCart(), d = String(C.disc || '').trim(); if (!d || C.ret) return 0; var v = num(d.replace('%', '')); if (!(v > 0)) return 0; return Math.min(sub, /%/.test(d) ? Math.round(sub * v / 100) : v); }
function posCust() {
  var C = posCart(), i = $('#poscu2'), on = i.classList.contains('hide');
  i.classList.toggle('hide', !on); $('#poscu').classList.toggle('on', !on); $('#poscu').textContent = on ? '👤 باسم' : '💵 نقدي';
  if (on) i.focus(); else { i.value = ''; C.cust = ''; posKeep(); }
}
function posFind() {
  var q = $('#posq').value, box = $('#posr'); if (!SB) return;
  if (!en(q)) { box.innerHTML = ''; return; }
  var L = sbFind(q, 25);
  POSR = L;
  box.innerHTML = L.map(function (x, i) { return '<div onclick="posPick(' + i + ')"><span>' + thumb(x.c, x.n, 's') + esc(x.n) + ' <small>' + esc(x.c) + (x.u ? ' · ' + esc(x.u) : '') + '</small></span><b>' + (x.sp ? ls0(x.sp) : '—') + '</b></div>'; }).join('') +
    '<div onclick="posFree()"><span>＋ صنف غير مسجّل: «' + esc(q.trim()) + '»</span><small>تكتب السعر</small></div>';
}
var POSR = [], POSTL = [];
function posPick(i) { var x = POSR[i]; $('#posq').value = ''; $('#posr').innerHTML = ''; if (x) posAdd(x); }
function posFree() { var q = $('#posq').value.trim(); $('#posq').value = ''; $('#posr').innerHTML = ''; if (!q) return; posCart().lines.push({ c: '', n: q, q: 1, p: 0 }); posKeep(); posLines(true); }
/* Enter في البحث (أو قارئ باركود بلوتوث يكتب الرقم ثم Enter) */
function posEnter() {
  var q = en($('#posq').value).replace(/\s+/g, ''); if (!q || !SB) return;
  var hb = SBX.bc[q], x = hb ? hb.x : SBX.c[q.toLowerCase()];
  if (x) { $('#posq').value = ''; $('#posr').innerHTML = ''; posAdd(x, 1, hb); return; }
  if (/^\d{6,}$/.test(q)) { $('#posq').value = ''; $('#posr').innerHTML = ''; bcLink(q); return; }
  if (POSR.length === 1) posPick(0);
}
/* وحدات البيع: الحبة + وحدات الصنف (علبة، دزينة…) + وحدة الشراء (طرد = قطع العبوة) إن لم تكن بينها */
function unitPrice(x, k, p) { return p > 0 ? p : Math.round((x.sp || 0) * (k || 1)); }
function posUnits(x) {
  var L = [{ u: 'حبة', k: 1, p: 0 }].concat((x.un || []).map(function (y) { return { u: y.u, k: y.n, p: y.p || 0 }; }));
  if (x.pp > 1 && !L.some(function (y) { return y.k === x.pp; })) L.push({ u: String(x.u || '').split(/\s+/)[0] || 'طرد', k: x.pp, p: 0 });
  return L;
}
function unitLbl(l) { return l.k > 1 ? (l.u || 'وحدة') + ' (' + l.k + ')' : ''; }
function posAdd(x, n, hb) {
  if (!x) return;
  var k = hb && hb.k > 1 ? hb.k : 1, u = k > 1 ? hb.u : '';
  var C = posCart(), l = C.lines.filter(function (y) { return ((x.c && y.c === x.c) || (!x.c && y.n === x.n)) && (y.k || 1) === k; })[0];
  if (l) l.q = Math.round((Number(l.q) + (n || 1)) * 1000) / 1000;
  else C.lines.push({ c: x.c, n: x.n, q: n || 1, p: unitPrice(x, k, hb && hb.p), u: u, k: k });
  posKeep(); posLines(!l);
  if (!SCAN) cntNext();
  return l ? l.q : (n || 1);
}
function posItem(l) { return SBX ? (l.c ? SBX.c[l.c.toLowerCase()] : SBX.n[l.n.toLowerCase()]) : null; }
function posLines(focusLast) {
  var box = $('#posl'); if (!box) return;
  var C = posCart(), tot = 0;
  if (!C.lines.length) box.innerHTML = '<div class="posem">امسح باركود الصنف بالكاميرا 📷<br>أو ابحث بالاسم، أو اضغط على مربع الصنف</div>';
  else box.innerHTML = C.lines.map(function (l, i) {
    var x = posItem(l), t = (Number(l.q) || 0) * (Number(l.p) || 0); tot += t;
    var k = l.k || 1, low = x && SB.money && x.cost && l.p && l.p < x.cost * k, need = (Number(l.q) || 0) * k;
    var stk = !x ? '' : x.st === null ? ' · <span style="color:#E65100">لم يُجرد</span>' : ' · <span style="color:' + (x.st < need ? 'var(--red)' : 'var(--grn)') + '">الباقي ' + ls0(x.st) + ' حبة' + (x.st < need ? ' — أقل من الكمية' : '') + '</span>';
    var uc = x && posUnits(x).length > 1 ? '<button class="puc" onclick="posUnit(' + i + ')">⇄ ' + esc(k > 1 ? unitLbl(l) : 'حبة') + '</button>' : (k > 1 ? '<span class="puc">' + esc(unitLbl(l)) + '</span>' : '');
    return '<div class="pl"><div class="pn">' + esc(l.n) + ' ' + uc + '<small>' + (x ? esc(x.c) : 'صنف غير مسجّل') + stk + (low ? ' · <span style="color:var(--red)">أقل من التكلفة ' + ls0(x.cost * k) + '</span>' : '') + '</small></div>' +
      '<div class="pq"><button onclick="posQ(' + i + ',1)">+</button><input inputmode="decimal" value="' + esc(l.q) + '" onchange="posQv(' + i + ',this.value)"><button onclick="posQ(' + i + ',-1)">−</button></div>' +
      '<input class="pp' + (low ? ' low' : '') + '" inputmode="numeric" placeholder="السعر" value="' + (l.p ? esc(l.p) : '') + '" onchange="posPv(' + i + ',this.value)">' +
      '<b class="pt">' + ls0(t) + '</b><button class="x" onclick="posDel(' + i + ')">✕</button></div>';
  }).join('');
  var dc = posDisc(tot), net = tot - dc;
  if (dc) box.insertAdjacentHTML('beforeend', '<div class="pl" style="grid-template-columns:1fr auto;display:grid"><div class="pn">خصم' + (/%/.test(C.disc) ? ' ' + esc(C.disc) : '') + '</div><b class="pt" style="color:var(--red)">−' + ls0(dc) + '</b></div>');
  var tt = $('#post'); if (tt) tt.innerHTML = (C.ret && net ? '−' : '') + ls0(net) + ' <small>ل.س</small>';
  var sv = $('#possv'); if (sv) { sv.textContent = C.ret ? 'حفظ المرتجع' : 'الدفع'; sv.className = 'btn pbig ' + (C.ret ? 'warn' : 'grn'); }
  var cn = $('#poscn'); if (cn) cn.textContent = C.lines.length ? 'الفاتورة الحالية · ' + C.lines.length + ' صنف' : 'الفاتورة الحالية';
  if (focusLast && C.lines.length) { var ps = $$('#posl .pp'), p = ps[ps.length - 1]; if (p && !p.value) p.focus(); }
}
function posQ(i, d) { var l = posCart().lines[i]; if (!l) return; l.q = Math.max(1, Math.round((Number(l.q) + d) * 1000) / 1000); posKeep(); posLines(); }
function posQv(i, v) { var l = posCart().lines[i], n = num(v); if (!l) return; if (n > 0) l.q = n; posKeep(); posLines(); }
function posPv(i, v) { var l = posCart().lines[i]; if (!l) return; l.p = Math.max(0, num(v)); posKeep(); posLines(); }
function posDel(i) { posCart().lines.splice(i, 1); posKeep(); posLines(); }
/* تبديل وحدة السطر (حبة ← علبة ← طرد…)؛ السعر يتبع الوحدة ما لم يكن مكتوبًا يدويًا */
function posUnit(i) {
  var l = posCart().lines[i], x = l && posItem(l); if (!x) return;
  var U = posUnits(x), j = U.findIndex(function (y) { return y.k === (l.k || 1) && (y.k === 1 || y.u === l.u); }), cur = U[j] || U[0], nx = U[(j + 1) % U.length];
  if (!l.p || l.p === unitPrice(x, cur.k, cur.p)) l.p = unitPrice(x, nx.k, nx.p);
  l.k = nx.k; l.u = nx.k > 1 ? nx.u : '';
  var C = posCart(), o = C.lines.filter(function (y, j) { return j !== i && y.c === l.c && y.n === l.n && (y.k || 1) === l.k && (y.u || '') === l.u; })[0];
  if (o) { o.q = Math.round((Number(o.q) + Number(l.q)) * 1000) / 1000; C.lines.splice(i, 1); }
  posKeep(); posLines();
}
function posSave(after, ch) {
  var C = posCart(), b = $('#possv');
  if (!C.lines.length) { toast('الفاتورة فارغة', 'err'); return; }
  var bad = C.lines.filter(function (l) { return !(l.p > 0); })[0];
  if (bad) { toast('اكتب سعر «' + bad.n + '»', 'err'); return; }
  var cu = String(C.cust || '').trim();
  var sg = C.ret ? -1 : 1, sub = C.lines.reduce(function (s, l) { return s + l.q * l.p; }, 0), dc = posDisc(sub);
  var p = { id: posDev() + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), no: (C.ret ? 'R' : '') + posNo(), date: $('#posd').value || todayStr(), cust: cu, t: Date.now(),
    dev: posTag(), lines: C.lines.map(function (l) { return { c: l.c, n: l.n, q: sg * l.q, p: l.p, u: l.k > 1 ? l.u : '', k: l.k || 1 }; }) };
  if (dc) p.lines.push({ c: '#DISC', n: 'خصم' + (/%/.test(C.disc) ? ' ' + C.disc : ''), q: 1, p: -dc, u: '', k: 1 });
  var tot = p.lines.reduce(function (s, l) { return s + l.q * l.p; }, 0);
  var H = lsJ('safa_pos_inv', []);
  var HX = { id: p.id, no: p.no, date: p.date, cust: cu, lines: p.lines, total: tot, t: Date.now() }; H.unshift(HX); lsS('safa_pos_inv', H.slice(0, 300));
  POSD = { lines: [], cust: '', date: '' }; posKeep();
  p.lines.forEach(function (l) { if (l.c !== '#DISC') posOp({ id: p.id, k: 's', c: l.c, n: l.n, q: l.q * (l.k || 1), at: p.t }); }); sbApply();
  busy(b, true);
  call('webSaleSave', p).then(function (r) {
    busy(b, false);
    toast(r && r.offline ? '📴 حُفظت دون اتصال — ستُرسل تلقائيًا' : '✓ حُفظت الفاتورة ' + p.no + (ch ? ' — الباقي ' + ls0(ch) : ''), 'ok');
    if (CUR === 'pos') vPos();
    if (after === 'print') posPrint(HX, ch); else if (after === 'wa') window.open('https://wa.me/?text=' + encodeURIComponent(saleText(HX)), '_blank');
  }, function (e) {
    busy(b, false); toast(errMsg(e), 'err');
    /* لم تُحفظ ولم تدخل صندوق الإرسال: أرجعها للسلة */
    var H2 = lsJ('safa_pos_inv', []).filter(function (x) { return x.id !== p.id; }); lsS('safa_pos_inv', H2);
    lsS('safa_pos_ops', lsJ('safa_pos_ops', []).filter(function (o) { return o.id !== p.id; })); sbApply();
    POSD = { lines: p.lines.filter(function (l) { return l.c !== '#DISC'; }).map(function (l) { return Object.assign({}, l, { q: Math.abs(l.q) }); }), cust: cu, date: p.date === todayStr() ? '' : p.date, ret: sg < 0, disc: C.disc || '' }; posKeep(); if (CUR === 'pos') vPos();
  });
}
function posPending() { var s = {}; try { RT.out().forEach(function (x) { var a = x.a && x.a[1] && x.a[1][0]; if ((x.fn === 'webSaleSave' || x.fn === 'webStockCount') && a) s[a.id] = 1; }); } catch (e) { /* */ } return s; }
function posHist() {
  var box = $('#posh'); if (!box) return;
  var q = posPending(), td0 = todayStr(), H = lsJ('safa_pos_inv', []).filter(function (x) { return x.date === td0 || q[x.id]; });
  POSH = H;
  var sum = H.reduce(function (s, x) { return s + x.total; }, 0);
  box.innerHTML = H.length ? '<div class="note" style="margin:0 0 6px">' + H.length + ' فاتورة · ' + ls0(sum) + ' ل.س</div>' + H.slice(0, 40).map(function (x, i) {
    var tm = new Date(x.t);
    return '<div class="phl" onclick="saleView(POSH[' + i + '])"><span><b>' + esc(x.no) + '</b> ' + (q[x.id] ? '<span class="pst q">⏳ بانتظار الإرسال</span>' : '<span class="pst">✓</span>') +
      '<small>' + ('0' + tm.getHours()).slice(-2) + ':' + ('0' + tm.getMinutes()).slice(-2) + ' · ' + esc(x.cust || 'نقدي') + ' · ' + x.lines.length + ' صنف</small></span><b>' + ls0(x.total) + '</b></div>';
  }).join('') : '<div class="muted">لا توجد فواتير اليوم بعد</div>';
}
var POSH = [], POSSYNC = 0;
/* مطابقة فواتير الجهاز مع الخادم: ما حُذف من «فواتير البيع» (من أي جهاز) يختفي من القائمة هنا */
function posHistSync() {
  if (!navigator.onLine || Date.now() - POSSYNC < 30000 || !can('sales', 'v')) return;
  POSSYNC = Date.now();
  var from = todayStr(), H = lsJ('safa_pos_inv', []).filter(function (x) { return x.date === from; }); if (!H.length) return;
  call('webSaleList', { from: from, to: from }).then(function (r) {
    var ids = {}, q = posPending(), old = Date.now() - 120000; (r.inv || []).forEach(function (x) { ids[x.id] = 1; });
    var H2 = lsJ('safa_pos_inv', []), K = H2.filter(function (x) { return x.date !== from || ids[x.id] || q[x.id] || x.t > old; });
    if (K.length !== H2.length) { lsS('safa_pos_inv', K); if (CUR === 'pos') posHist(); }
  }).catch(function () { });
}
/* عرض فاتورة بيع ومشاركتها */
function saleText(x) {
  var o = ['مكتبة الصفاء', 'فاتورة بيع ' + x.no + ' — ' + x.date, 'العميل: ' + (x.cust || 'نقدي'), ''];
  if (x.total < 0 || /^R/.test(x.no)) o[1] = 'مرتجع مبيعات ' + x.no + ' — ' + x.date;
  x.lines.forEach(function (l) { o.push(l.c === '#DISC' ? '• ' + l.n + ': −' + ls0(-l.p) : '• ' + l.n + (l.k > 1 ? ' — ' + unitLbl(l) : '') + ' × ' + l.q + ' = ' + ls0(l.q * l.p)); });
  o.push('', 'الإجمالي: ' + ls0(x.total) + ' ل.س');
  return o.join('\n');
}
var SALEV = null;
function saleView(x) {
  if (!x) return; SALEV = x;
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'svpop';
  o.innerHTML = '<div class="dbox" style="max-width:520px"><div class="dhd" style="background:linear-gradient(135deg,#8E2440,#B23A48)"><button onclick="this.closest(\'.dpop\').remove()">✕</button><b>فاتورة بيع ' + esc(x.no) + '</b><span style="min-width:40px"></span></div>' +
    '<div class="dbd">' + (window.RT && RT.notesBtn ? '<div style="margin-bottom:6px">' + RT.notesBtn('sale:' + x.id, 'فاتورة بيع ' + (x.no || '')) + '</div>' : '') + '<div class="note" style="margin-top:0">' + esc(x.date) + ' · ' + esc(x.cust || 'نقدي') + (x.user ? ' · ' + esc(x.user) : '') + '</div>' +
    x.lines.map(function (l) { return '<div class="phl" style="cursor:default"><span>' + esc(l.n) + (l.k > 1 ? ' <span class="puc">' + esc(unitLbl(l)) + '</span>' : '') + '<small>' + esc(l.q) + ' × ' + ls0(l.p) + (l.cost ? ' · التكلفة ' + ls0(l.cost) : '') + '</small></span><b>' + ls0(l.q * l.p) + '</b></div>'; }).join('') +
    '<div class="phl" style="cursor:default;border-top:2px solid var(--bd)"><span><b>الإجمالي</b>' + (x.profit != null && x.nc !== undefined ? '<small>الربح ' + ls0(x.profit) + ' ل.س' + (x.nc ? ' (' + x.nc + ' صنف بلا تكلفة)' : '') + '</small>' : '') + '</span><b>' + ls0(x.total) + ' ل.س</b></div>' +
    '<div class="row" style="margin-top:12px"><button class="btn grn" onclick="window.open(\'https://wa.me/?text=\'+encodeURIComponent(saleText(SALEV)),\'_blank\')">واتساب</button>' +
    (navigator.share ? '<button class="btn sec" onclick="navigator.share({text:saleText(SALEV)}).catch(function(){})">مشاركة</button>' : '') +
    (can('sales', 'd') ? (posPending()[x.id] ? '<span class="note">⏳ بانتظار الإرسال — يمكن حذفها بعد وصولها للخادم</span>' : '<button class="btn warn" onclick="saleDel(this)">حذف</button>') : '') + '</div></div></div>';
  o.onclick = function (e) { if (e.target === o) o.remove(); };
  document.body.appendChild(o);
}
function saleDel(b) {
  if (!confirm('حذف فاتورة البيع ' + SALEV.no + '؟')) return;
  busy(b, true);
  call('webSaleDelete', { id: SALEV.id }).then(function (r) {
    if (r && r.ok === false) { busy(b, false); toast(r.msg, 'err'); return; }
    lsS('safa_pos_inv', lsJ('safa_pos_inv', []).filter(function (x) { return x.id !== SALEV.id; }));
    lsS('safa_pos_ops', lsJ('safa_pos_ops', []).filter(function (o) { return o.id !== SALEV.id; })); sbApply();
    var p = $('#svpop'); if (p) p.remove(); toast('حُذفت الفاتورة', 'ok'); if (CUR === 'sinv') doSInv(); if (CUR === 'pos') posHist();
  }, function (e) { busy(b, false); toast(errMsg(e), 'err'); });
}

/* ---------- الكاميرا: BarcodeDetector المدمج (أندرويد) أو مكتبة ZXing من CDN (الآيباد/الآيفون، تُحفظ للعمل دون اتصال) ---------- */
var BCD = null, BCDP = null, BCLIB = 'https://fastly.jsdelivr.net/npm/barcode-detector@3.2.3/dist/iife/index.min.js';
var BCF = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'code_93', 'itf', 'codabar', 'qr_code'];
function bcScript() {
  if (window.BarcodeDetectionAPI) return Promise.resolve();
  return new Promise(function (res, rej) { var s = document.createElement('script'); s.crossOrigin = 'anonymous'; s.src = BCLIB; s.onload = res; s.onerror = function () { rej(new Error('تعذّر تحميل قارئ الباركود (يحتاج اتصالًا أول مرة)')); }; document.head.appendChild(s); });
}
function bcDetector() {
  if (BCD) return Promise.resolve(BCD);
  if (BCDP) return BCDP;
  var nat = window.BarcodeDetector && BarcodeDetector.getSupportedFormats ? BarcodeDetector.getSupportedFormats().then(function (s) {
    return s.indexOf('ean_13') > -1 ? new BarcodeDetector({ formats: BCF.filter(function (f) { return s.indexOf(f) > -1; }) }) : null;
  }).catch(function () { return null; }) : Promise.resolve(null);
  BCDP = nat.then(function (d) { return d || bcScript().then(function () { return new window.BarcodeDetectionAPI.BarcodeDetector({ formats: BCF }); }); })
    .then(function (d) { BCD = d; BCDP = null; return d; }, function (e) { BCDP = null; throw e; });
  return BCDP;
}
/* تجهيز القارئ مسبقًا وهو متصل (يُحفظ ملف wasm في الجهاز) */
function bcWarm() {
  if (!navigator.onLine || bcWarm.done) return; bcWarm.done = 1;
  setTimeout(function () { bcDetector().then(function (d) { var c = document.createElement('canvas'); c.width = c.height = 8; return d.detect(c); }).catch(function () { bcWarm.done = 0; }); }, 1500);
}
var SCAN = null;
/* mode: 'pos' يضيف للفاتورة؛ دالة = يرجع الرقم إليها مرة واحدة */
function posScan(mode) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('الكاميرا غير متاحة في هذا المتصفح', 'err'); return; }
  scanClose();
  var o = document.createElement('div'); o.className = 'scan'; o.id = 'scan';
  o.innerHTML = '<video playsinline muted autoplay></video><div class="sfr"></div><div class="stop"><button onclick="scanClose()">✕ إغلاق</button><button id="storch" class="hide" onclick="scanTorch()">🔦 إضاءة</button></div>' +
    '<div class="sb"><span id="slast">جارٍ تشغيل الكاميرا…</span><button onclick="scanClose()">تم</button></div>';
  document.body.appendChild(o);
  var S = SCAN = { o: o, v: $('video', o), mode: mode || 'pos', last: '', lt: 0, on: true, stream: null };
  Promise.all([navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }), bcDetector()]).then(function (r) {
    if (!S.on) { r[0].getTracks().forEach(function (t) { t.stop(); }); return; }
    S.stream = r[0]; S.d = r[1]; S.v.srcObject = r[0];
    try { var tr = r[0].getVideoTracks()[0], cp = tr.getCapabilities && tr.getCapabilities(); if (cp && cp.torch) $('#storch').classList.remove('hide'); } catch (e) { /* */ }
    $('#slast').textContent = 'وجّه الكاميرا نحو الباركود';
    var loop = function () {
      if (!S.on) return;
      if (S.v.readyState < 2) { setTimeout(loop, 200); return; }
      S.d.detect(S.v).then(function (L) {
        var x = L && L[0], v = x && String(x.rawValue || '').trim();
        if (v && !(v === S.last && Date.now() - S.lt < 1800)) { S.last = v; S.lt = Date.now(); scanHit(v); }
      }).catch(function () { }).then(function () { if (S.on) setTimeout(loop, 120); });
    };
    S.v.play().catch(function () { }); loop();
  }).catch(function (e) {
    var m = e && e.name === 'NotAllowedError' ? 'اسمح للتطبيق باستخدام الكاميرا من إعدادات المتصفح' : errMsg(e);
    $('#slast').textContent = m;
  });
}
function scanTorch() { try { var tr = SCAN.stream.getVideoTracks()[0]; SCAN.torch = !SCAN.torch; tr.applyConstraints({ advanced: [{ torch: SCAN.torch }] }); } catch (e) { /* */ } }
function scanClose() { var S = SCAN; SCAN = null; if (!S) return; S.on = false; try { S.stream && S.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* */ } S.o.remove(); if (S.mode === 'pos' && CUR === 'pos') setTimeout(cntNext, 150); }
function beep() {
  try { if (navigator.vibrate) navigator.vibrate(60); } catch (e) { /* */ }
  try { var A = beep.a || (beep.a = new (window.AudioContext || window.webkitAudioContext)()), g = A.createGain(), o = A.createOscillator(); o.frequency.value = 1500; g.gain.value = 0.12; o.connect(g); g.connect(A.destination); o.start(); o.stop(A.currentTime + 0.09); } catch (e) { /* */ }
}
function scanHit(v) {
  var S = SCAN; beep();
  var fr = $('.sfr', S.o); fr.classList.add('hit'); setTimeout(function () { fr.classList.remove('hit'); }, 400);
  if (typeof S.mode === 'function') { var f = S.mode; scanClose(); f(v); return; }
  var hb = SBX && SBX.bc[v];
  if (hb) { var x = hb.x, q = posAdd(x, 1, hb); $('#slast').innerHTML = '✓ ' + esc(x.n) + (hb.k > 1 ? ' — ' + esc(hb.u) + ' (' + hb.k + ')' : '') + ' <small style="opacity:.8">(' + q + ')</small> — ' + ls0(unitPrice(x, hb.k, hb.p)) + ' ل.س'; return; }
  scanClose(); bcLink(v);
}
/* باركود غير معروف: اختيار الصنف مرة واحدة ثم يُحفظ عليه */
var BCL = null;
function bcLink(code) {
  BCL = { code: code, L: [] };
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'bclpop';
  o.innerHTML = '<div class="dbox" style="max-width:560px"><div class="dhd" style="background:linear-gradient(135deg,#8E2440,#B23A48)"><button onclick="this.closest(\'.dpop\').remove()">✕</button><b>باركود جديد</b><span style="min-width:40px"></span></div>' +
    '<div class="dbd"><div class="note" style="margin-top:0">الرقم <b style="direction:ltr;display:inline-block">' + esc(code) + '</b> غير مربوط بأي صنف. اختر الصنف مرة واحدة، وسيُعرف تلقائيًا في كل مرة قادمة.</div>' +
    '<input id="bclq" placeholder="ابحث باسم الصنف أو الكود" autocomplete="off" oninput="bcLinkFind()"><div id="bclr" style="margin-top:8px"></div></div></div>';
  o.onclick = function (e) { if (e.target === o) o.remove(); };
  document.body.appendChild(o);
  setTimeout(function () { var i = $('#bclq'); if (i) i.focus(); }, 80);
  bcLinkFind();
}
function bcLinkFind() {
  if (!SB) return;
  var q = $('#bclq').value, L = q.trim() ? sbFind(q, 30) : [];
  BCL.L = L;
  $('#bclr').innerHTML = L.length ? L.map(function (x, i) { return '<div class="phl" onclick="bcLinkPick(' + i + ')"><span>' + esc(x.n) + '<small>' + esc(x.c) + ((x.bc || []).length ? ' · له باركود آخر' : '') + '</small></span><b>' + (x.sp ? ls0(x.sp) : '—') + '</b></div>'; }).join('')
    : '<div class="muted">' + (q.trim() ? 'لا يوجد صنف بهذا الاسم — أضفه من «الأصناف» أولًا' : 'اكتب جزءًا من اسم الصنف') + '</div>';
}
/* الخطوة 2: وحدة هذا الباركود (حبة/دزينة/علبة/طرد) وعدد قطعها وسعرها الاختياري */
function bcLinkPick(i) {
  var x = BCL.L[i]; if (!x) return; BCL.x = x;
  var U = [{ u: 'حبة', k: 1 }, { u: 'دزينة', k: 12 }, { u: 'علبة', k: '' }];
  posUnits(x).forEach(function (y) { if (y.k > 1 && !U.some(function (z) { return z.u === y.u && z.k === y.k; })) U.push({ u: y.u, k: y.k, p: y.p }); });
  BCL.U = U;
  $('#bclpop .dbd').innerHTML = '<b style="font-size:17px">' + esc(x.n) + '</b><div class="note" style="margin-top:2px">الباركود <b style="direction:ltr;display:inline-block">' + esc(BCL.code) + '</b> — لأي وحدة بيع؟</div>' +
    '<div class="chips2" id="bclu" style="margin:6px 0 12px">' + U.map(function (y, j) { return '<button onclick="bcUnitSel(' + j + ')">' + esc(y.u) + (y.k ? ' (' + y.k + ')' : '') + '</button>'; }).join('') + '</div>' +
    '<div class="grid"><div class="f"><label>اسم الوحدة</label><input id="bclun" value="حبة"></div><div class="f"><label>عدد الحبات فيها</label><input id="bclk" inputmode="numeric" value="1" oninput="bcUnitHint()"></div>' +
    '<div class="f"><label>سعر هذه الوحدة <small>(اختياري)</small></label><input id="bclp" inputmode="numeric" placeholder="تلقائي"></div></div>' +
    '<div class="note" id="bclh"></div><div class="row" style="margin-top:10px"><button class="btn grn" onclick="bcLinkDo()">ربط الباركود</button></div>';
  bcUnitSel(0);
}
function bcUnitSel(j) {
  var y = BCL.U[j]; $$('#bclu button').forEach(function (b, i) { b.classList.toggle('on', i === j); });
  $('#bclun').value = y.u; $('#bclk').value = y.k || ''; $('#bclp').value = y.p || '';
  if (!y.k) $('#bclk').focus(); bcUnitHint();
}
function bcUnitHint() { var k = num($('#bclk').value) || 0, x = BCL.x; $('#bclh').innerHTML = k > 0 && x.sp ? 'السعر التلقائي: ' + ls0(x.sp) + ' × ' + k + ' = <b>' + ls0(x.sp * k) + '</b> ل.س — اكتب سعرًا إن كان للوحدة سعر خاص.' : ''; }
function bcLinkDo() {
  var x = BCL.x, code = BCL.code, k = num($('#bclk').value), u = $('#bclun').value.trim() || 'علبة', pr = num($('#bclp').value);
  if (!(k >= 1)) { toast('اكتب عدد الحبات في الوحدة', 'err'); return; }
  if (k === 1) { u = 'حبة'; pr = 0; }
  var p = $('#bclpop'); if (p) p.remove();
  var L = lsJ('safa_pos_bcl', {}); L[code] = { c: x.c || x.n, k: k, u: u, p: pr }; lsS('safa_pos_bcl', L); sbIndex();
  call('webItemBarcode', { c: x.c, n: x.n, bc: code, k: k, u: u, p: pr || '' }).then(function (r) {
    if (r && r.moved) toast('نُقل الباركود من «' + r.moved + '» إلى «' + x.n + '»', 'ok');
  }).catch(function (e) { toast(errMsg(e), 'err'); });
  if (BCL.cb) { BCL.cb(x); return; }
  if (CUR === 'pos') { posAdd(x, 1, SBX.bc[code]); toast('✓ رُبط الباركود بـ «' + x.n + '»' + (k > 1 ? ' — ' + u + ' (' + k + ')' : ''), 'ok'); }
}

/* ---------- فواتير البيع ---------- */
function vSInv() {
  var t = todayStr();
  $('#view').innerHTML = '<div class="card"><div class="grid"><div class="f"><label>من</label><input type="date" id="sif" value="' + t + '"></div><div class="f"><label>إلى</label><input type="date" id="sit" value="' + t + '"></div>' +
    '<div class="f"><label>بحث</label><input id="siq" placeholder="رقم، عميل، صنف…"></div></div><br><div class="row"><button class="btn" onclick="doSInv()">عرض</button>' +
    '<button class="btn sec" onclick="sinvRange(7)">آخر 7 أيام</button><button class="btn sec" onclick="sinvRange(30)">آخر 30 يومًا</button></div></div><div id="sires"></div>';
  doSInv();
}
function sinvRange(n) { var d = new Date(Date.now() - (n - 1) * 864e5); $('#sif').value = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); $('#sit').value = todayStr(); doSInv(); }
var SINV = [];
function doSInv() {
  var box = $('#sires'); if (!box) return;
  box.innerHTML = '<div class="muted"><span class="spin"></span>جارٍ التحميل…</div>';
  call('webSaleList', { from: $('#sif').value, to: $('#sit').value, q: $('#siq').value }).then(function (r) {
    var q = posPending(), loc = lsJ('safa_pos_inv', []).filter(function (x) { return q[x.id]; });
    SINV = loc.map(function (x) { return Object.assign({ pend: 1 }, x); }).concat(r.inv);
    var s = r.sum || { n: 0, total: 0 };
    var k = function (t, v, c) { return '<div class="kpi" style="--k:' + c + '"><span>' + t + '</span><b>' + v + '</b></div>'; };
    box.innerHTML = '<div class="kpis">' + k('عدد الفواتير', s.n, '#8E2440') + k('المبيعات', fmtL(s.total), '#2E6DA4') + (r.money ? k('الربح', fmtL(s.profit), '#2E7D32') + k('نسبة الربح', s.total ? Math.round(s.profit / s.total * 100) + '%' : '—', '#EF6C00') : '') + '</div>' +
      '<div class="card">' + (SINV.length ? SINV.map(function (x, i) {
        return '<div class="phl" onclick="saleView(SINV[' + i + '])"><span><b>' + esc(x.no) + '</b> ' + (x.pend ? '<span class="pst q">⏳ بانتظار الإرسال</span>' : '') + '<small>' + esc(x.date) + ' · ' + esc(x.cust || 'نقدي') + (x.user ? ' · ' + esc(x.user) : '') + ' · ' + x.lines.length + ' صنف' +
          (r.money && x.profit != null ? ' · ربح ' + ls0(x.profit) : '') + '</small></span><b>' + ls0(x.total) + '</b></div>';
      }).join('') : '<div class="muted">لا توجد فواتير بيع في هذه الفترة</div>') + '</div>';
  }).catch(function (e) { box.innerHTML = '<div class="card muted">' + esc(errMsg(e)) + '</div>'; });
}

/* ---------- الأسعار والباركود (قطع العبوة، نسبة الربح، سعر يدوي، الباركودات) ---------- */
var SPL = [];
var SPQ = '';
/* ---------- 3.46: بطاقة الصنف الشاملة ---------- */
function icLink(c, n) { return can('items', 'v') ? ' <button class="btn sec sm" style="padding:0 8px;min-height:26px;font-size:12px" title="بطاقة الصنف" onclick="event.stopPropagation();itemCard(' + esc(JSON.stringify(String(c || ''))) + ',' + esc(JSON.stringify(String(n || ''))) + ')">📊</button>' : ''; }
var ICD = null;
function itemCard(c, n) {
  var old = $('#icpop'); if (old) old.remove();
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'icpop';
  o.innerHTML = '<div class="dbox" style="max-width:720px"><div class="dhd" style="background:linear-gradient(135deg,#1F4E79,#2E6DA4)"><button onclick="this.closest(\'.dpop\').remove()">✕</button><b>📊 ' + esc(n) + '</b><span style="min-width:40px"></span></div><div class="dbd" id="icb"><div class="muted"><span class="spin"></span>جارٍ التحميل…</div></div></div>';
  o.onclick = function (e) { if (e.target === o) o.remove(); };
  document.body.appendChild(o);
  call('webItemCard', { c: c, n: n }).then(function (r) { ICD = r; var b = $('#icb'); if (!b) return; if (!r || r.ok === false) { b.innerHTML = '<div class="muted">' + esc((r && r.msg) || 'تعذّر التحميل') + '</div>'; return; } b.innerHTML = itemCardHtml(r); })
    .catch(function (e) { var b = $('#icb'); if (b) b.innerHTML = '<div class="muted">' + esc(errMsg(e)) + '</div>'; });
}
function itemCardHtml(r) {
  var x = r.it, M = r.money, u = window.IMG && IMG.url(x.c, x.n), MN2 = ['ينا', 'فبر', 'مار', 'أبر', 'ماي', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف', 'ديس'];
  var kp = function (l, v, s, col) { return '<div class="kpi" style="--k:' + col + '"><span>' + l + '</span><b>' + v + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</div>'; };
  var fc = r.fc, dl = x.st === null ? 'لم يُجرد' : fc.days === null ? '—' : fc.days <= 0 ? 'نفد' : 'بعد ' + Math.round(fc.days) + ' يوم';
  var h = '<div style="display:flex;gap:14px;align-items:center;margin-bottom:10px">' + (u ? '<img src="' + u + '" style="width:110px;height:110px;object-fit:cover;border-radius:14px;cursor:zoom-in" onclick="IMG.zoom(this.src)">' : '') +
    '<div style="flex:1"><b style="font-size:17px">' + esc(x.n) + '</b><div class="note" style="margin:4px 0 0">' + esc(x.c) + (x.u ? ' · ' + esc(x.u) : '') + (x.cat ? ' · ' + esc(x.cat) : '') + (x.pp > 1 ? ' · العبوة ' + x.pp + (x.ppg ? ' (تقدير)' : '') : '') + '</div>' +
    ((x.bc || []).length ? '<div class="note" style="margin:2px 0 0;direction:ltr;text-align:right">▮▮ ' + esc(x.bc.join(', ')) + '</div>' : '') + '</div></div>';
  h += '<div class="kpis">' + kp('المخزون', x.st === null ? '—' : ls0(x.st), x.mn ? 'حد التنبيه ' + x.mn : '', '#E16414') + kp('يُباع يوميًا', fc.rate, ls0(fc.q30) + ' في 30 يومًا', '#2E6DA4') + kp('ينفد', dl, '', fc.days !== null && fc.days <= 7 ? '#C62828' : '#6D2E5B') +
    kp('سعر البيع', x.sp ? ls0(x.sp) : '—', x.pr > 0 ? 'يدوي' : 'تلقائي · ربح ' + x.mk + '%', '#8E2440') + (M ? kp('تكلفة القطعة', ls0(x.cost), 'ل.س', '#546E7A') + kp('ربح 12 شهرًا', ls0(r.sales.p || 0), 'مبيعات ' + ls0(r.sales.s || 0), '#2E7D32') : '') + '</div>';
  if ((x.un || []).length) h += '<div class="card"><h2>وحدات البيع</h2>' + x.un.map(function (y) { return '<div class="phl" style="cursor:default"><span>' + esc(y.u) + ' (' + y.n + ')' + ((y.bc || []).length ? '<small style="direction:ltr">' + esc(y.bc.join(', ')) + '</small>' : '') + '</span><b>' + (y.p ? ls0(y.p) : ls0(Math.round(x.sp * y.n))) + '</b></div>'; }).join('') + '</div>';
  var mx = Math.max.apply(null, r.sales.m.map(function (m) { return m.q; }).concat([1]));
  h += '<div class="card"><h2>المبيعات شهريًا (قطعة)' + (M ? ' والربح' : '') + '</h2><div style="display:flex;gap:4px;align-items:flex-end;height:110px;padding-top:14px">' + r.sales.m.map(function (m) {
    return '<div style="flex:1;text-align:center;font-size:10px;color:var(--mut)"><div style="font-size:10px;color:var(--fg,#333)">' + (m.q || '') + '</div><div title="' + (M ? 'ربح ' + ls0(m.p) : '') + '" style="height:' + Math.round(m.q / mx * 70) + 'px;background:' + (M && m.p > 0 ? '#2E7D32' : '#B23A48') + ';border-radius:4px 4px 0 0;min-height:' + (m.q ? 3 : 0) + 'px"></div>' + MN2[Number(m.m.slice(5, 7)) - 1] + '</div>';
  }).join('') + '</div><div class="note">' + ls0(r.sales.q) + ' قطعة في ' + r.sales.n + ' فاتورة' + (r.sales.last ? ' · آخر بيع ' + esc(r.sales.last) : '') + '</div></div>';
  h += '<div class="card"><h2>المشتريات (' + r.pn + ' مرة · ' + ls0(r.pq) + ' ' + esc(x.u || 'وحدة') + ')</h2>' + (r.sups.length ? '<div style="margin-bottom:6px">' + r.sups.map(function (s) { return '<span class="uchip" style="margin:2px">' + esc(s.sup) + ' · ' + s.n + ' مرة' + (M && s.lp ? ' · آخر ' + money(s.lp) : '') + '</span>'; }).join('') + '</div>' : '') +
    (r.buys.length ? r.buys.slice(0, 12).map(function (b) { return '<div class="phl" onclick="$(\'#icpop\').remove();openInv(' + esc(JSON.stringify(b.key)) + ')"><span>' + esc(b.sup) + ' <small>فاتورة ' + esc(b.inv) + ' · ' + esc(b.d) + '</small></span><b>' + ls0(b.q) + (M && b.p ? ' × ' + money(b.p) : '') + '</b></div>'; }).join('') : '<div class="muted">لم يُشترَ بعد</div>') + '</div>';
  if (r.counts.length) h += '<div class="card"><h2>الجرد</h2>' + r.counts.map(function (k) { return '<div class="phl" style="cursor:default"><span>' + esc(k.d) + '</span><b>' + ls0(k.q) + '</b></div>'; }).join('') + '</div>';
  h += '<div class="row" style="margin-top:6px">' + (window.RT && RT.notesBtn ? RT.notesBtn('item:' + x.c + '|' + x.n, x.n) : '') + (canTab('sprice') ? '<button class="btn sec" onclick="$(\'#icpop\').remove();SPQ=' + esc(JSON.stringify(x.n)) + ';go(\'sprice\')">🏷️ السعر والباركود</button>' : '') +
    (r.sups.length ? '<button class="btn grn" onclick="icOrder()">📦 اطلب</button>' : '') + (can('sup', 'a') && r.sups.length ? '<button class="btn sec" onclick="$(\'#icpop\').remove();retPop(' + esc(JSON.stringify(r.sups[0].sup)) + ',{c:' + esc(JSON.stringify(x.c)) + ',n:' + esc(JSON.stringify(x.n)) + '})">↩︎ مرتجع للمورد</button>' : '') + '</div>';
  return h;
}
function icOrder() {
  var r = ICD; if (!r) return; var x = r.it, ps = {};
  r.sups.forEach(function (s) { if (s.lp) ps[s.sup] = s.lp; });
  var sups = r.sups.map(function (s) { return s.sup; }).sort(function (a, b) { return (ps[a] || 1e12) - (ps[b] || 1e12); });
  ORD = [{ n: x.n, c: x.c, u: ordUnit(x), pp: x.pp || 1, q: Math.max(1, Math.ceil((r.fc.rate || 0) * 30 / Math.max(1, x.pp || 1))), sup: sups[0], sups: sups, ps: ps }];
  var p = $('#icpop'); if (p) p.remove(); ordPop();
}
function spLink(name) { return canTab('sprice') ? ' <button class="btn sec sm" style="padding:0 8px;min-height:26px;font-size:12px" title="سعر البيع والباركود" onclick="event.stopPropagation();SPQ=' + esc(JSON.stringify(String(name))) + ';go(\'sprice\')">🏷</button>' : ''; }
function vSPrice() {
  $('#view').innerHTML = '<div class="card" id="spset"></div><div class="sbar" style="margin-top:0"><input id="spq" placeholder="بحث في الأصناف…" oninput="spDraw()">' +
    '<select id="spf" onchange="spDraw()"><option value="">كل الأصناف</option><option value="nobc">بلا باركود</option><option value="nosp">بلا سعر بيع</option><option value="ppg">قطع العبوة تقديرية</option><option value="man">سعر يدوي</option></select></div>' +
    '<div class="card" id="spl"><div class="muted"><span class="spin"></span>جارٍ التحميل…</div></div>';
  if (SPQ) { $('#spq').value = SPQ; SPQ = ''; }
  sbLoad(function () { if (CUR === 'sprice') { spSetBox(); spDraw(); } }, true).catch(function (e) { $('#spl').innerHTML = '<div class="muted">' + esc(errMsg(e)) + '</div>'; });
}
function spSetBox() {
  var s = SB.set || {};
  $('#spset').innerHTML = '<h2>التسعير التلقائي</h2><div class="grid"><div class="f"><label>نسبة الربح الافتراضية %</label><input id="spmk" inputmode="decimal" value="' + esc(s.mk) + '"></div>' +
    '<div class="f"><label>التقريب لأعلى (ل.س)</label><input id="sprn" inputmode="numeric" value="' + esc(s.rnd) + '"></div>' +
    '<div class="f"><label>سعر الدولار المستخدم</label><input readonly value="' + (SB.syp ? ls0(SB.syp) + ' ل.س' : 'غير محدد') + '"></div></div><br>' +
    '<div class="row"><button class="btn" onclick="spSetSave(this)">حفظ</button></div><div class="note">سعر القطعة = آخر سعر شراء ÷ قطع العبوة × سعر الدولار اليوم، ثم تُضاف نسبة الربح ويُقرَّب. يمكنك تغيير النسبة لصنف معيّن أو كتابة سعره يدويًا.</div>';
}
function spSetSave(b) {
  busy(b, true);
  call('webSalesSet', { mk: $('#spmk').value, rnd: $('#sprn').value }).then(function () { busy(b, false); toast('تم الحفظ — جارٍ إعادة حساب الأسعار', 'ok'); sbLoad(function () { if (CUR === 'sprice') spDraw(); }, true); }, function (e) { busy(b, false); toast(errMsg(e), 'err'); });
}
function spDraw() {
  var box = $('#spl'); if (!box || !SB) return;
  var q = $('#spq').value, f = $('#spf').value, L = q.trim() ? sbFind(q, 400) : SB.items.slice();
  L = L.filter(function (x) { return !f || (f === 'nobc' && !(x.bc || []).length) || (f === 'nosp' && !x.sp) || (f === 'ppg' && x.ppg && x.pp > 1) || (f === 'man' && x.pr > 0); });
  SPL = L;
  box.innerHTML = (L.length ? '<div class="note" style="margin-top:0">' + L.length + ' صنف</div>' : '') + (L.length ? L.slice(0, 200).map(function (x, i) {
    return '<div class="spi" onclick="spEdit(' + i + ')"><span>' + thumb(x.c, x.n) + '<b style="font-variant-numeric:normal">' + esc(x.n) + '</b> <small>' + esc(x.c) + (x.u ? ' · ' + esc(x.u) : '') + '</small></span><b>' + (x.sp ? ls0(x.sp) + ' <small>ل.س</small>' : '—') + '</b>' +
      '<div class="m"><span' + (x.ppg && x.pp > 1 ? ' class="w"' : '') + '>العبوة ' + x.pp + (x.ppg && x.pp > 1 ? ' (تقدير)' : '') + '</span><span>ربح ' + x.mk + '%' + (x.mks ? '' : ' (افتراضي)') + '</span>' + (x.pr > 0 ? '<span class="w">سعر يدوي</span>' : '') +
      ((x.bc || []).length || (x.un || []).length ? '<span>▮▮ ' + ((x.bc || []).length + (x.un || []).reduce(function (s, y) { return s + y.bc.length; }, 0)) + ' باركود' + ((x.un || []).length ? ' · ' + x.un.map(function (y) { return y.u + ' ' + y.n; }).join('، ') : '') + '</span>' : '<span class="w">بلا باركود</span>') + (SB.money && x.cost ? '<span>تكلفة القطعة ' + ls0(x.cost) + '</span>' : '') + '</div></div>';
  }).join('') + (L.length > 200 ? '<div class="muted">… اكتب في البحث لتضييق القائمة</div>' : '') : '<div class="muted">لا توجد أصناف</div>');
}
var SPE = null;
function spEdit(i) {
  var x = SPE = SPL[i]; if (!x) return;
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'sppop';
  o.innerHTML = '<div class="dbox" style="max-width:560px"><div class="dhd" style="background:linear-gradient(135deg,#8E2440,#B23A48)"><button onclick="this.closest(\'.dpop\').remove()">✕</button><b>' + esc(x.n) + '</b><span style="min-width:40px"></span></div>' +
    '<div class="dbd">' + (window.IMG ? itemImgBox({ code: x.c, name: x.n }) : '') + '<div class="note" style="margin-top:0">' + esc(x.c) + (x.u ? ' · الوحدة: ' + esc(x.u) : '') + (SB.money && x.cost ? ' · تكلفة القطعة ' + ls0(x.cost) + ' ل.س · السعر التلقائي ' + ls0(x.auto) : '') + '</div>' +
    (can('items', 'e') ? '<div class="f wide" style="margin-bottom:8px"><label>اسم الصنف <small>(التغيير يُطبَّق على كل المشتريات والمبيعات والجرد)</small></label><input id="spen" value="' + esc(x.n) + '"></div>' : '') + '<div class="grid">' +
    '<div class="f"><label>قطع العبوة</label><input id="spe1" inputmode="numeric" value="' + (x.ppg ? '' : esc(x.pp)) + '" placeholder="' + esc(x.pp) + ' (تقدير)"></div>' +
    '<div class="f"><label>نسبة الربح %</label><input id="spe2" inputmode="decimal" value="' + (x.mks ? esc(x.mk) : '') + '" placeholder="' + esc(SB.set.mk) + ' (افتراضي)"></div>' +
    '<div class="f"><label>سعر بيع يدوي (ل.س)</label><input id="spe3" inputmode="numeric" value="' + (x.pr > 0 ? esc(x.pr) : '') + '" placeholder="تلقائي"></div>' +
    '<div class="f wide"><label>باركود الحبة <small>(أكثر من رقم بفاصلة)</small></label><div style="display:flex;gap:8px"><input id="spe4" style="direction:ltr" value="' + esc((x.bc || []).join(', ')) + '"><button class="btn sec" onclick="posScan(function(v){var i=$(\'#spe4\');i.value=(i.value.trim()?i.value.trim()+\', \':\'\')+v})">📷</button></div></div></div>' +
    '<h3 style="margin:14px 0 6px;font-size:15px">وحدات البيع الأخرى</h3><div id="speu">' + (x.un || []).map(spUnitRow).join('') + '</div><button class="btn sec sm" onclick="$(\'#speu\').insertAdjacentHTML(\'beforeend\', spUnitRow({u:\'علبة\',n:\'\',p:0,bc:[]}))">＋ وحدة (علبة، دزينة، طرد…)</button><br><br>' +
    '<div class="row"><button class="btn grn" onclick="spEditSave(this)">حفظ</button><button class="btn sec" onclick="this.closest(\'.dpop\').remove()">إلغاء</button>' +
    (canTab('items') ? '<button class="btn sec" onclick="this.closest(\'.dpop\').remove();try{localStorage.setItem(\'safa_items_q\',SPE.n)}catch(e){}go(\'items\')">📋 في الأصناف</button>' : '') +
    (can('items', 'v') ? '<button class="btn sec" onclick="this.closest(\'.dpop\').remove();itemCard(SPE.c,SPE.n)">📊 بطاقة الصنف</button>' : '') +
    (can('items', 'e') ? '<button class="btn sec" onclick="this.closest(\'.dpop\').remove();mergePop(SPE.n)">🔗 دمج مع صنف آخر</button>' : '') + '</div>' +
    '<div class="note">اترك الخانة فارغة لتبقى تلقائية. قطع العبوة: كم قطعة تبيع من الوحدة التي تشتريها.</div></div></div>';
  o.onclick = function (e) { if (e.target === o) o.remove(); };
  document.body.appendChild(o);
}
/* صف وحدة: الاسم، عدد الحبات، سعر خاص (اختياري)، باركوداتها */
function spUnitRow(y) {
  return '<div class="spu"><input class="u1" placeholder="الوحدة" value="' + esc(y.u) + '"><input class="u2" inputmode="numeric" placeholder="حبات" value="' + esc(y.n || '') + '"><input class="u3" inputmode="numeric" placeholder="السعر تلقائي" value="' + (y.p > 0 ? esc(y.p) : '') + '">' +
    '<input class="u4" style="direction:ltr" placeholder="الباركود" value="' + esc((y.bc || []).join(', ')) + '"><button class="btn sec sm" onclick="var i=this.previousElementSibling;posScan(function(v){i.value=(i.value.trim()?i.value.trim()+\', \':\'\')+v})">📷</button><button class="x" onclick="this.parentNode.remove()">✕</button></div>';
}
function spEditSave(b) {
  var x = SPE; busy(b, true);
  var un = $$('#speu .spu').map(function (r) { return { u: $('.u1', r).value.trim() || 'علبة', n: num($('.u2', r).value), p: num($('.u3', r).value), bc: $('.u4', r).value.split(/[\s,،;]+/).filter(String) }; }).filter(function (y) { return y.n > 1; });
  var nn = $('#spen') ? $('#spen').value.replace(/\s+/g, ' ').trim() : x.n;
  var ren = nn && nn !== x.n ? call('webItemRename', { c: x.c, n: x.n, nw: nn }).then(function (r) { if (r && r.ok === false) throw new Error(r.msg); x.n = nn; toast('تغيّر الاسم في ' + (r.n || 0) + ' سجل', 'ok'); }) : Promise.resolve();
  ren.then(function () { return call('webItemSaleSet', { c: x.c, n: x.n, pp: $('#spe1').value, mk: $('#spe2').value, pr: $('#spe3').value, bc: $('#spe4').value, un: un }); }).then(function (r) {
    if (r && r.ok === false) { busy(b, false); toast(r.msg, 'err'); return; }
    var p = $('#sppop'); if (p) p.remove(); toast('تم الحفظ', 'ok');
    sbLoad(function () { if (CUR === 'sprice') spDraw(); }, true);
  }, function (e) { busy(b, false); toast(errMsg(e), 'err'); });
}

/* ======================= المخزون (3.1) =======================
   الباقي من الخادم (آخر جرد + مشتريات بعده × قطع العبوة − مبيعات بعده) + عمليات الجهاز غير المرسلة (sbApply).
   الجرد التدريجي: عند أول بيع لصنف لم يُجرد يُسأل عن العدد الموجود (cntNext)، و«لاحقًا» يؤجله لهذا اليوم (safa_cnt_skip). */
var CNTX = null;
function cntSkip() { var s = lsJ('safa_cnt_skip', {}); return s.d === todayStr() ? s : { d: todayStr() }; }
function cntNext() {
  if (CUR !== 'pos' || !SB || $('#cntpop') || !can('sales', 'a')) return;
  var sk = cntSkip(), x = posCart().lines.map(posItem).filter(function (y) { return y && y.st === null && !sk[y.c || y.n]; })[0];
  if (x && !posCart().ret) cntPop(x, { first: 1, next: cntNext });
}
function cntPop(x, opt) {
  opt = opt || {}; CNTX = { x: x, opt: opt };
  var old = $('#cntpop'); if (old) old.remove();
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'cntpop';
  var inCart = opt.first ? (posCart().lines.filter(function (l) { return posItem(l) === x; })[0] || {}).q : 0;
  o.innerHTML = '<div class="dbox" style="max-width:480px"><div class="dhd" style="background:linear-gradient(135deg,#8E2440,#B23A48)"><button onclick="cntClose()">✕</button><b>' + (opt.first ? 'جرد أولي' : 'جرد صنف') + '</b><span style="min-width:40px"></span></div>' +
    '<div class="dbd"><b style="font-size:17px">' + esc(x.n) + '</b><div class="note" style="margin-top:2px">' + esc(x.c) + (x.u ? ' · الوحدة: ' + esc(x.u) + (x.pp > 1 ? ' = ' + x.pp + ' قطعة' : '') : '') + '</div>' +
    '<div class="note">' + (x.st === null ? 'لم يُجرد هذا الصنف بعد.' : 'الباقي حسب الحساب: <b>' + ls0(x.st) + '</b> قطعة' + (x.ct ? ' (آخر جرد ' + new Date(x.ct).toLocaleDateString('en-CA') + ')' : '')) + '</div>' +
    (opt.first ? '<div class="note">اكتب العدد الموجود <b>قبل هذا البيع</b>' + (inCart ? ' (في السلة ' + inCart + ')' : '') + '.</div>' : '') +
    '<div class="grid"><div class="f"><label>العدد الموجود (قطعة)</label><input id="cntq" inputmode="decimal" autocomplete="off"></div>' +
    (can('sales', 'e') ? '<div class="f"><label>حد التنبيه <small>(اختياري)</small></label><input id="cntm" inputmode="decimal" value="' + (x.mn ? esc(x.mn) : '') + '" placeholder="مثلًا 5"></div>' : '') + '</div><br>' +
    '<div class="row"><button class="btn grn" onclick="cntSave(this)">حفظ الجرد</button><button class="btn sec" onclick="cntLater()">' + (opt.first ? 'لاحقًا' : 'إلغاء') + '</button></div>' +
    (opt.first ? '<div class="note">مرة واحدة فقط لكل صنف؛ بعدها يُحسب الباقي تلقائيًا من المشتريات والمبيعات.</div>' : '') + '</div></div>';
  o.onclick = function (e) { if (e.target === o) cntLater(); };
  document.body.appendChild(o);
  setTimeout(function () { var i = $('#cntq'); if (i) i.focus(); }, 80);
}
function cntClose() { var p = $('#cntpop'); if (p) p.remove(); }
function cntLater() {
  var C = CNTX; cntClose(); if (!C) return;
  if (C.opt.first) { var s = cntSkip(); s[C.x.c || C.x.n] = 1; lsS('safa_cnt_skip', s); if (C.opt.next) C.opt.next(); }
  else if (C.opt.again) C.opt.again();
}
function cntSave(b) {
  var C = CNTX, x = C.x, v = en($('#cntq').value);
  if (v === '' || !(num(v) >= 0)) { toast('اكتب العدد الموجود', 'err'); return; }
  var q = num(v), mi = $('#cntm'), t = Date.now(), id = posDev() + '-c' + t.toString(36) + Math.random().toString(36).slice(2, 5);
  posOp({ id: id, k: 'c', c: x.c, n: x.n, q: q, at: t }); sbApply();
  cntClose(); busy(b, true);
  call('webStockCount', { id: id, c: x.c, n: x.n, q: q, t: t, dev: secDev().n }).then(function (r) {
    if (r && r.ok === false) { toast(r.msg, 'err'); return; }
    toast((r && r.offline ? '📴 ' : '✓ ') + 'جرد «' + x.n + '»: ' + ls0(q) + (r && r.before !== '' && r.before != null && r.before !== q ? ' (الفرق ' + ls0(q - r.before) + ')' : ''), 'ok');
  }).catch(function (e) { toast(errMsg(e), 'err'); });
  if (mi && String(num(mi.value) || '') !== String(x.mn || '')) {
    x.mn = num(mi.value) || 0;
    call('webItemSaleSet', { c: x.c, n: x.n, mn: mi.value.trim() }).catch(function (e) { toast(errMsg(e), 'err'); });
  }
  if (CUR === 'pos') posLines(); if (CUR === 'stock') stDraw();
  if (C.opt.next) setTimeout(C.opt.next, 200); else if (C.opt.again) setTimeout(C.opt.again, 350);
}
/* صفحة المخزون */
var STL = [];
function vStock() {
  $('#view').innerHTML = '<div id="stk" class="kpis"><div class="muted" style="grid-column:1/-1"><span class="spin"></span>جارٍ التحميل…</div></div>' +
    '<div class="posbar">' + (can('sales', 'a') ? '<button class="btn posscan" onclick="stScan()">📷 <span>جرد</span></button>' : '') +
    '<div class="posq"><input id="stq" placeholder="بحث في الأصناف…" oninput="stDraw()" autocomplete="off"></div></div>' +
    '<div class="sbar" style="margin-top:0"><select id="stf" onchange="stDraw()" style="flex:1"><option value="cnt">الأصناف المجرودة</option><option value="low">أوشك على النفاد</option><option value="out">نفد أو بالسالب</option><option value="none">لم تُجرد بعد</option><option value="all">كل الأصناف</option></select></div>' +
    '<div class="card" id="stl"></div>';
  sbLoad(function (fresh) { if (CUR !== 'stock') return; if (!stDraw.f) { stDraw.f = 1; var lw = SB.items.filter(stLow).length; $('#stf').value = lw ? 'low' : 'cnt'; } stDraw(); }, true)
    .catch(function (e) { if (!SB) $('#stl').innerHTML = '<div class="muted">' + esc(errMsg(e)) + '</div>'; else stDraw(); });
  stDraw.f = 0;
}
function stLow(x) { return x.st !== null && x.st > 0 && x.mn > 0 && x.st <= x.mn; }
function stDraw() {
  var box = $('#stl'); if (!box || !SB) return;
  var I = SB.items, cn = I.filter(function (x) { return x.st !== null; }), val = 0;
  cn.forEach(function (x) { if (x.st > 0 && x.cost) val += x.st * x.cost; });
  var k = function (t, v, c, f) { return '<div class="kpi" style="--k:' + c + ';cursor:pointer" onclick="$(\'#stf\').value=\'' + f + '\';stDraw()"><span>' + t + '</span><b>' + v + '</b></div>'; };
  $('#stk').innerHTML = k('أصناف مجرودة', cn.length, '#2E6DA4', 'cnt') + k('أوشك على النفاد', I.filter(stLow).length, '#EF6C00', 'low') + k('نفد', cn.filter(function (x) { return x.st <= 0; }).length, '#C62828', 'out') +
    k('لم تُجرد', I.length - cn.length, '#8796A5', 'none') + (SB.money ? '<div class="kpi" style="--k:#2E7D32"><span>قيمة المخزون (تكلفة)</span><b>' + fmtL(val) + '</b></div>' : '');
  var q = $('#stq').value, f = $('#stf').value, L = q.trim() ? sbFind(q, 500) : I.slice();
  L = L.filter(function (x) { return f === 'all' || (f === 'cnt' && x.st !== null) || (f === 'low' && stLow(x)) || (f === 'out' && x.st !== null && x.st <= 0) || (f === 'none' && x.st === null); });
  if (f === 'cnt' || f === 'low' || f === 'out') L.sort(function (a, b) { return a.st - b.st; });
  STL = L;
  box.innerHTML = L.length ? L.slice(0, 250).map(function (x, i) {
    var c = x.st === null ? '#8796A5' : x.st <= 0 ? 'var(--red)' : stLow(x) ? '#E65100' : 'var(--grn)';
    return '<div class="spi" onclick="cntPop(STL[' + i + '])"><span><b style="font-variant-numeric:normal">' + esc(x.n) + '</b> <small>' + esc(x.c) + '</small></span><b style="color:' + c + '">' + (x.st === null ? 'لم يُجرد' : ls0(x.st) + ' <small>قطعة</small>') + '</b>' +
      '<div class="m">' + (x.pp > 1 ? '<span>' + esc(x.u) + ' = ' + x.pp + '</span>' : '') + (x.mn ? '<span' + (stLow(x) ? ' class="w"' : '') + '>حد التنبيه ' + ls0(x.mn) + '</span>' : '') +
      (x.ct ? '<span>آخر جرد ' + new Date(x.ct).toLocaleDateString('en-CA') + '</span>' : '') + (SB.money && x.st > 0 && x.cost ? '<span>القيمة ' + ls0(x.st * x.cost) + '</span>' : '') + '</div></div>';
  }).join('') + (L.length > 250 ? '<div class="muted">… اكتب في البحث لتضييق القائمة</div>' : '') : '<div class="muted">' + (f === 'low' ? 'لا توجد أصناف أوشكت على النفاد (حدد «حد التنبيه» للأصناف من نافذة الجرد)' : 'لا توجد أصناف') + '</div>';
}
/* جرد متتالٍ بالكاميرا: مسح ← العدد ← مسح التالي */
function stScan() {
  posScan(function (v) {
    var hb = SBX && SBX.bc[v];
    if (hb) { cntPop(hb.x, { again: stScan }); return; }
    bcLink(v); BCL.cb = function (y) { cntPop(y, { again: stScan }); };
  });
}

/* ======================= تقارير المبيعات والأرباح (3.2) — webSalesReport ======================= */
var SREP = null, SRT = 'p';
function sdStr(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function srepRange(k) {
  var n = new Date(), y = n.getFullYear(), m = n.getMonth(), f = n, t = n;
  if (k === 'w') f = new Date(n.getTime() - 6 * 864e5);
  else if (k === 'm') f = new Date(y, m, 1);
  else if (k === 'pm') { f = new Date(y, m - 1, 1); t = new Date(y, m, 0); }
  else if (k === 'y') f = new Date(y, 0, 1);
  $('#srf').value = sdStr(f); $('#srt').value = sdStr(t);
  $$('#srpre button').forEach(function (b) { b.classList.toggle('on', b.dataset.k === k); });
  doSRep();
}
function vSRep() {
  $('#view').innerHTML = '<div class="card"><div class="chips2" id="srpre" style="margin-bottom:10px">' +
    [['d', 'اليوم'], ['w', 'آخر 7 أيام'], ['m', 'هذا الشهر'], ['pm', 'الشهر الماضي'], ['y', 'هذه السنة']].map(function (x) { return '<button data-k="' + x[0] + '" onclick="srepRange(\'' + x[0] + '\')">' + x[1] + '</button>'; }).join('') + '</div>' +
    '<div class="grid"><div class="f"><label>من</label><input type="date" id="srf"></div><div class="f"><label>إلى</label><input type="date" id="srt"></div><div class="f" style="justify-content:flex-end"><button class="btn" onclick="$$(\'#srpre button\').forEach(function(b){b.classList.remove(\'on\')});doSRep()">عرض</button></div></div></div>' +
    '<div id="srres"></div>';
  srepRange('m');
}
function doSRep() {
  var box = $('#srres'); if (!box) return;
  box.innerHTML = '<div class="muted"><span class="spin"></span>جارٍ إعداد التقرير…</div>';
  call('webSalesReport', { from: $('#srf').value, to: $('#srt').value }).then(function (r) { SREP = r; srepDraw(); })
    .catch(function (e) { box.innerHTML = '<div class="card muted">' + esc(errMsg(e)) + '</div>'; });
}
function srepDraw() {
  var r = SREP, box = $('#srres'); if (!r || !box) return;
  var T = r.tot, k = function (t, v, c, s2) { return '<div class="kpi" style="--k:' + c + '"><span>' + t + '</span><b>' + v + '</b>' + (s2 ? '<small>' + s2 + '</small>' : '') + '</div>'; };
  var h = '<div class="kpis">' + k('المبيعات', fmtL(T.s), '#8E2440', T.inv + ' فاتورة · متوسط ' + ls0(T.avg)) +
    (r.money ? k('الربح', fmtL(T.p), '#2E7D32', 'هامش ' + T.m + '%' + (T.nc ? ' · ' + T.nc + ' سطر بلا تكلفة' : '')) + k('تكلفة المباع', fmtL(T.c), '#EF6C00') : '') +
    k('القطع المباعة', ls0(T.q), '#2E6DA4') + (r.money && r.pur ? k('المشتريات في الفترة', fmtL(r.pur.syp), '#6D2E5B', '$' + fmt(r.pur.usd) + ' بسعر اليوم') : '') + '</div>';
  /* الرسم: يومي، أو شهري للفترات الطويلة */
  var D = r.days;
  if (D.length) {
    var mon = D.length > 62 || ($('#srf').value.slice(0, 7) !== $('#srt').value.slice(0, 7) && D.length > 31), G = {}, order = [];
    D.forEach(function (x) { var key = mon ? x.d.slice(0, 7) : x.d; if (!G[key]) { G[key] = { s: 0, p: 0 }; order.push(key); } G[key].s += x.s; G[key].p += x.p || 0; });
    var lab = order.map(function (key) { return mon ? MN[Number(key.slice(5, 7)) - 1] : key.slice(8); });
    var ser = [{ n: 'المبيعات (ل.س)', c: '#B23A48', fm: lsy, v: order.map(function (key) { return G[key].s; }) }];
    if (r.money) ser.push({ n: 'الربح (ل.س)', c: '#2E7D32', fm: lsy, v: order.map(function (key) { return G[key].p; }) });
    h += '<div class="card"><h2>' + (mon ? 'المبيعات شهريًا' : 'المبيعات يوميًا') + '</h2>' + chartSvg(lab, ser) + '</div>';
  }
  var tabs = (r.money ? [['p', 'الأكثر ربحًا']] : []).concat([['s', 'الأكثر مبيعًا'], ['q', 'الأكثر كمية']]).concat(r.money ? [['m', 'الأقل هامشًا']] : []).concat([['slow', 'الراكدة'], ['u', 'حسب المستخدم']]);
  if (!tabs.some(function (x) { return x[0] === SRT; })) SRT = tabs[0][0];
  h += '<div class="card"><div class="chips2" style="margin-bottom:8px">' + tabs.map(function (x) { return '<button class="' + (x[0] === SRT ? 'on' : '') + '" onclick="SRT=\'' + x[0] + '\';srepDraw()">' + x[1] + '</button>'; }).join('') + '</div>' + srepList() + '</div>';
  box.innerHTML = h;
}
/* ---------- 3.40: تحليلات أعمق (من الخادم الجديد) ---------- */
var SINS = null, SINT = '', SINQ = '';
function vSIns() {
  $('#view').innerHTML = '<div id="sinres"><div class="muted"><span class="spin"></span>جارٍ التحليل…</div></div>';
  call('webInsights', {}).then(function (r) { SINS = r; if (CUR === 'sins') sinsDraw(); })
    .catch(function (e) { var b = $('#sinres'); if (b) b.innerHTML = '<div class="card muted">' + esc(errMsg(e)) + '</div>'; });
}
function sinsDraw() {
  var r = SINS, box = $('#sinres'); if (!r || !box) return;
  var tabs = (r.money ? [['ip', 'ربح الأصناف']] : []).concat([['fc', 'توقع النفاد']]).concat(r.money ? [['cs', 'أرخص مورد']] : []).concat([['hr', 'ساعات الذروة']]);
  if (!tabs.some(function (x) { return x[0] === SINT; })) SINT = tabs[0][0];
  box.innerHTML = '<div class="card"><div class="chips2">' + tabs.map(function (x) { return '<button class="' + (x[0] === SINT ? 'on' : '') + '" onclick="SINT=\'' + x[0] + '\';sinsDraw()">' + x[1] + '</button>'; }).join('') + '</div></div><div id="sinb">' + sinsBody() + '</div>';
}
function sinsBody() {
  var r = SINS, row = function (a, b2, c) { return '<div class="phl" style="cursor:default"><span>' + a + (c ? '<small>' + c + '</small>' : '') + '</span><b>' + b2 + '</b></div>'; };
  var spark = function (v) { var mx = Math.max.apply(null, v.concat([1])); return '<svg viewBox="0 0 120 26" width="120" height="26" style="vertical-align:middle">' + v.map(function (x, i) { var hh = Math.max(0, x) / mx * 24; return '<rect x="' + (i * 10 + 1) + '" y="' + (25 - hh) + '" width="8" height="' + hh + '" rx="1.5" fill="' + (i === v.length - 1 ? '#2E7D32' : '#A5D6A7') + '"/>'; }).join('') + '</svg>'; };
  if (SINT === 'ip') {
    var lab = r.pm.map(function (x) { return MN[Number(x.m.slice(5, 7)) - 1]; });
    return '<div class="card"><h2>المبيعات والربح — آخر 12 شهرًا</h2>' + chartSvg(lab, [{ n: 'المبيعات (ل.س)', c: '#B23A48', fm: lsy, v: r.pm.map(function (x) { return x.s; }) }, { n: 'الربح (ل.س)', c: '#2E7D32', fm: lsy, v: r.pm.map(function (x) { return x.p; }) }]) + '</div>' +
      '<div class="card"><h2>الأصناف الأكثر ربحًا خلال 12 شهرًا</h2><div class="note" style="margin-top:0">الأعمدة الصغيرة: ربح الصنف في كل شهر (الأحدث يسارًا بالأخضر الغامق).</div>' +
      (r.ip.length ? r.ip.map(function (x) { return row(esc(x.n), ls0(x.p) + ' <small>ل.س</small>', spark(x.ser) + '<br>' + ls0(x.q) + ' قطعة · مبيعات ' + ls0(x.s) + ' · هامش ' + (x.s ? Math.round(x.p / x.s * 1000) / 10 : 0) + '%'); }).join('') : '<div class="muted">لا توجد بيانات</div>') + '</div>';
  }
  if (SINT === 'fc') {
    return ordSaved() + '<div class="card"><h2>توقع نفاد المخزون</h2>' + (r.fc.length ? '<div class="row" style="margin:0 0 8px"><button class="btn grn sm" onclick="ordMake()">📦 إنشاء طلبية من المحدد</button><button class="btn sec sm" onclick="$$(\'.fco\').forEach(function(c){c.checked=!c.checked})">عكس التحديد</button></div>' : '') + '<div class="note" style="margin-top:0">الرصيد الحالي ÷ متوسط البيع اليومي في آخر 30 يومًا. تظهر الأصناف المجرودة التي ستنفد خلال 45 يومًا أو نفدت.</div>' +
      (r.fc.length ? r.fc.map(function (x) {
        var c = x.days <= 0 ? 'var(--red)' : x.days <= 7 ? '#C62828' : x.days <= 14 ? '#EF6C00' : 'inherit', d = x.days <= 0 ? 'نفد' : x.days < 1 ? 'اليوم' : 'بعد ' + Math.round(x.days) + ' يوم';
        return row('<label style="display:inline-flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" class="fco" data-i="' + r.fc.indexOf(x) + '"' + (x.days <= 14 ? ' checked' : '') + ' style="width:18px;height:18px">' + thumb(x.c, x.n, 's') + esc(x.n) + '</label>', '<span style="color:' + c + '">' + d + '</span>', 'الباقي ' + ls0(x.st) + ' · يُباع ' + x.rate + ' يوميًا (' + ls0(x.q30) + ' في 30 يومًا)' + (x.pp > 1 ? ' · اطلب ≈ ' + Math.ceil(x.rate * 30 / x.pp) + ' ' + esc(x.u || 'علبة') + ' لشهر' : '') + (x.v != null ? ' · قيمة شهر ' + ls0(x.v) + ' ل.س' : ''));
      }).join('') : '<div class="muted">لا أصناف مهددة بالنفاد قريبًا 👍</div>') + '</div>';
  }
  if (SINT === 'cs') {
    var q = SINQ.trim().toLowerCase(), L = r.cs.filter(function (x) { return !q || (x.item + ' ' + (x.code || '') + ' ' + x.all.map(function (y) { return y.sup; }).join(' ')).toLowerCase().indexOf(q) > -1; });
    return '<div class="card"><h2>أرخص مورد لكل صنف</h2><div class="note" style="margin-top:0">آخر سعر شراء من كل مورد خلال 18 شهرًا (بالعملة الأساسية). مرتبة بنسبة التوفير بين الأغلى والأرخص.</div>' +
      '<input id="sinq" type="search" placeholder="ابحث عن صنف أو مورد…" autocomplete="off" value="' + esc(SINQ) + '" oninput="SINQ=this.value;clearTimeout(window.__sinT);window.__sinT=setTimeout(function(){var p=$(\'#sinq\').selectionStart;$(\'#sinb\').innerHTML=sinsBody();var i=$(\'#sinq\');i.focus();i.setSelectionRange(p,p)},200)" style="margin-bottom:8px">' +
      (L.length ? L.slice(0, 80).map(function (x) {
        return '<details class="phl" style="display:block;cursor:pointer"><summary style="display:flex;justify-content:space-between;gap:8px"><span>' + esc(x.item) + '<small>الأرخص: ' + esc(x.best.sup) + ' ' + money(x.best.p) + ' · الأغلى: ' + esc(x.worst.sup) + ' ' + money(x.worst.p) + '</small></span><b style="color:#2E7D32">' + x.sv + '%</b></summary>' +
          x.all.map(function (y) { return '<div style="display:flex;justify-content:space-between;font-size:13px;padding:3px 0"><span>' + esc(y.sup) + ' <small style="color:var(--mut)">' + esc(y.d) + '</small></span><b>' + money(y.p) + '</b></div>'; }).join('') + '</details>';
      }).join('') : '<div class="muted">لا توجد أصناف مشتراة من أكثر من مورد</div>') + '</div>';
  }
  var hrs = r.hrs, act = hrs.filter(function (x) { return x.n; }), DN = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  if (!act.length) return '<div class="card muted">لا توجد مبيعات مسجّلة بوقتها في آخر 90 يومًا.</div>';
  var h0 = Math.min.apply(null, act.map(function (x) { return x.h; })), h1 = Math.max.apply(null, act.map(function (x) { return x.h; })), H = hrs.slice(h0, h1 + 1);
  var top = act.slice().sort(function (a, b) { return b.s - a.s; })[0], wtop = r.wd.map(function (x, i) { return { i: i, s: x.s }; }).sort(function (a, b) { return b.s - a.s; })[0];
  var mx = 1; r.heat.forEach(function (a) { a.forEach(function (v) { if (v > mx) mx = v; }); });
  var heat = '<div style="overflow:auto"><table class="tb" style="font-size:11px;min-width:0"><tr><th></th>' + H.map(function (x) { return '<th style="padding:2px">' + x.h + '</th>'; }).join('') + '</tr>' +
    [6, 0, 1, 2, 3, 4, 5].map(function (w) { return '<tr><th style="padding:2px 4px;white-space:nowrap">' + DN[w] + '</th>' + H.map(function (x) { var v = r.heat[w][x.h]; return '<td title="' + v + ' فاتورة" style="padding:0;min-width:18px;height:20px;background:rgba(178,58,72,' + (v ? 0.12 + v / mx * 0.88 : 0) + ')"></td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
  return '<div class="kpis"><div class="kpi" style="--k:#8E2440"><span>ساعة الذروة</span><b>' + top.h + ':00–' + (top.h + 1) + ':00</b><small>' + ls0(top.s) + ' ل.س · ' + top.n + ' فاتورة</small></div>' +
    '<div class="kpi" style="--k:#2E6DA4"><span>أقوى يوم</span><b>' + DN[wtop.i] + '</b><small>' + ls0(wtop.s) + ' ل.س</small></div><div class="kpi" style="--k:#6D2E5B"><span>فواتير محللة</span><b>' + r.hn + '</b><small>آخر 90 يومًا</small></div></div>' +
    '<div class="card"><h2>المبيعات حسب الساعة</h2>' + chartSvg(H.map(function (x) { return String(x.h); }), [{ n: 'المبيعات (ل.س)', c: '#B23A48', fm: lsy, v: H.map(function (x) { return x.s; }) }]) + '</div>' +
    '<div class="card"><h2>خريطة الازدحام (عدد الفواتير)</h2>' + heat + '<div class="note">كلما كان اللون أغمق كان عدد الفواتير أكثر في ذلك اليوم والساعة — مفيد لتحديد أوقات الدوام والتزويد.</div></div>';
}
/* ---------- 3.45: الطلبيات — من توقع النفاد إلى رسالة للمورد ثم فاتورة شراء ---------- */
var ORD = null;
function ordList() { try { return JSON.parse(localStorage.getItem('safa_orders') || '[]') || []; } catch (e) { return []; } }
function ordKeep(L) { try { localStorage.setItem('safa_orders', JSON.stringify(L.slice(0, 40))); } catch (e) { /* */ } }
function ordUnit(x) { return x.pp > 1 ? (String(x.u || '').split(/\s+/)[0] || 'طرد') : 'حبة'; }
function ordMake() {
  var F = SINS && SINS.fc || [], L = $$('.fco').filter(function (c) { return c.checked; }).map(function (c) { return F[+c.getAttribute('data-i')]; }).filter(Boolean);
  if (!L.length) { toast('حدد صنفًا واحدًا على الأقل', 'err'); return; }
  ORD = L.map(function (x) {
    var ps = {}; (x.sups || []).forEach(function (s, i) { if (x.sp) ps[s] = x.sp[i]; });
    return { n: x.n, c: x.c, u: ordUnit(x), pp: x.pp || 1, q: Math.max(1, Math.ceil(x.rate * 30 / Math.max(1, x.pp || 1))), sup: (x.sups && x.sups[0]) || x.ls || '', sups: (x.sups && x.sups.length ? x.sups : (x.ls ? [x.ls] : [])), ps: ps, lp: x.lp, ls: x.ls };
  });
  ordPop();
}
function ordPop() {
  var old = $('#ordpop'); if (old) old.remove();
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'ordpop';
  var G = {}; ORD.forEach(function (x, i) { (G[x.sup || '—'] = G[x.sup || '—'] || []).push(i); });
  o.innerHTML = '<div class="dbox" style="max-width:640px"><div class="dhd" style="background:linear-gradient(135deg,#8E2440,#B23A48)"><button onclick="this.closest(\'.dpop\').remove()">✕</button><b>📦 طلبية جديدة</b><span style="min-width:40px"></span></div><div class="dbd">' +
    '<div class="note" style="margin-top:0">الكمية المقترحة تكفي 30 يومًا حسب سرعة البيع. الأرخص يُختار تلقائيًا، ويمكنك تغيير المورد أو الكمية.</div>' +
    Object.keys(G).map(function (s) {
      return '<div class="card" style="margin:10px 0"><div class="row" style="justify-content:space-between;align-items:center"><b>🏪 ' + esc(s) + '</b>' + (s !== '—' ? '<div class="row" style="gap:6px"><button class="btn sec sm" onclick="ordSend(' + esc(JSON.stringify(s)) + ')">واتساب</button><button class="btn grn sm" onclick="ordSave(' + esc(JSON.stringify(s)) + ')">حفظ الطلبية</button></div>' : '') + '</div>' +
        G[s].map(function (i) {
          var x = ORD[i];
          return '<div class="phl" style="cursor:default;gap:8px;align-items:center"><span style="flex:1">' + thumb(x.c, x.n, 's') + esc(x.n) + '<small>' + esc(x.c) + (x.pp > 1 ? ' · ' + esc(x.u) + ' = ' + x.pp + ' قطعة' : '') + (x.ps[x.sup] ? ' · آخر سعر عنده ' + money(x.ps[x.sup]) : '') + '</small></span>' +
            '<input type="number" min="0" value="' + x.q + '" style="width:70px" onchange="ORD[' + i + '].q=Math.max(0,+this.value||0)"><small>' + esc(x.u) + '</small>' +
            (x.sups.length > 1 ? '<select style="width:auto" onchange="ORD[' + i + '].sup=this.value;ordPop()">' + x.sups.map(function (y) { return '<option' + (y === x.sup ? ' selected' : '') + '>' + esc(y) + '</option>'; }).join('') + '</select>' : '') + '</div>';
        }).join('') + '</div>';
    }).join('') + (G['—'] ? '<div class="note">أصناف «—» لم تُشترَ من قبل؛ أضفها يدويًا لطلبية المورد المناسب.</div>' : '') + '</div></div>';
  o.onclick = function (e) { if (e.target === o) o.remove(); };
  document.body.appendChild(o);
}
function ordText(sup, lines) { return 'طلبية مكتبة الصفاء — ' + (B.today || '') + '\nالسادة ' + sup + ' المحترمين، نرجو تجهيز:\n' + lines.map(function (x, k) { return (k + 1) + '. ' + x.n + (x.c ? ' (' + x.c + ')' : '') + ': ' + x.q + ' ' + x.u; }).join('\n') + '\nوشكرًا.'; }
function ordOf(sup) { return ORD.filter(function (x) { return x.sup === sup && x.q > 0; }).map(function (x) { return { n: x.n, c: x.c, q: x.q, u: x.u, p: x.ps[sup] || '' }; }); }
function ordSend(sup, lines) { lines = lines || ordOf(sup); if (!lines.length) return; open('https://wa.me/?text=' + encodeURIComponent(ordText(sup, lines)), '_blank'); }
function ordSave(sup) {
  var lines = ordOf(sup); if (!lines.length) { toast('لا كميات', 'err'); return; }
  var L = ordList(); L.unshift({ id: Date.now(), at: B.today || '', sup: sup, lines: lines }); ordKeep(L);
  ORD = ORD.filter(function (x) { return x.sup !== sup; }); toast('✓ حُفظت طلبية ' + sup, 'ok');
  if (ORD.length) ordPop(); else { var p = $('#ordpop'); if (p) p.remove(); }
  if (CUR === 'sins') sinsDraw();
}
function ordSaved() {
  var L = ordList(); if (!L.length) return '';
  return '<div class="card"><h2>📦 الطلبيات المفتوحة (' + L.length + ')</h2>' + L.map(function (o, i) {
    return '<div class="phl" style="cursor:default"><span>' + esc(o.sup) + '<small>' + esc(o.at) + ' · ' + o.lines.length + ' صنف: ' + esc(o.lines.slice(0, 3).map(function (x) { return x.n; }).join('، ')) + (o.lines.length > 3 ? '…' : '') + '</small></span>' +
      '<span class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn sec sm" onclick="ordSend(ordList()[' + i + '].sup,ordList()[' + i + '].lines)">واتساب</button>' + (can('pur', 'a') ? '<button class="btn grn sm" onclick="ordToInv(' + i + ')">وصلت ← فاتورة</button>' : '') + '<button class="btn sec sm" onclick="ordDel(' + i + ')">✕</button></span></div>';
  }).join('') + '<div class="note">الطلبيات محفوظة على هذا الجهاز. «وصلت» يفتح فاتورة شراء معبّأة بالأصناف والكميات وآخر الأسعار، تراجعها ثم تحفظها.</div></div>';
}
function ordDel(i) { if (!confirm('حذف الطلبية؟')) return; var L = ordList(); L.splice(i, 1); ordKeep(L); sinsDraw(); }
var INVPRE = null;
function ordToInv(i) { var L = ordList(), o = L[i]; if (!o) return; INVPRE = { sup: o.sup, lines: o.lines, ord: o.id }; INVEDIT = null; go('inv'); }
function srepList() {
  var r = SREP, row = function (a, b2, c) { return '<div class="phl" style="cursor:default"><span>' + a + (c ? '<small>' + c + '</small>' : '') + '</span><b>' + b2 + '</b></div>'; };
  var it = function (x, main) { return row(esc(x.n), main, (x.c ? esc(x.c) + ' · ' : '') + ls0(x.q) + ' قطعة · ' + ls0(x.s) + ' ل.س' + (x.p != null ? ' · ربح ' + ls0(x.p) + (x.m != null ? ' (' + x.m + '%)' : '') : '') + (x.nc ? ' · ' + x.nc + ' بلا تكلفة' : '')); };
  var L;
  if (SRT === 'p') L = r.topP.map(function (x) { return it(x, ls0(x.p)); });
  else if (SRT === 's') L = r.topS.map(function (x) { return it(x, ls0(x.s)); });
  else if (SRT === 'q') L = r.topQ.map(function (x) { return it(x, ls0(x.q) + ' <small>قطعة</small>'); });
  else if (SRT === 'm') L = r.lowM.map(function (x) { return it(x, '<span style="color:' + (x.m < 10 ? 'var(--red)' : 'inherit') + '">' + x.m + '%</span>'); });
  else if (SRT === 'slow') L = r.slow.map(function (x) { return row(esc(x.n), x.v != null ? ls0(x.v) : ls0(x.st) + ' <small>قطعة</small>', esc(x.c) + ' · الباقي ' + ls0(x.st) + ' · ' + (x.last ? 'آخر بيع ' + esc(x.last) : 'لم يُبع بعد')); });
  else L = r.users.map(function (x) { return row(esc(x.u), ls0(x.s), x.n + ' فاتورة'); });
  var note = SRT === 'slow' ? '<div class="note" style="margin-top:0">أصناف مجرودة وباقٍ منها في المخزون ولم تُبع منذ 30 يومًا' + (r.money ? ' (مرتبة بقيمتها بسعر التكلفة)' : '') + '.</div>' : SRT === 'm' ? '<div class="note" style="margin-top:0">نسبة الربح من سعر البيع؛ راجع الأسعار الأقل من 10%.</div>' : '';
  return note + (L.length ? L.join('') : '<div class="muted">لا توجد بيانات في هذه الفترة</div>');
}
/* زر الرجوع: يعود خطوة للخلف (الصفحة السابقة، أو من الفاتورة المفتوحة إلى القائمة) — يستدعيه core.js */
var NAVH = [], NAVSUB = null, NAVBACK = false;
function navBack() {
  if (NAVSUB) { var s = NAVSUB; NAVSUB = null; NAVBACK = true; go(s); return true; }
  if (NAVH.length) { NAVBACK = true; go(NAVH.pop()); return true; }
  if (CUR !== 'home') { go('home'); return true; }
  return false;
}
function go(v) {
  QGEN++; /* إلغاء ردود القسم السابق (tools.js) */
  if (!canTab(v)) { var fs = firstTab(VIEW_SEC[v] || ''); toast('ليس لديك صلاحية لهذه الصفحة', 'err'); v = fs || 'home'; }
  var prevSec = VIEW_SEC[CUR] || '';
  if (v === 'home') NAVH = [];
  else if (!NAVBACK && CUR !== v) { NAVH.push(CUR); if (NAVH.length > 30) NAVH.shift(); if (window.RT && RT.navPush) RT.navPush(); }
  NAVBACK = false; NAVSUB = null;
  if (v !== 'inv') INVEDIT = null;
  CUR = v;
  var sec = VIEW_SEC[v] || '';
  document.body.setAttribute('data-sec', sec);
  syncBar();
  $('#ttl').textContent = sec === 'x' ? XTITLE[v] : sec ? SECTIONS[sec].title : 'مكتبة الصفاء';
  $('#homeBtn').classList.toggle('hide', !sec);
  var nav = $('#tabs'), tabs = (sec ? SECTIONS[sec].tabs : []).filter(function (t) { return canTab(t[0]); });
  if (tabs.length) {
    nav.classList.remove('hide');
    nav.innerHTML = tabs.map(function (t) { return '<button class="' + (t[0] === v ? 'on' : '') + '" onclick="go(\'' + t[0] + '\')">' + t[1] + '</button>'; }).join('');
    var on = $('button.on', nav); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  } else nav.classList.add('hide');
  window.scrollTo(0, 0);
  var V = { home: vHome, inv: vInv, pinv: vPInv, psearch: vPSearch, plog: vPLog, items: vItems, pprice: vPrice, jentry: vJEntry, daily: vDaily, jsearch: vJSearch, jlog: vJSearch,
    rmon: vJRep, ryear: vJRep, prep: vPRep, jrep: vJRep, supr: vSupRep, settings: vSettings, gsearch: vGSearch, pos: vPos, sinv: vSInv, stock: vStock, srep: vSRep, sins: vSIns, sprice: vSPrice };
  if (V[v]) V[v](); else { SUP.show(v); if (prevSec !== 's') SUP.quiet(); }
}

