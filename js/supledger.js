/* ======================= قسم قيود الموردين (ملف قيود الموردين) ======================= */
var SUP = (function () {
  var METHODS = ['نقدي كاش', 'شام كاش', 'دولار'];
  var MAP = { sup: 'suppliers', sentry: 'entry', sstmt: 'statement', ssum: 'summary', slog: 'log', ssup: 'suppliers', saudit: 'audit' };
  var D = { suppliers: [], entries: [], audit: [] }, loaded = false, loading = null;
  var cur = null, pageEl = null, editEntry = null, editSup = null, stmtSup = '';
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var today = function () { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var yearStart = function () { return new Date().getFullYear() + '-01-01'; };
  var n = function (v) { var x = parseFloat(en(v).replace(/,/g, '')); return isFinite(x) ? x : 0; };
  var rateNow = function (c) { var x = ((B.set && B.set.curs) || []).filter(function (z) { return z.code === c; })[0]; return x && x.rate > 0 ? x.rate : 0; };
  var unitOf = function (s) { return ' ' + esc(csym(s && s.acur)); };
  function acc(e, s) { if (!s || !s.acur) return { inc: n(e.inc), out: n(e.out) }; var r = e.rate || rateNow(s.acur) || 1; return { inc: n(e.inc) / r, out: n(e.out) / r }; }
  function acctUI(d, s) {
    var w = d.querySelector('#e-ratew'), lb = w && w.querySelector('span'), info = d.querySelector('#e-acc');
    if (!w) return;
    w._force = s && s.acur ? s.acur : '';
    if (lb) lb.textContent = w._force ? 'سعر ' + w._force + ' اليوم' : 'سعر الصرف';
    if (w._force && !d.querySelector('#e-rate').value) d.querySelector('#e-rate').value = rateShow(rateNow(w._force));
    if (info) info.innerHTML = w._force ? 'حساب هذا المورد بالـ <b>' + esc(w._force) + '</b>: اكتب المبلغ بالعملة التي دفعت/استلمت بها، وأدخل سعر ' + esc(w._force) + ' اليوم ليُحوَّل الرصيد.' : '';
    curShow(d.querySelector('#e-cur'), w);
  }
  var norm = function (s) { return String(s || '').trim().toLowerCase(); };
  var cls = function (x) { return x < 0 ? 'neg' : 'pos'; };
  var empty = function (t) { return '<div class="empty">' + t + '</div>'; };
  var inRange = function (d, f, t) { return (!f || d >= f) && (!t || d <= t); };
  var ok = function (t) { toast(t, 'ok'); }, bad = function (t) { toast(t, 'err'); };
  function scall(fn) {
    var a = [].slice.call(arguments, 1).map(function (x) { return x && typeof x === 'object' ? JSON.parse(JSON.stringify(x)) : x; });
    return call.apply(null, [fn].concat(a));
  }

  /* ---- البيانات ---- */
  function apply(d) {
    D.suppliers = (d.suppliers || []).map(function (s) { return Object.assign({}, s, { id: s.name }); });
    /* الحسابات الفرعية (نوع الحساب = فرعي): قائمة منفصلة عن الموردين في كل القوائم */
    SUBN = D.suppliers.filter(function (s) { return s.kind === 'sub'; }).map(function (s) { return s.name; });
    try { localStorage.setItem('safa_subs', JSON.stringify(SUBN)); } catch (e) { /* */ }
    D.entries = d.entries || []; D.audit = d.audit || [];
    loaded = true;
    var h = document.getElementById('supHome'); if (h) h.textContent = homeStat();
    if (pageEl && cur && MAP[CUR]) P[cur].fill(pageEl);
  }
  function ensure() {
    if (loaded) return Promise.resolve();
    if (!loading) loading = scall('webSupLoad').then(function (d) { loading = null; apply(d); }, function (e) { loading = null; throw e; });
    return loading;
  }
  function reload(quiet) {
    return scall('webSupLoad').then(function (d) { apply(d); if (!quiet) ok('تم تحديث البيانات'); }, function (e) { if (!quiet) bad(errMsg(e)); });
  }
  function put(kind, rec) {
    return scall(kind === 'entries' ? 'webSupSaveEntry' : 'webSupSaveSupplier', rec).then(function (d) { apply(d); if (kind !== 'entries') reboot(); return true; }, function (e) { bad(errMsg(e)); return false; });
  }
  function del(kind, id) {
    return (kind === 'entries' ? scall('webSupDeleteEntry', { id: id }) : scall('webSupDeleteSupplier', { name: id })).then(function (d) { apply(d); if (kind !== 'entries') reboot(); return true; }, function (e) { bad(errMsg(e)); return false; });
  }

  /* ---- حسابات ---- */
  var supById = function (id) { return D.suppliers.find(function (s) { return s.id === id; }); };
  var supName = function (id) { var s = supById(id); return s ? s.name : '(مورد محذوف)'; };
  var byDate = function (a, b) { return (a.date || '').localeCompare(b.date || '') || (Number(String(a.id).split('|').pop()) - Number(String(b.id).split('|').pop())); };
  function ledger(sid) {
    var s = supById(sid), b = n(s && s.opening);
    return D.entries.filter(function (e) { return e.sid === sid; }).sort(byDate).map(function (e) { var a = acc(e, s); b += a.inc - a.out; return Object.assign({}, e, { ai: a.inc, ao: a.out, bal: b }); });
  }
  function totals() {
    var m = {}; D.suppliers.forEach(function (s) { m[s.id] = { inc: 0, out: 0, n: 0 }; });
    D.entries.forEach(function (e) { var r = m[e.sid]; if (r) { var a = acc(e, supById(e.sid)); r.inc += a.inc; r.out += a.out; r.n++; } });
    return m;
  }
  function balanceOf(sid) { var s = supById(sid); if (!s) return 0; var t = totals()[sid] || { inc: 0, out: 0 }; return n(s.opening) + t.inc - t.out; }
  function baseOf(sid) { var s = supById(sid), b = balanceOf(sid); return s && s.acur ? b * (rateNow(s.acur) || 1) : b; }
  function homeStat() {
    if (!loaded) return 'جارٍ التحميل…';
    var tb = D.suppliers.reduce(function (a, s) { return a + baseOf(s.id); }, 0);
    return 'إجمالي الأرصدة: ' + money(tb) + ' · ' + D.suppliers.length + ' مورد';
  }
  var sortedSup = function () { return D.suppliers.slice().sort(function (a, b) { return a.name.localeCompare(b.name, 'ar'); }); };
  function supOptions(v, all) {
    var o = function (s) { return '<option value="' + esc(s.id) + '"' + (s.id === v ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }, L = sortedSup();
    var a = L.filter(function (s) { return s.kind !== 'sub'; }), b = L.filter(function (s) { return s.kind === 'sub'; });
    return '<option value="">' + (all || 'اختر المورد…') + '</option>' + (b.length ? '<optgroup label="الموردون">' + a.map(o).join('') + '</optgroup><optgroup label="الحسابات الفرعية">' + b.map(o).join('') + '</optgroup>' : a.map(o).join(''));
  }
  function methodOpts(v, all) {
    var list = METHODS.concat(D.entries.map(function (e) { return e.method; }).filter(Boolean)).filter(function (x, i, a) { return a.indexOf(x) === i; });
    return '<option value="">' + (all || 'بدون') + '</option>' + list.map(function (m) { return '<option' + (m === v ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join('');
  }
  function actions(id) { var le = D.entries.find(function (z) { return z.id === id; }); if (le && le.link) return '<span class="badge">' + (le.link.indexOf('INV|') === 0 ? 'من فاتورة شراء' : 'من اليومية') + '</span>'; return '<button class="btn sec sm" data-act="editentry" data-id="' + esc(id) + '">تعديل</button> <button class="btn warn sm" data-act="delentry" data-id="' + esc(id) + '">حذف</button>'; }
  function armDelete(btn, fn) {
    if (btn.dataset.armed) { clearTimeout(+btn.dataset.armed); btn.classList.remove('arm'); btn.textContent = btn.dataset.txt; delete btn.dataset.armed; fn(); return; }
    btn.dataset.txt = btn.textContent; btn.textContent = 'تأكيد الحذف؟'; btn.classList.add('arm');
    btn.dataset.armed = setTimeout(function () { btn.classList.remove('arm'); btn.textContent = btn.dataset.txt; delete btn.dataset.armed; }, 3500);
  }

  /* ---- التصدير ---- */
  var EXP = {};
  function csvText(head, rows) { var q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }; return '﻿' + [head].concat(rows).map(function (r) { return r.map(q).join(','); }).join('\r\n'); }
  function exportBar(id, pdf) {
    return '<div class="row noprint" style="margin-top:12px">' + (pdf ? '<button class="btn sm" data-act="exp-pdf" data-id="' + id + '">PDF للمشاركة</button><button class="btn sm" data-act="exp-link" data-id="' + id + '">🔗 رابط يتحدث تلقائيًا</button>' : '') +
      '<button class="btn sec sm" data-act="exp-csv" data-id="' + id + '">حفظ CSV (Excel)</button><button class="btn sec sm" data-act="exp-print" data-id="' + id + '">طباعة</button>' +
      '<button class="btn sec sm" data-act="exp-copy" data-id="' + id + '">نسخ الجدول</button></div><div id="pdf-' + id + '" class="noprint"></div>';
  }
  function doExport(kind, id, btn) {
    var x = EXP[id]; if (!x) return;
    if (kind === 'csv') {
      try { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csvText(x.head, x.rows)], { type: 'text/csv;charset=utf-8' })); a.download = x.name + '.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); ok('تم تجهيز الملف'); }
      catch (e) { bad('تعذر حفظ الملف. استخدم زر النسخ.'); }
      return;
    }
    if (kind === 'print') { window.print(); return; }
    if (kind === 'link') { RT.shareBox(document.getElementById('pdf-' + id), x.pdf.name); return; }
    if (kind === 'pdf') {
      var box = document.getElementById('pdf-' + id); busy(btn, true); box.innerHTML = '<div class="note"><span class="spin"></span>جارٍ إنشاء ملف PDF…</div>';
      scall('webSupPdf', x.pdf).then(function (r) { busy(btn, false); box.innerHTML = '<a class="lnk" href="' + esc(r.url) + '" target="_blank" rel="noopener">فتح كشف الحساب PDF ومشاركته ←</a>'; },
        function (e) { busy(btn, false); box.innerHTML = ''; bad(errMsg(e)); });
      return;
    }
    var txt = [x.head].concat(x.rows).map(function (r) { return r.join('\t'); }).join('\n');
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { ok('تم نسخ الجدول'); }, function () { bad('تعذر النسخ تلقائيًا'); });
  }

  /* ================= الصفحات ================= */
  var P = {};
  var IN = 'inputmode="decimal" autocomplete="off"';

  /* ---- إدخال قيد ---- */
  P.entry = {
    html: function () {
      return '<h1 id="e-title">إدخال قيد</h1><p class="sub">اختر المورد وأدخل البيانات ثم احفظ. القيد يُرحَّل تلقائيًا لصفحة المورد والسجل.</p>' +
        '<div class="card"><div class="grid">' +
        '<label class="f"><span>اسم المورد</span><select id="e-sup"></select></label>' +
        '<div class="f wide note" id="e-acc" style="margin:0"></div>' +
        '<label class="f"><span>التاريخ</span><input id="e-date" type="date"></label>' +
        '<label class="f wide"><span>البيان</span><input id="e-desc" list="dl-desc" autocomplete="off"></label>' +
        '<label class="f"><span>الوارد (مقبوضات)</span><input id="e-inc" ' + IN + '></label>' +
        '<label class="f"><span>الصادر (مدفوعات)</span><input id="e-out" ' + IN + '></label>' +
        '<label class="f"><span>طريقة الدفع</span><select id="e-method"></select></label>' +
        '<label class="f"><span>العملة</span><select id="e-cur"></select></label><label class="f" id="e-ratew"><span>سعر الصرف</span><input id="e-rate" ' + IN + '></label>' +
        '<div class="f"><span>الرصيد الحالي</span><div id="e-bal" class="big">—</div></div></div>' +
        '<div id="e-err"></div>' +
        '<div class="row" style="margin-top:14px"><button class="btn grn" data-act="saveentry" id="e-save">حفظ وترحيل القيد</button><button class="btn sec" data-act="cancelentry" id="e-cancel" hidden>إلغاء التعديل</button></div><div id="e-dls"></div></div>' +
        '<div class="card"><h2>آخر 10 قيود للمورد المختار</h2><div id="e-last"></div></div>';
    },
    init: function (d) {
      d.querySelector('#e-date').value = today(); d._load = editEntry;
      d.addEventListener('change', function (e) { if (e.target.id === 'e-sup') P.entry.fill(d); });
      d.addEventListener('click', function (e) {
        var b = e.target.closest('[data-act]'); if (!b) return; var a = b.dataset.act;
        if (a === 'saveentry') saveEntry(d, b);
        if (a === 'cancelentry') { editEntry = null; d._load = null; clearEntry(d); }
        if (a === 'editentry') { editEntry = b.dataset.id; d._load = editEntry; P.entry.fill(d); window.scrollTo({ top: 0, behavior: 'smooth' }); }
        if (a === 'delentry') armDelete(b, function () { delEntry(b.dataset.id); });
      });
    },
    fill: function (d) {
      var sel = d.querySelector('#e-sup'), cv = sel.value; sel.innerHTML = supOptions(cv); sel.value = cv;
      var ms = d.querySelector('#e-method'), mv = ms.value; ms.innerHTML = methodOpts(mv); ms.value = mv; curFill(d.querySelector('#e-cur'), d.querySelector('#e-rate'), d.querySelector('#e-ratew'));
      setTimeout(function () { fxHook('#e-date', '#e-cur', '#e-rate', '#e-ratew', !!d._load); }, 0);
      if (d._load) {
        var x = D.entries.find(function (y) { return y.id === d._load; });
        if (x && supById(x.sid)) {
          sel.value = x.sid; d.querySelector('#e-date').value = x.date; d.querySelector('#e-desc').value = x.desc || '';
          var rr = x.cur ? (x.rate || 1) : 1; d.querySelector('#e-inc').value = x.inc ? +(x.inc / rr).toFixed(6) : ''; d.querySelector('#e-out').value = x.out ? +(x.out / rr).toFixed(6) : ''; curSet(d.querySelector('#e-cur'), d.querySelector('#e-rate'), d.querySelector('#e-ratew'), x.cur, x.rate); ms.innerHTML = methodOpts(x.method); ms.value = x.method || '';
          d.querySelector('#e-title').textContent = 'تعديل قيد'; d.querySelector('#e-save').textContent = 'حفظ التعديل'; d.querySelector('#e-cancel').hidden = false;
        }
        d._load = null;
      }
      d.querySelector('#e-dls').innerHTML = '<datalist id="dl-desc">' + D.entries.map(function (x) { return x.desc; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; }).slice(0, 200).map(function (v) { return '<option value="' + esc(v) + '"></option>'; }).join('') + '</datalist>';
      var sid = sel.value, bal = d.querySelector('#e-bal');
      if (!sid) { acctUI(d, null); bal.textContent = '—'; bal.className = 'big'; d.querySelector('#e-last').innerHTML = empty('اختر مورداً لعرض آخر قيوده ورصيده.'); return; }
      var sp = supById(sid), b = balanceOf(sid); acctUI(d, sp);
      bal.innerHTML = fmtA(b, sp && sp.acur) + unitOf(sp) + (sp && sp.acur && sp.kind !== 'sub' ? '<small style="display:block;font-size:13px;color:var(--mut);font-weight:600">≈ ' + money(baseOf(sid)) + ' بسعر اليوم</small>' : ''); bal.className = 'big ' + cls(b);
      var last = ledger(sid).reverse().slice(0, 10);
      d.querySelector('#e-last').innerHTML = last.length ? '<div class="tw"><table><thead><tr><th>التاريخ</th><th>البيان</th><th class="num">الوارد</th><th class="num">الصادر</th><th class="num">الرصيد</th><th>طريقة الدفع</th><th></th></tr></thead><tbody>' +
        last.map(function (x) { return '<tr><td>' + esc(x.date) + '</td><td class="wrapc">' + esc(x.desc) + curNote(x, sp && sp.acur) + '</td><td class="num">' + (x.ai ? money(x.ai, sp && sp.acur) : '') + '</td><td class="num">' + (x.ao ? money(x.ao, sp && sp.acur) : '') + '</td><td class="num ' + cls(x.bal) + '"><b>' + money(x.bal, sp && sp.acur) + '</b></td><td>' + esc(x.method || '') + '</td><td>' + actions(x.id) + '</td></tr>'; }).join('') +
        '</tbody></table></div>' : empty('لا توجد قيود لهذا المورد بعد.');
    }
  };
  function resetEntry(d) {
    ['#e-desc', '#e-inc', '#e-out'].forEach(function (s) { d.querySelector(s).value = ''; }); d.querySelector('#e-method').value = ''; d.querySelector('#e-date').value = today();
    d.querySelector('#e-title').textContent = 'إدخال قيد'; d.querySelector('#e-save').textContent = 'حفظ وترحيل القيد'; d.querySelector('#e-cancel').hidden = true; d.querySelector('#e-err').innerHTML = ''; curSet(d.querySelector('#e-cur'), d.querySelector('#e-rate'), d.querySelector('#e-ratew'), '', '');
  }
  function clearEntry(d) { resetEntry(d); P.entry.fill(d); }
  function saveEntry(d, btn) {
    var err = d.querySelector('#e-err'), show = function (t) { err.innerHTML = '<div class="msg">' + esc(t) + '</div>'; };
    var sid = d.querySelector('#e-sup').value, date = d.querySelector('#e-date').value, desc = d.querySelector('#e-desc').value.trim();
    var inc = n(d.querySelector('#e-inc').value), out = n(d.querySelector('#e-out').value), method = d.querySelector('#e-method').value;
    if (!sid) return show('اختر اسم المورد.');
    if (!date) return show('أدخل التاريخ.');
    if (!inc && !out) return show('أدخل مبلغاً في الوارد أو الصادر.');
    if (inc < 0 || out < 0) return show('المبالغ يجب أن تكون موجبة.');
    var ss0 = supById(sid); if (ss0 && ss0.acur && !(n(d.querySelector('#e-rate').value) > 0)) return show('أدخل سعر ' + ss0.acur + ' اليوم.');
    err.innerHTML = '';
    var old = editEntry ? D.entries.find(function (x) { return x.id === editEntry; }) : null;
    var rec = Object.assign({}, old || {}, { sid: sid, date: date, desc: desc, inc: inc, out: out, method: method, cur: d.querySelector('#e-cur').value, rate: rateNorm(d.querySelector('#e-rate').value) });
    busy(btn, true);
    put('entries', rec).then(function (r) {
      busy(btn, false); if (!r) return;
      ok(old ? 'تم حفظ التعديل' : 'تم ترحيل القيد إلى ' + supName(sid)); rememberRate(rec.cur || (ss0 && ss0.acur), rec.rate);
      editEntry = null; d._load = null; resetEntry(d); P.entry.fill(d);
    });
  }
  function delEntry(id) { del('entries', id).then(function (r) { if (r) ok('تم حذف القيد'); }); }

  /* ---- كشف مورد ---- */
  P.statement = {
    html: function () {
      return '<h1>كشف حساب مورد</h1><p class="sub">اختر المورد والفترة: يظهر الرصيد المرحّل قبل الفترة ثم الحركات برصيد تراكمي.</p>' +
        '<div class="card"><div class="grid"><label class="f"><span>اسم المورد</span><select id="k-sup"></select></label>' +
        '<label class="f"><span>من تاريخ</span><input id="k-from" type="date"></label><label class="f"><span>إلى تاريخ</span><input id="k-to" type="date"></label></div></div>' +
        '<div id="k-stats" class="stats"></div><div class="wab noprint"><button type="button" onclick="supShortWA()">🟢 إرسال كشف مختصر للمورد (واتساب)</button>' + (can('jour', 'a') ? '<button type="button" onclick="payPop(SUP.curSup())">💵 سداد للمورد</button>' : '') + (can('sup', 'a') ? '<button type="button" onclick="retPop(SUP.curSup())">↩︎ مرتجع للمورد</button>' : '') + '<button type="button" onclick="if(SUP.curSup())RT.notes(\'sup:\'+SUP.curSup(),SUP.curSup())">💬 ملاحظات</button></div><div id="k-tbl"></div>';
    },
    init: function (d) {
      d.querySelector('#k-from').value = yearStart(); d.querySelector('#k-to').value = today();
      d.addEventListener('change', function (e) { if (e.target.id === 'k-sup') stmtSup = e.target.value; P.statement.fill(d); });
    },
    fill: function (d) {
      var sel = d.querySelector('#k-sup'), cv = sel.value || stmtSup; sel.innerHTML = supOptions(cv); sel.value = cv;
      var sid = sel.value, from = d.querySelector('#k-from').value, to = d.querySelector('#k-to').value;
      if (!sid) { d.querySelector('#k-stats').innerHTML = ''; d.querySelector('#k-tbl').innerHTML = empty('اختر المورد لعرض الكشف.'); return; }
      var all = ledger(sid), s = supById(sid);
      var before = all.filter(function (x) { return from && x.date < from; }), carried = before.length ? before[before.length - 1].bal : n(s.opening);
      var rows = all.filter(function (x) { return inRange(x.date, from, to); });
      var si = rows.reduce(function (a, x) { return a + x.ai; }, 0), so = rows.reduce(function (a, x) { return a + x.ao; }, 0), close = carried + si - so;
      d.querySelector('#k-stats').innerHTML = (s.acur ? '<div class="st"><small>عملة الحساب</small><b>' + esc(s.acur) + '</b></div>' : '') + '<div class="st"><small>الرصيد المرحّل</small><b class="' + cls(carried) + '">' + money(carried, s.acur) + '</b></div><div class="st"><small>إجمالي الوارد</small><b>' + money(si, s.acur) + '</b></div><div class="st"><small>إجمالي الصادر</small><b>' + money(so, s.acur) + '</b></div><div class="stat hi"><span>الرصيد الختامي</span><b>' + money(close, s.acur) + '</b></div>';
      EXP.statement = { name: 'كشف-' + s.name, head: ['التاريخ', 'البيان', 'طريقة الدفع', 'الوارد', 'الصادر', 'الرصيد'],
        rows: [[from || '', 'رصيد مرحّل', '', '', '', fmt(carried)]].concat(rows.map(function (x) { return [x.date, x.desc || '', x.method || '', fmt(x.ai), fmt(x.ao), fmt(x.bal)]; })),
        pdf: { name: s.name, from: from, to: to } };
      d.querySelector('#k-tbl').innerHTML = '<div class="tw"><table><thead><tr><th>التاريخ</th><th>البيان</th><th>طريقة الدفع</th><th class="num">الوارد</th><th class="num">الصادر</th><th class="num">الرصيد</th><th class="noprint"></th></tr></thead><tbody><tr class="detail"><td></td><td class="wrapc"><b>رصيد مرحّل</b></td><td></td><td></td><td></td><td class="num ' + cls(carried) + '"><b>' + money(carried, s.acur) + '</b></td><td></td></tr>' +
        rows.map(function (x) { var iv = /^INV\|/.test(x.link || '') ? String(x.link).slice(4) : ''; return '<tr' + (iv && canTab('pinv') ? ' style="cursor:pointer" title="فتح الفاتورة" onclick="if(!event.target.closest(\'button\'))openInv(' + esc(JSON.stringify(iv)) + ')"' : '') + '><td>' + esc(x.date) + '</td><td class="wrapc">' + (iv ? '🧾 ' : '') + esc(x.desc) + curNote(x, s.acur) + '</td><td>' + esc(x.method || '') + '</td><td class="num">' + (x.ai ? money(x.ai, s.acur) : '') + '</td><td class="num">' + (x.ao ? money(x.ao, s.acur) : '') + '</td><td class="num ' + cls(x.bal) + '"><b>' + money(x.bal, s.acur) + '</b></td><td class="noprint">' + actions(x.id) + '</td></tr>'; }).join('') +
        '</tbody><tfoot><tr><td colspan="3">مجموع الفترة</td><td class="num">' + money(si, s.acur) + '</td><td class="num">' + money(so, s.acur) + '</td><td class="num">' + money(close, s.acur) + '</td><td></td></tr></tfoot></table></div>' +
        (rows.length ? '' : empty('لا توجد حركات في هذه الفترة.')) + (s.acur ? '<div class="note">المبالغ بالـ ' + esc(s.acur) + ' (عملة حساب المورد)، وكل قيد محوَّل بسعر يومه. الرصيد بالعملة الأساسية بسعر اليوم: ' + fmt(close * (rateNow(s.acur) || 1)) + ' ' + esc(B.set.base) + '.</div>' : '') + exportBar('statement', !s.acur);
    }
  };

  /* ---- ملخص الأرصدة ---- */
  P.summary = {
    html: function () {
      return '<h1>ملخص الأرصدة</h1><p class="sub">وضع جميع الموردين في نظرة واحدة. اضغط على اسم المورد لفتح كشفه.</p>' +
        '<div id="m-stats" class="stats"></div><div id="supc"></div><div class="card"><h2>أعلى 10 موردين رصيداً</h2><div id="m-chart"></div></div><div id="m-tbl"></div>';
    },
    init: function (d) { d.addEventListener('click', function (e) { var l = e.target.closest('[data-sup]'); if (l) { stmtSup = l.dataset.sup; go('sstmt'); } }); },
    fill: function (d) {
      supCards();
      var t = totals();
      var list = D.suppliers.map(function (s) {
        var r = t[s.id], k = s.acur ? (rateNow(s.acur) || 1) : 1, bal = n(s.opening) + r.inc - r.out;
        return { id: s.id, name: s.name, acur: s.acur, kind: s.kind, open: n(s.opening), inc: r.inc, out: r.out, bal: bal, k: k, base: bal * k };
      }).sort(function (a, b) { return b.base - a.base; });
      /* الحسابات الفرعية منفصلة: لا تدخل في إحصاءات الموردين ورسمهم، ولها جدول خاص أسفل الصفحة */
      var subs = list.filter(function (r) { return r.kind === 'sub'; }); list = list.filter(function (r) { return r.kind !== 'sub'; });
      var ti = 0, tout = 0, tb = 0, top2 = 0; list.forEach(function (r) { ti += r.inc * r.k; tout += r.out * r.k; tb += r.base; top2 += r.open * r.k; });
      var U = function (r) { return r.acur ? ' <span class="badge">' + esc(r.acur) + '</span>' : ''; };
      d.querySelector('#m-stats').innerHTML = list.length ? '<div class="st"><small>عدد الموردين</small><b>' + list.length + '</b></div><div class="st"><small>إجمالي الوارد</small><b>' + money(ti) + '</b></div><div class="st"><small>إجمالي الصادر</small><b>' + money(tout) + '</b></div><div class="stat hi"><span>إجمالي الأرصدة (' + esc(B.set.base) + ')</span><b>' + money(tb) + '</b></div>' : '';
      var top = list.slice(0, 10), mx = Math.max.apply(null, [1].concat(top.map(function (r) { return Math.abs(r.base); })));
      d.querySelector('#m-chart').innerHTML = top.length ? '<div class="bars">' + top.map(function (r) { return '<div class="bl">' + esc(r.name) + '</div><div class="bt"><div class="bb' + (r.base < 0 ? ' n' : '') + '" style="width:' + Math.max(1, Math.abs(r.base) / mx * 100) + '%"></div></div><div class="bv ' + cls(r.base) + '">' + money(r.base) + '</div>'; }).join('') + '</div>' : empty('أضف موردين وقيوداً ليظهر الرسم.');
      EXP.summary = { name: 'ملخص-الأرصدة', head: ['المورد', 'عملة الحساب', 'رصيد افتتاحي', 'إجمالي الوارد', 'إجمالي الصادر', 'الرصيد الحالي', 'بالعملة الأساسية'], rows: list.map(function (r) { return [r.name, r.acur || B.set.base, fmt(r.open), fmt(r.inc), fmt(r.out), fmt(r.bal), fmt(r.base)]; }) };
      d.querySelector('#m-tbl').innerHTML = list.length ? '<div class="tw"><table><thead><tr><th class="l">المورد</th><th class="num">رصيد افتتاحي</th><th class="num">إجمالي الوارد</th><th class="num">إجمالي الصادر</th><th class="num">الرصيد الحالي</th><th class="num">بالعملة الأساسية</th></tr></thead><tbody>' +
        list.map(function (r) { return '<tr><td class="l"><a role="button" tabindex="0" data-sup="' + esc(r.id) + '" style="color:var(--c);font-weight:800;cursor:pointer">' + esc(r.name) + '</a>' + U(r) + '</td><td class="num">' + money(r.open, r.acur) + '</td><td class="num">' + money(r.inc, r.acur) + '</td><td class="num">' + money(r.out, r.acur) + '</td><td class="num ' + cls(r.bal) + '"><b>' + money(r.bal, r.acur) + '</b></td><td class="num ' + cls(r.base) + '">' + money(r.base) + '</td></tr>'; }).join('') +
        '</tbody><tfoot><tr><td class="l">الإجمالي (' + esc(B.set.base) + ')</td><td class="num">' + money(top2) + '</td><td class="num">' + money(ti) + '</td><td class="num">' + money(tout) + '</td><td></td><td class="num">' + money(tb) + '</td></tr></tfoot></table></div>' +
        (list.some(function (r) { return r.acur; }) ? '<div class="note">أرصدة الموردين ذوي الحساب بعملة أجنبية تظهر بعملتهم، وتُحوَّل للعملة الأساسية بسعر اليوم.</div>' : '') + exportBar('summary') : '';
      if (subs.length) d.querySelector('#m-tbl').insertAdjacentHTML('beforeend', '<h2 style="margin:16px 2px 8px">الحسابات الفرعية <small class="muted">(' + subs.length + ')</small></h2><div class="tw"><table><thead><tr><th class="l">الحساب</th><th class="num">إجمالي الوارد</th><th class="num">إجمالي الصادر</th><th class="num">الرصيد الحالي</th></tr></thead><tbody>' +
        subs.map(function (r) { return '<tr><td class="l"><a role="button" tabindex="0" data-sup="' + esc(r.id) + '" style="color:var(--c);font-weight:800;cursor:pointer">' + esc(r.name) + '</a>' + U(r) + '</td><td class="num">' + money(r.inc, r.acur) + '</td><td class="num">' + money(r.out, r.acur) + '</td><td class="num ' + cls(r.bal) + '"><b>' + money(r.bal, r.acur) + '</b></td></tr>'; }).join('') + '</tbody></table></div>');
    }
  };

  /* ---- السجل العام ---- */
  P.log = {
    html: function () {
      return '<h1>السجل العام</h1><p class="sub">كل القيود لكل الموردين، مع الفلترة والبحث.</p>' +
        '<div class="card"><div class="grid"><label class="f"><span>المورد</span><select id="l-sup"></select></label><label class="f"><span>طريقة الدفع</span><select id="l-method"></select></label>' +
        '<label class="f"><span>من تاريخ</span><input id="l-from" type="date"></label><label class="f"><span>إلى تاريخ</span><input id="l-to" type="date"></label>' +
        '<label class="f"><span>بحث في البيان</span><input id="l-q" autocomplete="off"></label></div></div><div id="l-stats" class="stats"></div><div id="l-tbl"></div>';
    },
    init: function (d) { var t; d.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { P.log.fill(d); }, 200); }); d.addEventListener('change', function () { P.log.fill(d); }); },
    fill: function (d) {
      var ss = d.querySelector('#l-sup'), sv = ss.value; ss.innerHTML = supOptions(sv, 'كل الموردين'); ss.value = sv;
      var ms = d.querySelector('#l-method'), mv = ms.value; ms.innerHTML = methodOpts(mv, 'كل الطرق'); ms.value = mv;
      var from = d.querySelector('#l-from').value, to = d.querySelector('#l-to').value, q = norm(d.querySelector('#l-q').value);
      var list = D.entries.filter(function (x) { return (!ss.value || x.sid === ss.value) && (!ms.value || x.method === ms.value) && inRange(x.date, from, to) && (!q || norm(x.desc).indexOf(q) > -1); }).sort(function (a, b) { return byDate(b, a); });
      var si = 0, so = 0; list.forEach(function (x) { si += n(x.inc); so += n(x.out); });
      d.querySelector('#l-stats').innerHTML = list.length ? '<div class="st"><small>عدد القيود</small><b>' + list.length + '</b></div><div class="st"><small>إجمالي الوارد</small><b>' + money(si) + '</b></div><div class="st"><small>إجمالي الصادر</small><b>' + money(so) + '</b></div><div class="stat hi"><span>الصافي</span><b>' + money(si - so) + '</b></div>' : '';
      EXP.log = { name: 'السجل', head: ['المورد', 'التاريخ', 'البيان', 'الوارد', 'الصادر', 'طريقة الدفع'], rows: list.map(function (x) { return [supName(x.sid), x.date, x.desc || '', fmt(x.inc), fmt(x.out), x.method || '']; }) };
      var shown = list.slice(0, 300);
      d.querySelector('#l-tbl').innerHTML = list.length ? '<div class="tw"><table><thead><tr><th class="l">المورد</th><th>التاريخ</th><th>البيان</th><th class="num">الوارد</th><th class="num">الصادر</th><th>طريقة الدفع</th><th class="noprint"></th></tr></thead><tbody>' +
        shown.map(function (x) { var sa = supById(x.sid), ac = sa && sa.acur, am = acc(x, sa); /* المبلغ بعملة الحساب (الليرة للحسابات الفرعية) */ return '<tr><td class="l">' + esc(supName(x.sid)) + '</td><td>' + esc(x.date) + '</td><td class="wrapc">' + esc(x.desc) + curNote(x, ac) + '</td><td class="num">' + (x.inc ? money(am.inc, ac) : '') + '</td><td class="num">' + (x.out ? money(am.out, ac) : '') + '</td><td>' + esc(x.method || '') + '</td><td class="noprint">' + actions(x.id) + '</td></tr>'; }).join('') +
        '</tbody><tfoot><tr><td colspan="3">المجموع (' + list.length + ' قيد)</td><td class="num">' + money(si) + '</td><td class="num">' + money(so) + '</td><td></td><td></td></tr></tfoot></table></div>' +
        (list.length > shown.length ? '<div class="note">يُعرض أحدث 300 قيد، والمجاميع والتصدير تشمل كل النتائج. اختر موردًا أو حدّد التاريخ لرؤية الباقي.</div>' : '') + exportBar('log')
        : empty(D.entries.length ? 'لا توجد قيود مطابقة.' : 'لا توجد قيود بعد.');
    }
  };

  /* ---- الموردون ---- */
  P.suppliers = {
    html: function () {
      return '<h1>الموردون</h1><p class="sub">الرصيد الافتتاحي الموجب يُعامل كوارد، والسالب كصادر.</p>' +
        (can('sup', 'a') ? '<div class="row" style="margin-bottom:12px"><button class="btn grn" data-act="newsup">＋ إضافة مورد</button><button class="btn sec" data-act="newsub">＋ إضافة حساب فرعي</button></div>' : '') +
        /* نموذج المورد في نافذة منبثقة (للإضافة والتعديل) */
        '<div class="dpop" id="s-pop" style="display:none"><div class="dbox" style="max-width:560px"><div class="dhd" style="background:linear-gradient(135deg,#6D2E5B,#8E4A7C)"><button data-act="cancelsup">✕</button><b id="s-h">إضافة مورد</b><span style="min-width:40px"></span></div><div class="dbd"><div class="grid">' +
        '<label class="f"><span>اسم المورد</span><input id="s-name" autocomplete="off"></label><label class="f"><span>رصيد افتتاحي</span><input id="s-open" ' + IN + '></label>' +
        '<label class="f"><span>رقم الجوال</span><input id="s-phone" inputmode="tel"></label><label class="f"><span>الرقم الضريبي</span><input id="s-tax" inputmode="numeric"></label>' +
        '<label class="f"><span>عملة الحساب</span><select id="s-acur"></select></label>' +
        '<label class="f"><span>نوع الحساب</span><select id="s-kind"><option value="">مورد</option><option value="sub">حساب فرعي (مصروفات، رواتب، مشتريات نقدية…)</option></select></label>' +
        '<label class="f wide"><span>ملاحظات</span><input id="s-note"></label></div><div class="note">اختر الدولار لمورد تتعامل معه بالدولار: رصيده يُحسب بالدولار وكل قيد يُحوَّل بسعر يومه.</div><div id="s-err"></div>' +
        '<div class="row" style="margin-top:12px"><button class="btn grn" data-act="savesup" id="s-save">إضافة المورد</button><button class="btn sec" data-act="cancelsup" id="s-cancel">إلغاء</button></div></div></div></div>' +
        '<div id="s-tbl"></div>';
    },
    init: function (d) {
      d.addEventListener('click', function (e) {
        if (e.target.id === 's-pop') { editSup = null; clearSup(d); return; } /* الضغط خارج النافذة يغلقها */
        var b = e.target.closest('[data-act]'); if (!b) return; var a = b.dataset.act;
        if (a === 'savesup') {
          var name = d.querySelector('#s-name').value.trim(), err = d.querySelector('#s-err'), show = function (t) { err.innerHTML = '<div class="msg">' + esc(t) + '</div>'; };
          if (!name) return show('اكتب اسم المورد.');
          if (D.suppliers.some(function (s) { return s.id !== editSup && norm(s.name) === norm(name); })) return show('المورد موجود مسبقاً.');
          var old = editSup ? D.suppliers.find(function (s) { return s.id === editSup; }) : null;
          var rec = Object.assign({}, old || {}, { name: name, opening: n(d.querySelector('#s-open').value), phone: d.querySelector('#s-phone').value.trim(), tax: d.querySelector('#s-tax').value.trim(), note: d.querySelector('#s-note').value.trim(), acur: d.querySelector('#s-acur').value, kind: d.querySelector('#s-kind').value });
          busy(b, true);
          put('suppliers', rec).then(function (r) { busy(b, false); if (r) { ok(old ? 'تم حفظ التعديل' : 'تمت إضافة المورد'); editSup = null; clearSup(d); } });
        }
        if (a === 'cancelsup') { editSup = null; clearSup(d); }
        if (a === 'newsup' || a === 'newsub') { editSup = null; clearSup(d); if (a === 'newsub') { d.querySelector('#s-kind').value = 'sub'; d.querySelector('#s-h').textContent = 'إضافة حساب فرعي'; d.querySelector('#s-save').textContent = 'إضافة الحساب'; } supPop(d, true); }
        if (a === 'editsup') {
          var s = supById(b.dataset.id); if (!s) return; editSup = s.id;
          d.querySelector('#s-name').value = s.name; d.querySelector('#s-open').value = s.opening || ''; d.querySelector('#s-phone').value = s.phone || ''; d.querySelector('#s-tax').value = s.tax || ''; d.querySelector('#s-note').value = s.note || ''; d.querySelector('#s-acur').value = s.acur || ''; d.querySelector('#s-kind').value = s.kind === 'sub' ? 'sub' : '';
          d.querySelector('#s-h').textContent = s.kind === 'sub' ? 'تعديل حساب فرعي' : 'تعديل مورد'; d.querySelector('#s-save').textContent = 'حفظ التعديل'; supPop(d, true);
        }
        if (a === 'delsup') armDelete(b, function () {
          var s = supById(b.dataset.id); if (!s) return;
          if (D.entries.some(function (x) { return x.sid === s.id; })) { bad('لا يمكن حذف مورد له قيود مسجلة.'); return; }
          del('suppliers', s.id).then(function (r) { if (r) ok('تم حذف المورد'); });
        });
      });
    },
    fill: function (d) {
      var ac = d.querySelector('#s-acur'), av = ac.value; ac.innerHTML = '<option value="">' + esc(B.set.base) + ' (الأساسية)</option>' + ((B.set && B.set.curs) || []).map(function (c) { return '<option>' + esc(c.code) + '</option>'; }).join(''); ac.value = av;
      var t = totals(), list = sortedSup();
      EXP.suppliers = { name: 'الموردون', head: ['المورد', 'عملة الحساب', 'رصيد افتتاحي', 'الجوال', 'الرقم الضريبي', 'عدد القيود', 'الرصيد الحالي', 'ملاحظات'], rows: list.map(function (s) { return [s.name, s.acur || B.set.base, fmt(s.opening), s.phone || '', s.tax || '', t[s.id].n, fmt(balanceOf(s.id)), s.note || '']; }) };
      /* الموردون ثم الحسابات الفرعية في جدولين منفصلين */
      var TB = function (L, h) { return '<h2 style="margin:14px 2px 8px">' + h + ' <small class="muted">(' + L.length + ')</small></h2>' + '<div class="tw"><table><thead><tr><th class="l">المورد</th><th class="num">رصيد افتتاحي</th><th>الجوال</th><th>الرقم الضريبي</th><th>القيود</th><th class="num">الرصيد الحالي</th><th>ملاحظات</th><th class="noprint"></th></tr></thead><tbody>' +
        L.map(function (s) { var b = balanceOf(s.id); return '<tr><td class="l"><b>' + esc(s.name) + '</b>' + (s.acur ? ' <span class="badge">' + esc(s.acur) + '</span>' : '') + '</td><td class="num">' + money(s.opening, s.acur) + '</td><td>' + esc(s.phone || '') + '</td><td>' + esc(s.tax || '') + '</td><td>' + t[s.id].n + '</td><td class="num ' + cls(b) + '"><b>' + fmtA(b, s.acur) + unitOf(s) + '</b></td><td class="wrapc">' + esc(s.note || '') + '</td><td class="noprint"><button class="btn sec sm" data-act="editsup" data-id="' + esc(s.id) + '">تعديل</button> <button class="btn warn sm" data-act="delsup" data-id="' + esc(s.id) + '">حذف</button></td></tr>'; }).join('') +
        '</tbody></table></div>'; };
      var LS = list.filter(function (s) { return s.kind !== 'sub'; }), LB = list.filter(function (s) { return s.kind === 'sub'; });
      d.querySelector('#s-tbl').innerHTML = list.length ? (LS.length ? TB(LS, 'الموردون') : '') + (LB.length ? TB(LB, 'الحسابات الفرعية') : '') + exportBar('suppliers') : empty('لا يوجد موردون بعد. أضف أول مورد من زر «إضافة مورد».');
    }
  };
  function clearSup(d) {
    ['#s-name', '#s-open', '#s-phone', '#s-tax', '#s-note', '#s-acur', '#s-kind'].forEach(function (s) { d.querySelector(s).value = ''; });
    d.querySelector('#s-h').textContent = 'إضافة مورد'; d.querySelector('#s-save').textContent = 'إضافة المورد'; d.querySelector('#s-err').innerHTML = '';
    supPop(d, false);
  }
  function supPop(d, on) {
    var p = d.querySelector('#s-pop'); if (!p) return;
    p.style.display = on ? 'flex' : 'none'; document.body.style.overflow = on ? 'hidden' : '';
    if (on) setTimeout(function () { var i = d.querySelector('#s-name'); if (i) i.focus(); }, 50);
  }

  /* ---- سجل التعديلات ---- */
  P.audit = {
    html: function () {
      return '<h1>سجل التعديلات</h1><p class="sub">من أضاف أو عدّل أو حذف، وماذا ومتى. آخر 300 عملية.</p>' +
        '<div class="card"><div class="grid"><label class="f"><span>بحث</span><input id="a-q" autocomplete="off" placeholder="مورد، مستخدم، عملية…"></label></div></div><div id="a-tbl"></div>';
    },
    init: function (d) { d.addEventListener('input', function () { P.audit.fill(d); }); },
    fill: function (d) {
      var q = norm(d.querySelector('#a-q').value);
      var list = D.audit.slice().sort(function (a, b) { return (b.at || 0) - (a.at || 0); }).filter(function (x) { return !q || [x.user, x.action, x.target, x.detail].some(function (v) { return norm(v).indexOf(q) > -1; }); }).slice(0, 300);
      var dt = function (ms) { var o = new Date(ms); return o.getFullYear() + '-' + pad(o.getMonth() + 1) + '-' + pad(o.getDate()) + ' ' + pad(o.getHours()) + ':' + pad(o.getMinutes()); };
      EXP.audit = { name: 'سجل-التعديلات', head: ['التاريخ والوقت', 'المستخدم', 'العملية', 'المورد', 'التفاصيل'], rows: list.map(function (x) { return [dt(x.at), x.user, x.action, x.target, x.detail || '']; }) };
      d.querySelector('#a-tbl').innerHTML = list.length ? '<div class="tw"><table><thead><tr><th>التاريخ والوقت</th><th>المستخدم</th><th>العملية</th><th>المورد</th><th>التفاصيل</th></tr></thead><tbody>' +
        list.map(function (x) { return '<tr><td>' + dt(x.at) + '</td><td>' + esc(x.user) + '</td><td>' + esc(x.action) + '</td><td>' + esc(x.target) + '</td><td class="wrapc">' + esc(x.detail || '') + '</td></tr>'; }).join('') + '</tbody></table></div>' + exportBar('audit')
        : empty('لا توجد عمليات مسجلة بعد.');
    }
  };

  /* ---- العرض ---- */
  function show(v) {
    var view = document.getElementById('view');
    cur = MAP[v] || 'entry'; pageEl = null;
    if (!loaded) {
      view.innerHTML = '<div class="muted"><span class="spin"></span>جارٍ تحميل قيود الموردين…</div>';
      ensure().then(function () { if (CUR === v) show(v); }, function (e) {
        if (CUR === v) view.innerHTML = '<div class="muted">تعذّر تحميل قيود الموردين: ' + esc(errMsg(e)) + '<br><br><button class="btn sec" onclick="go(CUR)">إعادة المحاولة</button></div>';
      });
      return;
    }
    var d = document.createElement('div'); d.innerHTML = P[cur].html(); view.replaceChildren(d); pageEl = d;
    if (P[cur].init) P[cur].init(d);
    P[cur].fill(d);
  }
  document.addEventListener('click', function (e) {
    if (!MAP[CUR]) return;
    var b = e.target.closest('[data-act="editentry"]');
    if (b && cur !== 'entry') { editEntry = b.dataset.id; go('sentry'); return; }
    var g = e.target.closest('[data-act="delentry"]');
    if (g && cur !== 'entry') { armDelete(g, function () { delEntry(g.dataset.id); }); return; }
    var x = e.target.closest('[data-act^="exp-"]');
    if (x) doExport(x.dataset.act.slice(4), x.dataset.id, x);
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && loaded && MAP[CUR]) reload(true); });

  return { supRec: function (nm) { return supById(nm); }, curSup: function () { return stmtSup; },
    bal: function (sid) { var L = ledger(sid), s = supById(sid); return L.length ? L[L.length - 1].bal : n(s && s.opening); },
    balAfter: function (sid, link) { return ensure().then(function () { if (!supById(sid)) return null; var e = ledger(sid).filter(function (x) { return x.link === link; }); e = e[e.length - 1]; return e ? { bal: e.bal, acur: supById(sid).acur || '' } : null; }); },
    openStmt: function (name) { stmtSup = name; go('sstmt'); }, show: show, quiet: function () { if (loaded) reload(true); }, reload: function () { return reload(false); }, prefetch: function () { ensure().catch(function () {}); }, homeStat: homeStat, ensure: ensure, isLoaded: function () { return loaded; },
    /* خلاصة كل مورد لبطاقات الرئيسية */
    cards: function () {
      var t = totals(), lp = {}, le = {};
      D.entries.forEach(function (e) { var d = e.date || ''; if (d > (le[e.sid] || '')) le[e.sid] = d; if (n(e.out) > 0 && d > (lp[e.sid] || '')) lp[e.sid] = d; });
      return D.suppliers.map(function (s) { var r = t[s.id] || { inc: 0, out: 0, n: 0 }; return { name: s.name, acur: s.acur || '', bal: n(s.opening) + r.inc - r.out, base: baseOf(s.id), inc: r.inc, out: r.out, n: r.n, lastPay: lp[s.id] || '', last: le[s.id] || '' }; });
    } };
})();


