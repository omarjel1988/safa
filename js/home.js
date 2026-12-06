/* ---------- العملات ---------- */
function curList() { var s = B.set || { base: '', curs: [] }; return [s.base].concat(s.curs.map(function (c) { return c.code; })); }
/* 3.6: سعر الليرة يُعرض ويُكتب «ليرة لكل دولار» (15,325)؛ النظام يخزن «دولار لكل ليرة» — أي رقم > 50 يُقلب عند القراءة (هنا وفي الخادم spRate_) */
function rateShow(r) { r = Number(r) || 0; return r > 0 && r < 0.02 ? String(Math.round(1 / r)) : (r ? String(r) : ''); }
function rateNorm(v) { var r = num(v); return r > 50 ? String(1 / r) : v; }
function curDefRate(c) {
  if (!c || c === B.set.base) return '';
  var x = B.set.curs.filter(function (z) { return z.code === c; })[0];
  return x && x.rate > 0 ? rateShow(x.rate) : '';
}
function curFill(sel, inp, wrap, cb) {
  var v = sel.value, list = curList();
  sel.innerHTML = list.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('');
  if (v && list.indexOf(v) > -1) sel.value = v;
  if (!sel._bound) {
    sel._bound = 1;
    sel.addEventListener('change', function () { inp.value = curDefRate(sel.value); curShow(sel, wrap); if (cb) cb(); });
    if (cb) inp.addEventListener('input', cb);
  }
  curShow(sel, wrap);
}
/* ===== سعر الدولار من sp-today.com حسب تاريخ العملية (3.5) — webFxRate: متوسط الشراء والمبيع بالليرة القديمة =====
   يملأ خانة سعر الليرة تلقائيًا (بنفس صيغة النظام: دولار لكل ليرة = 1 ÷ السعر) ما لم تُكتب يدويًا (inp._man)، مع سطر يوضح المصدر.
   الذاكرة في الجهاز safa_fx (سعر اليوم يُعاد جلبه بعد 3 ساعات). */
var FXC = lsJ('safa_fx', {});
function fxGet(ds) {
  var x = FXC[ds];
  if (x && (ds !== todayStr() || Date.now() - x.t < 3 * 36e5)) return Promise.resolve(x);
  return call('webFxRate', { date: ds }).then(function (r) {
    if (!r || !(r.syp > 0)) return null;
    FXC[ds] = { syp: r.syp, d: r.d, t: Date.now() }; lsS('safa_fx', FXC); return FXC[ds];
  });
}
function fxHook(dId, cId, rId, wId, man) {
  var dt = $(dId), sel = $(cId), inp = $(rId), wrap = $(wId); if (!dt || !sel || !inp || !wrap) return;
  inp._man = !!man;
  var run = function () { fxFill(dt, sel, inp, wrap); };
  wrap._fx = run;
  if (!inp._fxb) {
    inp._fxb = 1;
    inp.addEventListener('input', function (e) { if (e.isTrusted) { inp._man = 1; run(); } });
    dt.addEventListener('change', run); sel.addEventListener('change', function () { inp._man = 0; run(); });
  }
  run();
}
function fxFill(dt, sel, inp, wrap) {
  if (!B || !B.set) return;
  var cur = sel.value && sel.value !== B.set.base ? sel.value : (wrap._force || ''), hint = $('.fxh', wrap);
  if (cur !== 'ل.س') { if (hint) hint.innerHTML = ''; return; }
  if (!hint) { hint = document.createElement('small'); hint.className = 'fxh'; hint.style.cssText = 'display:block;color:var(--mut);font-size:12px;margin-top:3px'; wrap.appendChild(hint); }
  var ds = dt.value || todayStr();
  fxGet(ds).then(function (x) {
    if (!x || (dt.value || todayStr()) !== ds) return;
    var v = 1 / x.syp, cv = num(inp.value), same = Math.abs((cv > 50 ? 1 / cv : cv) - v) < v * 1e-4;
    hint.innerHTML = '📈 الليرة اليوم (' + esc(x.d) + '): <b>' + ls0(x.syp) + '</b> ل.س للدولار' + (inp._man && !same ? ' · <a href="#" onclick="event.preventDefault();var w=this.closest(\'.f\'),i=w.querySelector(\'input\');i._man=0;w._fx&&w._fx()">استخدمه</a>' : '');
    if (!inp._man && !same) { inp.value = String(x.syp); inp.dispatchEvent(new Event('input')); }
  }).catch(function () { hint.innerHTML = ''; });
}
function curSet(sel, inp, wrap, cur, rate) {
  if (cur && !$$('option', sel).some(function (o) { return o.value === cur; })) sel.insertAdjacentHTML('beforeend', '<option>' + esc(cur) + '</option>');
  sel.value = cur || B.set.base;
  inp.value = cur ? rateShow(rate) : '';
  curShow(sel, wrap);
}
function curRateOf(sel, inp) { if (!sel || !sel.value || sel.value === B.set.base) return 1; var r = num(inp.value); if (r > 50) r = 1 / r; return r > 0 ? r : 1; }
function curNote(x, ac) {
  if (!x || !x.cur || (ac && x.cur === ac)) return ''; /* قيد بعملة الحساب نفسها: لا حاجة لشارة التحويل */
  var a = x.inc || x.out || 0;
  return ' <span class="badge">' + money(a / (x.rate || 1), x.cur) + ' × ' + fmtRate(x.rate, x.cur) + '</span>';
}

/* ---------- رمز الدخول ---------- */
var TOK = (function () { try { return localStorage.getItem('safa_tok') || ''; } catch (e) { return ''; } })();
var PINP = null;
function setTok(t) { TOK = t || ''; try { if (TOK) localStorage.setItem('safa_tok', TOK); else localStorage.removeItem('safa_tok'); } catch (e) { /* */ } }
/* شريط التحميل أعلى الشاشة (مثل غدق) — يظهر ما دام هناك طلب جارٍ للخادم */
var LOADN = 0;
function loadBar(d) {
  LOADN = Math.max(0, LOADN + d);
  var el = document.getElementById('loadbar');
  if (!el) { el = document.createElement('div'); el.id = 'loadbar'; document.body.appendChild(el); }
  el.style.display = LOADN ? 'block' : 'none';
  if (window.RT && RT.spin) RT.spin(d);
}
/* الطلب الفعلي للخادم؛ call (tools.js) = الذاكرة المؤقتة فوقه */
function callNet(fn) {
  var a = Array.prototype.slice.call(arguments, 1);
  loadBar(1);
  return new Promise(function (res, rej) {
    google.script.run.withSuccessHandler(res).withFailureHandler(function (e) {
      if (/PIN_REQUIRED/.test(errMsg(e))) pinGate().then(function () { call.apply(null, [fn].concat(a)).then(res, rej); }, rej);
      else rej(e);
    }).api(fn, a.concat([TOK]));
  }).then(function (v) { loadBar(-1); return v; }, function (e) { loadBar(-1); throw e; });
}
function pinGate() {
  if (PINP) return PINP;
  PINP = new Promise(function (res) {
    var o = document.createElement('div'); o.id = 'pin'; o.className = 'lgate';
    o.innerHTML = RT.gateHead('تسجيل الدخول') + '<form><input id="pinu" placeholder="اسم المستخدم" autocomplete="username" autocapitalize="off" spellcheck="false" value="' + esc(lastUser()) + '" style="letter-spacing:0;font-size:18px;margin-bottom:8px;direction:ltr;text-align:center"><input id="pinin" type="password" placeholder="كلمة المرور" autocomplete="current-password" maxlength="40"><button class="lbtn">دخول</button><div id="pine" class="lerr"></div></form></div>';
    document.body.appendChild(o);
    var inp = $('#pinin', o);
    setTimeout(function () { inp.focus(); }, 60);
    $('form', o).onsubmit = function (ev) {
      ev.preventDefault();
      var b = $('button', o); busy(b, true);
      var u = String($('#pinu', o).value || '').trim().toLowerCase() || 'admin', prev = lastUser();
      google.script.run.withSuccessHandler(function (r) {
        setTok(r.tok); try { localStorage.setItem('safa_user', u); } catch (e) { /* */ }
        if (r.me && window.B) { B.me = r.me; applyMe(); }
        o.remove(); PINP = null;
        /* مستخدم مختلف على هذا الجهاز: امسح البيانات المحفوظة للمستخدم السابق وأعد التحميل */
        if (prev !== u) { try { localStorage.removeItem('safa_alr'); localStorage.removeItem('safa_jhints'); localStorage.removeItem('safa_qc'); } catch (e) { /* */ } RT.clearCache().then(function () { location.reload(); }); return; }
        res();
      })
        .withFailureHandler(function (e) { busy(b, false); inp.value = ''; $('#pine', o).textContent = errMsg(e); })
        .api('webCheckPin', [en(inp.value), secDev(), u]);
    };
  });
  return PINP;
}

/* ---------- الرسم البياني ---------- */
function chartSvg(labels, series) {
  var W = 700, H = 230, pb = 28, pt = 12, n = labels.length, g = series.length, max = 1, out = '';
  series.forEach(function (s) { s.v.forEach(function (x) { if (x > max) max = x; }); });
  var bw = W / n, w = Math.max(3, bw * 0.78 / g);
  for (var i = 0; i < n; i++) {
    series.forEach(function (s, j) {
      var h = Math.max(0, (H - pb - pt) * (s.v[i] / max)), x = i * bw + bw * 0.11 + j * w;
      out += '<rect x="' + x.toFixed(1) + '" y="' + (H - pb - h).toFixed(1) + '" width="' + Math.max(1, w - 1).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="2" fill="' + s.c + '"><title>' + esc(s.n + ' — ' + labels[i] + ': ' + (s.fm || money)(s.v[i])) + '</title></rect>';
    });
    out += '<text x="' + (i * bw + bw / 2).toFixed(1) + '" y="' + (H - 9) + '" text-anchor="middle" font-size="11" fill="#637082">' + esc(labels[i]) + '</text>';
  }
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="direction:ltr;display:block" role="img"><line x1="0" x2="' + W + '" y1="' + (H - pb) + '" y2="' + (H - pb) + '" stroke="#DCE3EB"/>' + out + '</svg>' +
    '<div class="leg">' + series.map(function (s) { return '<span><i style="background:' + s.c + '"></i>' + esc(s.n) + '</span>'; }).join('') + '</div>';
}
/* المشتريات بالدولار، واليومية (المقبوضات/المدفوعات) بالليرة في رسم مستقل لاختلاف العملة */
var SER = function (rows) {
  return [{ n: 'المشتريات ($)', c: '#2E6DA4', v: rows.map(function (m) { return m.p; }) }];
};
var SERJ = function (rows) {
  var g = function (m, f) { return m['l' + f] != null ? m['l' + f] : m[f]; };
  return [{ n: 'المقبوضات (ل.س)', c: '#13907F', fm: lsy, v: rows.map(function (m) { return g(m, 'inn'); }) }, { n: 'المدفوعات (ل.س)', c: '#EF6C00', fm: lsy, v: rows.map(function (m) { return g(m, 'out'); }) }];
};

/* ---------- الرئيسية: لوحة المؤشرات والبحث ---------- */
var DASH = null, GQ = '', GR = null;
window.addEventListener('rt-uname', function () { var h = document.getElementById('hello'); if (h) h.innerHTML = RT.greet(); });
function dateLine() { return RT.dateLine(); }
/* 3.17: الخادم قد يعيد آخر لوحة محسوبة (stale) فورًا؛ نطلب الحديثة في الخلفية ونعيد الرسم */
function dashGot(d) {
  DASH = d; if (CUR === 'home' && $('#kpis')) renderDash();
  if (d && d.stale && !dashGot.p) dashGot.p = call('webDash', { fresh: 1 }).then(function (x) { dashGot.p = null; DASH = x; if (CUR === 'home' && $('#kpis')) renderDash(); }, function () { dashGot.p = null; });
}
function vHome() {
  $('#view').innerHTML =
    '<div class="hero"><h2 id="hello">' + RT.greet() + '</h2><p>' + RT.dateHtml() + '</p></div>' +
    '<div class="tiles">' +
    tile('p', 'inv', 'فواتير الشراء', 'إدخال فاتورة، الفواتير، البحث، الأصناف، مقارنة الأسعار', B.items.length + ' صنف · ' + B.suppliers.length + ' مورد') +
    tile('j', 'jentry', 'اليومية', 'إدخال اليومية، الملخص اليومي، البحث والتقارير', 'الرصيد الحالي: ' + (B.bal.lcash != null ? fmtL(B.bal.lcash) : money(B.bal.cash))) +
    tile('s', 'sentry', 'قيود الموردين', 'إدخال قيد، كشف حساب، ملخص الأرصدة، السجل', SUP.homeStat()) +
    tile('b', 'pos', 'المبيعات', 'بيع بالباركود والكاميرا، فواتير البيع، الأسعار', 'يعمل دون اتصال') +
    '</div>' +
    '<div id="kpis" class="kpis" style="margin-top:14px"><div class="muted" style="grid-column:1/-1"><span class="spin"></span>جارٍ تجهيز اللوحة…</div></div>' +
    '<div id="dash2"></div>';
  try { if (window.RT && RT.homeComm) RT.homeComm($('#view')); } catch (e) { /* 3.50 */ }
  /* 3.85: لوحة المؤشرات وسعر الصرف فقط لمن يرى الشراء أو اليومية أو الموردين؛ غيره (المبيعات فقط) يرى بطاقة المبيعات */
  if (!dashOk()) { $('#kpis').innerHTML = ''; salesHome(); return; }
  if (DASH) renderDash();
  call('webDash').then(dashGot).catch(function () { var k = $('#kpis'); if (k && CUR === 'home' && !DASH) k.innerHTML = ''; });
  homeRates(); /* سعر الصرف اليوم (tools.js) */
}
/* قيود الموردين ← ملخص الأرصدة: بطاقات الموردين مع بحث وترتيب (الضغط على البطاقة يفتح كشف المورد) */
function supCards() {
  var box = $('#supc'); if (!box) return;
  if (!SUP.isLoaded()) { box.innerHTML = '<div class="muted"><span class="spin"></span>جارٍ تحميل الموردين…</div>'; SUP.ensure().catch(function () { box.innerHTML = ''; }); return; }
  if (!$('#sq2')) {
    var so = localStorage.getItem('safa_supsort') || 'bal';
    box.innerHTML = '<div class="sbar" style="margin-top:0"><input id="sq2" placeholder="بحث سريع في الموردين…" oninput="supCardsDraw()">' +
      '<select id="ss2" onchange="localStorage.setItem(\'safa_supsort\', this.value); supCardsDraw()">' +
      [['bal', 'ترتيب: الرصيد من الأكبر'], ['last', 'ترتيب: آخر حركة'], ['name', 'ترتيب: الاسم']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === so ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select></div><div id="scards" class="scards"></div>';
  }
  supCardsDraw();
}
function supCardsDraw() {
  var box = $('#scards'); if (!box) return;
  var q = ($('#sq2').value || '').trim().toLowerCase(), so = $('#ss2').value;
  var L = SUP.cards().filter(function (x) { return !q || x.name.toLowerCase().indexOf(q) > -1; });
  if (so === 'bal') L.sort(function (a, b) { return b.base - a.base; });
  else if (so === 'last') L.sort(function (a, b) { return (b.last || '').localeCompare(a.last || ''); });
  else L.sort(function (a, b) { return a.name.localeCompare(b.name, 'ar'); });
  /* الموردون أولًا ثم الحسابات الفرعية تحت عنوان منفصل */
  var LS = L.filter(function (x) { return SUBN.indexOf(x.name) < 0; }), LB = L.filter(function (x) { return SUBN.indexOf(x.name) > -1; });
  L = LS.concat(LB);
  SUPC = L;
  box.innerHTML = L.length ? L.map(function (x, i) {
    var u = ' <small style="color:var(--mut);font-weight:500">' + esc(csym(x.acur)) + '</small>';
    return '<div class="sacc" onclick="SUP.openStmt(SUPC[' + i + '].name)"><div class="n">' + esc(x.name) + '</div>' +
      '<div class="bal' + (x.bal < 0 ? ' neg' : '') + '">' + fmtA(x.bal, x.acur) + u + '</div>' +
      '<div class="m"><span>وارد ' + money(x.inc, x.acur) + '</span><span>صادر ' + money(x.out, x.acur) + '</span></div>' +
      '<div class="m" style="margin-top:4px"><span>' + x.n + ' قيد</span><span>آخر دفعة ' + (x.lastPay || '—') + '</span></div></div>';
  }).map(function (h, i) { return i === LS.length && LB.length ? '<h2 class="schd" style="grid-column:1/-1;margin:10px 2px 0">الحسابات الفرعية</h2>' + h : h; }).join('') : '<div class="card muted">لا يوجد مورد بهذا الاسم</div>';
}
var SUPC = [];
/* الرئيسية: تذكير اليومية + مقارنة بنفس الشهر من العام الماضي */
var MNS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
function homeExtras(d) {
  var old = $('#jban'); if (old) old.remove(); old = $('#lyc'); if (old) old.remove();
  salesHome(); /* 3.17: أُلغيت بطاقة التنبيهات الذكية (alertsCard) بطلب المستخدم */
  var cP = can('pur', 'v'), cJ = can('jour', 'v');
  if (cJ && d.lastJ !== undefined && d.today && d.lastJ !== d.today && localStorage.getItem('u3_jban') !== d.today) {
    var hero = $('#view .hero');
    if (hero) hero.insertAdjacentHTML('afterend', '<div class="jban noprint" id="jban"><span>📒 لم تُدخل يومية اليوم بعد' + (d.lastJ ? ' — آخر يومية ' + esc(d.lastJ) : '') + '</span><span style="display:flex;gap:6px"><button onclick="go(\'jentry\')">إدخال الآن</button><button class="l" onclick="localStorage.setItem(\'u3_jban\', DASH.today); this.closest(\'.jban\').remove()">لاحقًا</button></span></div>');
  }
  if (d.ly && (cP || cJ)) {
    var L = d.ly, mo = MNS[(L.m || 1) - 1] + ' ' + L.y, ch = L.ptd ? (d.pMonth - L.ptd) / L.ptd * 100 : null;
    var c = function (t, v, s2) { return '<div class="c"><small>' + t + '</small><b>' + v + '</b>' + (s2 ? '<small>' + s2 + '</small>' : '') + '</div>'; };
    $('#kpis').insertAdjacentHTML('afterend', '<div class="card lyc" id="lyc"><h2>مقارنة بـ ' + esc(mo) + '</h2><div class="g">' +
      (cP ? c('مشتريات هذا الشهر حتى اليوم', money(d.pMonth), ch === null ? 'لا توجد مشتريات في نفس الفترة من العام الماضي' : (ch >= 0 ? '⬆ ' : '⬇ ') + Math.abs(ch).toFixed(0) + '% عن نفس الفترة (' + money(L.ptd) + ')') +
      c('مشتريات ' + esc(mo) + ' كاملًا', money(L.p), L.n + ' فاتورة') : '') +
      (cJ ? c('مقبوضات ' + esc(mo), jm(L.linn, L.inn), 'هذا الشهر: ' + jm(d.ljin, d.jin)) +
      c('مدفوعات ' + esc(mo), jm(L.lout, L.out), 'هذا الشهر: ' + jm(d.ljout, d.jout)) : '') + '</div></div>');
  }
}
/* ===== التنبيهات الذكية (الرئيسية) — الخادم webAlerts: ارتفاع الأسعار، سعر صرف شاذ في اليومية، رصيد صندوق سالب،
   قيود مدفوعات غير مرحّلة، موردون بلا دفعة منذ 45 يومًا. تُجلب مرة في الجلسة (ALR) وتُحفظ للعرض دون اتصال؛ «جديد» إن تغيّرت منذ آخر اطلاع ===== */
var ALR = null, ALRP = null, ALRALL = false;
/* بطاقة المبيعات في الرئيسية (3.6): مبيعات اليوم + أصناف أوشكت على النفاد */
function salesHome() {
  if (!canTab('pos') && !canTab('stock')) return;
  call('webSalesToday').then(function (r) {
    var kp = $('#kpis') || $('#alr'); if (!kp || CUR !== 'home' || !r) return;
    var box = $('#slh'); if (!box) { kp.insertAdjacentHTML('beforebegin', '<div class="card noprint" id="slh" style="border-inline-start:4px solid #8E2440"></div>'); box = $('#slh'); }
    box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;cursor:pointer" onclick="go(\'sinv\')"><b>🛒 مبيعات اليوم</b><b style="font-size:18px">' + ls0(r.s) + ' <small>ل.س</small></b></div>' +
      '<div class="note" style="margin:2px 0 0">' + r.n + ' فاتورة' + (r.out ? ' · <span style="color:var(--red)">' + r.out + ' صنف نفد</span>' : '') + '</div>' +
      (r.nlow ? '<div style="margin-top:8px;cursor:pointer" onclick="go(\'stock\')"><b style="color:#E65100">⚠️ أوشك على النفاد (' + r.nlow + ')</b><div class="note" style="margin:2px 0 0">' + r.low.map(function (x) { return esc(x.n) + ' (' + ls0(x.st) + ')'; }).join('، ') + (r.nlow > r.low.length ? ' …' : '') + '</div></div>' : '');
  }).catch(function () { });
}
function alertsCard() {
  var put = function (r) {
    var box = $('#alr'), kp = $('#kpis'); if (!kp) return;
    if (!box) { kp.insertAdjacentHTML('beforebegin', '<div class="card alr noprint" id="alr"></div>'); box = $('#alr'); }
    var A = (r && r.items) || [];
    if (!A.length) { box.innerHTML = '<div class="alh"><b>🔔 التنبيهات الذكية</b><small>✅ لا شيء يحتاج انتباهك' + (r && r.at ? ' — ' + esc(r.at) : '') + '</small></div>'; return; }
    var sig = A.map(function (x) { return x.t + (x.row || x.title) + (x.date || ''); }).join('|'), seen = localStorage.getItem('safa_alr_seen') === sig;
    var show = ALRALL ? A : A.slice(0, 3);
    box.innerHTML = '<div class="alh"><b>🔔 التنبيهات الذكية <span class="alc">' + A.length + '</span>' + (seen ? '' : ' <span class="aln">جديد</span>') + '</b><small>' + esc(r.at || '') + '</small></div>' +
      '<div class="all">' + show.map(function (x, i) { return alertRow(x, i); }).join('') + '</div>' +
      (A.length > 3 ? '<button class="btn sec sm" onclick="ALRALL=!ALRALL;alertsCard()">' + (ALRALL ? 'عرض أقل' : 'عرض كل التنبيهات (' + A.length + ')') + '</button>' : '');
    [].forEach.call(box.querySelectorAll('.ali[data-i]'), function (el) { el.onclick = function () { localStorage.setItem('safa_alr_seen', sig); alertGo(A[+el.getAttribute('data-i')]); }; });
    if (ALRALL) localStorage.setItem('safa_alr_seen', sig);
  };
  if (ALR) { put(ALR); return; }
  try { var c = JSON.parse(localStorage.getItem('safa_alr') || 'null'); if (c) put(c); } catch (e) { /* */ }
  if (!ALRP) ALRP = call('webAlerts', { rise: riseTh() }).then(function (r) { ALR = r; try { localStorage.setItem('safa_alr', JSON.stringify(r)); } catch (e) { /* */ } if ($('#kpis')) put(r); }).catch(function () { ALRP = null; });
}
function alertRow(x, i) {
  var ic = { price: '📈', rate: '💱', neg: '⚠️', unposted: '📝', unpaid: '⏳' }[x.t] || '🔔', t = '', d = '';
  if (x.t === 'price') { t = 'ارتفاع سعر: ' + esc(x.title.replace(/^⬆ /, '')); d = '<b class="neg">+' + x.pct + '%</b> من ' + money(x.from, x.cur) + ' إلى ' + money(x.to, x.cur) + ' · ' + esc(x.sup) + ' · ' + esc(x.date); }
  else if (x.t === 'rate') { t = 'سعر صرف غير معتاد: ' + esc(x.title); d = esc(x.date) + ' · 1 $ = ' + lsy(x.v) + ' (المعتاد ≈ ' + lsy(x.med) + ')'; }
  else if (x.t === 'neg') { t = 'رصيد الصندوق سالب'; d = esc(x.date) + ' · ' + lsy(x.v); }
  else if (x.t === 'unposted') { t = 'مدفوعات غير مرحّلة لأي حساب: ' + esc(x.title); d = esc(x.date) + ' · ' + lsy(x.amt); }
  else if (x.t === 'unpaid') { t = esc(x.title) + ': لا دفعة منذ ' + (x.days > 9000 ? 'البداية' : x.days + ' يومًا'); d = 'الرصيد ' + money(x.bal, x.acur) + (x.last ? ' · آخر دفعة ' + esc(x.last) : ''); }
  return '<div class="ali' + (x.lvl > 1 ? ' hi' : '') + '" data-i="' + i + '"><span class="aic">' + ic + '</span><div><b>' + t + '</b><small>' + d + '</small></div></div>';
}
function alertGo(x) {
  if (!x) return;
  if (x.t === 'unpaid') SUP.openStmt(x.title);
  else if (x.t === 'rate' || x.t === 'neg' || x.t === 'unposted') dayPop(x.date);
  else if (x.t === 'price') go('pprice');
}
function renderDash() {
  var d = DASH, ch = d.pPrev ? (d.pMonth - d.pPrev) / d.pPrev * 100 : null;
  var K = function (c, t, v, s) { return '<div class="kpi" style="--k:' + c + '"><span>' + t + '</span><b>' + v + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</div>'; };
  var cP = can('pur', 'v'), cJ = can('jour', 'v'), cS = can('sup', 'v'); /* 3.85: كل مؤشر لمن يرى قسمه فقط */
  $('#kpis').innerHTML =
    (cP ? K('#1F4E79', 'مشتريات هذا الشهر', money(d.pMonth), d.invMonth + ' فاتورة' + (ch === null ? '' : ' · ' + (ch >= 0 ? '⬆ ' : '⬇ ') + Math.abs(ch).toFixed(0) + '% عن الشهر الماضي')) : '') +
    /* اليومية بالليرة (العملة المعتمدة) والدولار صغيرًا تحتها */
    (cJ ? K('#00695C', 'رصيد صندوق اليومية', '<span class="' + ((d.lcash != null ? d.lcash : d.cash) < 0 ? 'neg' : '') + '">' + jm(d.lcash, d.cash) + '</span>', 'الذمم: ' + jm(d.ldue, d.due)) +
    K('#2E7D32', 'مقبوضات الشهر', jm(d.ljin, d.jin), 'مدفوعات الشهر: ' + jm(d.ljout, d.jout)) : '') +
    (cS ? K('#6D2E5B', 'أرصدة الموردين', money(d.supTotal), d.supCount + ' مورد') : '');
  homeExtras(d);
  $('#dash2').innerHTML =
    '<div class="card" style="margin-top:16px"><h2>آخر 12 شهرًا</h2>' + chartSvg((d.months || []).map(function (m) { return MN[+m.k.slice(5) - 1]; }), SER(d.months || [])) + '</div>' +
    '<div class="two"><div class="card"' + (cS ? '' : ' style="display:none"') + '><h2>أعلى الموردين رصيدًا</h2>' + ((d.topSup || []).length ? '<ul class="lst">' + d.topSup.map(function (s, i) {
      return '<li onclick="SUP.openStmt(DASH.topSup[' + i + '].name)"><span>' + esc(s.name) + '</span><b class="' + (s.bal < 0 ? 'neg' : '') + '">' + money(s.bal) + '</b></li>';
    }).join('') + '</ul>' : '<div class="muted">لا توجد بيانات</div>') + '</div>' +
    '<div class="card"><h2>أكثر الأصناف شراءً هذا العام</h2>' + ((d.topItems || []).length ? '<ul class="lst">' + d.topItems.map(function (it, i) {
      return '<li onclick="PQ=DASH.topItems[' + i + '].item;go(\'pprice\')"><span>' + esc(it.item) + ' <small style="color:var(--mut)">× ' + esc(String(+it.qty.toFixed(2))) + '</small></span><b>' + money(it.total) + '</b></li>';
    }).join('') + '</ul>' : '<div class="muted">لا توجد مشتريات هذا العام</div>') + '</div></div>';
  dashShortcuts(); /* اختصارات التقارير (tools.js) */
}

/* ---------- البحث الشامل ---------- */
function doGSearch() {
  var q = $('#hq').value.trim();
  if (q.length < 2) { toast('اكتب حرفين على الأقل', 'err'); return; }
  GQ = q;
  if (CUR === 'gsearch') vGSearch(); else go('gsearch');
}
function vGSearch() {
  $('#view').innerHTML = '<form class="srch" onsubmit="event.preventDefault();doGSearch()"><input id="hq" type="search" autocomplete="off"><button class="btn">بحث</button></form><div id="hres">' + SPIN + '</div>';
  $('#hq').value = GQ;
  var tm = 0; $('#hq').oninput = function () { clearTimeout(tm); tm = setTimeout(function () { var q = $('#hq') && $('#hq').value.trim(); if (q && q.length >= 2 && q !== GQ) { GQ = q; gsRun(); } }, 250); }; /* 3.39 */
  gsRun();
}
var GSEQ = 0;
/* 3.85: نتائج البحث للأقسام التي يراها المستخدم فقط */
function gsFilter(r) { r = r || {}; return { q: r.q, inv: can('pur', 'v') ? r.inv || [] : [], j: can('jour', 'v') ? r.j || [] : [], s: can('sup', 'v') ? r.s || [] : [], sup: can('sup', 'v') ? r.sup || [] : [], items: canTab('pprice') ? r.items || [] : [] }; }
function gsRun() {
  var my = ++GSEQ, q = GQ;
  call('webGlobalSearch', q).then(function (r) {
    if (my !== GSEQ || CUR !== 'gsearch' || !$('#hres')) return;
    GR = r = gsFilter(r);
    var sec = function (t, n, body) { return n ? '<div class="card"><h2>' + t + ' <small>(' + n + ')</small></h2>' + body + '</div>' : ''; };
    var h = sec('الموردون', r.sup.length, '<div class="chips2">' + r.sup.map(function (s, i) { return '<button onclick="SUP.openStmt(GR.sup[' + i + '])">' + esc(s) + '</button>'; }).join('') + '</div>') +
      sec('الأصناف', r.items.length, '<div class="chips2">' + r.items.map(function (s, i) { return '<button onclick="PQ=GR.items[' + i + '].name;go(\'pprice\')">' + esc(s.name) + (s.code ? ' · ' + esc(s.code) : '') + '</button>'; }).join('') + '</div>') +
      sec('فواتير الشراء', r.inv.length, tbl(['التاريخ', 'المورد', 'رقم الفاتورة', 'أصناف مطابقة', 'الإجمالي'], r.inv.map(function (x, i) {
        return '<tr class="dclk" title="فتح الفاتورة" onclick="openInv(GR.inv[' + i + '].key)">' + td(esc(x.date)) + td(esc(x.sup), 'l') + td(esc(x.inv)) + td(esc(x.items.join('، ')), 'l') + td(money(x.total)) + '</tr>';
      }))) +
      sec('اليومية', r.j.length, tbl(['التاريخ', 'البيان', B.labels.due, B.labels.out, B.labels.inn], r.j.map(function (x) {
        return '<tr>' + td(esc(x.date)) + td(esc(x.st) + jNote(x), 'l') + td(jv(x, 'due')) + td(jv(x, 'out')) + td(jv(x, 'inn')) + '</tr>';
      }))) +
      sec('قيود الموردين', r.s.length, tbl(['التاريخ', 'المورد', 'البيان', 'الوارد', 'الصادر', ''], r.s.map(function (x, i) {
        return '<tr>' + td(esc(x.date)) + td(esc(x.sid), 'l') + td(esc(x.desc), 'l') + td(x.inc ? money(x.inc) : '') + td(x.out ? money(x.out) : '') + '<td><button class="btn sec sm" onclick="SUP.openStmt(GR.s[' + i + '].sid)">الكشف</button></td></tr>';
      })));
    $('#hres').innerHTML = h || '<div class="muted">لا توجد نتائج لـ «' + esc(GQ) + '»</div>';
  }).catch(function (e) { $('#hres').innerHTML = ''; toast(errMsg(e), 'err'); });
}

/* ---------- التقارير ---------- */
var RYEAR = null;
function repSum(rows) { var t = { p: 0, n: 0, inn: 0, out: 0, net: 0, due: 0, linn: 0, lout: 0, lnet: 0, ldue: 0, sin: 0, sout: 0 }; rows.forEach(function (x) { Object.keys(t).forEach(function (k) { t[k] += x[k] || 0; }); }); return t; }
/* ---------- الإعدادات ---------- */
var SETS = null;
function vSettings() {
  $('#view').innerHTML = SPIN;
  call('webGetSettings').then(function (s) { SETS = s; if (CUR === 'settings') renderSettings(); }).catch(function (e) { $('#view').innerHTML = ''; toast(errMsg(e), 'err'); });
}
/* 3.86: الإعدادات موزعة على قائمة «⋯» — كل مجموعة صفحة مستقلة (SETPG) */
var SETPG = 'acc';
function setGroups() {
  var adm = !B.me || B.me.admin, se = can('set', 'e');
  return [['acc', '👤', 'حسابي'], ['sys', '🛡️', 'النظام والأمان'], ['users', '👥', 'المستخدمون', adm], ['bak', '💾', 'النسخ الاحتياطي', se], ['cur', '💱', 'العملات والأسعار', se || can('sales', 'v')]]
    .filter(function (g) { return g.length < 4 || g[3]; });
}
function openSet(k) { SETPG = k; if (CUR === 'settings' && SETS) { renderSettings(); window.scrollTo(0, 0); } else go('settings'); }
function renderSettings() {
  var s = SETS, pw = function (id) { return '<input id="' + id + '" type="password" autocomplete="new-password" maxlength="40">'; }, se = can('set', 'e'), adm = !B.me || B.me.admin;
  var G = setGroups(), g = G.filter(function (x) { return x[0] === SETPG; })[0] || G[0]; SETPG = g[0];
  $('#ttl').textContent = g[2];
  var H = {
    cur: se ? '<div class="card"><h2>العملات</h2><div class="grid"><div class="f"><label>العملة الأساسية (تُحسب بها كل الأرصدة والتقارير)</label><input id="sbase" value="' + esc(s.set.base) + '"></div></div>' +
      '<div id="scurs" style="margin-top:12px"></div><button class="btn sec sm" onclick="addCurRow()">+ إضافة عملة</button>' +
      '<div class="note">سعر الصرف هنا افتراضي ويظهر تلقائيًا عند اختيار العملة، ويمكن تعديله في كل فاتورة أو قيد. المبالغ تُحفظ بالعملة الأساسية مع حفظ العملة وسعر الصرف للمرجع.</div>' +
      '<div class="row" style="margin-top:12px"><button class="btn grn" id="scsave" onclick="saveCurs()">حفظ العملات</button></div></div>' : '',
    acc: '<div class="card"><h2>👤 حسابي</h2><p class="sub">' + esc((B.me && B.me.name) || 'المدير') + ' — اسم الدخول: <b dir="ltr">' + esc((B.me && B.me.u) || 'admin') + '</b>' + (B.me && B.me.admin ? ' · مدير' : '') + '</p><h3 style="margin:10px 0 4px;font-size:15px">تغيير كلمة المرور</h3><div class="grid">' +
      '<div class="f"><label>كلمة المرور الحالية</label>' + pw('pold') + '</div><div class="f"><label>كلمة المرور الجديدة (6 خانات على الأقل)</label>' + pw('pnew') + '</div><div class="f"><label>تأكيد كلمة المرور</label>' + pw('pnew2') + '</div></div>' +
      '<div class="row" style="margin-top:12px"><button class="btn grn" onclick="saveMyPass()">تغيير كلمة المرور</button></div></div>',
    sys: '<div class="card"><h2>🛡️ الأمان والنظام</h2><div id="sbio"></div>' +
      (adm ? '<div class="srw"><b>🔐 الأجهزة المتصلة والأمان</b><button class="btn sec sm" onclick="uiDev()">عرض</button></div>' : '') +
      '<div class="srw"><b>🛠 حالة النظام</b><button class="btn sec sm" onclick="uiSys()">فتح</button></div>' +
      '<div class="srw"><b>✨ ما الجديد (الإصدار ' + esc(window.APP_VER) + ')</b><button class="btn sec sm" onclick="whatsNew(CHANGES,\'✨ سجل التحديثات\')">عرض</button></div></div>',
    users: adm ? '<div class="card"><h2>👥 المستخدمون والصلاحيات</h2><p class="sub">أضف مستخدمين وحدد لكل واحد ما يرى وما يضيف وما يعدّل وما يحذف في كل قسم. كل عملية تُسجَّل باسم من قام بها.</p><div id="ulist"><div class="muted">جارٍ التحميل…</div></div>' +
      '<div class="row" style="margin-top:12px"><button class="btn grn" onclick="userPop()">＋ مستخدم جديد</button><button class="btn sec" onclick="auditPop()">📜 سجل العمليات</button></div></div>' : '',
    bak: se ? '<div class="card"><h2>💾 النسخ الاحتياطي</h2><p class="sub">نسخة تلقائية كل يوم داخل الخادم وأخرى في Google Drive، ويُحتفظ بآخر 14 يومًا. نزّل نسخة على جهازك كل أسبوع واحفظها في مكان آمن.</p>' +
      '<div class="stats"><div class="st"><small>آخر نسخة</small><b style="font-size:16px">' + (s.backup.last ? esc(new Date(s.backup.last).toLocaleString('ar-SA-u-ca-gregory-nu-latn')) : 'لم تُنشأ بعد') + '</b></div></div>' +
      '<div class="row"><button class="btn" id="bkn" onclick="backupNow()">إنشاء نسخة الآن</button><button class="btn sec" onclick="uiBackup()">⬇︎ تنزيل نسخة على هذا الجهاز</button></div>' +
      (adm ? '<div class="row" style="margin-top:8px"><button class="btn warn" onclick="restorePick()">♻️ استعادة نسخة من ملف</button><button class="btn sec" onclick="restoreUndo(this)">↩︎ تراجع عن آخر استعادة</button><input type="file" id="rsf" accept=".json,application/json" class="hide" onchange="restoreCheck(this.files[0])"></div>' : '') + '</div>' : ''
  };
  var V = $('#view'); V.innerHTML = H[SETPG] || '';
  if (SETPG === 'cur') { if (se) s.set.curs.forEach(function (c) { addCurRow(c); }); try { if (window.RT && RT.pricesCard && can('sales', 'v')) RT.pricesCard(V); } catch (e) { /* 3.38 */ } }
  if (SETPG === 'users' && $('#ulist')) usersLoad();
  if (SETPG === 'acc') { try { if (window.RT && RT.pushCard) RT.pushCard(V); } catch (e) { /* 3.36 */ } }
  if (SETPG === 'sys') { if (window.uiBioRows) uiBioRows($('#sbio')); try { if (window.RT && RT.maintCard && adm) RT.maintCard(V); } catch (e) { /* 3.49 */ } }
  if (SETPG === 'bak') { try { if (window.RT && RT.undoCard) RT.undoCard(V); } catch (e) { /* 3.42 */ } }
}
/* ===== حسابي + إدارة المستخدمين (المدير) ===== */
function saveMyPass() {
  var o = en($('#pold').value), a = en($('#pnew').value), a2 = en($('#pnew2').value);
  if (a.length < 6) { toast('كلمة المرور 6 خانات على الأقل', 'err'); return; }
  if (a !== a2) { toast('كلمتا المرور غير متطابقتين', 'err'); return; }
  call('webMyPass', { old: o, pass: a }).then(function () {
    toast('تم تغيير كلمة المرور — أعد تفعيل البصمة إن كانت مفعّلة', 'ok');
    try { localStorage.removeItem('bio_' + APP.id); } catch (e) { /* */ }
    vSettings();
  }, function (e) { toast(errMsg(e), 'err'); });
}
function logoutMe() {
  if (!confirm('تسجيل الخروج من هذا الجهاز؟')) return;
  try { if (window.RT_LOCCLEAR) window.RT_LOCCLEAR(); } catch (e) { /* 3.34: مسح نسخة البيانات من الجهاز */ }
  var done = function () { setTok(''); try { localStorage.removeItem('safa_alr'); localStorage.removeItem('safa_jhints'); localStorage.removeItem('safa_qc'); localStorage.removeItem('bio_' + APP.id); } catch (e) { /* */ } RT.clearCache().then(function () { location.reload(); }); };
  call('webLogout', {}).then(done, done); /* كائن ليحمل رقم العملية فيمر عبر الخادم الجديد */
}
var USERS = null;
function usersLoad() {
  call('webUsers').then(function (r) {
    USERS = r; var box = $('#ulist'); if (!box) return;
    box.innerHTML = r.users.map(function (x) {
      var secs = Object.keys(r.secs).filter(function (k) { return x.admin || (x.perm[k] && x.perm[k].v); }).map(function (k) { return r.secs[k]; });
      return '<div class="urow' + (x.off ? ' off' : '') + '" onclick="userPop(\'' + esc(x.u) + '\')"><div><b>' + esc(x.name) + '</b> <small dir="ltr">' + esc(x.u) + '</small>' +
        (x.admin ? ' <span class="uchip a">مدير</span>' : '') + (x.off ? ' <span class="uchip">موقوف</span>' : '') + (!x.admin && !x.money ? ' <span class="uchip">بلا مبالغ</span>' : '') +
        '<small class="muted" style="display:block">' + (x.admin ? 'كل الصلاحيات' : secs.length ? 'يصل إلى: ' + esc(secs.join('، ')) : 'لا صلاحيات بعد') + '</small></div><span>✏️</span></div>';
    }).join('');
  }).catch(function (e) { var box = $('#ulist'); if (box) box.innerHTML = '<div class="note">' + esc(errMsg(e)) + '</div>'; });
}
function userPop(id) {
  var r = USERS; if (!r) return;
  var x = id ? r.users.filter(function (z) { return z.u === id; })[0] : { u: '', name: '', admin: 0, money: 0, off: 0, perm: {} };
  var isAdm = x.u === 'admin', old = $('#upop'); if (old) old.remove();
  var cb = function (k, a) { var on = x.admin || (x.perm[k] && x.perm[k][a]); return '<td><input type="checkbox" data-k="' + k + '" data-a="' + a + '"' + (on ? ' checked' : '') + '></td>'; };
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'upop';
  o.innerHTML = '<div class="dbox" style="max-width:640px"><div class="dhd" style="background:linear-gradient(135deg,var(--c,#1F4E79),#2E6DA4)"><button onclick="$(\'#upop\').remove()">✕</button><b>' + (id ? 'تعديل مستخدم' : 'مستخدم جديد') + '</b><span style="min-width:40px"></span></div><div class="dbd">' +
    '<div class="grid"><div class="f"><label>الاسم (يظهر في السجل والتحية)</label><input id="u-name" value="' + esc(x.name) + '"></div>' +
    '<div class="f"><label>اسم الدخول</label><input id="u-id" dir="ltr" autocapitalize="off" value="' + esc(x.u) + '"' + (isAdm ? ' disabled' : '') + '></div>' +
    '<div class="f"><label>' + (id ? 'كلمة مرور جديدة (اتركها فارغة للإبقاء)' : 'كلمة المرور') + '</label><input id="u-pass" type="password" autocomplete="new-password" placeholder="6 خانات على الأقل"></div></div>' +
    '<div class="uopts"><label><input type="checkbox" id="u-admin"' + (x.admin ? ' checked' : '') + (isAdm ? ' disabled' : '') + '> مدير (كل الصلاحيات + إدارة المستخدمين)</label>' +
    '<label><input type="checkbox" id="u-money"' + (x.admin || x.money ? ' checked' : '') + '> يرى المبالغ الحساسة (أرصدة الموردين، رصيد الصندوق، الرئيسية، التقارير)</label>' +
    (isAdm ? '' : '<label><input type="checkbox" id="u-off"' + (x.off ? ' checked' : '') + '> موقوف (لا يستطيع الدخول)</label>') + '</div>' +
    '<div id="u-perm"><h3 style="margin:12px 0 6px">الصلاحيات حسب القسم</h3><table class="nocard utbl"><thead><tr><th class="l">القسم</th><th>عرض</th><th>إضافة</th><th>تعديل</th><th>حذف</th></tr></thead><tbody>' +
    Object.keys(r.secs).map(function (k) { return '<tr><td class="l">' + esc(r.secs[k]) + '</td>' + ['v', 'a', 'e', 'd'].map(function (a) { return cb(k, a); }).join('') + '</tr>'; }).join('') +
    '</tbody></table><div class="note">الإضافة أو التعديل أو الحذف تمنح العرض تلقائيًا. «الإعدادات»: العرض = قوالب الطباعة، والتعديل = العملات وأسعار الصرف والنسخ الاحتياطي. إدخال قيد يومية بمورد يرحّله لحساب المورد ضمن صلاحية «اليومية».</div></div>' +
    '<div class="row" style="margin-top:12px"><button class="btn grn" id="u-save">حفظ</button>' + (id && !isAdm ? '<button class="btn warn" id="u-del">حذف المستخدم</button>' : '') + '<button class="btn sec" onclick="$(\'#upop\').remove()">إلغاء</button></div></div></div>';
  document.body.appendChild(o);
  o.addEventListener('click', function (e) { if (e.target === o) o.remove(); });
  var adm = $('#u-admin', o), syncAdm = function () { $('#u-perm', o).style.opacity = adm.checked ? .4 : 1; $$('#u-perm input', o).forEach(function (c) { c.disabled = adm.checked; }); };
  adm.onchange = syncAdm; syncAdm();
  $('#u-save', o).onclick = function () {
    var b = this, perm = {};
    $$('#u-perm input[data-k]', o).forEach(function (c) { if (c.checked) { (perm[c.dataset.k] = perm[c.dataset.k] || {})[c.dataset.a] = 1; } });
    busy(b, true);
    call('webUserSave', { old: id || '', u: isAdm ? 'admin' : $('#u-id', o).value, name: $('#u-name', o).value, pass: $('#u-pass', o).value, admin: adm.checked, money: $('#u-money', o).checked, off: $('#u-off', o) ? $('#u-off', o).checked : false, perm: perm })
      .then(function (rr) { USERS = rr; o.remove(); toast('تم الحفظ', 'ok'); usersLoad(); }, function (e) { busy(b, false); toast(errMsg(e), 'err'); });
  };
  if ($('#u-del', o)) $('#u-del', o).onclick = function () {
    if (!confirm('حذف المستخدم «' + x.name + '»؟ لن يستطيع الدخول بعد الآن (سجل عملياته يبقى).')) return;
    call('webUserDelete', { u: id }).then(function () { o.remove(); toast('تم الحذف', 'ok'); usersLoad(); }, function (e) { toast(errMsg(e), 'err'); });
  };
}
/* سجل العمليات (3.7.2): جملة مفهومة لكل عملية (auditDesc)، تجميع حسب اليوم، تصفية بالمستخدم والقسم والنوع والبحث،
   التفاصيل التقنية مطوية، وعمليات الاختبار الآلية (معرّف يبدأ بـ job) مخفية افتراضيًا */
var AUD = [], AUDF = { a: '', s: '', q: '', job: 0 };
function audJ(x) { try { return JSON.parse(x.det || '{}') || {}; } catch (e) { return null; } }
function audTest(x) { return /"(id|no)":"(job|T-0)/.test(x.det || '') || /"dev":"job"/.test(x.det || ''); }
function auditDesc(x) {
  var d = audJ(x) || {}, q = function (s) { return '«' + esc(s) + '»'; }, L = d.lines || [];
  var tot = function () { return L.reduce(function (s, l) { return s + (Number(l.q) || 0) * (Number(l.p) || 0); }, 0); };
  switch (x.fn) {
    case 'webSaleSave': return (/^R/.test(d.no || '') ? '↩︎ مرتجع مبيعات ' : '🛒 فاتورة بيع ') + esc(d.no || '') + ' — ' + L.filter(function (l) { return l.c !== '#DISC'; }).length + ' صنف — <b>' + ls0(tot()) + ' ل.س</b>' + (d.cust ? ' · ' + esc(d.cust) : '');
    case 'webSaleDelete': return '🗑 حذف فاتورة بيع';
    case 'webItemBarcode': return '▮▮ ربط الباركود ' + esc(d.bc || '') + ' بـ ' + q(d.n || d.c) + (d.k > 1 ? ' (' + esc(d.u || 'علبة') + ' ' + d.k + ')' : '');
    case 'webItemSaleSet': return d.pp === undefined && d.mn !== undefined ? '⚠️ حد التنبيه لـ ' + q(d.n || d.c) + ': ' + esc(d.mn || '—') : '🏷 تعديل أسعار البيع والباركود لـ ' + q(d.n || d.c);
    case 'webSalesSet': return '⚙️ التسعير التلقائي: نسبة الربح ' + esc(d.mk) + '%' + (d.rnd ? ' والتقريب ' + esc(d.rnd) : '');
    case 'webStockCount': return '📦 جرد ' + q(d.n || d.c) + ': ' + esc(d.q) + ' حبة';
    case 'webItemRename': return '✏️ تغيير اسم صنف: ' + q(d.n) + ' ← ' + q(d.nw);
    case 'webCashClose': return '🔒 إغلاق الصندوق: الفعلي ' + ls0(num(d.counted)) + ' ل.س' + (d.post ? ' مع ترحيل الفرق' : '');
    case 'webSaveInvoice': return '🧾 فاتورة شراء ' + esc(d.inv || '') + (d.sup ? ' من ' + q(d.sup) : '') + (L.length ? ' — ' + L.length + ' صنف' : '');
    case 'webInvReplace': case 'webPUpdate': return '✏️ تعديل فاتورة شراء' + (d.inv ? ' ' + esc(d.inv) : '') + (d.sup ? ' من ' + q(d.sup) : '');
    case 'webInvDelete': case 'webPDelete': return '🗑 حذف فاتورة شراء' + (d.inv ? ' ' + esc(d.inv) : '');
    case 'webInvAttach': return '📎 إرفاق ملف بفاتورة شراء';
    case 'webStmtImport': return '📥 استيراد كشف مورد' + (d.sup ? ' ' + q(d.sup) : '');
    case 'webAddItem': return '➕ إضافة صنف ' + q(d.name || d.n || '');
    case 'webFillCodes': return '🔢 توليد أكواد الأصناف';
    case 'webAiCategorize': return '🤖 تصنيف الأصناف تلقائيًا';
    case 'webSaveJournal': return '📒 قيد يومية' + (d.date ? ' بتاريخ ' + esc(d.date) : '') + (L.length ? ' — ' + L.length + ' سطر' : '');
    case 'webJUpdate': return '✏️ تعديل قيد يومية' + (d.st || d.desc ? ' ' + q(d.st || d.desc) : '');
    case 'webJDelete': return '🗑 حذف قيد يومية' + (d.orig && d.orig.desc ? ' ' + q(d.orig.desc) : '') + (d.orig && d.orig.date ? ' (' + esc(d.orig.date) + ')' : '');
    case 'webAddSupplier': return '➕ إضافة مورد ' + q(d.name || d.n || '');
    case 'webSupSaveEntry': return '👥 قيد للمورد ' + q(d.sid || d.sup || '');
    case 'webSupDeleteEntry': return '🗑 حذف قيد مورد';
    case 'webSupDeleteSupplier': return '🗑 حذف مورد' + (d.name ? ' ' + q(d.name) : '');
    case 'webUserSave': return '👤 ' + (d.old ? 'تعديل المستخدم ' : 'إضافة المستخدم ') + q(d.name || d.u) + (d.off ? ' (موقوف)' : d.admin ? ' (مدير)' : '');
    case 'webUserDelete': return '👤 حذف المستخدم ' + q(d.u || '');
    case 'webDevOut': return '🔐 إخراج جهاز من الحساب';
    case 'webBackupNow': return '💾 إنشاء نسخة احتياطية';
    case 'webDownloadBackup': return '⬇️ تنزيل نسخة احتياطية';
    case 'webSaveSettings': return '💱 تعديل العملات';
    case 'webSetRate': return '💱 تعديل سعر صرف ' + esc(d.code || '');
    case 'webSetGeminiKey': return '🔑 تغيير مفتاح الذكاء الاصطناعي';
    case 'webTplSet': return '🖨 تعديل قالب الطباعة';
    case 'supLog': return '👥 ' + esc(d.action || '') + (d.target ? ' — ' + q(d.target) : '') + (d.detail ? '<div class="note" style="margin:2px 0 0;font-weight:500">' + esc(d.detail) + '</div>' : '');
  }
  return esc((x.act || '') + ' · ' + (x.sec || ''));
}
function audKind(x) { if (x.fn === 'webUserSave') { var d = audJ(x) || {}; return d.old ? 'e' : 'a'; } return /حذف/.test(x.act) || /Delete|DevOut/.test(x.fn) ? 'd' : /تعديل/.test(x.act) ? 'e' : 'a'; }
function auditPop() {
  var old = $('#apop'); if (old) old.remove();
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'apop';
  o.innerHTML = '<div class="dbox" style="max-width:760px"><div class="dhd" style="background:linear-gradient(135deg,var(--c,#1F4E79),#2E6DA4)"><button onclick="$(\'#apop\').remove()">✕</button><b>📜 سجل العمليات</b><span style="min-width:40px"></span></div><div class="dbd">' +
    '<div class="grid"><div class="f"><label>المستخدم</label><select id="a-u"><option value="">كل المستخدمين</option>' + ((USERS && USERS.users) || []).map(function (x) { return '<option value="' + esc(x.u) + '">' + esc(x.name) + '</option>'; }).join('') + '</select></div>' +
    '<div class="f"><label>القسم</label><select id="a-s" onchange="AUDF.s=this.value;audDraw()"><option value="">كل الأقسام</option></select></div>' +
    '<div class="f"><label>بحث</label><input id="a-q" placeholder="رقم فاتورة، صنف، مورد…" oninput="AUDF.q=this.value.trim().toLowerCase();audDraw()"></div></div>' +
    '<div class="chips2" id="a-k" style="margin:10px 0 4px">' + [['', 'الكل'], ['a', '➕ إضافة'], ['e', '✏️ تعديل'], ['d', '🗑 حذف']].map(function (k) { return '<button data-k="' + k[0] + '" onclick="AUDF.a=\'' + k[0] + '\';audDraw()">' + k[1] + '</button>'; }).join('') +
    '<button id="a-job" onclick="AUDF.job=!AUDF.job;audDraw()">🧪 عمليات الاختبار</button></div><div id="a-l" style="margin-top:8px"></div></div></div>';
  document.body.appendChild(o);
  o.addEventListener('click', function (e) { if (e.target === o) o.remove(); });
  AUDF = { a: '', s: '', q: '', job: 0 };
  var load = function () {
    $('#a-l', o).innerHTML = '<div class="muted"><span class="spin"></span>جارٍ التحميل…</div>';
    call('webAuditLog', { u: $('#a-u', o).value }).then(function (l) {
      AUD = l || [];
      var secs = {}; AUD.forEach(function (x) { if (x.sec) secs[x.sec] = 1; });
      $('#a-s', o).innerHTML = '<option value="">كل الأقسام</option>' + Object.keys(secs).map(function (s) { return '<option' + (s === AUDF.s ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('');
      audDraw();
    }).catch(function (e) { $('#a-l', o).innerHTML = '<div class="note">' + esc(errMsg(e)) + '</div>'; });
  };
  $('#a-u', o).onchange = load; load();
}
function audDraw() {
  var box = $('#a-l'); if (!box) return;
  $$('#a-k button[data-k]').forEach(function (b) { b.classList.toggle('on', b.dataset.k === AUDF.a); });
  var nj = AUD.filter(audTest).length, jb = $('#a-job'); if (jb) { jb.classList.toggle('on', !!AUDF.job); jb.classList.toggle('hide', !nj); jb.textContent = '🧪 عمليات الاختبار (' + nj + ')'; }
  var L = AUD.filter(function (x) {
    if (!AUDF.job && audTest(x)) return false;
    if (AUDF.a && audKind(x) !== AUDF.a) return false;
    if (AUDF.s && x.sec !== AUDF.s) return false;
    if (AUDF.q && (String(x.det || '') + ' ' + (x.name || '')).toLowerCase().indexOf(AUDF.q) < 0) return false;
    return true;
  });
  var td0 = new Date(); td0.setHours(0, 0, 0, 0);
  var dayL = function (t) { var d = new Date(t); d.setHours(0, 0, 0, 0); var df = Math.round((td0 - d) / 864e5); return df === 0 ? 'اليوم' : df === 1 ? 'أمس' : d.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
  var last = '', h = '';
  L.slice(0, 300).forEach(function (x, i) {
    var dl = dayL(x.t); if (dl !== last) { h += '<div class="aday">' + dl + '</div>'; last = dl; }
    var k = audKind(x), tm = new Date(x.t).toLocaleTimeString('ar-SA-u-nu-latn', { hour: 'numeric', minute: '2-digit' });
    h += '<div class="alog2 ' + k + '" onclick="this.classList.toggle(\'open\')"><div class="am"><div class="ad">' + auditDesc(x) + '</div><small>' + esc(x.name || (x.fn === 'supLog' ? 'ملف الموردين' : '')) + ' · ' + esc(x.sec || '') + ' · ' + tm + (audTest(x) ? ' · <span class="uchip">اختبار</span>' : '') + '</small></div>' +
      '<code>' + esc(x.fn || '') + '\n' + esc(x.det || '') + '</code></div>';
  });
  box.innerHTML = L.length ? '<div class="note" style="margin:0 0 6px">' + L.length + ' عملية' + (L.length > 300 ? ' (يُعرض آخر 300)' : '') + ' — اضغط على أي عملية لعرض تفاصيلها التقنية</div>' + h : '<div class="muted">لا توجد عمليات مطابقة.</div>';
}
document.head.insertAdjacentHTML('beforeend', '<style>.aday{font-weight:800;color:var(--mut);font-size:13px;margin:14px 0 6px;padding-bottom:4px;border-bottom:1px solid var(--bd)}' +
  '.alog2{background:#fff;border:1px solid var(--bd);border-inline-start:4px solid #2E7D32;border-radius:10px;padding:8px 12px;margin-bottom:6px;cursor:pointer}.alog2.e{border-inline-start-color:#1F6FB5}.alog2.d{border-inline-start-color:#C62828}' +
  '.alog2 .ad{font-weight:700;line-height:1.6;overflow-wrap:anywhere}.alog2 small{color:var(--mut);font-size:12px}.alog2 code{display:none;white-space:pre-wrap;overflow-wrap:anywhere;direction:ltr;text-align:left;font-size:11px;color:#556;background:#F5F7FA;border-radius:8px;padding:6px 8px;margin-top:6px}.alog2.open code{display:block}</style>');
function addCurRow(c) {
  c = c || { code: '', rate: '' };
  var d = document.createElement('div'); d.className = 'row cur-row'; d.style.marginBottom = '10px';
  d.innerHTML = '<div class="f"><label>العملة</label><input class="cc" value="' + esc(c.code) + '" placeholder="مثل: دولار"></div>' +
    '<div class="f"><label>سعر الصرف الافتراضي (1 = كم ' + esc(SETS.set.base) + ')</label><input class="cr" inputmode="decimal" value="' + (c.rate || '') + '"></div>' +
    '<button class="x" type="button" style="align-self:flex-end">حذف</button>';
  $('.x', d).onclick = function () { d.remove(); };
  $('#scurs').appendChild(d);
}
function saveCurs() {
  var b = $('#scsave'); busy(b, true);
  call('webSaveSettings', { base: $('#sbase').value, curs: $$('.cur-row').map(function (d) { return { code: $('.cc', d).value, rate: en($('.cr', d).value) }; }) }).then(function (s) {
    busy(b, false); SETS = s; B.set = s.set; toast('تم حفظ العملات', 'ok'); renderSettings();
  }, function (e) { busy(b, false); toast(errMsg(e), 'err'); });
}
function backupNow() {
  var b = $('#bkn'); busy(b, true); b.textContent = 'جارٍ إنشاء النسخة…';
  call('webBackupNow').then(function () { toast('تم إنشاء النسخة الاحتياطية', 'ok'); vSettings(); },
    function (e) { busy(b, false); b.textContent = 'إنشاء نسخة الآن'; toast(errMsg(e), 'err'); });
}


/* ---------- 3.59 ما الجديد: ملخص التعديلات يظهر مرة بعد كل تحديث (عند الدخول)، وفي الإعدادات ←  «ما الجديد» ----------
   مع كل إصدار ظاهر أضف عنصرًا في أول CHANGES (الأحدث أولًا). */
var CHANGES = [
  { v: '3.88', d: '2026-12-07', t: 'البقاء في نفس الصفحة', i: ['بعد تحديث التطبيق يعود إلى نفس الصفحة التي كنت فيها بدل الرئيسية'] },
  { v: '3.87', d: '2026-12-06', t: 'تحسين داخلي', i: ['تحسينات في الاتصال بالخادم (تمهيد لنقل يومية غدق بالكامل إلى الخادم الجديد)'] },
  { v: '3.86', d: '2026-12-06', t: 'الإعدادات في قائمة ⋯', i: ['الإعدادات موزعة على قائمة «⋯» بجانب البحث: حسابي، النظام والأمان، المستخدمون، النسخ الاحتياطي، العملات والأسعار — كل واحدة صفحة مستقلة', 'زر «تسجيل الخروج» مميز في آخر القائمة'] },
  { v: '3.85', d: '2026-12-06', t: 'صلاحيات أدق', i: ['المستخدم يرى فقط الأقسام التي له صلاحية عرضها: بطاقات الرئيسية ومؤشراتها ومبالغها وسعر الصرف والبحث والإضافة السريعة والتقارير', 'مثلًا مستخدم المبيعات فقط يرى قسم المبيعات وبطاقة مبيعات اليوم ولا شيء غيرها'] },
  { v: '3.84', d: '2026-12-06', t: 'إصلاح المستخدمين', i: ['إصلاح: إضافة مستخدم أو تعديله أو حذفه وتغيير كلمة المرور كانت تظهر «تعذّر الطلب (snap)»', 'أخطاء الإدخال تظهر برسالة واضحة (اسم دخول بمسافة، كلمة مرور قصيرة، اسم مكرر)'] },
  { v: '3.83', d: '2026-12-06', t: 'حذف صنف مجرود', i: ['حذف الصنف صار يحذف جرده معه؛ الصنف الذي له شراء أو بيع ما زال يُدمج بدل حذفه'] },
  { v: '3.82', d: '2026-12-06', t: 'حذف صنف + نسخة في Drive', i: ['الأصناف ← ✏️ تعديل الصنف ← «🗑 حذف الصنف»: للأصناف التي ليس لها شراء أو بيع أو جرد (مثل صنف حُذفت فاتورته). الصنف الذي له سجلات يُدمج بدل حذفه', 'نسخة احتياطية كاملة تُرفع كل ليلة إلى Google Drive (آخر 14 نسخة)، وزر الاستعادة يقبل ملفاتها'] },
  { v: '3.81', d: '2026-12-05', t: 'استعادة نسخة', i: ['الإعدادات ← النسخ الاحتياطي ← «استعادة نسخة من ملف» (للمدير): اختر ملف النسخة من جهازك، يُفحص ويُعرض مقابل الحالي، ثم اكتب «استعادة»', 'البيانات الحالية تُحفظ قبل الاستعادة، و«تراجع عن آخر استعادة» يعيدها'] },
  { v: '3.80', d: '2026-12-05', t: '🎉 التطبيق كله على الخادم الجديد', i: ['الصفاء صار يعمل بالكامل من الخادم الجديد (Cloudflare) — أسرع، ويعمل دون اتصال، ولا يعتمد على جوجل', 'النسخ الاحتياطية يومية داخل الخادم، و«تنزيل نسخة احتياطية» من الإعدادات يعطيك ملفاتك — احفظها أسبوعيًا', 'الصيانة الأسبوعية وتجربة الاستعادة تعمل في الخادم الجديد', 'نموذج الإدخال القديم (Google Form) أُوقف'] },
  { v: '3.79', d: '2026-12-05', t: 'الخادم الجديد', i: ['الاستعداد لعمل التطبيق كاملًا من الخادم الجديد'] },
  { v: '3.78', d: '2026-12-05', t: 'الخادم الجديد', i: ['سعر الليرة يُجلب في الخادم الجديد', 'الدخول بكلمة خاطئة والقفل بعد 5 محاولات صارت فيه أيضًا (مع تنبيه فوري على الجوال)'] },
  { v: '3.77', d: '2026-12-05', t: 'الخادم الجديد', i: ['تغيير اسم المورد، تعديل قيد المورد أو نقله لمورد آخر، تعديل حركة يومية مرتبطة بمورد أو بعملة أخرى، وتغيير العملة الأساسية: صارت كلها فورية من الخادم الجديد', 'رسائل الخطأ تظهر فورًا بلا انتظار'] },
  { v: '3.76', d: '2026-12-05', t: 'النسخ الاحتياطية', i: ['نسخة يومية تلقائية داخل الخادم الجديد (آخر 14 يومًا)', '«تنزيل نسخة احتياطية» يعطيك ملف نسخة كاملة للاستعادة + ملفات Excel (CSV) للمشتريات واليومية والموردين والأصناف والمبيعات — احفظها في مكان آمن'] },
  { v: '3.74', d: '2026-12-05', t: 'تحسينات داخلية', i: ['سجل أخطاء التطبيق صار في الخادم الجديد'] },
  { v: '3.73', d: '2026-12-05', t: 'الذكاء الاصطناعي', i: ['ملخص الشهر والتصنيف الآلي للأصناف وتوليد الأكواد ومفتاح Gemini صارت من الخادم الجديد'] },
  { v: '3.72', d: '2026-12-05', t: 'الأمان', i: ['الأجهزة المتصلة وسجل الدخول وإخراج الأجهزة صارت من الخادم الجديد'] },
  { v: '3.71', d: '2026-12-05', t: 'استيراد كشف المورد', i: ['استيراد كشف حساب المورد صار فوريًا من الخادم الجديد (بلا انتظار ولا توقف في المنتصف)'] },
  { v: '3.70', d: '2026-12-05', t: 'صور الفواتير', i: ['صورة فاتورة الشراء تُرفع للخادم الجديد مباشرة (أسرع، وتُحفظ دون اتصال حتى يعود)'] },
  { v: '3.69', d: '2026-12-05', t: 'ملفات PDF فورية', i: ['كشف حساب المورد والفاتورة وتقارير المشتريات واليومية: ملف PDF يُنشأ في الجهاز نفسه خلال ثوانٍ، ويعمل دون اتصال', 'زر «مشاركة PDF» يرسل الملف مباشرة (واتساب وغيره)'] },
  { v: '3.68', d: '2026-12-05', t: 'الخادم الجديد', i: ['قراءة فاتورة المورد بالذكاء الاصطناعي صارت من الخادم الجديد', 'التنبيهات الذكية وسعر الليرة يفتحان فورًا', 'نُقل أغلب ما بقي على جوجل؛ وجوجل تبقى نسخة احتياطية تستقبل كل العمليات'] },
  { v: '3.66', d: '2026-12-05', t: 'الدخول والمستخدمون', i: ['تسجيل الدخول صار من الخادم الجديد', 'إضافة المستخدمين وتعديلهم وحذفهم وتغيير كلمة المرور والخروج: فورية', 'المحاولات الخاطئة والقفل بعد 5 محاولات كما كانت'] },
  { v: '3.65', d: '2026-12-05', t: 'إغلاق الصندوق أسرع', i: ['إغلاق الصندوق وسجله صارا فوريين من الخادم الجديد، ويعملان دون اتصال'] },
  { v: '3.64', d: '2026-12-05', t: 'أسرع', i: ['بحث المشتريات وسجل المشتريات صارا من الخادم الجديد (وتعمل دون اتصال)'] },
  { v: '3.63', d: '2026-12-05', t: 'أسرع', i: ['اقتراحات اليومية وقائمة الموردين والإعدادات والصندوق المتوقع صارت تفتح فورًا من الخادم الجديد (وتعمل دون اتصال)'] },
  { v: '3.62', d: '2026-12-05', t: 'تحسينات داخلية', i: ['أزرار الشريط العلوي تظهر فورًا مع فتح التطبيق بدل إضافتها بعده'] },
  { v: '3.61', d: '2026-12-05', t: 'تحسينات داخلية', i: ['ترتيب كود الشراء واليومية والرئيسية والاتصال بالخادم في مكانه الأصلي — بلا تغيير في الاستخدام'] },
  { v: '3.60', d: '2026-12-05', t: 'تحسينات داخلية', i: ['التطبيق صار أخف على البطارية: أُلغيت فحوص كانت تعمل باستمرار في الخلفية', 'أزرار الشريط العلوي تُرتَّب مرة واحدة بلا ارتعاش'] },
  { v: '3.59', d: '2026-12-05', t: 'ما الجديد', i: ['بعد كل تحديث يظهر هذا الملخص مرة واحدة عند الدخول، برقم الإصدار وقائمة التعديلات', 'تجده دائمًا في الإعدادات ← «ما الجديد»'] },
  { v: '3.58', d: '2026-12-05', t: 'النوافذ والكيبورد', i: ['النوافذ المنبثقة ترتفع فوق الكيبورد فتبقى أزرار الحفظ ظاهرة', 'الحقل الذي تكتب فيه يظهر في وسط النافذة'] },
  { v: '3.57', d: '2026-12-05', t: 'واجهة البيع بنمط الكاشير', i: ['مربعات الأصناف بالأقسام و«الأكثر مبيعًا» — اضغط للإضافة', 'على الآيباد: الفاتورة على الجانب وتبقى ظاهرة', 'زر «الدفع»: المبلغ المستلم بأزرار سريعة ولوحة أرقام، والباقي للزبون يُحسب تلقائيًا', 'حفظ مع طباعة إيصال أو إرسال واتساب', '«تعليق» فاتورة والبدء بغيرها ثم إعادتها من «المعلّقة»'] },
  { v: '3.56', d: '2026-12-05', t: 'إصلاح', i: ['لم تعد رسالة «تحديث جديد متاح» تظهر باستمرار'] },
  { v: '3.55', d: '2026-12-05', t: 'تحسينات داخلية', i: ['تخزين المبيعات في الخادم صار يتسع للنمو دون بطء', 'تنظيم ملفات التطبيق — بلا تغيير في الشكل'] },
  { v: '3.51', d: '2026-12-04', t: 'الشريط العلوي', i: ['الرئيسية والبحث والتواصل ظاهرة، وباقي الأزرار في قائمة «⋯»'] },
  { v: '3.50', d: '2026-12-04', t: 'التواصل والملاحظات', i: ['زر 💬 في الأعلى بعدد الرسائل غير المقروءة', 'رسائل بين المستخدمين، ومهام تُسند لشخص وتُعلَّم عند الإنجاز', 'ملاحظات على الفواتير والأصناف والموردين وفواتير البيع، مع إشارة @ لتنبيه شخص', 'لوحة إعلانات في الرئيسية', 'تسليم الوردية: ملخص يُترك للمستخدم التالي', 'يعمل دون اتصال ويُرسل عند عودته'] }
];
function wnCmp(a, b) { a = String(a).split('.').map(Number); b = String(b).split('.').map(Number); for (var i = 0; i < 3; i++) { var d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; }
function whatsNew(L, title) {
  if (!L || !L.length || $('#wnpop')) return;
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'wnpop';
  o.innerHTML = '<div class="dbox" style="max-width:520px"><div class="dhd"><button onclick="this.closest(\'.dpop\').remove()" aria-label="إغلاق">✕</button><b>' + esc(title || ('✨ الجديد في الإصدار ' + L[0].v)) + '</b><span style="min-width:40px"></span></div><div class="dbd">' +
    L.map(function (x, k) {
      return '<div style="' + (k ? 'margin-top:14px;padding-top:12px;border-top:1px dashed var(--bd)' : '') + '"><div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><span style="background:var(--c);color:#fff;border-radius:99px;padding:2px 10px;font-weight:800;font-size:13px">' + esc(x.v) + '</span><b style="font-size:16px">' + esc(x.t) + '</b><span class="muted" style="margin-inline-start:auto;font-size:12px">' + esc(x.d) + '</span></div>' +
        '<ul style="margin:0;padding-inline-start:20px;line-height:1.9">' + x.i.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div>';
    }).join('') + '<button class="btn grn" style="width:100%;margin-top:16px" onclick="this.closest(\'.dpop\').remove()">تم</button></div></div>';
  o.onclick = function (e) { if (e.target === o) o.remove(); };
  document.body.appendChild(o);
}
function wnCheck() {
  var K = 'safa_wn_seen', seen; try { seen = localStorage.getItem(K); } catch (e) { return; }
  if (seen === window.APP_VER) return;
  var L = seen ? CHANGES.filter(function (x) { return wnCmp(x.v, seen) > 0 && wnCmp(x.v, window.APP_VER) <= 0; })
    : CHANGES.filter(function (x) { return x.v === '3.50'; }); /* أول مرة (3.59): تجربة بملخص إصدار التواصل والملاحظات بطلب المستخدم */
  try { localStorage.setItem(K, window.APP_VER); } catch (e) { /* */ }
  if (L.length) whatsNew(L.slice(0, 6), seen ? null : '✨ الجديد في الإصدار 3.50 (تجربة)');
}

/* ---------- 3.81 استعادة نسخة من ملف الجهاز (للمدير): فحص ← مقارنة ← كتابة «استعادة» ← تُحفظ الحالية قبلها ويمكن التراجع ---------- */
var RSD = null;
function rsPost(o) { o.tok = window.TOK || ''; return fetch('https://safa.omarjel-1988.workers.dev/restore', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o) }).then(function (r) { return r.json(); }).then(function (j) { if (j.err) throw new Error(j.err); return j; }); }
function restorePick() { var f = $('#rsf'); if (f) { f.value = ''; f.click(); } }
function restoreCheck(file) {
  if (!file) return;
  var fr = new FileReader();
  fr.onload = function () {
    try { RSD = JSON.parse(fr.result); } catch (e) { toast('الملف غير صالح — اختر ملف «نسخة كاملة للاستعادة» (.json)', 'err'); return; }
    toast('جارٍ فحص الملف…');
    rsPost({ op: 'check', dump: RSD }).then(function (j) {
      var c = j.check, f = c.file, n = c.cur || {}, row = function (l, a, b) { return '<tr><td>' + l + '</td><td>' + ls0(a) + '</td><td>' + ls0(b) + '</td></tr>'; };
      var o = document.createElement('div'); o.className = 'dpop'; o.id = 'rspop';
      o.innerHTML = '<div class="dbox" style="max-width:480px"><div class="dhd" style="background:linear-gradient(135deg,#B23A48,#8E2440)"><button onclick="this.closest(\'.dpop\').remove()">✕</button><b>♻️ استعادة نسخة</b><span style="min-width:40px"></span></div><div class="dbd">' +
        '<div class="note" style="margin-top:0">الملف سليم ويُقرأ كاملًا ✓<br>تاريخ النسخة: <b>' + (c.at ? esc(new Date(c.at).toLocaleString('ar-SA-u-ca-gregory-nu-latn')) : 'غير معروف') + '</b></div>' +
        '<table class="tbl" style="width:100%"><tr><th></th><th>في الملف</th><th>الحالية</th></tr>' + row('حركات اليومية', f.journal, n.journal) + row('أسطر المشتريات', f.purchases, n.purchases) + row('قيود الموردين', f.supEntries, n.supEntries) + row('أسطر المبيعات', f.sales, n.sales) + row('الأصناف', f.items, n.items) + '</table>' +
        '<div class="note" style="color:var(--red)">ستُستبدل كل بيانات التطبيق الحالية ببيانات الملف، وأي شيء أُدخل بعد تاريخ النسخة سيُفقد. تُحفظ البيانات الحالية قبل الاستعادة ويمكنك التراجع.</div>' +
        '<div class="f"><label>اكتب كلمة «استعادة» للتأكيد</label><input id="rscf" autocomplete="off"></div>' +
        '<button class="btn warn" style="width:100%;margin-top:10px" onclick="restoreDo(this)">استعادة الآن</button></div></div>';
      document.body.appendChild(o);
    }).catch(function (e) { toast(errMsg(e), 'err'); });
  };
  fr.readAsText(file);
}
function restoreDo(btn) {
  var w = ($('#rscf') || {}).value || '';
  if (w.trim() !== 'استعادة') { toast('اكتب كلمة «استعادة» للتأكيد', 'err'); return; }
  busy(btn, true); btn.textContent = 'جارٍ الاستعادة…';
  rsPost({ op: 'do', dump: RSD, confirm: w }).then(function () {
    toast('✓ تمت الاستعادة — يُعاد تحميل التطبيق', 'ok'); RSD = null;
    (window.RT && RT.clearCache ? RT.clearCache() : Promise.resolve()).then(function () { setTimeout(function () { location.reload(); }, 1200); });
  }).catch(function (e) { busy(btn, false); btn.textContent = 'استعادة الآن'; toast(errMsg(e), 'err'); });
}
function restoreUndo(btn) {
  if (!confirm('التراجع عن آخر استعادة يعيد البيانات كما كانت قبلها. متابعة؟')) return;
  busy(btn, true);
  rsPost({ op: 'undo' }).then(function () { toast('✓ تم التراجع — يُعاد تحميل التطبيق', 'ok'); (window.RT && RT.clearCache ? RT.clearCache() : Promise.resolve()).then(function () { setTimeout(function () { location.reload(); }, 1200); }); })
    .catch(function (e) { busy(btn, false); toast(errMsg(e), 'err'); });
}
