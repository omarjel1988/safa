/* رقم إصدار التطبيق: تعديل ثانوي ← +0.1 (1.0 → 1.1)، تعديل رئيسي ← الرقم التالي (1.x → 2.0) */
window.APP_VER = '3.85';
/* 3.60: نُقل من layout.js إلى أول الصفحة ليستخدمه كل الكود (مراقب الصفحة الوحيد) */
/* مراقب واحد للصفحة: يشغّل دوال التحديث فور تغيّر محتوى الصفحة (قبل الرسم) بدل الفحص الدوري */
window.onDom = (function () {
    var fns = [], q = 0, n = 0, t0 = 0;
    /* حد أمان ضد الحلقات: 30 تشغيلًا كل 50ms (كان عدّادًا يُصفَّر بحلقة requestAnimationFrame تعمل 60 مرة في الثانية دائمًا) */
    function run() { q = 0; var now = Date.now(); if (now - t0 > 50) { t0 = now; n = 0; } if (++n > 30) return; fns.forEach(function (f) { try { f(); } catch (e) { } }); }
    new MutationObserver(function () { if (!q) { q = 1; Promise.resolve().then(run); } }).observe(document.documentElement, { childList: true, subtree: true });
    return function (f) { fns.push(f); try { f(); } catch (e) { } };
})();
/* لون منطقة الساعة والبطارية (theme-color) = لون الشريط العلوي الفعلي (يتغير حسب القسم والوضع الداكن) */
/* الأمان: هوية هذا الجهاز تُرسل مع الدخول (سجل الدخول، وخروج جهاز محدد) — نفس مفتاح «الأجهزة المتصلة» */
function secDev() {
  var k = 'rt_dev_' + APP.id, v = ''; try { v = localStorage.getItem(k) || ''; if (!v) { v = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); localStorage.setItem(k, v); } } catch (e) { /* */ }
  var u = navigator.userAgent, d = /iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? 'آيباد' : /iPhone/.test(u) ? 'آيفون' : /Android/.test(u) ? (/Mobile/.test(u) ? 'جوال أندرويد' : 'تابلت أندرويد') : /Windows/.test(u) ? 'كمبيوتر ويندوز' : /Macintosh/.test(u) ? 'ماك' : 'جهاز';
  try { var m = navigator.userAgentData && navigator.userAgentData.model; if (m) d += ' ' + m; } catch (e) { /* */ }
  return { id: v, n: d };
}
/* ===== المستخدمون والصلاحيات (الخادم يفرضها؛ الواجهة تخفي ما لا يُسمح به) =====
   B.me = { u, name, admin, money, perm: { pur|items|jour|sup|rep|set|sales: { v,a,e,d } } } من webBoot/webCheckPin */
function lastUser() { try { return localStorage.getItem('safa_user') || 'admin'; } catch (e) { return 'admin'; } }
function splitCred(c) { c = String(c || ''); var i = c.indexOf('\n'); return i < 0 ? { u: lastUser(), p: c } : { u: c.slice(0, i), p: c.slice(i + 1) }; }
function can(sec, act) { var m = window.B && B.me; if (!m) return true; if (m.admin) return true; return !!(m.perm && m.perm[sec] && m.perm[sec][act || 'v']); }
function canMoney() { var m = window.B && B.me; return !m || !!(m.admin || m.money); }
var TAB_PERM = { inv: ['pur', 'a'], pinv: ['pur', 'v'], psearch: ['pur', 'v'], plog: ['pur', 'v'], pprice: ['pur', 'v'], items: ['items', 'v'], sup: ['sup', 'v'],
  jentry: ['jour', 'a'], daily: ['jour', 'v'], jsearch: ['jour', 'v'], jlog: ['jour', 'v'],
  sentry: ['sup', 'a'], sstmt: ['sup', 'v'], ssum: ['sup', 'v', 1], slog: ['sup', 'v'], ssup: ['sup', 'v'], saudit: ['sup', 'v'],
  rmon: ['rep', 'v', 1], ryear: ['rep', 'v', 1], prep: ['rep', 'v', 1], jrep: ['rep', 'v', 1], supr: ['rep', 'v', 1] };
/* 3.85: تقارير القسم تتطلب عرض القسم نفسه أيضًا؛ secV: هل يرى المستخدم شيئًا من القسم (البطاقات واللوحة والبحث) */
var TAB_SEC = { prep: 'pur', pprice: 'pur', jrep: 'jour', rmon: 'jour', ryear: 'jour', supr: 'sup' };
function canTab(t) { var q = TAB_PERM[t]; return (!TAB_SEC[t] || can(TAB_SEC[t], 'v')) && (!q || (can(q[0], q[1]) && (!q[2] || canMoney()))); }
function secV(k) { return { p: can('pur', 'v') || can('items', 'v'), j: can('jour', 'v'), s: can('sup', 'v'), b: can('sales', 'v') }[k] || false; }
function dashOk() { return can('pur', 'v') || can('jour', 'v') || can('sup', 'v'); }
function firstTab(sec) { var t = (SECTIONS[sec] && SECTIONS[sec].tabs || []).filter(function (x) { return canTab(x[0]); })[0]; return t ? t[0] : ''; }
function applyMe() {
  var m = window.B && B.me; if (!m) return;
  document.body.classList.toggle('nomoney', !canMoney());
  try { var qs = document.querySelector('header [onclick*="uiQuickSearch"]'); if (qs) qs.style.display = dashOk() ? '' : 'none'; } catch (e) { /* 3.85 */ }
  try { if (m.name && localStorage.getItem('rt_uname') !== m.name) { localStorage.setItem('rt_uname', m.name); window.dispatchEvent(new Event('rt-uname')); } } catch (e) { /* */ }
}
function syncBar() {
  var hd = document.querySelector('header'), m = document.querySelector('meta[name=theme-color]');
  if (!hd || !m) return;
  var c = getComputedStyle(hd).backgroundColor;
  if (c && c !== 'rgba(0, 0, 0, 0)' && m.content !== c) m.content = c;
}
var B = null;                       // بيانات التشغيل من الملف
var CUR = 'home';
var SECTIONS = {
  p: { title: 'فواتير الشراء', tabs: [['inv', 'إدخال فاتورة'], ['psearch', 'بحث وتقارير'], ['plog', 'سجل المشتريات'], ['items', 'الأصناف'], ['sup', 'الموردين']] },
  j: { title: 'اليومية', tabs: [['jentry', 'إدخال اليومية'], ['daily', 'ملخص يومي'], ['jsearch', 'بحث وتقارير'], ['jlog', 'سجل اليومية']] },
  s: { title: 'قيود الموردين', tabs: [['sentry', 'إدخال قيد'], ['sstmt', 'كشف مورد'], ['ssum', 'ملخص الأرصدة'], ['slog', 'السجل'], ['ssup', 'الموردون'], ['saudit', 'سجل التعديلات']] }
};
var VIEW_SEC = { inv: 'p', psearch: 'p', plog: 'p', items: 'p', sup: 'p', jentry: 'j', daily: 'j', jsearch: 'j', jlog: 'j',
  sentry: 's', sstmt: 's', ssum: 's', slog: 's', ssup: 's', saudit: 's' };

function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function en(v) {
  return String(v == null ? '' : v).replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; })
    .replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 1776; }).replace(/٫/g, '.').replace(/٬/g, '').trim();
}
function num(v) { var n = parseFloat(en(v)); return isNaN(n) ? 0 : n; }
function fmt(n) { return Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
/* رمز العملة بجانب كل مبلغ: الدولار (العملة الأساسية) $ والليرة ل.س */
function csym(c) { c = String(c || '').trim(); var b = (window.B && B.set && B.set.base) || 'دولار'; return (!c || c === b || c === 'دولار' || /^usd$/i.test(c) || c === '$') ? '$' : c; }
/* مبالغ الليرة بلا كسور */
function fmtA(n, c) { return String(c || '').trim() === 'ل.س' ? Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 }) : fmt(n); }
function money(n, c) { return fmtA(n, c) + ' ' + csym(c); }
/* سعر الصرف للعرض: العملات الأصغر بكثير من الأساسية (مثل الليرة) تُعرض مقلوبة «1 دولار = 11,000 ل.س» */
function fmtRate(r, cur) { r = Number(r) || 0; if (r > 0 && r < 0.01) return '1 ' + esc((B.set && B.set.base) || '') + ' = ' + fmt(1 / r) + ' ' + esc(cur || ''); return fmt(r); }
var tt;
function toast(m, kind) {
  var t = $('#toast'); t.className = kind || ''; t.textContent = m; t.style.display = 'block';
  clearTimeout(tt); tt = setTimeout(function () { t.style.display = 'none'; }, 4200);
}
function errMsg(e) { return (e && e.message) ? String(e.message).replace(/^Error:\s*/, '') : String(e); }
function busy(btn, on) { if (btn) { btn.disabled = on; } }

/* ---------- التنقل ---------- */
function refreshView() {
  qClear();
  if (VIEW_SEC[CUR] === 's' || CUR === 'sup') { SUP.reload(); return; }
  reboot(function () { go(CUR); toast('تم تحديث البيانات', 'ok'); }).catch(function (e) { toast(errMsg(e), 'err'); });
}

function fillLists() {
  $('#dl-items').innerHTML = B.items.map(function (i) { return '<option value="' + esc(i.name) + '">'; }).join('');
  $('#dl-sup').innerHTML = B.suppliers.map(function (s) { return '<option value="' + esc(s) + '">'; }).join('');
  /* الحسابات الفرعية من webBoot مباشرة (دون انتظار فتح قيود الموردين) */
  applyMe();
  if (B.subs) { SUBN = B.subs; try { localStorage.setItem('safa_subs', JSON.stringify(SUBN)); } catch (e) { /* */ } }
}
function reboot(cb) { return call('webBoot').then(function (b) { B = b; fillLists(); if (cb) cb(); }); }
/* فتح سريع: core.js يعرض آخر بيانات محفوظة فورًا ثم يرسل الحديثة هنا إن اختلفت */
window.addEventListener('rt-fresh', function (e) {
  var d = e.detail || {}, t = document.activeElement, typing = t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName);
  if (d.fn === 'webBoot') { B = d.v; fillLists(); if (CUR === 'home' && !typing) vHome(); }
  else if (d.fn === 'webDash') dashGot(d.v);
});
window.addEventListener('rt-fresh-err', function (e) {
  if (/PIN_REQUIRED/.test((e.detail || {}).msg || '')) pinGate().then(function () { reboot(function () { go(CUR); }); });
});

/* ---------- الرئيسية ---------- */
var ICON = {
  p: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/></svg>',
  j: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z"/><path d="M8 8h6M8 12h6M18 20a2 2 0 0 0 2-2V6"/></svg>',
  s: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4.5a3 3 0 0 1 0 6M18 14c2 .8 3 3 3 6"/></svg>'
};
function tile(k, to, title, desc, stat) {
  if (!secV(k)) return '';
  if (!canTab(to)) { to = firstTab(k); if (!to) return ''; }
  if (!canMoney() && k !== 'p') stat = '';
  if (k === 'p' && !can('pur', 'v')) stat = '';
  return '<button class="tile ' + k + '" onclick="go(\'' + to + '\')">' + ICON[k] + '<b>' + title + '</b><small>' + desc + '</small><em' + (k === 's' ? ' id="supHome"' : '') + '>' + stat + '</em></button>';
}
/* ---------- إدخال فاتورة ---------- */




/* ---------- أدوات الجداول ---------- */
function td(v, cls) { return '<td' + (cls ? ' class="' + cls + '"' : '') + '>' + v + '</td>'; }
function tbl(heads, rows, foot) {
  return '<div class="tw"><table><tr>' + heads.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' + rows.join('') + (foot || '') + '</table></div>';
}
function pager(r, fn) {
  if (!r.off && !r.next) return '';
  return '<div class="pg"><button class="btn sec" ' + (r.off > 0 ? '' : 'disabled') + ' onclick="' + fn + '(' + Math.max(0, r.off - 100) + ')">السابق</button>' +
    '<span class="note">' + (r.off + 1) + ' – ' + (r.off + r.rows.length) + ' من ' + r.count + '</span>' +
    '<button class="btn sec" ' + (r.next ? '' : 'disabled') + ' onclick="' + fn + '(' + (r.off + 100) + ')">التالي</button></div>';
}
function runPdf(btn, kind, p) {
  /* 3.69: تُنشأ في الجهاز (كانت webPdf في جوجل تصدّر صفحات الشيت) */
  p = p || {};
  if (kind === 'purchases' && !String(p.q || '').trim()) { toast('اكتب كلمة بحث أولًا', 'err'); return; }
  pdfRun(btn, $('#pdfo'), function () {
    if (kind === 'purchases') return Promise.resolve().then(function () {
      var out = []; function step(off) { return call('webSearchPurchases', p.q, off).then(function (r) { out = out.concat(r.rows); return r.next && out.length < 5000 ? step(off + 100) : r; }); }
      return step(0).then(function (r) { return { title: 'تقرير مشتريات', sub: 'بحث: ' + p.q, info: [['عدد الأسطر', String(r.count)]], head: ['التاريخ', 'المورد', 'الفاتورة', 'الكود', 'الصنف', 'الكمية', 'السعر', 'الإجمالي'], numCols: [5, 6, 7],
        rows: out.map(function (x) { return [x.date, x.sup, x.inv, x.code, x.item, x.qty, fmt(x.price), fmt(x.total)]; }), foot: ['الإجمالي', '', '', '', '', '', '', money(r.total)], name: 'تقرير مشتريات - ' + p.q }; });
    });
    if (kind === 'daily') return call('webDaily').then(function (r) {
      var L = r.days || [], t = r.totals || {};
      return { title: 'ملخص اليومية', sub: 'كل الأيام', info: [['رصيد الصندوق', money((r.bal || {}).cash)], ['رصيد الذمم', money((r.bal || {}).due)]], head: ['التاريخ', 'ذمم', 'المدفوعات', 'المقبوضات', 'صافي اليوم', 'رصيد الصندوق'], numCols: [1, 2, 3, 4, 5],
        rows: L.map(function (d) { return [d.date, fmt(d.due), fmt(d.out), fmt(d.inn), fmt(d.net), fmt(d.cash)]; }), foot: ['المجموع', fmt(t.due), fmt(t.out), fmt(t.inn), fmt(t.net), ''], name: 'ملخص اليومية' };
    });
    var out = []; function stepJ(off) { return call('webSearchJournal', Object.assign({}, p, { off: off })).then(function (r) { out = out.concat(r.rows); return r.next && out.length < 5000 ? stepJ(off + 100) : r; }); }
    return stepJ(0).then(function (r) { var t = r.totals || {};
      return { title: 'بحث اليومية', sub: [p.q && 'بحث: ' + p.q, (p.from || p.to) && 'الفترة: ' + (p.from || '…') + ' ← ' + (p.to || '…'), p.type && p.type !== 'الكل' && p.type].filter(Boolean).join(' · ') || 'كل الحركات', info: [['عدد الحركات', String(r.count)]],
        head: ['التاريخ', 'البيان', 'المورد', 'ذمم', 'المدفوعات', 'المقبوضات'], numCols: [3, 4, 5],
        rows: out.map(function (x) { return [x.date, x.st, x.sup || '', x.due ? fmt(x.due) : '', x.out ? fmt(x.out) : '', x.inn ? fmt(x.inn) : '']; }), foot: ['المجموع', '', '', fmt(t.due), fmt(t.out), fmt(t.inn)], name: 'بحث اليومية' }; });
  });
}
function pdfBox(kind, paramsFn) {
  return '<div class="pdf"><button class="btn sec" onclick="runPdf(this,\'' + kind + '\',' + paramsFn + ')">تصدير PDF</button><div id="pdfo"></div></div>';
}
function srcName(x) { return esc(x || ''); }

/* ---------- تعديل / حذف سطر فاتورة شراء ---------- */
var PR = {}, POFFX = 0;
function regPRows(rows) { PR = {}; rows.forEach(function (r) { PR[r.row] = r; }); }
function refreshP() { reboot(function () { if (CUR === 'psearch') doPFind(POFFX); else if (CUR === 'plog') doPLog(POFFX); }); }

/* ---------- تعديل / حذف حركة يومية ---------- */
var JR = {}, JOFF = 0;
function regRows(rows) { JR = {}; rows.forEach(function (r) { JR[r.row] = r; }); }
function refreshJ() {
  if (CUR === 'daily') vDaily(); else if (CUR === 'jsearch') doJSearch(JOFF); else if (CUR === 'jlog') doJLog(JOFF);
}

/* ---------- بحث المشتريات (نفس أعمدة صفحة البحث) ---------- */
function doPSearch(off) {
  var q = $('#pq').value; POFFX = off || 0;
  $('#pres').innerHTML = '<div class="muted">جارٍ البحث…</div>';
  call('webSearchPurchases', q, off || 0).then(function (r) {
    var h = '<div class="stats"><div class="stat hi"><span>إجمالي النتائج</span><b>' + money(r.total) + '</b></div><div class="stat"><span>عدد الأسطر</span><b>' + r.count + '</b></div></div>';
    regPRows(r.rows);
    if (!r.rows.length) { $('#pres').innerHTML = h + '<div class="muted">لا توجد نتائج</div>'; return; }
    h += tbl(['المورد', 'رقم الفاتورة', 'التاريخ', 'كود الصنف', 'الصنف', 'سعر الشراء', 'الكمية', 'الإجمالي', 'تعديل'],
      r.rows.map(function (x) {
        return '<tr>' + td(esc(x.sup)) + td(esc(x.inv)) + td(esc(x.date)) + td(esc(x.code)) + td(esc(x.item), 'l') + td(money(x.price)) + td(esc(x.qty)) + td(money(x.total)) + editPBtn(x) + '</tr>';
      }), '<tr class="tot"><td colspan="7">الإجمالي (' + r.count + ' سطر)</td>' + td(money(r.total)) + '<td></td></tr>');
    h += pager(r, 'doPSearch') + pdfBox('purchases', '{q:$(\'#pq\').value}');
    $('#pres').innerHTML = h;
  }).catch(function (e) { $('#pres').innerHTML = ''; toast(errMsg(e), 'err'); });
}

/* ---------- سجل المشتريات (كل الأعمدة) ---------- */
function doPLog(off) {
  POFFX = off || 0;
  $('#lres').innerHTML = '<div class="muted">جارٍ التحميل…</div>';
  call('webPLog', { q: $('#lq').value, from: $('#lf').value, to: $('#lt').value, off: off || 0 }).then(function (r) {
    var h = '<div class="stats"><div class="stat hi"><span>إجمالي المعروض</span><b>' + money(r.total) + '</b></div><div class="stat"><span>عدد الأسطر</span><b>' + r.count + '</b></div></div>';
    regPRows(r.rows);
    if (!r.rows.length) { $('#lres').innerHTML = h + '<div class="muted">لا توجد سجلات</div>'; return; }
    h += tbl(['المورد', 'رقم الفاتورة', 'التاريخ', 'كود الصنف', 'الصنف', 'سعر الشراء', 'الكمية', 'الإجمالي', 'المصدر', 'وقت الإدخال', 'تعديل'],
      r.rows.map(function (x) {
        return '<tr>' + td(esc(x.sup)) + td(esc(x.inv)) + td(esc(x.date)) + td(esc(x.code)) + td(esc(x.item), 'l') + td(money(x.price)) + td(esc(x.qty)) + td(money(x.total)) + td(srcName(x.src)) + td(esc(x.time)) + editPBtn(x) + '</tr>';
      }), '<tr class="tot"><td colspan="7">الإجمالي (' + r.count + ' سطر)</td>' + td(money(r.total)) + '<td colspan="3"></td></tr>');
    $('#lres').innerHTML = h + pager(r, 'doPLog');
  }).catch(function (e) { $('#lres').innerHTML = ''; toast(errMsg(e), 'err'); });
}

/* ---------- الأصناف: كل أعمدة الصفحة + إضافة صنف ---------- */
function vItems() {
  $('#view').innerHTML =
    '<div class="row" style="margin-bottom:12px">' + (can('items', 'a') ? '<button class="btn grn" onclick="itemPop()">＋ إضافة صنف</button>' : '') +
    (can('items', 'e') ? '<button class="btn sec" id="afill" onclick="fillCodes()">ترقيم الأصناف التي بلا كود</button><button class="btn sec" id="aicat" onclick="aiCat()">🤖 تصنيف الأصناف تلقائيًا</button><button class="btn sec" onclick="mergePop()">🔗 دمج صنفين متكررين</button>' : '') + (can('items', 'a') ? '<button class="btn sec" onclick="listImportPop()">📥 استيراد قائمة أسعار مورد</button>' : '') + '</div>' +
    '<div class="card"><div class="itf"><div class="f"><label class="vsl">المورد</label><select id="itsup" onchange="try{localStorage.setItem(\'safa_items_sup\',this.value)}catch(e){}renderItems()">' + supOpts(itSupSaved(), 'كل الموردين') + '</select></div>' +
    '<div class="f"><label>التصنيف</label><select id="itcat" onchange="renderItems()"><option value="">كل التصنيفات</option></select></div>' +
    '<div class="f"><label>بحث في الأصناف</label><input id="iq" autocomplete="off" oninput="renderItems()"></div></div></div><div id="itl"><div class="muted">جارٍ التحميل…</div></div>';
  try { var q0 = localStorage.getItem('safa_items_q'); if (q0) { $('#iq').value = q0; localStorage.removeItem('safa_items_q'); } } catch (e) { /* */ }
  loadItems();
}
function itSupSaved() { var v = ''; try { v = localStorage.getItem('safa_items_sup') || ''; } catch (e) { /* */ } return (B.suppliers || []).indexOf(v) > -1 ? v : ''; }
function loadItems() {
  call('webListItems').then(function (a) {
    window.ITEMS = a;
    /* قائمة التصنيفات الموجودة (مع العدد) */
    var cs = $('#itcat'), cv = cs ? cs.value : '', m = {}; (a || []).forEach(function (i) { var c = String(i.cat || '').trim() || '—'; m[c] = (m[c] || 0) + 1; });
    if (cs) cs.innerHTML = '<option value="">كل التصنيفات</option>' + Object.keys(m).sort(function (x, y) { return x.localeCompare(y, 'ar'); }).map(function (c) { return '<option value="' + esc(c) + '"' + (c === cv ? ' selected' : '') + '>' + esc(c === '—' ? 'بلا تصنيف' : c) + ' (' + m[c] + ')</option>'; }).join('');
    renderItems();
  }).catch(function (e) { toast(errMsg(e), 'err'); });
}
function renderItems() {
  var q = $('#iq').value.trim().toLowerCase();
  var sp = $('#itsup') ? $('#itsup').value : '';
  var a = (window.ITEMS || []).filter(function (i) { return (!$('#itcat') || !$('#itcat').value || ($('#itcat').value === '—' ? !String(i.cat || '').trim() : String(i.cat || '').trim() === $('#itcat').value)) && (!sp || i.sup === sp || (i.sups || []).indexOf(sp) > -1) && (!q || (i.name + ' ' + i.code + ' ' + i.cat + ' ' + i.notes).toLowerCase().indexOf(q) > -1); });
  if (!a.length) { $('#itl').innerHTML = '<div class="muted">لا توجد أصناف</div>'; return; }
  /* السعر بعملة آخر شراء (مثل ل.س لكشوف 2025)، وأسعار العملة الأخرى في سطر منفصل (alt) */
  function pr(v, c) { return (v === '' || v == null) ? '' : fmt(v) + ' <small>' + esc(csym(c)) + '</small>'; }
  function alt(i) { return (i.alt || []).map(function (x) { var c = x.cur || (B.set && B.set.base) || ''; return '💱 بالـ' + esc(c) + ': آخر ' + money(x.last, c) + ' · أقل ' + money(x.min, c) + ' · أعلى ' + money(x.max, c) + ' · متوسط ' + money(x.avg, c) + ' (' + x.n + ' مرة، ' + esc(x.date) + ' — ' + esc(x.sup) + ')'; }); }
  $('#itl').innerHTML = '<div class="itbl">' + tbl(['كود الصنف', 'اسم الصنف', 'الوحدة', 'التصنيف', 'ملاحظات', 'آخر سعر شراء', 'أقل سعر', 'أعلى سعر', 'متوسط السعر', 'مرات الشراء', 'تاريخ آخر شراء', 'آخر مورد'],
    a.map(function (i) {
      return '<tr>' + td(esc(i.code)) + td(thumb(i.code, i.name) + esc(i.name) + icLink(i.code, i.name) + itEdLink(i.name) + spLink(i.name), 'l') + td(esc(i.unit)) + td(esc(i.cat)) + td(esc(i.notes), 'l') + td(pr(i.last, i.cur) + (i.lp ? ' <span class="uchip">قائمة</span>' : '') + alt(i).map(function (x) { return '<div class="note" style="margin:2px 0 0;white-space:normal">' + x + '</div>'; }).join('')) + td(pr(i.min, i.cur)) + td(pr(i.max, i.cur)) + td(pr(i.avg, i.cur)) + td(i.n == null ? '' : i.n) + td(i.lp ? '-' : esc(i.date)) + td(esc(i.sup)) + '</tr>';
    })) + '</div><div class="icards">' + a.map(function (i) {
      function pc(l, v) { return '<div><small>' + l + '</small><span>' + (pr(v, i.cur) || '—') + '</span></div>'; }
      var m = [];
      if (i.unit) m.push('📦 ' + esc(i.unit));
      if (i.cat) m.push('🏷️ ' + esc(i.cat));
      if (i.n != null && i.n !== '') m.push('🛒 ' + i.n + ' مرة');
      if (i.sup) m.push('🏪 ' + esc(i.sup));
      if (i.lp) m.push('📅 -'); else if (i.date) m.push('📅 ' + esc(i.date));
      return '<div class="icard"><div class="ih">' + thumb(i.code, i.name, 'l') + '<b>' + esc(i.name) + icLink(i.code, i.name) + itEdLink(i.name) + spLink(i.name) + '</b><span class="ic">' + esc(i.code) + '</span></div>' +
        '<div class="ip">' + pc(i.lp ? 'سعر القائمة' : 'آخر سعر', i.last) + pc('أقل', i.min) + pc('أعلى', i.max) + pc('متوسط', i.avg) + '</div>' +
        (m.length ? '<div class="im">' + m.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>' : '') +
        alt(i).map(function (x) { return '<div class="in">' + x + '</div>'; }).join('') +
        (i.notes ? '<div class="in">📝 ' + esc(i.notes) + '</div>' : '') + '</div>';
    }).join('') + '</div><div class="note">' + a.length + ' صنف</div>';
}
/* إضافة صنف في نافذة منبثقة (بنمط .dpop) */
/* ===== تصنيف الأصناف تلقائيًا بالذكاء الاصطناعي (الخادم webAiCategorize على دفعات) ثم مراجعة وحفظ ===== */
function aiCat() {
  var b = $('#aicat'), got = [], lab = '🤖 تصنيف الأصناف تلقائيًا', C0 = [];
  busy(b, true);
  call('webAiCategorize', { list: true }).then(function (r) {
    var todo = r.todo || [], cats = C0 = r.cats || [], rules = String(r.rules || '').replace('{CATS}', cats.join('، ')), N = 100, parts = [];
    if (!todo.length) { busy(b, false); toast('كل الأصناف مصنّفة', 'ok'); return; }
    for (var k = 0; k < todo.length; k += N) parts.push(todo.slice(k, k + N));
    var done = 0, run = function (part) {
      return aiGen(rules + part.map(function (x) { return x.code + ' | ' + x.name; }).join('\n'), true).then(function (j) {
        var m = {}; (Array.isArray(j) ? j : (j.items || [])).forEach(function (x) { if (x && x.code) m[String(x.code).trim()] = String(x.cat || '').trim(); });
        part.forEach(function (x) { var c = m[x.code]; got.push({ code: x.code, name: x.name, cat: cats.indexOf(c) > -1 ? c : 'أخرى' }); });
        done += part.length; b.textContent = '🤖 صُنِّف ' + done + ' من ' + todo.length + '…';
      });
    };
    /* دفعتان في الوقت نفسه */
    var q = parts.slice(), worker = function () { var p = q.shift(); return p ? run(p).then(worker) : Promise.resolve(); };
    return Promise.all([worker(), worker()]).then(function () {
      busy(b, false); b.textContent = lab;
      var ord = {}; todo.forEach(function (x, i) { ord[x.code] = i; }); got.sort(function (a, z) { return ord[a.code] - ord[z.code]; });
      aiCatPop(got, cats);
    });
  }).catch(function (e) { busy(b, false); b.textContent = lab; if (got.length) toast('تعذّر إكمال التصنيف (' + errMsg(e) + ')، وعُرض ما صُنِّف', 'err'); else toast(errMsg(e), 'err'); if (got.length) aiCatPop(got, C0); });
}
function aiCatPop(L, cats) {
  var old = $('#cpop'); if (old) old.remove();
  var cnt = {}; L.forEach(function (x) { cnt[x.cat] = (cnt[x.cat] || 0) + 1; });
  var opts = function (v) { return cats.map(function (c) { return '<option' + (c === v ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join(''); };
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'cpop';
  o.innerHTML = '<div class="dbox" style="max-width:760px"><div class="dhd" style="background:linear-gradient(135deg,var(--c,#1F4E79),#2E6DA4)"><button onclick="$(\'#cpop\').remove()">✕</button><b>🤖 التصنيفات المقترحة (' + L.length + ')</b><span style="min-width:40px"></span></div>' +
    '<div class="dbd"><div class="note">راجع التصنيفات وعدّل ما تريد من القائمة بجانب كل صنف، ثم اضغط «حفظ التصنيفات».</div><div class="chips2" style="margin:6px 0 10px">' +
    Object.keys(cnt).sort(function (a, z) { return cnt[z] - cnt[a]; }).map(function (c) { return '<button type="button" onclick="aiCatJump(this.textContent)">' + esc(c) + ' (' + cnt[c] + ')</button>'; }).join('') + '</div>' +
    '<div class="cpl">' +
    L.map(function (x, i) { return '<div class="cpr" data-c="' + esc(x.cat) + '"><div class="cpn">' + esc(x.name) + '<small>' + esc(x.code) + '</small></div><select data-i="' + i + '">' + opts(x.cat) + '</select></div>'; }).join('') +
    '</div><div class="row" style="margin-top:12px"><button class="btn grn" id="csave">حفظ التصنيفات</button><button class="btn sec" onclick="$(\'#cpop\').remove()">إلغاء</button></div></div></div>';
  document.body.appendChild(o);
  o.addEventListener('click', function (e) { if (e.target === o) o.remove(); });
  $('#csave').onclick = function () {
    var b = this, ap = [].map.call(o.querySelectorAll('select[data-i]'), function (s) { return { code: L[+s.getAttribute('data-i')].code, cat: s.value }; });
    busy(b, true);
    call('webAiCategorize', { apply: ap }).then(function (r) { busy(b, false); o.remove(); toast('حُفظت تصنيفات ' + (r.n || ap.length) + ' صنفًا', 'ok'); loadItems(); })
      .catch(function (e) { busy(b, false); toast(errMsg(e), 'err'); });
  };
}
function aiCatJump(t) { var c = String(t).replace(/ \(\d+\)$/, ''), r = $('#cpop .cpr[data-c="' + c.replace(/"/g, '') + '"]'); if (r) r.scrollIntoView({ block: 'center' }); }
/* ===== الملخص الشهري المكتوب (الخادم webAiMonth: أرقام الشهر + نص من Gemini) ===== */
function aiMonth() {
  var b = $('#aimb'), y = RYEAR || new Date().getFullYear(), m = +$('#aimm').value;
  busy(b, true); $('#aimt').innerHTML = '<div class="muted">🤖 يكتب الملخص… (قد يستغرق دقيقة)</div>';
  call('webAiMonth', { y: y, m: m }).then(function (r) { return r.text ? r.text : aiGen(r.prompt, false); }).then(function (t) {
    busy(b, false); AIMT = String(t || '').replace(/\*\*/g, '');
    $('#aimt').innerHTML = '<div class="aimx">' + esc(AIMT) + '</div><div class="row noprint" style="margin-top:10px"><button class="btn sec sm" onclick="aiMonthCopy()">نسخ</button><button class="btn sec sm" onclick="window.open(\'https://wa.me/?text=\'+encodeURIComponent(AIMT))">واتساب</button></div>';
  }).catch(function (e) { busy(b, false); $('#aimt').innerHTML = ''; toast(errMsg(e), 'err'); });
}
var AIMT = '';
function aiMonthCopy() { try { navigator.clipboard.writeText(AIMT).then(function () { toast('نُسخ الملخص', 'ok'); }); } catch (e) { toast('تعذّر النسخ', 'err'); } }
/* دمج صنفين (3.9): كل مشتريات ومبيعات وجرد وباركودات «المكرر» تنتقل إلى «الأساسي» ثم يُحذف المكرر — webItemMerge */
function mergePop(keepName) {
  var L = (window.ITEMS && ITEMS.length ? ITEMS : B.items || []), o = document.createElement('div'); o.className = 'dpop'; o.id = 'mgpop';
  var opt = L.map(function (i) { return '<option value="' + esc(i.name) + '">' + esc(i.code || '') + '</option>'; }).join('');
  o.innerHTML = '<div class="dbox" style="max-width:600px"><div class="dhd" style="background:linear-gradient(135deg,var(--c,#1F4E79),#2E6DA4)"><button onclick="this.closest(\'.dpop\').remove()">✕</button><b>🔗 دمج صنفين متكررين</b><span style="min-width:40px"></span></div><div class="dbd">' +
    '<datalist id="mgl">' + opt + '</datalist><div class="grid"><div class="f wide"><label>الصنف الأساسي (يبقى باسمه)</label><input id="mgk" list="mgl" autocomplete="off" value="' + esc(keepName || '') + '" oninput="mergeInfo()"></div>' +
    '<div class="f wide"><label>الصنف المكرر (يُدمج ثم يُحذف)</label><input id="mgd" list="mgl" autocomplete="off" oninput="mergeInfo()"></div></div><div id="mgi" class="note"></div>' +
    '<div class="row" style="margin-top:10px"><button class="btn warn" onclick="mergeDo(this)">دمج</button><button class="btn sec" onclick="this.closest(\'.dpop\').remove()">إلغاء</button></div>' +
    '<div class="note">تنتقل كل فواتير الشراء والمبيعات والجرد والباركودات من المكرر إلى الأساسي، ثم يُحذف المكرر. لا يمكن التراجع إلا من النسخة الاحتياطية.</div></div></div>';
  o.onclick = function (e) { if (e.target === o) o.remove(); };
  document.body.appendChild(o);
}
function mergeFind(v) { v = String(v || '').trim(); var L = (window.ITEMS && ITEMS.length ? ITEMS : B.items || []); return L.filter(function (i) { return i.name === v; })[0]; }
function mergeInfo() {
  var k = mergeFind($('#mgk').value), d = mergeFind($('#mgd').value), f = function (i) { return i ? esc(i.code || '—') + (i.n != null ? ' · ' + i.n + ' مرة شراء' : '') + (i.last != null && i.last !== '' ? ' · آخر سعر ' + fmt(i.last) : '') : '<span style="color:var(--red)">غير موجود</span>'; };
  $('#mgi').innerHTML = 'الأساسي: ' + ($('#mgk').value ? f(k) : '—') + '<br>المكرر: ' + ($('#mgd').value ? f(d) : '—');
}
function mergeDo(b) {
  var k = mergeFind($('#mgk').value), d = mergeFind($('#mgd').value);
  if (!k || !d) { toast('اختر الصنفين من القائمة', 'err'); return; }
  if (k.name === d.name) { toast('اختر صنفين مختلفين', 'err'); return; }
  if (!confirm('دمج «' + d.name + '» في «' + k.name + '»؟\nسيُحذف «' + d.name + '» وتنتقل كل سجلاته.')) return;
  busy(b, true);
  call('webItemMerge', { keep: { c: k.code, n: k.name }, drop: { c: d.code, n: d.name } }).then(function (r) {
    if (r && r.ok === false) { busy(b, false); toast(r.msg, 'err'); return; }
    var p = $('#mgpop'); if (p) p.remove(); toast('✓ دُمج الصنفان (' + (r.n || 0) + ' سجل)', 'ok');
    RT.kdel && RT.kdel('pos_sb'); SB = null; if (CUR === 'items') loadItems(); if (CUR === 'sprice') vSPrice();
  }, function (e) { busy(b, false); toast(errMsg(e), 'err'); });
}
/* ===== قائمة أسعار المورد (3.10) ===== */
function lpCurOpts(v) { var b = (B.set && B.set.base) || 'دولار'; return '<option value="">' + esc(b) + '</option>' + ((B.set && B.set.curs) || []).map(function (c) { return '<option' + (c.code === v ? ' selected' : '') + '>' + esc(c.code) + '</option>'; }).join(''); }
var LPI = null;
function listImportPop() {
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'lppop'; LPI = { rows: [] };
  o.innerHTML = '<div class="dbox" style="max-width:820px"><div class="dhd" style="background:linear-gradient(135deg,var(--c,#1F4E79),#2E6DA4)"><button onclick="this.closest(\'.dpop\').remove()">✕</button><b>📥 استيراد قائمة أسعار مورد</b><span style="min-width:40px"></span></div><div class="dbd">' +
    '<div class="grid"><div class="f"><label>المورد</label><select id="lpsup">' + supOpts('', '— اختر —') + '</select></div><div class="f"><label>عملة الأسعار</label><select id="lpcur">' + lpCurOpts('') + '</select></div></div>' +
    '<div class="row" style="margin-top:10px"><button class="btn" onclick="$(\'#lpfile\').click()">📄 ملف (Excel، PDF، صورة)</button><input type="file" id="lpfile" accept=".xlsx,.xls,.csv,application/pdf,image/*" style="display:none" onchange="lpRead(this.files[0])"></div>' +
    '<div class="f" style="margin-top:10px"><label>أو الصق القائمة هنا <small>(من Excel أو واتساب: الكود، الاسم، الوحدة، السعر)</small></label><textarea id="lptxt" rows="4" style="width:100%"></textarea></div>' +
    '<div class="row"><button class="btn sec" onclick="lpRead(null)">قراءة النص</button></div><div id="lpst" class="note"></div><div id="lppv"></div></div></div>';
  o.onclick = function (e) { if (e.target === o) o.remove(); };
  document.body.appendChild(o);
}
var LP_PROMPT = 'هذه قائمة أصناف وأسعار من مورد مكتبة وقرطاسية (Excel أو PDF أو صورة أو نص). استخرج كل صنف بدقة كما هو مكتوب دون ترجمة: الكود (كود المورد إن وُجد)، الاسم الكامل، الوحدة (طرد، علبة، دزينة، قطعة… إن وُجدت)، وسعر الشراء رقمًا فقط. تجاهل العناوين والمجاميع. أعد JSON فقط: {"items":[{"code":"","name":"","unit":"","price":0}]}';
function lpRead(f) {
  var st = $('#lpst'), txt = $('#lptxt').value.trim();
  if (!f && !txt) { toast('اختر ملفًا أو الصق القائمة', 'err'); return; }
  st.innerHTML = '<span class="spin"></span> جارٍ قراءة القائمة…';
  (f ? stPart(f) : Promise.resolve({ text: txt })).then(function (part) {
    return aiGen(part.text != null ? LP_PROMPT + '\n\nالقائمة:\n' + part.text : [part, { text: LP_PROMPT }], true);
  }).then(function (j) {
    var a = (j && (j.items || j)) || []; if (!Array.isArray(a)) a = [];
    var byN = {}, byC = {}; (window.ITEMS && ITEMS.length ? ITEMS : B.items || []).forEach(function (x) { byN[aiNorm(x.name)] = x; if (x.code) byC[String(x.code).toLowerCase()] = x; });
    LPI.rows = a.map(function (r) { var name = String(r.name || '').trim(), code = String(r.code || '').trim(), ex = (code && byC[code.toLowerCase()]) || byN[aiNorm(name)];
      return { on: !!name, code: code, name: name, unit: String(r.unit || '').trim(), price: stNum(r.price), ex: ex ? ex.name : '' }; }).filter(function (r) { return r.name; });
    st.innerHTML = LPI.rows.length ? 'وُجد ' + LPI.rows.length + ' صنف — راجعها وعدّل ما يلزم ثم احفظ.' : '<b class="neg">لم أجد أصنافًا في القائمة</b>';
    lpDraw();
  }).catch(function (e) { st.innerHTML = '<b class="neg">' + esc(errMsg(e)) + '</b>'; });
}
function lpDraw() {
  var nNew = LPI.rows.filter(function (r) { return r.on && !r.ex; }).length, nUp = LPI.rows.filter(function (r) { return r.on && r.ex; }).length;
  $('#lppv').innerHTML = LPI.rows.length ? '<div class="lpt">' + LPI.rows.map(function (r, i) {
    return '<div class="lpr' + (r.on ? '' : ' off') + '"><input type="checkbox"' + (r.on ? ' checked' : '') + ' onchange="LPI.rows[' + i + '].on=this.checked;lpDraw()">' +
      '<input value="' + esc(r.code) + '" placeholder="الكود" onchange="LPI.rows[' + i + '].code=this.value.trim()"><input value="' + esc(r.name) + '" onchange="LPI.rows[' + i + '].name=this.value.trim()">' +
      '<input value="' + esc(r.unit) + '" placeholder="الوحدة" onchange="LPI.rows[' + i + '].unit=this.value.trim()"><input inputmode="decimal" value="' + (r.price || '') + '" placeholder="السعر" onchange="LPI.rows[' + i + '].price=num(this.value)">' +
      '<small>' + (r.ex ? '🔄 موجود: يُحدَّث سعره' + (r.ex !== r.name ? ' («' + esc(r.ex) + '»)' : '') : '➕ جديد') + '</small></div>'; }).join('') + '</div>' +
    '<div class="row" style="margin-top:12px"><button class="btn grn" onclick="lpSave(this)">حفظ: ' + nNew + ' جديد · ' + nUp + ' تحديث سعر</button></div>' : '';
}
function lpSave(b) {
  var sup = $('#lpsup').value; if (!sup) { toast('اختر المورد', 'err'); return; }
  var rows = LPI.rows.filter(function (r) { return r.on && r.name; }); if (!rows.length) { toast('لا توجد أصناف محددة', 'err'); return; }
  busy(b, true);
  call('webItemsImport', { sup: sup, cur: $('#lpcur').value, rows: rows.map(function (r) { return { code: r.code, name: r.ex || r.name, unit: r.unit, price: r.price }; }) }).then(function (r) {
    if (r && r.ok === false) { busy(b, false); toast(r.msg, 'err'); return; }
    var p = $('#lppop'); if (p) p.remove();
    toast('✓ أُضيف ' + r.added + ' صنف وحُدّث سعر ' + r.updated + (r.notes && r.notes.length ? ' — ' + r.notes.length + ' كود مكرر رُقّم تلقائيًا' : ''), 'ok');
    reboot(function () { if (CUR === 'items') vItems(); });
  }, function (e) { busy(b, false); toast(errMsg(e), 'err'); });
}
document.head.insertAdjacentHTML('beforeend', '<style>.lpt{max-height:50vh;overflow:auto;border:1px solid var(--bd);border-radius:12px;margin-top:10px}.lpr{display:grid;grid-template-columns:28px 110px minmax(0,1fr) 90px 90px;gap:6px;align-items:center;padding:6px 8px;border-top:1px solid var(--bd)}.lpr:first-child{border-top:0}.lpr input:not([type]){min-height:36px;padding:4px 8px}.lpr input[type=checkbox]{width:20px;height:20px;min-height:0}.lpr small{grid-column:2/-1;color:var(--mut);font-size:12px}.lpr.off{opacity:.45}@media(max-width:600px){.lpr{grid-template-columns:28px 1fr 1fr}.lpr input:nth-child(3){grid-column:2/-1}}</style>');
/* 3.43: صورة مصغّرة للصنف (إن وُجدت) — الضغط يكبّرها */
function thumb(c, n, cls) { var u = window.IMG && IMG.url(c, n); return u ? '<img class="ithumb ' + (cls || '') + '" loading="lazy" alt="" src="' + u + '" onclick="event.stopPropagation();IMG.zoom(this.src)" onerror="this.remove()">' : ''; }
window.addEventListener('rt-imgs', function () { try { if (CUR === 'items' && window.ITEMS) renderItems(); if (CUR === 'sprice' && SB) spDraw(); } catch (e) { /* */ } });
/* قسم الصورة في نافذة تعديل الصنف */
var IMGX = null;
function itemImgBox(x) {
  IMGX = x; var u = IMG.url(x.code, x.name);
  if (!can('items', 'e')) return u ? '<div class="iimg" id="iimg"><img class="pv" src="' + u + '" onclick="IMG.zoom(this.src)"></div>' : '';
  return '<div class="iimg" id="iimg">' + (u ? '<img class="pv" src="' + u + '" onclick="IMG.zoom(this.src)">' : '<div class="pv">📷</div>') +
    '<div style="flex:1"><b>صورة الصنف</b><div class="note" style="margin:2px 0 8px">تظهر في الأصناف والبيع وقائمة الأسعار للزبائن.</div><div class="row" style="gap:6px">' +
    '<label class="btn sm">📷 تصوير<input type="file" accept="image/*" capture="environment" hidden onchange="itemImgSet(this)"></label>' +
    '<label class="btn sec sm">🖼️ من المعرض<input type="file" accept="image/*" hidden onchange="itemImgSet(this)"></label>' +
    (u ? '<button class="btn sec sm" onclick="itemImgDel(this)">حذف الصورة</button>' : '') + '</div></div></div>';
}
function itemImgSet(inp) {
  var f = inp.files && inp.files[0], x = IMGX; if (!f || !x) return;
  var bx = $('#iimg'); if (bx) bx.style.opacity = '.55';
  toast('جارٍ رفع الصورة…');
  IMG.put(x.code, x.name, f).then(function () { toast('✓ حُفظت الصورة', 'ok'); var b = $('#iimg'); if (b) b.outerHTML = itemImgBox(x); }, function (e) { var b = $('#iimg'); if (b) b.style.opacity = ''; toast(errMsg(e), 'err'); });
}
function itemImgDel(btn) {
  var x = IMGX; if (!x || !confirm('حذف صورة الصنف؟')) return; busy(btn, true);
  IMG.del(x.code, x.name).then(function () { toast('حُذفت الصورة', 'ok'); var b = $('#iimg'); if (b) b.outerHTML = itemImgBox(x); }, function (e) { busy(btn, false); toast(errMsg(e), 'err'); });
}
/* تعديل خصائص الصنف (3.11) — webItemEdit */
function itEdLink(name) { return can('items', 'e') ? ' <button class="btn sec sm" style="padding:0 8px;min-height:26px;font-size:12px" title="تعديل الصنف" onclick="event.stopPropagation();itemEditPop(' + esc(JSON.stringify(String(name))) + ')">✏️</button>' : ''; }
var IED = null;
function itemEditPop(name) {
  var x = IED = (window.ITEMS || []).filter(function (i) { return i.name === name; })[0]; if (!x) return;
  var L = x.list || {}, o = document.createElement('div'); o.className = 'dpop'; o.id = 'iepop';
  o.innerHTML = '<div class="dbox" style="max-width:600px"><div class="dhd" style="background:linear-gradient(135deg,var(--c,#1F4E79),#2E6DA4)"><button onclick="this.closest(\'.dpop\').remove()">✕</button><b>✏️ تعديل الصنف</b><span style="min-width:40px"></span></div><div class="dbd">' + (window.IMG ? itemImgBox(x) : '') + '<div class="grid">' +
    '<div class="f wide"><label>اسم الصنف</label><input id="ien" value="' + esc(x.name) + '"></div>' +
    '<div class="f"><label>الكود</label><input id="iec" value="' + esc(x.code) + '"></div><div class="f"><label>الوحدة</label><input id="ieu" value="' + esc(x.unit) + '"></div>' +
    '<div class="f"><label>التصنيف</label><input id="ieg" value="' + esc(x.cat) + '"></div><div class="f wide"><label>ملاحظات</label><input id="ieo" value="' + esc(x.notes) + '"></div>' +
    '<div class="f"><label>مورد القائمة</label><select id="ies">' + supOpts(L.sup || '', '— بدون —') + '</select></div>' +
    '<div class="f"><label>سعر الشراء (القائمة)</label><input id="iep" inputmode="decimal" value="' + (L.price ? esc(L.price) : '') + '"></div>' +
    '<div class="f"><label>العملة</label><select id="iecu">' + lpCurOpts(L.cur || '') + '</select></div></div>' +
    (x.n ? '<div class="note">لهذا الصنف ' + x.n + ' فاتورة شراء، وأسعارها (آخر سعر وأقل وأعلى) تُعدَّل من الفاتورة نفسها. سعر القائمة هنا يُحفظ للمرجع فقط.</div>' : '<div class="note">سعر القائمة يظهر في الأصناف حتى أول فاتورة شراء، ويُستخدم تكلفةً للبيع. امسح السعر والمورد لإزالته.</div>') +
    '<div class="note">تغيير الاسم أو الكود يُطبَّق على كل فواتير الشراء والمبيعات والجرد.</div><br>' +
    '<div class="row"><button class="btn grn" onclick="itemEditSave(this)">حفظ</button><button class="btn sec" onclick="this.closest(\'.dpop\').remove()">إلغاء</button>' +
    (can('items', 'd') ? '<button class="btn warn" style="margin-inline-start:auto" onclick="itemDelete(this)">🗑 حذف الصنف</button>' : '') + '</div></div></div>';
  o.onclick = function (e) { if (e.target === o) o.remove(); };
  document.body.appendChild(o);
}
/* 3.82: حذف صنف لا سجلات له — الخادم يرفض برسالة إن كان له شراء أو بيع أو جرد */
function itemDelete(b) {
  var x = IED; if (!x) return;
  if (x.n) { toast('لا يمكن حذف «' + x.name + '» لأن له ' + x.n + ' فاتورة شراء. إن كان مكررًا استخدم «دمج صنفين متكررين».', 'err'); return; }
  if (!confirm('حذف الصنف «' + x.name + '» نهائيًا؟\nيُحذف معه جرده إن وُجد.')) return;
  busy(b, true);
  call('webItemDelete', { c: x.code, n: x.name }).then(function (r) {
    if (r && r.ok === false) { busy(b, false); toast(r.msg, 'err'); return; }
    if (window.IMG && IMG.del) { try { IMG.del(x.code, x.name).then(null, function () {}); } catch (e) { /* */ } }
    var p = $('#iepop'); if (p) p.remove(); toast('✓ حُذف الصنف «' + x.name + '»' + (r && r.cn ? ' مع ' + r.cn + ' جرد' : ''), 'ok');
    RT.kdel && RT.kdel('pos_sb'); SB = null; reboot(function () { if (CUR === 'items') vItems(); });
  }, function (e) { busy(b, false); toast(errMsg(e), 'err'); });
}
function itemEditSave(b) {
  var x = IED, pr = $('#iep').value.trim(), sp = $('#ies').value;
  if (pr && !sp) { toast('اختر مورد القائمة للسعر', 'err'); return; }
  busy(b, true);
  call('webItemEdit', { c: x.code, n: x.name, name: $('#ien').value, code: $('#iec').value, unit: $('#ieu').value, cat: $('#ieg').value, notes: $('#ieo').value, sup: sp, price: pr, cur: $('#iecu').value }).then(function (r) {
    if (r && r.ok === false) { busy(b, false); toast(r.msg, 'err'); return; }
    var p = $('#iepop'); if (p) p.remove(); toast('✓ حُفظ الصنف' + (r.n ? ' (' + r.n + ' سجل تحدّث)' : ''), 'ok');
    SB = null; reboot(function () { if (CUR === 'items') vItems(); });
  }, function (e) { busy(b, false); toast(errMsg(e), 'err'); });
}
function itemPop() {
  itemClose();
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'ipop';
  o.innerHTML = '<div class="dbox" style="max-width:560px"><div class="dhd" style="background:linear-gradient(135deg,var(--c,#1F4E79),#2E6DA4)"><button onclick="itemClose()">✕</button><b>إضافة صنف</b><span style="min-width:40px"></span></div>' +
    '<div class="dbd"><div class="grid">' +
    '<div class="f wide"><label>اسم الصنف</label><input id="an" autocomplete="off"></div>' +
    '<div class="f"><label>كود الصنف <small>(اختياري)</small></label><input id="ac" autocomplete="off" placeholder="تلقائي"></div>' +
    '<div class="f"><label>الوحدة</label><input id="au" autocomplete="off"></div>' +
    '<div class="f"><label>التصنيف</label><input id="ag" autocomplete="off"></div>' +
    '<div class="f wide"><label>ملاحظات</label><input id="ano" autocomplete="off"></div>' +
    '<div class="f"><label>المورد <small>(اختياري)</small></label><select id="asup">' + supOpts('', '— بدون —') + '</select></div>' +
    '<div class="f"><label>سعر الشراء <small>(من قائمة المورد)</small></label><input id="apr" inputmode="decimal" autocomplete="off"></div>' +
    '<div class="f"><label>العملة</label><select id="acur">' + lpCurOpts('') + '</select></div></div><br>' +
    '<div class="row"><button class="btn grn" id="aadd" onclick="addItem()">حفظ الصنف</button><button class="btn sec" onclick="itemClose()">إلغاء</button></div>' +
    '<div class="note">اترك الكود فارغًا لينشأ تلقائيًا (P0001…)، أو اكتب كود المورد. سعر الشراء هنا من قائمة المورد: يظهر في الأصناف حتى أول فاتورة شراء ويُستخدم تكلفةً للبيع، ولا يغيّر المخزون ولا حساب المورد.</div></div></div>';
  o.onclick = function (e) { if (e.target === o) itemClose(); };
  document.body.appendChild(o); document.body.style.overflow = 'hidden';
  document.addEventListener('keydown', itemKey);
  setTimeout(function () { var n = $('#an'); if (n) n.focus(); }, 50);
}
function itemClose() { var p = $('#ipop'); if (p) p.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', itemKey); }
function itemKey(e) { if (e.key === 'Escape') itemClose(); }
function addItem() {
  var b = $('#aadd'); busy(b, true);
  if ($('#apr').value.trim() && !$('#asup').value) { busy(b, false); toast('اختر المورد لسعر الشراء', 'err'); return; }
  call('webAddItem', { name: $('#an').value, code: $('#ac').value, unit: $('#au').value, cat: $('#ag').value, notes: $('#ano').value, sup: $('#asup').value, price: $('#apr').value, cur: $('#acur').value }).then(function (r) {
    busy(b, false);
    if (!r.ok) { toast(r.msg, 'err'); return; }
    toast(r.msg, 'ok');
    itemClose();
    reboot(function () { if (CUR === 'items') vItems(); });
  }).catch(function (e) { busy(b, false); toast(errMsg(e), 'err'); });
}
function fillCodes() {
  var b = $('#afill'); busy(b, true);
  call('webFillCodes', {}).then(function (r) {
    busy(b, false); toast(r.msg, 'ok'); reboot(function () { loadItems(); });
  }).catch(function (e) { busy(b, false); toast(errMsg(e), 'err'); });
}

/* ---------- الموردون ---------- */
function vSup() {
  $('#view').innerHTML =
    '<div class="row" style="margin-bottom:12px"><button class="btn grn" onclick="supAddPop()">＋ إضافة مورد</button></div>' +
    '<div class="note" style="margin:0 2px 10px">قائمة الموردين مشتركة مع قسم قيود الموردين: أي مورد تضيفه هنا يظهر هناك والعكس.</div><div id="sl"></div>';
  loadSup();
}
function loadSup() {
  call('webListSuppliers').then(function (a) {
    $('#sl').innerHTML = a.length ? tbl(['اسم المورد', 'الجوال', 'الرقم الضريبي', 'ملاحظات'], a.map(function (s) {
      return '<tr>' + td(esc(s.name), 'l') + td(esc(s.phone)) + td(esc(s.tax)) + td(esc(s.notes), 'l') + '</tr>';
    })) : '<div class="muted">لا يوجد موردون بعد</div>';
  }).catch(function (e) { toast(errMsg(e), 'err'); });
}
/* إضافة مورد (فواتير الشراء) في نافذة منبثقة */
function supAddPop() {
  itemClose();
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'ipop';
  o.innerHTML = '<div class="dbox" style="max-width:560px"><div class="dhd" style="background:linear-gradient(135deg,var(--c,#1F4E79),#2E6DA4)"><button onclick="itemClose()">✕</button><b>إضافة مورد</b><span style="min-width:40px"></span></div>' +
    '<div class="dbd"><div class="grid"><div class="f wide"><label>اسم المورد</label><input id="sn"></div>' +
    '<div class="f"><label>الجوال</label><input id="sp" inputmode="tel"></div><div class="f"><label>الرقم الضريبي</label><input id="st" inputmode="numeric"></div>' +
    '<div class="f wide"><label>ملاحظات</label><input id="so"></div></div><br>' +
    '<div class="row"><button class="btn grn" id="sadd" onclick="addSup()">حفظ المورد</button><button class="btn sec" onclick="itemClose()">إلغاء</button></div></div></div>';
  o.onclick = function (e) { if (e.target === o) itemClose(); };
  document.body.appendChild(o); document.body.style.overflow = 'hidden';
  document.addEventListener('keydown', itemKey);
  setTimeout(function () { var n = $('#sn'); if (n) n.focus(); }, 50);
}
function addSup() {
  var b = $('#sadd'); busy(b, true);
  call('webAddSupplier', { name: $('#sn').value, phone: $('#sp').value, tax: $('#st').value, notes: $('#so').value }).then(function (r) {
    busy(b, false);
    if (!r.ok) { toast(r.msg, 'err'); return; }
    toast(r.msg, 'ok'); itemClose(); reboot(function () { if ($('#sl')) vSup(); });
  }).catch(function (e) { busy(b, false); toast(errMsg(e), 'err'); });
}

/* ---------- إدخال اليومية ---------- */
function jDue(d) { var v = num($('.d', d).value); return $('.ng', d).checked ? -Math.abs(v) : v; }

/* ---------- الملخص اليومي ---------- */


/* ---------- بحث اليومية: جدول بنفس أعمدة الملف مع صف الإجمالي ---------- */
function vJSearch() {
  var L = B.labels;
  $('#view').innerHTML =
    '<div class="card"><div class="grid"><div class="f wide"><label>كلمة في البيان</label><input id="jq" autocomplete="off" onkeydown="if(event.key===\'Enter\')doJSearch(0)"></div>' +
    '<div class="f"><label>من تاريخ</label><input id="jf" type="date"></div><div class="f"><label>إلى تاريخ</label><input id="jt" type="date"></div>' +
    '<div class="f"><label>النوع</label><select id="jy"><option>الكل</option><option>' + esc(L.inn) + '</option><option>' + esc(L.out) + '</option><option>' + esc(L.due) + '</option></select></div></div><br>' +
    '<button class="btn" onclick="doJSearch(0)">بحث</button></div><div id="jres"></div>';
  doJSearch(0);
}
function jParams() { return { q: $('#jq').value, from: $('#jf').value, to: $('#jt').value, type: $('#jy').value }; }
function jStats(t, count) {
  var L = B.labels;
  return '<div class="stats"><div class="stat"><span>إجمالي ' + esc(L.inn) + '</span><b>' + jm(t.linn, t.inn) + '</b></div><div class="stat"><span>إجمالي ' + esc(L.out) + '</span><b>' + jm(t.lout, t.out) + '</b></div>' +
    '<div class="stat hi"><span>صافي النقد</span><b>' + jm(t.lnet, t.net) + '</b></div><div class="stat"><span>إجمالي ' + esc(L.due) + '</span><b>' + jm(t.ldue, t.due) + '</b></div>' +
    '<div class="stat"><span>عدد الحركات</span><b>' + count + '</b></div></div>';
}

/* ---------- سجل اليومية (كل الأعمدة مع الرصيد ورصيد الذمم ووقت الإدخال) ---------- */


