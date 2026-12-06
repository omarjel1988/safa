/* ======================= سعر الصرف المتغير وحسابات الموردين بالدولار ======================= */
function curShow(sel, wrap) {
  if (!wrap) return;
  wrap.classList.toggle('hide', !wrap._force && (!sel.value || sel.value === B.set.base));
  var cur = sel.value && sel.value !== B.set.base ? sel.value : wrap._force, l = wrap.querySelector('label') || wrap.querySelector('span');
  if (l && cur === 'ل.س') l.textContent = 'سعر الدولار (ل.س)';
  var i = wrap.querySelector('input'); if (i && cur === 'ل.س') i.placeholder = 'مثلًا 15325';
}
function acurOf(name) { return (B.acur || {})[String(name || '').trim()] || ''; }
function rememberRate(cur, rate) {
  var r = num(rate); if (r > 50) r = 1 / r;
  if (!cur || !(r > 0) || !B.set) return;
  B.set.curs.forEach(function (c) { if (c.code === cur && c.rate !== r) { c.rate = r; c.at = Date.now(); } });
}
function forceRate(wrap, inp, sel, ac, note) {
  if (!wrap) return;
  wrap._force = ac;
  var l = wrap.querySelector('label'), cur = sel.value !== B.set.base ? sel.value : '';
  if (l) l.textContent = ac ? 'سعر ' + ac + ' اليوم' : 'سعر الصرف';
  if (ac && !inp.value) inp.value = curDefRate(ac);
  curShow(sel, wrap);
  if (wrap._fx) wrap._fx();
  if (note) note.innerHTML = ac ? 'حساب هذا المورد بالـ <b>' + esc(ac) + '</b>: سعر ' + esc(ac) + ' اليوم مطلوب ليُحوَّل المبلغ إلى رصيده' + (cur && cur !== ac ? '. <b class="neg">اختر ' + esc(ac) + ' أو ' + esc(B.set.base) + ' كعملة.</b>' : '.') : '';
}

/* فاتورة الشراء: مورد بحساب دولاري */
function invAccInit() {
    var E = INVEDIT && INVEDIT.data;
    $('#ipaynote').insertAdjacentHTML('afterend', '<div class="note" id="iacc"></div>');
    var upd = function () { forceRate($('#iratew'), $('#irate'), $('#icur'), acurOf($('#isup').value), $('#iacc')); calcInv(); };
    $('#isup').addEventListener('input', upd); $('#isup').addEventListener('change', upd); $('#icur').addEventListener('change', upd);
    upd();
    if (E && !E.cur && E.arate) $('#irate').value = rateShow(E.arate);
}

/* اليومية: دفعة لمورد بحساب دولاري */
function jAccInit() {
    /* اليومية بالليرة السورية: العملة الافتراضية لإدخال القيد ل.س (يمكن تغييرها لقيد بالدولار) */
    var jc = $('#jcur');
    if (jc && jc.value === B.set.base && $$('option', jc).some(function (o) { return o.value === 'ل.س'; })) { jc.value = 'ل.س'; jc.dispatchEvent(new Event('change')); }
    $('#jlines').insertAdjacentHTML('beforebegin', '<div class="note" id="jacc" style="margin:-4px 0 10px"></div>');
    var upd = function () {
      var ac = '';
      $$('.sp', $('#jlines')).forEach(function (i) { if (!ac) ac = acurOf(i.value); });
      forceRate($('#jratew'), $('#jrate'), $('#jcur'), ac, $('#jacc'));
    };
    $('#jlines').addEventListener('input', upd); $('#jlines').addEventListener('change', upd); $('#jcur').addEventListener('change', upd);
    upd();
}
function jRememberRate() {
    var c = $('#jcur').value, ac = '';
    $$('.sp', $('#jlines')).forEach(function (i) { if (!ac) ac = acurOf(i.value); });
    rememberRate(c !== B.set.base ? c : ac, $('#jrate').value);
}
function jEditAcc(row) {
    var x = JR[row], sp = $('#esp');
    if (!sp || !$('#jedit')) return;
    $('#erate').closest('.f').insertAdjacentHTML('afterend', '<div class="f wide note" id="eacc" style="margin:0"></div>');
    var upd = function () { forceRate($('#eratew'), $('#erate'), $('#ecur'), acurOf(sp.value), $('#eacc')); };
    sp.addEventListener('input', upd); sp.addEventListener('change', upd); $('#ecur').addEventListener('change', upd);
    if (x && !x.cur && x.rate && acurOf(x.sup)) $('#erate').value = rateShow(x.rate);
    upd();
}

/* الرئيسية: سعر الصرف اليوم مع تحديث سريع */
function homeRates() {
    var cs = ((B.set && B.set.curs) || []).filter(function (c) { return !(c.rate > 0 && c.rate < 0.01); });
    if (!cs.length) return;
    $('#kpis').insertAdjacentHTML('beforebegin', '<div class="card" style="padding:10px 14px">' + cs.map(function (c, i) {
      return '<div class="row" style="justify-content:space-between;gap:10px">' +
        '<div><span class="note" style="margin:0">سعر ' + esc(c.code) + ' اليوم</span><div><b style="font-size:20px">' + (c.rate ? fmt(c.rate) + ' ' + esc(B.set.base) : '<span class="neg">غير محدد</span>') + '</b> ' +
        (c.at ? '<small style="color:var(--mut)">آخر تحديث ' + esc(new Date(c.at).toLocaleString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) + '</small>' : '') + '</div></div>' +
        '<form class="row" style="gap:6px" onsubmit="event.preventDefault();setRate(' + i + ')"><input id="rt' + i + '" inputmode="decimal" autocomplete="off" placeholder="السعر الجديد" style="width:150px;min-height:42px"><button class="btn sm" style="min-height:42px">تحديث</button></form></div>';
    }).join('<hr style="border:0;border-top:1px solid var(--bd);margin:8px 0">') +
      '<div class="note">السعر يتحدث تلقائيًا كلما أدخلت عملية بسعر جديد، ويظهر افتراضيًا في الإدخال التالي.</div></div>');
}
function setRate(i) {
  var c = B.set.curs[i], v = en($('#rt' + i).value);
  if (!(num(v) > 0)) { toast('أدخل سعرًا صحيحًا', 'err'); return; }
  call('webSetRate', { code: c.code, rate: v }).then(function (s) { B.set = s; DASH = null; toast('تم تحديث سعر ' + c.code, 'ok'); if (CUR === 'home') vHome(); }, function (e) { toast(errMsg(e), 'err'); });
}

/* ======================= الملخص اليومي: تفاصيل اليوم في نافذة منبثقة ======================= */
(function () {
  var st = document.createElement('style');
  st.textContent = '.dpop{position:fixed;inset:0;z-index:90;background:rgba(15,23,32,.45);display:flex;align-items:flex-end;justify-content:center;animation:dpf .15s}' +
    '.dpop .dbox{background:#fff;width:100%;max-width:820px;max-height:88vh;border-radius:18px 18px 0 0;display:flex;flex-direction:column;box-shadow:0 -10px 40px rgba(0,0,0,.25);animation:dpu .2s ease-out}' +
    '@media(min-width:700px){.dpop{align-items:center}.dpop .dbox{border-radius:18px}}' +
    '.dpop .dhd{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid var(--bd);background:linear-gradient(135deg,var(--j),var(--j2));color:#fff;border-radius:18px 18px 0 0}' +
    '.dpop .dhd b{flex:1;font-size:17px;text-align:center}.dpop .dhd button{background:rgba(255,255,255,.18);border:0;color:#fff;border-radius:10px;min-width:40px;min-height:40px;font-size:18px;cursor:pointer}' +
    '.dpop .dhd button:disabled{opacity:.35}.dpop .dbd{overflow:auto;padding:12px 14px calc(14px + env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}' +
    '.dpop .stats{margin-bottom:10px}tr.dclk{cursor:pointer}tr.dclk:active td,tr.dclk:hover td{background:#E8F3F1}' +
    '@keyframes dpf{from{opacity:0}}@keyframes dpu{from{transform:translateY(40px);opacity:.4}}' +
    '.jusd{display:block;font-size:11px;font-weight:400;opacity:.65;direction:ltr}' +
    '.dtbl{width:100%;min-width:0}.dtbl th,.dtbl td{font-size:13px;padding:7px 5px;white-space:nowrap;min-width:0}@media(max-width:720px){.dtbl th,.dtbl td{font-size:11.5px;padding:6px 3px}.dtbl td b{font-size:11.5px}}';
  document.head.appendChild(st);
})();
var DDAYS = [], DMAP = {};
function vDaily() {
  var L = B.labels;
  $('#view').innerHTML = '<div class="muted">جارٍ التحميل…</div>';
  call('webDaily').then(function (r) {
    var t = r.totals, h =
      '<div class="stats"><div class="stat hi"><span>الرصيد الحالي</span><b>' + jm(r.bal.lcash, r.bal.cash) + '</b></div><div class="stat"><span>رصيد ' + esc(L.due) + '</span><b>' + jm(r.bal.ldue, r.bal.due) + '</b></div>' +
      '<div class="stat"><span>إجمالي ' + esc(L.inn) + '</span><b>' + jm(t.linn, t.inn) + '</b></div><div class="stat"><span>إجمالي ' + esc(L.out) + '</span><b>' + jm(t.lout, t.out) + '</b></div></div>';
    DDAYS = r.days.map(function (d) { DMAP[d.date] = d; return d.date; });
    if (!r.days.length) { $('#view').innerHTML = h + '<div class="muted">لا توجد حركات بعد</div>'; return; }
    /* جدول (لا بطاقات) بالليرة؛ عمودا الذمم يظهران فقط إن وُجدت ذمم */
    var hasDue = r.days.some(function (d) { return d.due || d.dueBal; }), lv = function (l, b) { return l == null ? money(b) : fmtL(l); };
    h += '<div class="note">اضغط على أي يوم لعرض تفاصيله. المبالغ بالليرة السورية.</div><div class="tw"><table class="nocard dtbl"><tr><th>التاريخ</th>' + (hasDue ? '<th>' + esc(L.due) + '</th>' : '') + '<th>' + esc(L.out) + '</th><th>' + esc(L.inn) + '</th><th>صافي</th><th>الرصيد</th>' + (hasDue ? '<th>رصيد ' + esc(L.due) + '</th>' : '') + '</tr>' +
      r.days.map(function (d) {
        return '<tr class="dclk" onclick="dayPop(\'' + esc(d.date) + '\')"><td><b style="color:var(--j)">' + esc(d.date) + '</b></td>' + (hasDue ? '<td>' + lv(d.ldue, d.due) + '</td>' : '') + '<td>' + lv(d.lout, d.out) + '</td><td>' + lv(d.linn, d.inn) + '</td><td class="' + ((d.lnet != null ? d.lnet : d.net) < 0 ? 'neg' : '') + '">' + lv(d.lnet, d.net) + '</td><td>' + jm(d.lcash, d.cash) + '</td>' + (hasDue ? '<td>' + lv(d.ldueBal, d.dueBal) + '</td>' : '') + '</tr>';
      }).join('') + '</table></div><div class="pdf"><button class="btn sec" onclick="runPdf(this,\'daily\',{})">تصدير PDF</button><div id="pdfo"></div></div>';
    $('#view').innerHTML = h;
  }).catch(function (e) { toast(errMsg(e), 'err'); });
}
function dayClose() { var p = $('#dpop'); if (p) p.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', dayKey); }
function dayKey(e) { if (e.key === 'Escape') dayClose(); }
function dayRows(date, off, acc) {
  return call('webJLog', { q: '', from: date, to: date, type: 'الكل', off: off }).then(function (r) {
    acc = acc.concat(r.rows);
    return r.next && off < 1000 ? dayRows(date, off + r.rows.length, acc) : { rows: acc, totals: r.totals, count: r.count };
  });
}
function dayPop(date) {
  var L = B.labels, i = DDAYS.indexOf(date), p = $('#dpop');
  if (!p) {
    p = document.createElement('div'); p.id = 'dpop'; p.className = 'dpop';
    p.onclick = function (e) { if (e.target === p) dayClose(); };
    document.body.appendChild(p); document.body.style.overflow = 'hidden'; document.addEventListener('keydown', dayKey);
  }
  /* DDAYS مرتبة من الأحدث للأقدم */
  var older = DDAYS[i + 1], newer = i > 0 ? DDAYS[i - 1] : '';
  p.innerHTML = '<div class="dbox"><div class="dhd"><button title="اليوم الأحدث" ' + (newer ? 'onclick="dayPop(\'' + newer + '\')"' : 'disabled') + '>›</button>' +
    '<b>تفاصيل يوم ' + esc(date) + '</b><button title="اليوم الأقدم" ' + (older ? 'onclick="dayPop(\'' + older + '\')"' : 'disabled') + '>‹</button>' +
    '<button title="إغلاق" onclick="dayClose()">✕</button></div><div class="dbd" id="dbd">' + SPIN + '</div></div>';
  dayRows(date, 0, []).then(function (r) {
    if (!$('#dbd')) return;
    regRows(r.rows);
    var t = r.totals, pd = DMAP[older], open = pd ? pd.cash : 0, lopen = pd ? (pd.lcash || 0) : 0, run = open, lrun = lopen;
    var h = '<div class="stats"><div class="stat"><span>' + esc(L.inn) + '</span><b>' + jm(t.linn, t.inn) + '</b></div><div class="stat"><span>' + esc(L.out) + '</span><b>' + jm(t.lout, t.out) + '</b></div>' +
      '<div class="stat hi"><span>صافي النقد</span><b class="' + (t.net < 0 ? 'neg' : '') + '">' + jm(t.lnet, t.net) + '</b></div><div class="stat"><span>' + esc(L.due) + '</span><b>' + jm(t.ldue, t.due) + '</b></div>' +
      '<div class="stat"><span>رصيد اليوم السابق</span><b>' + jm(lopen, open) + '</b></div><div class="stat hi"><span>رصيد نهاية اليوم</span><b>' + jm(lopen + (t.lnet || 0), open + t.net) + '</b></div>' +
      '<div class="stat"><span>عدد الحركات</span><b>' + r.count + '</b></div></div>';
    if (!r.rows.length) { $('#dbd').innerHTML = h + '<div class="muted">لا توجد حركات في هذا اليوم</div>'; return; }
    /* جدول مضغوط (لا بطاقات): البيان | الذمم (إن وُجدت) | المدفوعات | المقبوضات | الرصيد؛ الضغط على السطر يفتح التعديل، والوقت صغير تحت البيان */
    var hd = r.rows.some(function (x) { return x.due; }), ec = hd ? '<td></td>' : '';
    var orow = '<tr style="background:#EEF3F8"><td class="l"><b>رصيد اليوم السابق</b>' + (older ? ' <small>(' + esc(older) + ')</small>' : '') + '</td>' + ec + '<td></td><td></td><td><b>' + jm(lopen, open) + '</b></td></tr>';
    h += '<div class="note">اضغط على أي سطر لتعديله.</div><div class="tw"><table class="nocard dtbl"><tr><th>البيان</th>' + (hd ? '<th>' + esc(L.due) + '</th>' : '') + '<th>' + esc(L.out) + '</th><th>' + esc(L.inn) + '</th><th>الرصيد</th></tr>' + orow +
      r.rows.map(function (x) {
        run += x.inn - x.out; lrun += (x.linn || 0) - (x.lout || 0);
        var tm = String(x.time || '').slice(11) || x.time || '', inv = x.link && x.link.indexOf('INV|') === 0;
        return '<tr class="dclk" onclick="dayClose();editJ(' + x.row + ')"><td class="l" style="white-space:normal">' + esc(x.st) + jNote(x) + (tm || inv ? '<small class="jusd">' + esc(tm) + (inv ? ' · فاتورة' : '') + '</small>' : '') + '</td>' +
          (hd ? '<td>' + jv(x, 'due') + '</td>' : '') + '<td>' + jv(x, 'out') + '</td><td>' + jv(x, 'inn') + '</td><td>' + jm(lrun, run) + '</td></tr>';
      }).join('') +
      '<tr class="tot"><td>الإجمالي</td>' + (hd ? '<td>' + jm(t.ldue, t.due) + '</td>' : '') + '<td>' + jm(t.lout, t.out) + '</td><td>' + jm(t.linn, t.inn) + '</td><td>' + jm(lopen + (t.lnet || 0), open + t.net) + '</td></tr></table></div>';
    $('#dbd').innerHTML = h;
  }).catch(function (e) { if ($('#dbd')) $('#dbd').innerHTML = '<div class="muted">' + esc(errMsg(e)) + '</div>'; });
}

/* قائمة الموردين: نفس تصميم خانة المورد في قيود الموردين */
function supOpts(v, none) {
  var list = (B.suppliers || []).slice().sort(function (a, b) { return String(a).localeCompare(String(b), 'ar'); });
  if (v && list.indexOf(v) < 0) list.unshift(v);
  var o = function (s) { return '<option value="' + esc(s) + '"' + (s === v ? ' selected' : '') + '>' + esc(s) + '</option>'; };
  var sb = list.filter(function (s) { return SUBN.indexOf(s) > -1; }), sp = list.filter(function (s) { return SUBN.indexOf(s) < 0; });
  return '<option value="">' + esc(none || 'اختر المورد…') + '</option>' + (sb.length ? '<optgroup label="الموردون">' + sp.map(o).join('') + '</optgroup><optgroup label="الحسابات الفرعية">' + sb.map(o).join('') + '</optgroup>' : sp.map(o).join(''));
}
var SUBN = (function () { try { return JSON.parse(localStorage.getItem('safa_subs') || '[]'); } catch (e) { return []; } })();

/* ======================= السرعة: ذاكرة مؤقتة للقراءة + تحميل مسبق ======================= */
/* صفحات العرض تظهر فورًا من آخر نسخة محفوظة، ثم تتحدث بهدوء من الخادم.
   أي حفظ أو تعديل أو حذف يمسح الذاكرة، فلا تظهر بيانات قديمة بعد تعديلاتك. */
var QC = {}, QTTL = 20000;
var QREAD = { webDash: 1, webDaily: 1, webInvList: 1, webSearchPurchases: 1, webPLog: 1, webListItems: 1, webPriceCompare: 1, webSearchJournal: 1,
  webJLog: 1, webJDay: 1, webReport: 1, webGetSettings: 1, webGlobalSearch: 1, webInvGet: 1, webListSuppliers: 1 };
var QQUIET = { webAutoBackup: 1, webPinState: 1, webCheckPin: 1, webPdf: 1, webInvPdf: 1, webSupPdf: 1, webBoot: 1, webSupLoad: 1,
  /* 3.17: قراءات لا تمسح الذاكرة */ webSalesToday: 1, webSalesBoot: 1, webFxRate: 1, webSaleList: 1, webSalesReport: 1, webCashExpected: 1, webCashList: 1, webAuditLog: 1, webAiState: 1, webAiCfg: 1, webVer: 1, webDevPing: 1, webMyPerms: 1 };
/* صفحات يُعاد رسمها تلقائيًا إذا وصلت بيانات أحدث (لا تحتوي نماذج إدخال) */
var QAUTO = { home: 1, daily: 1, pinv: 1, items: 1, rmon: 1, ryear: 1, prep: 1, jrep: 1, supr: 1 };
function qClear() { QC = {}; try { localStorage.removeItem('safa_qc'); } catch (e) { /* */ } }
/* 3.17: حفظ صفحات العرض على الجهاز لتظهر فورًا بعد إعادة فتح التطبيق ثم تتحدث في الخلفية (تُمسح مع أي حفظ) */
var QPERS = { webDash: 1, webDaily: 1, webInvList: 1, webListItems: 1, webJLog: 1, webReport: 1, webPriceCompare: 1 };
try { (function () { var s = JSON.parse(localStorage.getItem('safa_qc') || '{}'); Object.keys(s).forEach(function (k) { if (QPERS[k.split('|')[0]]) QC[k] = { j: s[k], t: 0 }; }); })(); } catch (e) { /* */ }
function qSave() {
  clearTimeout(qSave.t);
  qSave.t = setTimeout(function () {
    var o = {}, tot = 0;
    Object.keys(QC).forEach(function (k) { var c = QC[k]; if (c && c.j && QPERS[k.split('|')[0]] && c.j.length < 400000 && tot + c.j.length < 2000000) { o[k] = c.j; tot += c.j.length; } });
    try { localStorage.setItem('safa_qc', JSON.stringify(o)); } catch (e) { /* */ }
  }, 2000);
}
/* إذا انتقلت لقسم آخر قبل وصول الرد، لا يُكتب الرد القديم فوق القسم الجديد */
var QGEN = 0, QPF = false;
var QDROP = { webDaily: 1, webInvList: 1, webSearchPurchases: 1, webPLog: 1, webListItems: 1, webPriceCompare: 1, webSearchJournal: 1, webJLog: 1, webReport: 1, webGetSettings: 1, webGlobalSearch: 1, webJDay: 1 };
/* 3.61: طبقة الذاكرة المؤقتة هي call؛ الطلب الفعلي callNet (home.js) */
function call(fn) {
    var a = Array.prototype.slice.call(arguments, 1);
    if (!QREAD[fn]) {
      if (!QQUIET[fn]) qClear();
      return callNet.apply(null, arguments);
    }
    var k = fn + '|' + JSON.stringify(a), c = QC[k], view = CUR, now = Date.now();
    var fetch = function () {
      var p = callNet.apply(null, [fn].concat(a)).then(function (r) {
        var old = QC[k], same = old && old.j === JSON.stringify(r);
        QC[k] = { v: r, j: JSON.stringify(r), t: Date.now() }; if (QPERS[fn]) qSave();
        return { r: r, changed: old && !same };
      }, function (e) { delete QC[k]; throw e; });
      QC[k] = QC[k] || {}; QC[k].p = p;
      return p;
    };
    if (c && c.j) {
      if (now - c.t > QTTL && !c.p) {
        fetch().then(function (x) {
          QC[k] && (QC[k].p = null);
          if (x.changed && CUR === view && QAUTO[view] && !$('#dpop') && !$('#jedit') && !(document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))) {
            var y = window.scrollY; go(view); setTimeout(function () { window.scrollTo(0, y); }, 30);
          }
        }).catch(function () { /* */ });
      }
      return Promise.resolve(JSON.parse(c.j));
    }
    if (c && c.p) { var g2 = QGEN, d2 = QDROP[fn] && !QPF; return c.p.then(function (x) { return d2 && g2 !== QGEN ? new Promise(function () {}) : JSON.parse(JSON.stringify(x.r)); }); }
    var g = QGEN, drop = QDROP[fn] && !QPF;
    return fetch().then(function (x) { QC[k] && (QC[k].p = null); return drop && g !== QGEN ? new Promise(function () {}) : x.r; });
}
/* تحميل مسبق هادئ لأكثر الصفحات استخدامًا، واحدة تلو الأخرى */
function loadDay() {
  var dt = $('#jdate'); if (!dt) return;
  call('webJDay', dt.value).then(function (r) {
    if (!$('#bcash')) return;
    $('#bcash').innerHTML = jm(r.bal.lcash, r.bal.cash); $('#bdue').innerHTML = jm(r.bal.ldue, r.bal.due);
    $('#dIn').innerHTML = jm(r.linn, r.inn); $('#dOut').innerHTML = jm(r.lout, r.out); $('#dNet').innerHTML = jm(r.lnet, r.net); $('#dDue').innerHTML = jm(r.ldue, r.due);
  }).catch(function (e) { toast(errMsg(e), 'err'); });
}


/* ======================= استيراد كشف حساب مورد (PDF / صورة / Excel) — عدة فواتير + دفعات ومرتجعات ======================= */
var ST = null;
function stOpen() {
  if (!navigator.onLine) { toast('الاستيراد يحتاج اتصالًا بالإنترنت', 'err'); return; }
  stClose();
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'stpop';
  o.innerHTML = '<div class="dbox" style="max-width:900px"><div class="dhd" style="background:linear-gradient(135deg,var(--c,#1F4E79),#2E6DA4)"><button onclick="stClose()">✕</button><b>استيراد كشف حساب مورد</b><span style="min-width:40px"></span></div>' +
    '<div class="dbd" id="stbd"><div class="grid"><div class="f wide"><label>المورد</label><select id="stsup"><option value="">— يُحدَّد من الكشف، أو اختره —</option>' +
    (B.suppliers || []).slice().sort(function (a, b) { return String(a).localeCompare(String(b), 'ar'); }).map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('') + '</select></div></div>' +
    '<div class="note">ارفع كشف الحساب كما أرسله المورد: PDF أو صورة أو Excel. يقرأ التطبيق كل الفواتير وأصنافها والدفعات والمرتجعات، ثم يعرضها عليك للمراجعة قبل الحفظ.</div>' +
    '<button class="btn" style="width:100%;margin-top:10px" onclick="stPickFile()">📎 اختيار ملف الكشف</button>' +
    '<input type="file" id="stfile" accept="application/pdf,image/*,.xlsx,.xls,.csv" style="display:none" onchange="stRead(this.files[0])">' +
    '<div id="stst" class="note" style="margin-top:10px"></div><div id="stpv"></div></div></div>';
  o.onclick = function (e) { if (e.target === o && !(ST && ST.busy)) stClose(); };
  document.body.appendChild(o); document.body.style.overflow = 'hidden';
}
function stClose() { var p = $('#stpop'); if (p) p.remove(); document.body.style.overflow = ''; ST = null; }
function stPickFile() {
  call('webAiCfg').then(function (c) {
    if (!c.ok) { aiKeyBox(stPickFile); return; }
    ST = { cfg: c }; $('#stfile').value = ''; $('#stfile').click();
  }, function (e) { toast(errMsg(e), 'err'); });
}
function stXlsxLib() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  return new Promise(function (res, rej) {
    var sc = document.createElement('script'); sc.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
    sc.onload = function () { res(window.XLSX); }; sc.onerror = function () { rej(new Error('تعذّر تحميل قارئ ملفات Excel')); };
    document.head.appendChild(sc);
  });
}
/* يجهّز الملف كجزء يُرسل للقراءة: Excel/CSV نصًا، وPDF/صورة كملف */
function stPart(f) {
  if (/\.(xlsx|xls)$/i.test(f.name) || /spreadsheet|excel/.test(f.type)) {
    return f.arrayBuffer().then(function (buf) {
      return stXlsxLib().then(function (X) {
        var wb = X.read(buf, { type: 'array', cellDates: true });
        return { text: wb.SheetNames.map(function (n) { return '### ورقة: ' + n + '\n' + X.utils.sheet_to_csv(wb.Sheets[n], { blankrows: false }); }).join('\n\n') };
      });
    });
  }
  if (/\.csv$/i.test(f.name) || /csv|text\/plain/.test(f.type)) return f.text().then(function (t) { return { text: t }; });
  return aiShrink(f).then(function (g) {
    if (g.size > 18 * 1024 * 1024) throw new Error('الملف كبير جدًا (الحد 18 ميغابايت)');
    return new Promise(function (res) {
      var fr = new FileReader();
      fr.onload = function () { res({ inline_data: { mime_type: g.type || (/\.pdf$/i.test(g.name) ? 'application/pdf' : 'image/jpeg'), data: String(fr.result).split(',')[1] } }); };
      fr.readAsDataURL(g);
    });
  });
}
var ST_PROMPT = 'أنت محاسب دقيق. هذا كشف حساب من مورد (فواتير شراء ودفعات ومرتجعات)، بالعربية أو الإنجليزية، PDF أو صورة أو جدول. استخرج كل ما فيه بدقة كاملة دون إسقاط أي سطر.\n' +
  'أعد JSON فقط بهذا الشكل:\n' +
  '{"supplier":"اسم المورد","currency":"العملة كما تظهر","opening":0,"closing":0,"has_closing":false,' +
  '"invoices":[{"no":"رقم الفاتورة","date":"YYYY-MM-DD","total":0,"items":[{"name":"اسم الصنف كاملًا","code":"كود الصنف/الموديل إن وُجد","unit":"الوحدة","qty":0,"price":0}]}],' +
  '"entries":[{"date":"YYYY-MM-DD","type":"payment|return|discount|other","desc":"البيان كما في الكشف","ref":"رقم الفاتورة المرتبطة إن وُجد","amount":0,"dir":"out|in"}]}\n' +
  'القواعد:\n- supplier هو الجهة التي أصدرت الكشف وباعت البضاعة (المورد)، وليس اسم العميل المذكور في الكشف (العميل هو مكتبتنا).\n- opening الرصيد الافتتاحي/السابق المستحق للمورد في أول الكشف (0 إن لم يوجد، وسالب إن كان لنا عنده). closing الرصيد الختامي المستحق للمورد في آخر الكشف كما هو مكتوب، وhas_closing=true إن كان مذكورًا في الكشف (حتى لو كان صفرًا).\n' +
  '- كل فاتورة شراء بكل أصنافها. price سعر الوحدة الصافي بعد أي حسم على السطر أو حسم نسبة على الفاتورة كلها (طبّق النسبة على السعر). الهدية أو البونص بسعر 0. total إجمالي الفاتورة النهائي كما في الكشف.\n' +
  '- إن لم يكن للفاتورة رقم اترك no فارغًا "".\n' +
  '- entries: كل حركة ليست فاتورة شراء: دفعة/سند قبض (payment)، مرتجع (return)، حسم أو خصم مستقل (discount)، أخرى (other). amount موجب دائمًا. dir="out" إذا كانت تُنقص المستحق للمورد (دفعة، مرتجع، حسم)، و"in" إذا كانت تزيده.\n' +
  '- لا تضع سطور المجاميع أو الرصيد المتراكم كفواتير أو حركات. لا تكرر الفاتورة إن ظهرت في أكثر من مكان.\n' +
  '- الأرقام إنجليزية بلا فواصل آلاف، وحوّل الأرقام العربية. التواريخ ميلادية YYYY-MM-DD. لا تخترع بيانات غير موجودة.';
function stGemini(part) {
  var c = ST.cfg, models = c.models || [], i = 0, last = '';
  var sups = (B.suppliers || []).join('، ');
  function body(m) {
    var gc = { temperature: 0, responseMimeType: 'application/json', maxOutputTokens: 65536 };
    if (/gemini-[3-9]/.test(m)) gc.thinkingConfig = { thinkingLevel: 'low' };
    return JSON.stringify({ contents: [{ role: 'user', parts: [part, { text: ST_PROMPT + (sups ? '\n- أسماء الموردين المسجّلين عندنا: ' + sups + '. إن كان مورد الكشف أحدهم فاكتب الاسم كما هو في هذه القائمة.' : '') }] }], generationConfig: gc });
  }
  function one(t) {
    if (i >= models.length) return Promise.reject(new Error((/quota|demand|overload|unavailable|exhausted/i.test(last) ? 'خدمة القراءة مزدحمة الآن من جهة Google، حاول بعد دقيقة. ' : 'تعذّرت القراءة: ') + last));
    var m = models[i];
    return fetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': c.key }, body: body(m) })
      .then(function (r) { return r.json().then(function (j) { return { code: r.status, j: j }; }); })
      .then(function (x) {
        if (x.code === 200) {
          var txt = ((((x.j.candidates || [])[0] || {}).content || {}).parts || []).map(function (q) { return q.text || ''; }).join('');
          try { var jj = JSON.parse(txt.replace(/^```(?:json)?|```$/g, '').trim()); return Array.isArray(jj) ? jj[0] || {} : jj; } catch (e) { last = 'الرد غير مكتمل'; i++; return one(0); }
        }
        last = (x.j.error && x.j.error.message) || ('HTTP ' + x.code);
        if ((x.code === 400 && !/thinking/i.test(last)) || x.code === 401 || x.code === 403) throw new Error('تعذّرت القراءة: ' + last);
        if (x.code === 503 && t < 1) return new Promise(function (r) { setTimeout(r, 2000); }).then(function () { return one(t + 1); });
        i++; return one(0);
      });
  }
  return one(0);
}
function stNum(v) { var x = Number(String(v == null ? '' : v).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[^\d.\-]/g, '')); return isFinite(x) ? x : 0; }
function stR(x) { return Math.round(x * 1000) / 1000; }
function stRead(f) {
  if (!f || !ST) return;
  var st = $('#stst'), t0 = Date.now(); ST.busy = 1; $('#stpv').innerHTML = '';
  st.innerHTML = '<span class="spin"></span> جارٍ قراءة الكشف… <span id="stsec"></span><br><small>الكشف القصير يحتاج نصف دقيقة تقريبًا، والطويل (50 فاتورة أو أكثر) دقيقتين أو ثلاثًا. أبقِ التطبيق مفتوحًا والشاشة تعمل.</small>';
  var wl = null; try { navigator.wakeLock && navigator.wakeLock.request('screen').then(function (w) { wl = w; }, function () {}); } catch (e) { /* */ }
  var unlock = function () { try { if (wl) wl.release(); } catch (e) { /* */ } };
  var tick = setInterval(function () { var el = $('#stsec'); if (!el) return clearInterval(tick); el.textContent = Math.round((Date.now() - t0) / 1000) + ' ث'; }, 1000);
  stPart(f).then(function (part) { return stGemini(part); }).then(function (j) {
    clearInterval(tick); unlock(); if (!ST) return;
    var sup = $('#stsup').value;
    if (!sup && j.supplier) {
      var n = aiNorm(j.supplier);
      sup = (B.suppliers || []).filter(function (x) { return aiNorm(x) === n; })[0] || (B.suppliers || []).filter(function (x) { var a = aiNorm(x); return a.length > 2 && (n.indexOf(a) > -1 || a.indexOf(n) > -1); })[0] || '';
      if (sup) $('#stsup').value = sup;
    }
    ST.raw = j; ST.busy = 0;
    stBuild();
  }).catch(function (e) { clearInterval(tick); unlock(); if (ST) ST.busy = 0; st.innerHTML = '<b class="neg">' + esc(e.message || e) + '</b>'; });
}
/* يحوّل الرد إلى فواتير وقيود جاهزة، ثم يفحص الموجود في الخادم ويعرض المعاينة */
function stBuild() {
  var j = ST.raw, sup = $('#stsup').value, st = $('#stst');
  $('#stsup').onchange = stBuild;
  if (!sup) { st.innerHTML = '<b class="neg">المورد في الكشف «' + esc(j.supplier || '؟') + '» غير موجود في قائمتك — اختره من القائمة أعلاه.</b>'; return; }
  var byName = {}, byCode = {};
  (B.items || []).forEach(function (x) { byName[aiNorm(x.name)] = x; if (x.code) byCode[String(x.code).toLowerCase()] = x; });
  var seenNo = {};
  var invs = (j.invoices || []).map(function (v) {
    var no = String(v.no || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).trim(), date = /^\d{4}-\d{2}-\d{2}$/.test(v.date || '') ? v.date : '';
    if (!no) no = date || 'بلا-رقم';
    var base = no, k = 2; while (seenNo[no]) no = base + '-' + (k++); seenNo[no] = 1;
    var lines = (v.items || []).map(function (l) {
      var name = String(l.name || '').trim(), code = String(l.code || '').trim(), bc = code && byCode[code.toLowerCase()];
      var hit = byName[aiNorm(name)] || (bc && aiNorm(bc.name) === aiNorm(name) ? bc : null);
      return { name: hit ? hit.name : name, code: hit ? '' : code, unit: String(l.unit || '').trim(), qty: stNum(l.qty), price: stNum(l.price), isNew: !hit };
    }).filter(function (l) { return l.name && l.qty > 0; });
    var sum = stR(lines.reduce(function (a, l) { return a + l.price * l.qty; }, 0)), tot = stNum(v.total);
    return { no: no, date: date, lines: lines, sum: sum, total: tot, diff: tot ? stR(tot - sum) : 0, on: true };
  }).filter(function (v) { return v.lines.length; });
  var ents = [], op = stNum(j.opening);
  if (op) ents.push({ date: (invs[0] && invs[0].date) || '', desc: 'رصيد افتتاحي (حسب كشف المورد)', inc: op > 0 ? op : 0, out: op < 0 ? -op : 0, on: true });
  (j.entries || []).forEach(function (e) {
    var a = Math.abs(stNum(e.amount)); if (!a) return;
    var tp = { payment: 'دفعة', 'return': 'مرتجع', discount: 'حسم' }[e.type] || '', d = String(e.desc || '').trim();
    if (e.type === 'return' && e.ref && d.indexOf(e.ref) < 0) d = 'مرتجع لفاتورة رقم ' + e.ref + (d ? ' — ' + d : '');
    else if (tp && d.indexOf(tp) < 0) d = tp + (d ? ' — ' + d : '');
    ents.push({ date: /^\d{4}-\d{2}-\d{2}$/.test(e.date || '') ? e.date : '', desc: d || 'حركة', inc: e.dir === 'in' ? a : 0, out: e.dir === 'in' ? 0 : a, on: true });
  });
  ST.invs = invs; ST.ents = ents; ST.closing = j.has_closing || stNum(j.closing) ? stNum(j.closing) : null; ST.sup = sup;
  st.innerHTML = '<span class="spin"></span> جارٍ مقارنة الكشف بما هو مسجّل…';
  call('webStmtImport', { sup: sup, dry: true }).then(function (d) {
    if (!ST) return;
    var have = {}; (d.have || []).forEach(function (n) { have[n] = 1; });
    var ds = d.descs || [];
    invs.forEach(function (v) { v.exists = !!have[v.no]; if (v.exists) v.on = false; v.round = !!v.diff && Math.abs(v.diff) <= Math.max(1, v.total * 0.02); });
    ents.forEach(function (e) { e.exists = ds.indexOf(e.desc) > -1; if (e.exists) e.on = false; });
    ST.bal0 = d.bal || 0; st.innerHTML = ''; stView();
  }, function (e) { st.innerHTML = '<b class="neg">' + esc(errMsg(e)) + '</b>'; });
}
function stEstimate() {
  var b = ST.bal0;
  ST.invs.forEach(function (v) { if (v.on) b += v.sum + (v.round ? v.diff : 0); });
  ST.ents.forEach(function (e) { if (e.on) b += e.inc - e.out; });
  return stR(b);
}
function stMatch(est, cl) { var d = stR(est - cl); return Math.abs(d) < 0.02 ? '<b style="color:#1E8E3E">✓ مطابق</b>' : '<b class="neg">فرق ' + money(d) + '</b>'; }
function stUpd() { var est = stEstimate(); $('#stest').textContent = money(est); if ($('#stmatch') && ST.closing != null) $('#stmatch').innerHTML = stMatch(est, ST.closing); }
function stView() {
  var I = ST.invs, E = ST.ents, items = {};
  I.forEach(function (v) { v.lines.forEach(function (l) { if (l.isNew) items[aiNorm(l.name)] = 1; }); });
  var nNew = Object.keys(items).length, sumI = stR(I.reduce(function (a, v) { return a + v.sum; }, 0)), ex = I.filter(function (v) { return v.exists; }).length;
  var est = stEstimate(), cl = ST.closing;
  var h = '<div class="stsum"><div><small>الفواتير</small><b>' + I.length + '</b>' + (ex ? '<i>' + ex + ' مسجّلة مسبقًا</i>' : '') + '</div>' +
    '<div><small>الأسطر</small><b>' + I.reduce(function (a, v) { return a + v.lines.length; }, 0) + '</b>' + (nNew ? '<i>' + nNew + ' صنف جديد</i>' : '') + '</div>' +
    '<div><small>مجموع الفواتير</small><b>' + money(sumI) + '</b></div><div><small>حركات أخرى</small><b>' + E.length + '</b></div></div>' +
    '<div class="stbal">الرصيد الحالي للمورد: <b>' + money(ST.bal0) + '</b> ← بعد الاستيراد: <b id="stest">' + money(est) + '</b>' +
    (cl != null ? '<br>الرصيد الختامي في الكشف: <b>' + money(cl) + '</b> <span id="stmatch">' + stMatch(est, cl) + '</span>' : '') + '</div>';
  h += '<h4 class="sth">الفواتير</h4>' + I.map(function (v, i) {
    return '<details class="stinv' + (v.exists ? ' ex' : '') + '"><summary><input type="checkbox" ' + (v.on ? 'checked' : '') + (v.exists ? ' disabled' : '') + ' onclick="event.stopPropagation()" onchange="ST.invs[' + i + '].on=this.checked;stUpd()">' +
      '<b>' + esc(v.no) + '</b><span>' + esc(v.date || '⚠︎ بلا تاريخ') + '</span><span>' + v.lines.length + ' صنف</span><b class="stam">' + money(v.sum) + '</b>' +
      (v.exists ? '<em class="stb">مسجّلة — تُتخطى</em>' : '') +
      (v.diff ? '<em class="stb w">الكشف ' + money(v.total) + ' (فرق ' + money(v.diff) + ')</em>' : '') + '</summary>' +
      (v.diff && !v.exists ? '<label class="stround"><input type="checkbox" ' + (v.round ? 'checked' : '') + ' onchange="ST.invs[' + i + '].round=this.checked;stUpd()"> إضافة قيد «فرق تقريب» بـ ' + money(v.diff) + ' ليطابق إجمالي الكشف</label>' : '') +
      '<div class="stl">' + v.lines.map(function (l) {
        return '<div><span>' + esc(l.name) + (l.isNew ? ' <em class="stb n">جديد' + (l.code ? ' · ' + esc(l.code) : '') + '</em>' : '') + '</span><span>' + fmt(l.qty) + ' × ' + money(l.price) + '</span><b>' + money(l.price * l.qty) + '</b></div>';
      }).join('') + '</div></details>';
  }).join('');
  if (E.length) h += '<h4 class="sth">الدفعات والمرتجعات والحركات الأخرى</h4>' + E.map(function (e, i) {
    return '<label class="stent' + (e.exists ? ' ex' : '') + '"><input type="checkbox" ' + (e.on ? 'checked' : '') + (e.exists ? ' disabled' : '') + ' onchange="ST.ents[' + i + '].on=this.checked;stUpd()">' +
      '<span>' + esc(e.date || '⚠︎ بلا تاريخ') + '</span><span class="sd">' + esc(e.desc) + (e.exists ? ' <em class="stb">مسجّل</em>' : '') + '</span><b class="' + (e.out ? 'neg' : '') + '">' + (e.out ? '−' + money(e.out) : '+' + money(e.inc)) + '</b></label>';
  }).join('');
  h += '<div class="note">راجع الفواتير (اضغط على أي فاتورة لعرض أصنافها). الأصناف الجديدة تُضاف لقائمة الأصناف، والمسجّل مسبقًا لا يتكرر.</div>' +
    '<button class="btn grn" id="stgo" style="width:100%;margin-top:8px" onclick="stSave()">✅ حفظ في الصفاء</button>';
  $('#stpv').innerHTML = h;
}
function stSave() {
  var I = ST.invs.filter(function (v) { return v.on && !v.exists; });
  var bad = I.filter(function (v) { return !v.date; }).concat(ST.ents.filter(function (e) { return e.on && !e.exists && !e.date; }));
  if (bad.length) { toast('يوجد ' + bad.length + ' عنصر بلا تاريخ — ألغِ تحديده أو أعد القراءة', 'err'); return; }
  var E = ST.ents.filter(function (e) { return e.on && !e.exists; }).map(function (e) { return { date: e.date, desc: e.desc, inc: e.inc, out: e.out }; });
  I.forEach(function (v) { if (v.round && v.diff) E.push({ date: v.date, desc: 'فرق تقريب فاتورة رقم ' + v.no + ' (حسب كشف المورد)', inc: v.diff > 0 ? v.diff : 0, out: v.diff < 0 ? -v.diff : 0 }); });
  if (!I.length && !E.length) { toast('لا يوجد شيء جديد للحفظ', 'err'); return; }
  var b = $('#stgo'), st = $('#stst'), done = { inv: 0, ent: 0 }, k = 0, N = 8;
  busy(b, true); ST.busy = 1;
  function step() {
    var batch = I.slice(k, k + N), last = k + N >= I.length;
    st.innerHTML = '<span class="spin"></span> جارٍ الحفظ… ' + Math.min(k, I.length) + ' / ' + I.length + ' فاتورة';
    return call('webStmtImport', { sup: ST.sup, invoices: batch.map(function (v) { return { no: v.no, date: v.date, lines: v.lines }; }), entries: last ? E : [] }).then(function (r) {
      if (!r.ok) throw new Error(r.msg);
      done.inv += (r.saved || []).length; done.ent += r.ents || 0; done.bal = r.bal;
      if (r.errs && r.errs.length) throw new Error(r.errs.join(' | '));
      if (r.left) throw new Error('انتهى وقت الخادم قبل إكمال الدفعة — اضغط حفظ مرة أخرى لإكمال الباقي (المحفوظ لا يتكرر)');
      k += N;
      if (!last) return step();
    });
  }
  step().then(function () {
    ST.busy = 0;
    var cl = ST.closing;
    $('#stpv').innerHTML = '<div class="stbal" style="font-size:16px">✅ تم الحفظ: ' + done.inv + ' فاتورة و' + done.ent + ' قيد.<br>رصيد المورد الآن: <b>' + money(done.bal) + '</b>' +
      (cl != null ? ' — الكشف: <b>' + money(cl) + '</b> ' + stMatch(done.bal, cl) : '') + '</div><button class="btn" style="width:100%;margin-top:10px" onclick="stClose()">إغلاق</button>';
    st.innerHTML = '';
    reboot(function () { if (CUR === 'items') vItems(); });
  }).catch(function (e) {
    ST.busy = 0; busy(b, false);
    st.innerHTML = '<b class="neg">' + esc(e.message || errMsg(e)) + '</b>' + (done.inv || done.ent ? '<br>حُفظ حتى الآن: ' + done.inv + ' فاتورة و' + done.ent + ' قيد.' : '');
  });
}
/* ======================= قراءة فاتورة المورد (PDF أو صورة) وتعبئة الجدول ======================= */
var AION = null;
function aiNorm(s) { return String(s || '').toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\w؀-ۿ]+/g, ' ').trim(); }
function aiItem(name) {
  var n = aiNorm(name); if (!n) return null;
  var best = null, bs = 0, A = n.split(' ');
  for (var i = 0; i < B.items.length; i++) {
    var m = aiNorm(B.items[i].name);
    if (m === n) return B.items[i];
    var Bw = m.split(' '), inter = A.filter(function (w) { return Bw.indexOf(w) > -1; }).length, sc = inter / Math.max(A.length, Bw.length);
    if (sc > bs) { bs = sc; best = B.items[i]; }
  }
  return bs >= 0.75 ? best : null;
}
function aiCur(c) {
  c = String(c || '').toLowerCase();
  var list = (B.set && B.set.curs) || [];
  if (!c) return '';
  if (/syp|ل\.?\s?س|ليره|ليرة|s\.p/.test(c)) return B.set.base;
  var f = list.filter(function (x) { return c.indexOf(String(x.code).toLowerCase()) > -1 || String(x.code).toLowerCase().indexOf(c) > -1; })[0];
  if (f) return f.code;
  if (/usd|\$|دولار|dollar/.test(c)) { f = list.filter(function (x) { return /دولار|usd|\$/i.test(x.code); })[0]; if (f) return f.code; }
  return '';
}
function aiKeyBox(after) {
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'aikey';
  o.innerHTML = '<div class="dbox"><div class="dhd" style="background:linear-gradient(135deg,var(--p),var(--p2))"><b>تفعيل قراءة الفواتير</b><button onclick="document.getElementById(\'aikey\').remove()">✕</button></div><div class="dbd">' +
    '<p>تحتاج مرة واحدة فقط إلى مفتاح مجاني من Google:</p><ol style="line-height:2">' +
    '<li>افتح <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener"><b>aistudio.google.com/apikey</b></a> وسجّل دخولك بحساب Google.</li>' +
    '<li>اضغط <b>Create API key</b> ثم انسخ المفتاح.</li><li>الصقه هنا واضغط حفظ.</li></ol>' +
    '<div class="f"><label>مفتاح Gemini</label><input id="aikin" autocomplete="off" dir="ltr" placeholder="الصق المفتاح هنا"></div>' +
    '<div class="note">يُحفظ المفتاح في الخادم الخاص بك فقط ولا يظهر في الواجهة.</div>' +
    '<button class="btn" style="width:100%;margin-top:10px" id="aiksv">حفظ</button></div></div>';
  document.body.appendChild(o);
  $('#aiksv').onclick = function () {
    var k = $('#aikin').value.trim(); if (!k) return;
    busy($('#aiksv'), true);
    call('webSetGeminiKey', { key: k }).then(function (r) { AION = true; o.remove(); toast('تم التفعيل ✓', 'ok'); if (after) after(); },
      function (e) { busy($('#aiksv'), false); toast(errMsg(e), 'err'); });
  };
}
function aiPick() {
  if (!navigator.onLine) { toast('قراءة الفاتورة تحتاج اتصالًا بالإنترنت', 'err'); return; }
  var go2 = function () { $('#aifile').value = ''; $('#aifile').click(); };
  if (AION) return go2();
  call('webAiState').then(function (s) { AION = s.on; if (s.on) go2(); else aiKeyBox(go2); }, function (e) { toast(errMsg(e), 'err'); });
}
/* الصور من الكاميرا كبيرة جدًا: نصغّرها في الجهاز قبل الإرسال (أسرع بكثير وبنفس الدقة للقراءة) */
function aiShrink(f) {
  return new Promise(function (res) {
    if (!/^image\//.test(f.type) && !/\.(jpe?g|png|heic|heif|webp)$/i.test(f.name)) return res(f);
    var url = URL.createObjectURL(f), im = new Image();
    im.onload = function () {
      var M = 1800, w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, M / Math.max(w, h));
      var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(function (b) { res(b && b.size < f.size ? new File([b], (f.name || 'invoice').replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : f); }, 'image/jpeg', 0.82);
    };
    im.onerror = function () { URL.revokeObjectURL(url); res(f); };
    im.src = url;
  });
}
var AIRUN = 0;
function aiRead(f0) {
  if (!f0) return;
  var st = $('#aist'), run = ++AIRUN, t0 = Date.now();
  st.innerHTML = '<span class="spin"></span> جارٍ تجهيز الملف…';
  aiShrink(f0).then(function (f) {
    if (run !== AIRUN) return;
    if (f.size > 18 * 1024 * 1024) { st.innerHTML = '<b class="neg">الملف كبير جدًا (الحد 18 ميغابايت)</b>'; return; }
    if (/^image\//.test(f.type)) { try { var dt = new DataTransfer(); dt.items.add(f); $('#iphoto').files = dt.files; } catch (e) { /* */ } }
    st.innerHTML = '<span class="spin"></span> جارٍ قراءة الفاتورة… <span id="aisec"></span>';
    var tick = setInterval(function () {
      var s = Math.round((Date.now() - t0) / 1000), el = $('#aisec');
      if (run !== AIRUN || !el) { clearInterval(tick); return; }
      el.textContent = s + ' ث' + (s > 60 ? ' — أطول من المعتاد، يمكنك الانتظار أو اختيار الملف من جديد' : '');
    }, 1000);
    var fr = new FileReader();
    fr.onload = function () {
      var data = String(fr.result).split(',')[1], mime = f.type || (/\.pdf$/i.test(f.name) ? 'application/pdf' : 'image/jpeg');
      call('webInvExtract', { data: data, mime: mime }).then(function (r) {
        clearInterval(tick); if (run !== AIRUN) return;
        if (!r.ok) { st.innerHTML = '<b class="neg">' + esc(r.msg) + '</b>'; if (r.nokey) { AION = false; aiKeyBox(aiPick); } return; }
        aiFill(r, st);
      }, function (e) { clearInterval(tick); if (run === AIRUN) st.innerHTML = '<b class="neg">' + esc(errMsg(e)) + '</b>'; });
    };
    fr.readAsDataURL(f);
  });
}
function aiFill(r, st) {
  var notes = [];
  if (r.supplier) { $('#isup').value = r.supplier; $('#isup').dispatchEvent(new Event('change')); }
  else if (r.supplierRaw) notes.push('⚠︎ المورد «' + esc(r.supplierRaw) + '» غير موجود في قائمتك — اختره يدويًا أو أضفه من قسم الموردين.');
  if (r.invoice) $('#iinv').value = r.invoice;
  if (r.date) $('#idate').value = r.date;
  var cur = aiCur(r.currency);
  if (cur) { curSet($('#icur'), $('#irate'), $('#iratew'), cur === B.set.base ? '' : cur, cur === B.set.base ? '' : curDefRate(cur)); $('#icur').dispatchEvent(new Event('change')); }
  else if (r.currency) notes.push('⚠︎ العملة في الفاتورة «' + esc(r.currency) + '» — تأكد من اختيار العملة الصحيحة.');
  /* الأسطر: نستبدل الأسطر الفارغة فقط */
  $$('.line').forEach(function (d) { if (!$('.n', d).value.trim() && !$('.p', d).value.trim() && !$('.q', d).value.trim()) d.remove(); });
  var known = 0, fresh = 0;
  r.items.forEach(function (x) {
    var hit = aiItem(x.name);
    if (hit) known++; else fresh++;
    addInvLine({ name: hit ? hit.name : x.name, code: hit ? '' : '', price: x.price, qty: x.qty });
    var d = $$('.line').pop();
    if (!hit) {
      if (x.unit) $('.u', d).value = x.unit;
      $('.pa', d).innerHTML = '<span class="badge">من الفاتورة</span> ' + (x.code ? 'كود المورد: ' + esc(x.code) : '');
    } else if (aiNorm(hit.name) !== aiNorm(x.name)) $('.pa', d).innerHTML = 'في الفاتورة: «' + esc(x.name) + '»';
  });
  if (!$$('.line').length) addInvLine();
  calcInv();
  var sum = r.items.reduce(function (a, x) { return a + x.price * x.qty; }, 0);
  var h = '✅ تمت القراءة: ' + r.items.length + ' صنف (' + known + ' مطابق لأصنافك' + (fresh ? '، ' + fresh + ' جديد' : '') + ').';
  if (r.total && Math.abs(sum - r.total) > Math.max(1, r.total * 0.005)) h += '<br>⚠︎ مجموع الأسطر ' + fmt(sum) + ' يختلف عن إجمالي الفاتورة ' + fmt(r.total) +
    (r.tax ? ' (ضريبة ' + fmt(r.tax) + ')' : '') + (r.discount ? ' (خصم ' + fmt(r.discount) + ')' : '') + ' — راجع الأسطر.';
  h += '<br><b>راجع البيانات قبل الحفظ.</b>';
  if (notes.length) h += '<br>' + notes.join('<br>');
  st.innerHTML = h;
}
function invAiCard() {
    if (INVEDIT && INVEDIT.data) return;
    $('#view').insertAdjacentHTML('afterbegin', '<div class="card" style="border:2px dashed var(--p2);background:#F4F8FC"><div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap">' +
      '<div><b>📄 قراءة فاتورة المورد تلقائيًا</b><div class="note" style="margin:2px 0 0">اختر ملف PDF أو صورة للفاتورة، وتُعبّأ الأصناف والأسعار والكميات تلقائيًا.</div></div>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" type="button" onclick="aiPick()">اختيار ملف الفاتورة</button><button class="btn sec" type="button" onclick="stOpen()">📥 استيراد كشف حساب مورد</button></div></div>' +
      '<input type="file" id="aifile" accept="application/pdf,image/*" style="display:none" onchange="aiRead(this.files[0])"><div class="note" id="aist" style="margin-top:8px"></div></div>');
}

/* لوحة أرقام لكل خانات المبالغ والأرقام (وفي الآيباد: لوحة أرقام خاصة داخل التطبيق) */
(function () {
  var RX = /مبلغ|المبالغ|صادر|وارد|مقبوض|مدفوع|ذمم|سعر|كمي|رصيد|إجمالي|اجمالي|صرف|كيلو|غرام|طبق|طن|خصم|قيمة|حد/;
  var NO = /رقم الفاتورة|كود|بيان|اسم|ملاحظ|هاتف|تاريخ|كلمة|وصف|رمز|مقاس|نوع|عملة|مورد|حساب/;
  var IPAD = false; /* الآيباد: لوحة المفاتيح الأصلية بطلب المستخدم */
  var T = 0;
  function fix() {
    T = 0;
    var L = document.querySelectorAll('input:not([data-nk])');
    for (var n = 0; n < L.length; n++) {
      var i = L[n], ty = (i.getAttribute('type') || 'text').toLowerCase(), im = i.getAttribute('inputmode') || '';
      i.dataset.nk = 1;
      if (ty === 'number') im = 'decimal';
      else if (!im && (ty === 'text' || ty === 'search' || ty === 'tel') && !i.getAttribute('list')) {
        var p = i.parentElement, l = p && p.querySelector('label'), t = (l ? l.textContent : '') + ' ' + (i.placeholder || '');
        if (RX.test(t) && !NO.test(t)) im = 'decimal';
      }
      if (im !== 'decimal' && im !== 'numeric') continue;
      if (IPAD && ty !== 'password') { i.dataset.kp = im; i.setAttribute('inputmode', 'none'); if (ty === 'number') i.setAttribute('type', 'text'); }
      else i.setAttribute('inputmode', im);
    }
  }
  onDom(function () { if (!T) T = setTimeout(fix, 40); }); /* 3.60: عبر المراقب الموحّد بدل مراقب ثانٍ للصفحة كلها */
  if (!IPAD) return;

  /* ---------- لوحة الأرقام الخاصة بالآيباد ---------- */
  var st = document.createElement('style');
  st.textContent = '#kp{position:fixed;left:0;right:0;bottom:0;z-index:9998;background:#D1D5DB;padding:8px 8px calc(8px + env(safe-area-inset-bottom));display:none;direction:ltr;box-shadow:0 -6px 20px rgba(0,0,0,.18);font-family:system-ui,-apple-system,sans-serif}' +
    '#kp .g{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;max-width:560px;margin:0 auto}' +
    '#kp button{height:56px;border:0;border-radius:9px;background:#fff;font-size:26px;font-weight:500;color:#111;box-shadow:0 1px 0 rgba(0,0,0,.25);touch-action:manipulation;-webkit-user-select:none;user-select:none}' +
    '#kp button:active{background:#AEB4BD}#kp .f{background:#AEB4BD;font-size:19px}#kp .ok{background:#1F4E79;color:#fff;font-size:19px;font-weight:700}';
  document.head.appendChild(st);
  var kp = document.createElement('div'); kp.id = 'kp';
  kp.innerHTML = '<div class="g">' +
    '<button data-k="7">7</button><button data-k="8">8</button><button data-k="9">9</button><button class="f" data-k="back">⌫</button>' +
    '<button data-k="4">4</button><button data-k="5">5</button><button data-k="6">6</button><button class="f" data-k="neg">−</button>' +
    '<button data-k="1">1</button><button data-k="2">2</button><button data-k="3">3</button><button class="f" data-k="next">التالي</button>' +
    '<button data-k=".">.</button><button data-k="0">0</button><button data-k="00">00</button><button class="ok" data-k="done">تم</button></div>';
  var cur = null;
  function mount() { if (!kp.parentNode && document.body) document.body.appendChild(kp); }
  function show(i) {
    mount(); cur = i;
    kp.querySelector('[data-k="neg"]').style.visibility = i.dataset.kp === 'decimal' ? 'visible' : 'hidden';
    kp.querySelector('[data-k="."]').style.visibility = i.dataset.kp === 'decimal' ? 'visible' : 'hidden';
    kp.style.display = 'block';
    document.body.style.paddingBottom = (kp.offsetHeight + 10) + 'px';
    setTimeout(function () {
      var r = i.getBoundingClientRect(), lim = window.innerHeight - kp.offsetHeight - 20;
      if (r.bottom > lim || r.top < 60) window.scrollBy({ top: r.bottom - lim + 20, behavior: 'smooth' });
    }, 30);
  }
  function hide() { kp.style.display = 'none'; document.body.style.paddingBottom = ''; cur = null; }
  function fire(i, t) { i.dispatchEvent(new Event(t, { bubbles: true })); }
  function sel(i) { try { var s = i.selectionStart, e = i.selectionEnd; if (s !== null && s !== undefined) return [s, e]; } catch (x) { /* */ } return [i.value.length, i.value.length]; }
  function put(i, txt) {
    var v = i.value, se = sel(i), nv = v.slice(0, se[0]) + txt + v.slice(se[1]);
    if (txt === '.' && v.indexOf('.') > -1) return;
    i.value = nv;
    try { i.setSelectionRange(se[0] + txt.length, se[0] + txt.length); } catch (x) { /* */ }
    fire(i, 'input');
  }
  function next(i) {
    var L = Array.prototype.filter.call(document.querySelectorAll('input,select,textarea'), function (x) { return !x.disabled && !x.readOnly && x.offsetParent && x.type !== 'hidden' && x.type !== 'file' && x.type !== 'checkbox'; });
    var k = L.indexOf(i), n = L[k + 1];
    fire(i, 'change');
    if (n) n.focus(); else { i.blur(); hide(); }
  }
  kp.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    var b = e.target.closest('button'); if (!b || !cur) return;
    var k = b.dataset.k, i = cur;
    if (k === 'back') {
      var se = sel(i), v = i.value;
      if (se[0] === se[1] && se[0] > 0) { i.value = v.slice(0, se[0] - 1) + v.slice(se[1]); try { i.setSelectionRange(se[0] - 1, se[0] - 1); } catch (x) { /* */ } }
      else if (se[0] !== se[1]) { i.value = v.slice(0, se[0]) + v.slice(se[1]); try { i.setSelectionRange(se[0], se[0]); } catch (x) { /* */ } }
      fire(i, 'input');
    } else if (k === 'neg') { i.value = i.value.charAt(0) === '-' ? i.value.slice(1) : '-' + i.value; fire(i, 'input'); }
    else if (k === 'next') next(i);
    else if (k === 'done') { fire(i, 'change'); i.blur(); hide(); }
    else put(i, k);
  });
  document.addEventListener('focusin', function (e) {
    var i = e.target;
    if (i && i.dataset && i.dataset.kp) show(i);
    else if (cur && !kp.contains(i)) hide();
  });
  document.addEventListener('focusout', function () {
    setTimeout(function () { var a = document.activeElement; if (cur && !(a && a.dataset && a.dataset.kp)) { fire(cur, 'change'); hide(); } }, 120);
  });
})();


/* ======================= قسم موحّد: بحث وسجل المشتريات ======================= */
SECTIONS.p.tabs = SECTIONS.p.tabs.filter(function (t) { return t[0] !== 'plog'; }).map(function (t) { return t[0] === 'psearch' ? ['psearch', 'بحث وسجل المشتريات'] : t; });
QREAD.webPFind = 1; QDROP.webPFind = 1;
var PF = { q: '', sup: '', from: '', to: '' };
function pfRange(k) {
  var d = new Date(), y = d.getFullYear(), m = d.getMonth(), p2 = function (n) { return ('0' + n).slice(-2); }, iso = function (x) { return x.getFullYear() + '-' + p2(x.getMonth() + 1) + '-' + p2(x.getDate()); };
  var f = '', t = '';
  if (k === 'today') f = t = iso(d);
  else if (k === 'month') { f = iso(new Date(y, m, 1)); t = iso(new Date(y, m + 1, 0)); }
  else if (k === 'last') { f = iso(new Date(y, m - 1, 1)); t = iso(new Date(y, m, 0)); }
  else if (k === 'year') { f = y + '-01-01'; t = y + '-12-31'; }
  $('#pf-f').value = f; $('#pf-t').value = t;
  $$('.pfr').forEach(function (b) { b.classList.toggle('sec', b.dataset.k !== k); });
  doPFind(0);
}
function vPSearch() {
  $('#view').innerHTML =
    '<div class="card"><div class="grid">' +
    '<div class="f wide"><label>ابحث (صنف / كود / رقم فاتورة / مورد)</label><input id="pf-q" autocomplete="off" onkeydown="if(event.key===\'Enter\')doPFind(0)"></div>' +
    '<div class="f"><label>المورد</label><select id="pf-s" onchange="doPFind(0)">' + supOpts(PF.sup, 'كل الموردين') + '</select></div>' +
    '<div class="f"><label>من تاريخ</label><input id="pf-f" type="date" onchange="doPFind(0)"></div><div class="f"><label>إلى تاريخ</label><input id="pf-t" type="date" onchange="doPFind(0)"></div></div>' +
    '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">' +
    [['today', 'اليوم'], ['month', 'هذا الشهر'], ['last', 'الشهر الماضي'], ['year', 'هذه السنة'], ['all', 'كل الفترات']].map(function (x) { return '<button type="button" class="btn sec sm pfr" data-k="' + x[0] + '" onclick="pfRange(\'' + x[0] + '\')">' + x[1] + '</button>'; }).join('') +
    '<span style="flex:1"></span><button class="btn" onclick="doPFind(0)">بحث</button></div></div><div id="pf-res"></div>';
  $('#pf-q').value = PF.q; $('#pf-f').value = PF.from; $('#pf-t').value = PF.to;
  doPFind(0);
}
function vPLog() { go('psearch'); }
function doPFind(off) {
  PF = { q: $('#pf-q').value.trim(), sup: $('#pf-s').value, from: $('#pf-f').value, to: $('#pf-t').value };
  POFFX = off || 0;
  var res = $('#pf-res');
  res.innerHTML = '<div class="muted">جارٍ البحث…</div>';
  call('webPFind', { q: PF.q, sup: PF.sup, from: PF.from, to: PF.to, off: off || 0 }).then(function (r) {
    if (!$('#pf-res')) return;
    var h = '<div class="stats"><div class="stat hi"><span>إجمالي المشتريات</span><b>' + money(r.total) + '</b></div>' +
      '<div class="stat"><span>عدد الفواتير</span><b>' + r.invs + '</b></div><div class="stat"><span>عدد الأسطر</span><b>' + r.count + '</b></div>' +
      '<div class="stat"><span>عدد الموردين</span><b>' + r.sups + '</b></div><div class="stat"><span>مجموع الكميات</span><b>' + fmt(r.qty) + '</b></div></div>';
    regPRows(r.rows);
    if (!r.rows.length) { res.innerHTML = h + '<div class="muted">لا توجد نتائج</div>'; return; }
    h += tbl(['المورد', 'رقم الفاتورة', 'التاريخ', 'كود الصنف', 'الصنف', 'سعر الشراء', 'الكمية', 'الإجمالي', 'المصدر', 'وقت الإدخال', ''],
      r.rows.map(function (x) {
        return '<tr>' + td(esc(x.sup)) + td(esc(x.inv)) + td(esc(x.date)) + td(esc(x.code)) + td(esc(x.item), 'l') + td(money(x.price)) + td(esc(x.qty)) + td(money(x.total)) + td(srcName(x.src)) + td('<small>' + esc(x.time) + '</small>') + editPBtn(x) + '</tr>';
      }), '<tr class="tot"><td colspan="7">الإجمالي (' + r.count + ' سطر)</td>' + td(money(r.total)) + '<td colspan="3"></td></tr>');
    h += pager(r, 'doPFind') + '<div class="pdf"><button class="btn sec" onclick="pfPdf(this)">تصدير PDF بالنتائج الحالية</button><div id="pdfo"></div></div>';
    res.innerHTML = h;
  }).catch(function (e) { if ($('#pf-res')) $('#pf-res').innerHTML = ''; toast(errMsg(e), 'err'); });
}
function pfPdf(btn) {
  /* 3.69: يُنشأ في الجهاز من كل النتائج (كان webPFindPdf في جوجل) */
  pdfRun(btn, $('#pdfo'), function () {
    return pdfAll('webPFind', function (off) { return Object.assign({}, PF, { off: off }); }).then(function (a) {
      var f = [PF.q && 'بحث: ' + PF.q, PF.sup && 'المورد: ' + PF.sup, (PF.from || PF.to) && 'الفترة: ' + (PF.from || '…') + ' ← ' + (PF.to || '…')].filter(Boolean).join(' · ');
      return { title: 'تقرير المشتريات', sub: f || 'كل المشتريات', info: [['عدد الأسطر', String(a.last.count)], ['الفواتير', String(a.last.invs || '')], ['الموردون', String(a.last.sups || '')]],
        head: ['التاريخ', 'المورد', 'الفاتورة', 'الصنف', 'الكمية', 'السعر', 'الإجمالي'], numCols: [4, 5, 6],
        rows: a.rows.map(function (r) { return [r.date, r.sup, r.inv, r.item, r.qty, fmt(r.price), fmt(r.total)]; }),
        foot: ['الإجمالي', '', '', '', '', '', money(a.last.total)], name: 'تقرير المشتريات' };
    });
  });
}
/* التحميل المسبق: الصفحة الموحّدة بدل القديمتين */
function qPrefetch() {
  var list = [['webDaily'], ['webInvList', { q: '', from: '', to: '' }], ['webListItems'], ['webJLog', { q: '', from: '', to: '', type: 'الكل', off: 0 }],
    ['webPFind', { q: '', sup: '', from: '', to: '', off: 0 }], ['webReport', { year: null }],
    ['webJLog', { q: '', from: '', to: '', type: 'الكل', off: 0 }]];
  var i = 0;
  (function next() {
    if (i >= list.length) return;
    var x = list[i++];
    QPF = true; var pr = call.apply(null, x); QPF = false;
    pr.then(function () { setTimeout(next, 300); }, function () { setTimeout(next, 300); });
  })();
}

/* ======================= لوحة الرسوم البيانية في الرئيسية ======================= */
var DMODE = 'm';
(function () {
  var st = document.createElement('style');
  st.textContent = '.seg{display:inline-flex;background:#EEF2F6;border-radius:10px;padding:3px;gap:3px}.seg button{border:0;background:transparent;padding:7px 12px;border-radius:8px;font:inherit;font-size:13px;font-weight:700;color:var(--mut);cursor:pointer}' +
    '.seg button.on{background:#fff;color:var(--p);box-shadow:0 1px 3px rgba(0,0,0,.12)}.chd{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}.chd h2{margin:0}' +
    '.dn{display:flex;gap:18px;align-items:center;flex-wrap:wrap}.dn svg{width:190px;height:190px;flex:0 0 auto}.dn ul{list-style:none;margin:0;padding:0;flex:1;min-width:180px}.dn li{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--bd);font-size:14px}' +
    '.dn li i{width:12px;height:12px;border-radius:3px;flex:0 0 auto}.dn li span{flex:1}.dn li small{color:var(--mut);min-width:38px;text-align:center}';
  document.head.appendChild(st);
})();
function lineSvg(labels, vals, color, fm) {
  var W = 700, H = 210, pb = 28, pt = 16, pl = 26, n = vals.length, mx = Math.max.apply(null, vals.concat([0])), mn = Math.min.apply(null, vals.concat([0]));
  if (mx === mn) mx = mn + 1;
  var X = function (i) { return pl + (W - 2 * pl) * (n > 1 ? i / (n - 1) : 0.5); }, Y = function (v) { return pt + (H - pb - pt) * (1 - (v - mn) / (mx - mn)); };
  var pts = vals.map(function (v, i) { return X(i).toFixed(1) + ',' + Y(v).toFixed(1); }).join(' ');
  var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="direction:ltr;display:block" role="img">';
  if (mn < 0) s += '<line x1="0" x2="' + W + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="#E57373" stroke-dasharray="4 4"/>';
  s += '<polygon points="' + X(0).toFixed(1) + ',' + Y(Math.max(mn, 0)).toFixed(1) + ' ' + pts + ' ' + X(n - 1).toFixed(1) + ',' + Y(Math.max(mn, 0)).toFixed(1) + '" fill="' + color + '" opacity=".12"/>';
  s += '<polyline points="' + pts + '" fill="none" stroke="' + color + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
  vals.forEach(function (v, i) {
    s += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="4.5" fill="#fff" stroke="' + (v < 0 ? '#C62828' : color) + '" stroke-width="2.5"><title>' + esc(labels[i] + ': ' + (fm || money)(v)) + '</title></circle>';
    s += '<text x="' + X(i).toFixed(1) + '" y="' + (H - 9) + '" text-anchor="middle" font-size="11" fill="#637082">' + esc(labels[i]) + '</text>';
  });
  return s + '</svg>';
}
function donutSvg(items) {
  var C = ['#1F4E79', '#13907F', '#EF6C00', '#6D2E5B', '#2E7D32', '#C62828', '#90A4AE'], tot = items.reduce(function (a, x) { return a + x.v; }, 0) || 1, a0 = -Math.PI / 2, s = '';
  var R = 90, r = 56, cx = 95, cy = 95;
  items.forEach(function (x, i) {
    var a1 = a0 + 2 * Math.PI * x.v / tot, big = a1 - a0 > Math.PI ? 1 : 0, p = function (rad, a) { return (cx + rad * Math.cos(a)).toFixed(2) + ' ' + (cy + rad * Math.sin(a)).toFixed(2); };
    if (items.length === 1) s += '<circle cx="95" cy="95" r="73" fill="none" stroke="' + C[0] + '" stroke-width="34"/>';
    else s += '<path d="M' + p(R, a0) + ' A' + R + ' ' + R + ' 0 ' + big + ' 1 ' + p(R, a1) + ' L' + p(r, a1) + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + p(r, a0) + 'Z" fill="' + C[i % C.length] + '"><title>' + esc(x.n + ': ' + money(x.v)) + '</title></path>';
    a0 = a1;
  });
  s += '<text x="95" y="90" text-anchor="middle" font-size="12" fill="#637082">الإجمالي</text><text x="95" y="110" text-anchor="middle" font-size="15" font-weight="700" fill="#1F2933">' + esc(money(tot)) + '</text>';
  return '<div class="dn"><svg viewBox="0 0 190 190">' + s + '</svg><ul>' + items.map(function (x, i) {
    return '<li><i style="background:' + C[i % C.length] + '"></i><span>' + esc(x.n) + '</span><small dir="ltr">' + Math.round(x.v / tot * 100) + '%</small><b>' + money(x.v) + '</b></li>';
  }).join('') + '</ul></div>';
}
function dashCharts() {
  var d = DASH, c = document.getElementById('dch'); if (!c || !d) return;
  var daily = DMODE === 'd' && d.days;
  var lab = daily ? d.days.map(function (x, i) { return (i % 2 === 0 || d.days.length < 16) ? x.k : ''; }) : d.months.map(function (m) { return MN[+m.k.slice(5) - 1]; });
  var sum = function (a, f) { return a.reduce(function (t, x) { return t + (x[f] != null ? x[f] : x[f.charAt(0) === 'l' ? f.slice(1) : f] || 0); }, 0); }, rows = daily ? d.days : d.months;
  c.innerHTML = '<div class="chd"><h2>' + (daily ? 'هذا الشهر يومًا بيوم' : 'آخر 12 شهرًا') + '</h2><div class="seg"><button class="' + (daily ? 'on' : '') + '" onclick="DMODE=\'d\';dashCharts()">هذا الشهر</button>' +
    '<button class="' + (daily ? '' : 'on') + '" onclick="DMODE=\'m\';dashCharts()">12 شهرًا</button></div></div>' + chartSvg(lab, SER(rows)) + chartSvg(lab, SERJ(rows)) +
    '<div class="note" style="margin-top:6px">المجموع: المشتريات ' + money(sum(rows, 'p')) + ' · المقبوضات ' + fmtL(sum(rows, 'linn')) + ' · المدفوعات ' + fmtL(sum(rows, 'lout')) +
    ' · <b class="' + (sum(rows, 'linn') - sum(rows, 'lout') < 0 ? 'neg' : '') + '">صافي النقد ' + fmtL(sum(rows, 'linn') - sum(rows, 'lout')) + '</b></div>';
}
function dashShortcuts() {
    var d = DASH, box = document.getElementById('dash2'); if (!box || !d) return;
    /* 3.7: الرسوم انتقلت لتقارير الأقسام؛ الرئيسية فيها اختصارات التقارير + أعلى الموردين رصيدًا */
    var cards = box.querySelectorAll('.card'), tsup = cards[1] && can('sup', 'v') ? cards[1].outerHTML : '';
    box.innerHTML = repShortcuts(d) + (tsup ? '<div style="margin-top:16px">' + tsup + '</div>' : '');
}


/* ======================= التقارير داخل الأقسام (3.7) =======================
   prep (الشراء) و jrep (اليومية): «هذا الشهر يوميًا» من webDash، «شهري» و«سنوي» من webReport. المبيعات: srep.
   الرئيسية: repShortcuts() بطاقة اختصارات بثلاثة أزرار مع رسم صغير لآخر 6 أشهر. */
var RPM = { p: 'm', j: 'm', s: 'm' }, REPV = { p: 'prep', j: 'jrep', s: 'supr' };
function miniBars(vals, col) {
  vals = vals.map(function (v) { return Math.max(0, Number(v) || 0); }); var mx = Math.max.apply(null, vals.concat([1])), w = 10, g = 5;
  return '<svg class="rqs" viewBox="0 0 ' + (vals.length * (w + g)) + ' 34" preserveAspectRatio="none">' + vals.map(function (v, i) { var hh = Math.max(2, v / mx * 32); return '<rect x="' + (i * (w + g)) + '" y="' + (34 - hh) + '" width="' + w + '" height="' + hh + '" rx="2" fill="' + col + '" opacity="' + (i === vals.length - 1 ? 1 : .45) + '"/>'; }).join('') + '</svg>';
}
function repShortcuts(d) {
  var m6 = (d && d.months || []).slice(-6), B3 = [];
  if (canTab('prep')) B3.push('<button class="rq" style="--q:#1F4E79" onclick="go(\'prep\')"><span class="rqt"><b>🧾 تقارير الشراء</b><small>المشتريات شهريًا وسنويًا، الموردون، أكثر الأصناف</small></span>' + (m6.length ? miniBars(m6.map(function (x) { return x.p; }), '#1F4E79') : '') + '<em>هذا الشهر: ' + money(d.pMonth) + '</em></button>');
  if (canTab('jrep')) B3.push('<button class="rq" style="--q:#00695C" onclick="go(\'jrep\')"><span class="rqt"><b>📒 تقارير اليومية</b><small>المقبوضات والمدفوعات وصافي النقد، رصيد الصندوق</small></span>' + (m6.length ? miniBars(m6.map(function (x) { return x.linn != null ? x.linn : x.inn; }), '#00695C') : '') + '<em>مقبوضات الشهر: ' + jm(d.ljin, d.jin) + '</em></button>');
  if (canTab('supr')) B3.push('<button class="rq" style="--q:#6D2E5B" onclick="go(\'supr\')"><span class="rqt"><b>👥 تقارير الموردين</b><small>الوارد والصادر شهريًا وسنويًا، أعلى الأرصدة</small></span><em>إجمالي الأرصدة: ' + money(d.supTotal) + '</em></button>');
  if (canTab('srep')) B3.push('<button class="rq" style="--q:#8E2440" onclick="go(\'srep\')"><span class="rqt"><b>🛒 تقارير المبيعات</b><small>المبيعات والأرباح، الأكثر مبيعًا، الراكد</small></span><em id="rqsale">الربح ونسبته يوميًا</em></button>');
  return B3.length ? '<div class="card rqc" style="margin-top:16px"><h2>📊 التقارير والرسوم البيانية</h2><div class="rqg">' + B3.join('') + '</div></div>' : '';
}
function vPRep() { repPage('p'); }
function vJRep() { repPage('j'); }
function vSupRep() { repPage('s'); }
function repPage(k) {
  $('#view').innerHTML = '<div class="card noprint"><div class="chips2" id="rpm">' + (k === 's' ? [['m', 'شهري'], ['y', 'سنوي']] : [['d', 'هذا الشهر يوميًا'], ['m', 'شهري'], ['y', 'سنوي']]).map(function (x) {
    return '<button data-m="' + x[0] + '" onclick="RPM.' + k + '=\'' + x[0] + '\';repLoad(\'' + k + '\')">' + x[1] + '</button>'; }).join('') + '</div>' +
    '<div class="row" style="margin-top:10px;align-items:flex-end"><div class="f" id="ryw" style="flex:0 1 160px"><label>السنة</label><select id="ry" onchange="RYEAR=this.value;repLoad(\'' + k + '\')"></select></div>' +
    '<button class="btn sec" onclick="window.print()">طباعة</button></div></div><div id="rres">' + SPIN + '</div>';
  repLoad(k);
}
function repLoad(k) {
  var m = RPM[k], box = $('#rres'); if (!box) return;
  $$('#rpm button').forEach(function (b) { b.classList.toggle('on', b.dataset.m === m); });
  $('#ryw').classList.toggle('hide', m !== 'm');
  box.innerHTML = SPIN;
  var dP = DASH ? Promise.resolve(DASH) : call('webDash').then(function (d) { DASH = d; return d; }).catch(function () { return null; });
  Promise.all([m === 'd' ? dP : call('webReport', m === 'm' ? { year: RYEAR } : {}), dP]).then(function (a) {
    if (CUR !== REPV[k]) return;
    var r = a[0], d = a[1] || {}, rows, labels, head, title;
    if (m === 'd') { rows = (r && r.days) || []; labels = rows.map(function (x, i) { return (i % 2 === 0 || rows.length < 16) ? String(x.k).slice(-2) : ''; }); head = 'اليوم'; title = 'هذا الشهر يومًا بيوم'; }
    else if (m === 'm') {
      RYEAR = r.year; $('#ry').innerHTML = r.years.map(function (y) { return '<option' + (y == r.year ? ' selected' : '') + '>' + y + '</option>'; }).join('');
      rows = r.byMonth; labels = rows.map(function (x) { return MN[x.m - 1]; }); head = 'الشهر'; title = 'شهريًا — ' + r.year;
    } else { rows = r.byYear.slice().reverse(); labels = rows.map(function (x) { return String(x.y); }); head = 'السنة'; title = 'سنويًا'; }
    var t = repSum(rows), K = function (c, a2, v, s) { return '<div class="kpi" style="--k:' + c + '"><span>' + a2 + '</span><b>' + v + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</div>'; };
    var tl = m === 'd' ? rows.map(function (x) { return esc(x.k); }) : labels, h;
    if (k === 's') {
      /* قيود الموردين (3.7.1): مجموع عمودي الوارد والصادر في قيود الموردين (sin/sout من webReport) بالدولار */
      var net = t.sin - t.sout;
      h = '<h1>تقارير قيود الموردين — ' + title + '</h1><p class="sub">المبالغ بالدولار، بنفس عمودي «الوارد» و«الصادر» في كشوف الموردين.</p><div class="kpis">' +
        K('#6D2E5B', 'الوارد', money(t.sin)) + K('#C9730A', 'الصادر', money(t.sout)) + K('#2E6DA4', 'صافي الحركة', '<span class="' + (net < 0 ? 'neg' : '') + '">' + money(net) + '</span>') +
        (d.supTotal != null ? K('#9B4A85', 'إجمالي الأرصدة الآن', money(d.supTotal), d.supCount ? d.supCount + ' مورد' : '') : '') + '</div>' +
        (rows.length > 1 ? '<div class="card"><h2>الوارد والصادر</h2>' + chartSvg(labels, [{ n: 'الوارد ($)', c: '#6D2E5B', v: rows.map(function (x) { return x.sin; }) }, { n: 'الصادر ($)', c: '#C9730A', v: rows.map(function (x) { return x.sout; }) }]) + '</div>' : '') +
        (d.topSup && d.topSup.length ? '<div class="card"><h2>أعلى الموردين رصيدًا</h2><ul class="lst">' + d.topSup.map(function (x, i) {
          return '<li onclick="SUP.openStmt(DASH.topSup[' + i + '].name)"><span>' + esc(x.name) + '</span><b class="' + (x.bal < 0 ? 'neg' : '') + '">' + money(x.bal) + '</b></li>'; }).join('') + '</ul></div>' : '') +
        (d.supShare && d.supShare.length ? '<div class="card"><h2>توزيع المشتريات على الموردين — ' + esc(d.year) + '</h2>' + donutSvg(d.supShare) + '</div>' : '') +
        tbl([head, 'الوارد', 'الصادر', 'صافي الحركة'], rows.map(function (x, i) {
          var nn = (x.sin || 0) - (x.sout || 0); return '<tr>' + td('<b>' + tl[i] + '</b>', 'l') + td(money(x.sin)) + td(money(x.sout)) + td(money(nn), nn < 0 ? 'neg' : '') + '</tr>'; }),
          '<tr class="tot">' + td('الإجمالي', 'l') + td(money(t.sin)) + td(money(t.sout)) + td(money(net), net < 0 ? 'neg' : '') + '</tr>');
    } else if (k === 'p') {
      h = '<h1>تقارير الشراء — ' + title + '</h1><p class="sub">المبالغ بالدولار.</p><div class="kpis">' + K('#1F4E79', 'المشتريات', money(t.p), t.n ? t.n + ' فاتورة' : '') + K('#2E6DA4', 'متوسط الفاتورة', t.n ? money(t.p / t.n) : '—') +
        K('#6D2E5B', 'وارد الموردين', money(t.sin)) + K('#9B4A85', 'صادر الموردين', money(t.sout)) + '</div>' +
        (rows.length > 1 ? '<div class="card"><h2>المشتريات</h2>' + chartSvg(labels, SER(rows)) + '</div>' : '') +
        (d.supShare && d.supShare.length ? '<div class="card"><h2>توزيع المشتريات على الموردين — ' + esc(d.year) + '</h2>' + donutSvg(d.supShare) + '</div>' : '') +
        (d.topItems && d.topItems.length ? '<div class="card"><h2>أكثر الأصناف شراءً هذا العام</h2><ul class="lst">' + d.topItems.map(function (it, i) {
          return '<li onclick="PQ=DASH.topItems[' + i + '].item;go(\'pprice\')"><span>' + esc(it.item) + ' <small style="color:var(--mut)">× ' + esc(String(+it.qty.toFixed(2))) + '</small></span><b>' + money(it.total) + '</b></li>'; }).join('') + '</ul></div>' : '') +
        tbl([head, 'المشتريات', 'عدد الفواتير', 'وارد الموردين', 'صادر الموردين'], rows.map(function (x, i) {
          return '<tr>' + td('<b>' + tl[i] + '</b>', 'l') + td(money(x.p)) + td(x.n || 0) + td(money(x.sin)) + td(money(x.sout)) + '</tr>'; }),
          '<tr class="tot">' + td('الإجمالي', 'l') + td(money(t.p)) + td(t.n) + td(money(t.sin)) + td(money(t.sout)) + '</tr>');
    } else {
      h = '<h1>تقارير اليومية — ' + title + '</h1><p class="sub">بالليرة السورية، والدولار صغيرًا حيث يلزم.</p><div class="kpis">' + K('#13907F', 'المقبوضات', jf(t, 'inn')) + K('#EF6C00', 'المدفوعات', jf(t, 'out')) +
        K('#00695C', 'صافي النقد', '<span class="' + (t.lnet < 0 ? 'neg' : '') + '">' + jf(t, 'net') + '</span>') + K('#8796A5', 'الذمم', jf(t, 'due')) + '</div>' +
        (m === 'm' ? '<div class="card aim"><h2>🤖 الملخص الشهري المكتوب</h2><div class="row noprint"><div class="f" style="flex:0 1 160px"><label>الشهر</label><select id="aimm">' +
          MN.map(function (n, i) { var cm = (r.year == new Date().getFullYear() ? new Date().getMonth() : 11); return '<option value="' + (i + 1) + '"' + (i === cm ? ' selected' : '') + '>' + n + '</option>'; }).join('') +
          '</select></div><button class="btn grn" id="aimb" onclick="aiMonth()" style="align-self:flex-end">اكتب الملخص</button></div><div id="aimt"></div></div>' : '') +
        (rows.length > 1 ? '<div class="card"><h2>المقبوضات والمدفوعات</h2>' + chartSvg(labels, SERJ(rows)) + '</div>' : '') +
        (d.cashEnd && d.cashEnd.length ? '<div class="card"><div class="chd"><h2>رصيد الصندوق آخر كل شهر</h2><b class="' + ((d.lcash != null ? d.lcash : d.cash) < 0 ? 'neg' : '') + '">الآن: ' + jm(d.lcash, d.cash) + '</b></div>' +
          lineSvg(d.cashEnd.map(function (x) { return MN[+x.k.slice(5) - 1]; }), d.cashEnd.map(function (x) { return x.lv != null ? x.lv : x.v; }), '#00695C', d.cashEnd[0].lv != null ? lsy : null) + '</div>' : '') +
        tbl([head, 'المقبوضات', 'المدفوعات', 'صافي النقد', 'الذمم'], rows.map(function (x, i) {
          return '<tr>' + td('<b>' + tl[i] + '</b>', 'l') + td(jf(x, 'inn')) + td(jf(x, 'out')) + td(jf(x, 'net'), (x.lnet != null ? x.lnet : x.net) < 0 ? 'neg' : '') + td(jf(x, 'due')) + '</tr>'; }),
          '<tr class="tot">' + td('الإجمالي', 'l') + td(jf(t, 'inn')) + td(jf(t, 'out')) + td(jf(t, 'net')) + td(jf(t, 'due')) + '</tr>');
    }
    box.innerHTML = h;
  }).catch(function (e) { box.innerHTML = ''; toast(errMsg(e), 'err'); });
}
document.head.insertAdjacentHTML('beforeend', '<style>.rqg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}@media(max-width:640px){.rqg{grid-template-columns:1fr}}' +
  '.rq{border:1px solid var(--bd);border-top:4px solid var(--q);background:#fff;border-radius:14px;padding:12px 14px;text-align:start;display:flex;flex-direction:column;gap:6px;cursor:pointer;font:inherit;color:inherit}' +
  '.tiles{margin-bottom:14px}.rq:active{transform:scale(.99)}.rq b{color:var(--q);font-size:16px}.rq small{display:block;color:var(--mut);font-size:12.5px;line-height:1.5;margin-top:2px}.rq em{font-style:normal;font-weight:700;font-size:13px;color:var(--q)}.rqs{width:100%;height:34px;display:block}</style>');
/* ---------- البدء ---------- */
function bootApp() {
  $('#view').innerHTML = SPIN;
  reboot(function () {
    var lp = window.RT && RT.lastPg ? RT.lastPg() : null; /* 3.88: نفس الصفحة بعد التحديث */
    if (lp && lp.sp) SETPG = lp.sp;
    try { go(lp && lp.p ? lp.p : 'home'); } catch (e) { go('home'); }
    setTimeout(wnCheck, 1500);
    SUP.prefetch();
    setTimeout(qPrefetch, 2500);
    setTimeout(function () { call('webAutoBackup').then(function (r) { if (r && r.done) toast('تم حفظ نسخة احتياطية أسبوعية تلقائيًا', 'ok'); }).catch(function () { /* */ }); }, 5000);
  }).catch(function (e) {
    $('#view').innerHTML = '<div class="muted">تعذّر التحميل: ' + esc(errMsg(e)) + '<br><br><button class="btn sec" onclick="bootApp()">إعادة المحاولة</button></div>';
  });
}
bootApp();
/* ---------- 3.69 ملفات PDF في الجهاز نفسه (كانت تُنشأ في جوجل ثم تُرفع إلى Drive) ----------
   pdfMake(o): o = { title, sub, info: [[عنوان, قيمة]…], head: [], rows: [[]…], foot: [], numCols: [أرقام الأعمدة الرقمية], name }
   يُرسم التقرير على لوحة (canvas) صفحةً صفحة A4 — النص العربي يُشكَّل كما في الشاشة، الصف لا ينقسم، ورأس الجدول يتكرر —
   ثم تُجمع الصفحات في ملف PDF بكاتب بسيط هنا (صور JPEG)، فلا مكتبات خارجية ويعمل دون اتصال. */
function pdfMake(o) {
  return Promise.resolve(document.fonts && document.fonts.ready).catch(function () { }).then(function () {
    var PW = 794, PH = 1123, S = 1.6, M = 34, FF = 'Cairo, Tahoma, "Segoe UI", Arial, sans-serif', pages = [];
    var cv, cx, y;
    var num = function (i) { return (o.numCols || []).indexOf(i) > -1; };
    function font(sz, w) { cx.font = (w || 400) + ' ' + sz + 'px ' + FF; }
    function newPage() {
      cv = document.createElement('canvas'); cv.width = PW * S; cv.height = PH * S; cx = cv.getContext('2d'); cx.scale(S, S);
      cx.fillStyle = '#fff'; cx.fillRect(0, 0, PW, PH); cx.direction = 'rtl'; cx.textBaseline = 'middle'; pages.push(cv); y = M;
    }
    function txt(s, x, yy, al, col, ltr) { cx.fillStyle = col || '#17212B'; cx.textAlign = al; cx.direction = ltr ? 'ltr' : 'rtl'; cx.fillText(s, x, yy); }
    /* عرض الأعمدة: حسب أطول نص (حد أقصى) ثم تُوزَّع على عرض الصفحة */
    var W0 = PW - 2 * M, all = [o.head].concat(o.rows).concat(o.foot ? [o.foot] : []);
    newPage(); font(12);
    var want = o.head.map(function (_, c) { var m = 0; all.forEach(function (r) { var v = String(r[c] == null ? '' : r[c]); m = Math.max(m, cx.measureText(v).width); }); return Math.min(Math.max(m + 12, 34), num(c) ? 130 : 300); });
    var sw = want.reduce(function (a, b) { return a + b; }, 0), cw = want.map(function (w) { return w * W0 / sw; });
    function lines(s, w) {
      s = String(s == null ? '' : s); if (cx.measureText(s).width <= w) return [s];
      var out = [], cur = ''; s.split(/\s+/).forEach(function (wd) { var t = cur ? cur + ' ' + wd : wd; if (cx.measureText(t).width <= w || !cur) cur = t; else { out.push(cur); cur = wd; } }); if (cur) out.push(cur);
      if (out.length > 3) { out = out.slice(0, 3); out[2] += '…'; } return out;
    }
    function row(r, kind) {
      font(12, kind ? 700 : 400);
      var L = r.map(function (v, c) { return num(c) ? [String(v == null ? '' : v)] : lines(v, cw[c] - 10); }), n = Math.max.apply(null, L.map(function (l) { return l.length; })), hh = n * 16 + 10;
      if (y + hh > PH - 40) { newPage(); font(11, 700); txt(o.title + ' (تابع)', PW - M, y + 6, 'right', '#5B6B7B'); y += 20; if (kind !== 'head') row(o.head, 'head'); font(12, kind ? 700 : 400); }
      cx.fillStyle = kind === 'head' ? '#1F4E79' : kind === 'foot' ? '#E8EEF4' : (row.k++ % 2 ? '#F6F8FA' : '#fff'); cx.fillRect(M, y, W0, hh);
      if (kind === 'foot') { cx.fillStyle = '#1F4E79'; cx.fillRect(M, y, W0, 2); }
      var x = PW - M;
      L.forEach(function (l, c) {
        l.forEach(function (s, k) { var yy = y + 5 + k * 16 + 8; if (num(c)) txt(s, x - cw[c] + 5, yy, 'left', kind === 'head' ? '#fff' : null, true); else txt(s, x - 5, yy, 'right', kind === 'head' ? '#fff' : null); });
        x -= cw[c];
      });
      if (!kind) { cx.fillStyle = '#E1E7ED'; cx.fillRect(M, y + hh - 1, W0, 1); }
      y += hh;
    }
    row.k = 0;
    /* الرأس */
    var now = new Date(), stamp = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2) + ' ' + ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2);
    font(22, 800); txt(o.title, PW - M, y + 14, 'right'); font(12); txt('مكتبة الصفاء', M, y + 8, 'left', '#5B6B7B'); txt(stamp, M, y + 26, 'left', '#5B6B7B', true); y += 34;
    if (o.sub) { font(13); txt(o.sub, PW - M, y + 8, 'right', '#43525F'); y += 22; }
    cx.fillStyle = '#1F4E79'; cx.fillRect(M, y, W0, 3); y += 12;
    if (o.info && o.info.length) {
      font(13); var x = PW - M;
      o.info.forEach(function (p) { var s = p[0] + ': ' + p[1], w = cx.measureText(s).width + 22; if (x - w < M) { x = PW - M; y += 22; } txt(s, x, y + 8, 'right'); x -= w; }); y += 28;
    }
    row(o.head, 'head'); o.rows.forEach(function (r) { row(r); }); if (o.foot) row(o.foot, 'foot');
    pages.forEach(function (p, i) { var c = p.getContext('2d'); c.setTransform(S, 0, 0, S, 0, 0); c.font = '400 11px ' + FF; c.fillStyle = '#8796A5'; c.textBaseline = 'middle'; c.direction = 'rtl'; c.textAlign = 'right'; c.fillText(o.title, PW - M, PH - 20); c.textAlign = 'left'; c.direction = 'ltr'; c.fillText((i + 1) + ' / ' + pages.length, M, PH - 20); });
    return pdfJpegs(pages.map(function (p) { return p.toDataURL('image/jpeg', 0.9); }), pages[0].width, pages[0].height);
  });
}
/* كاتب PDF بسيط: صفحة A4 لكل صورة JPEG */
function pdfJpegs(urls, iw, ih) {
  var enc = new TextEncoder(), parts = [], len = 0, offs = [];
  function add(x) { var b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; }
  function obj(n, body, bin) { offs[n] = len; add(n + ' 0 obj\n' + body); if (bin) { add(bin); add('\nendstream'); } add('\nendobj\n'); }
  var n = urls.length, kids = [];
  for (var i = 0; i < n; i++) kids.push((3 + i * 3) + ' 0 R');
  add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + n + ' >>');
  urls.forEach(function (u, i) {
    var b = atob(u.split(',')[1]), img = new Uint8Array(b.length); for (var k = 0; k < b.length; k++) img[k] = b.charCodeAt(k);
    var p = 3 + i * 3, cs = 'q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
    obj(p, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ' + (p + 1) + ' 0 R >> >> /Contents ' + (p + 2) + ' 0 R >>');
    obj(p + 1, '<< /Type /XObject /Subtype /Image /Width ' + iw + ' /Height ' + ih + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + img.length + ' >>\nstream\n', img);
    obj(p + 2, '<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream');
  });
  var total = 3 + n * 3, xref = len, x = 'xref\n0 ' + total + '\n0000000000 65535 f \n';
  for (var j = 1; j < total; j++) x += ('0000000000' + offs[j]).slice(-10) + ' 00000 n \n';
  add(x + 'trailer\n<< /Size ' + total + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF');
  return new Blob(parts, { type: 'application/pdf' });
}
function pdfOut(box, blob, name) {
  name = String(name || 'تقرير').replace(/[\\/:*?"<>|]+/g, '-') + '.pdf';
  var url = URL.createObjectURL(blob), file = null;
  try { file = new File([blob], name, { type: 'application/pdf' }); } catch (e) { file = null; }
  var canShare = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
  box.innerHTML = '<div class="row" style="gap:8px;margin-top:8px">' + (canShare ? '<button class="btn grn sm" type="button">⤴︎ مشاركة PDF</button>' : '') +
    '<a class="btn sec sm" href="' + url + '" download="' + esc(name) + '" target="_blank" rel="noopener">فتح / حفظ الملف</a></div>';
  var b = box.querySelector('button'); if (b) b.onclick = function () { navigator.share({ files: [file], title: name }).catch(function () { }); };
}
/* جلب كل الصفحات (100 لكل طلب) لقائمة بنتائج مقسّمة */
function pdfAll(fn, mk, max) {
  var out = [];
  function step(off) { return call(fn, mk(off)).then(function (r) { out = out.concat(r.rows || []); return r.next && out.length < (max || 5000) ? step(off + 100) : { rows: out, last: r }; }); }
  return step(0);
}
function pdfRun(btn, box, job) {
  busy(btn, true); box.innerHTML = '<div class="note"><span class="spin"></span>جارٍ إنشاء ملف PDF…</div>';
  return job().then(function (x) { return pdfMake(x).then(function (bl) { busy(btn, false); pdfOut(box, bl, x.name); }); })
    .catch(function (e) { busy(btn, false); box.innerHTML = ''; toast(errMsg(e), 'err'); });
}
