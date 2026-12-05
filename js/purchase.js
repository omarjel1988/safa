/* ======================= فواتير الشراء: الفاتورة الكاملة، الدفع، العملات، الصور، تنبيه الأسعار ======================= */
var PMETHODS = ['نقدي كاش', 'شام كاش', 'دولار'];
var INVEDIT = null, PENDINV = null, INVCUR = null, PQ = '', INVROWS = [], INVSIB = null;
var SPIN = '<div class="muted"><span class="spin"></span>جارٍ التحميل…</div>';

function vInv() {
  var E = INVEDIT && INVEDIT.data;
  $('#view').innerHTML =
    (E ? '<div class="card" style="border:2px solid var(--org)"><div class="row" style="justify-content:space-between"><b>تعديل الفاتورة رقم ' + esc(E.inv) + ' — ' + esc(E.sup) + '</b><button class="btn sec sm" onclick="cancelInvEdit()">إلغاء التعديل</button></div></div>' : '') +
    '<div class="card"><h2>بيانات الفاتورة</h2><div class="grid">' +
    '<div class="f wide"><label>اسم المورد</label><select id="isup">' + supOpts(E ? E.sup : '') + '</select></div>' +
    '<div class="f"><label>رقم الفاتورة</label><input id="iinv" autocomplete="off"></div>' +
    '<div class="f"><label>التاريخ</label><input id="idate" type="date"></div>' +
    '<div class="f"><label>الدفع</label><select id="ipay"><option>آجل</option><option>نقدي</option></select></div>' +
    '<div class="f" id="imw"><label>طريقة الدفع</label><select id="imethod">' + PMETHODS.map(function (m) { return '<option>' + esc(m) + '</option>'; }).join('') + '</select></div>' +
    '<div class="f"><label>العملة</label><select id="icur"></select></div>' +
    '<div class="f" id="iratew"><label>سعر الصرف</label><input id="irate" inputmode="decimal" autocomplete="off"></div></div>' +
    '<div class="note" id="ipaynote"></div></div>' +
    '<div id="ilines"></div>' +
    '<button class="btn sec" style="width:100%" onclick="addInvLine()">+ إضافة صنف</button>' +
    '<div class="card" style="margin-top:14px"><h2>صورة الفاتورة <small style="font-weight:400;color:var(--mut)">(اختياري)</small></h2><input type="file" id="iphoto" accept="image/*"><div class="note">تُرفع الصورة تلقائيًا بعد حفظ الفاتورة.</div></div>' +
    '<div class="bar"><div class="tot">إجمالي الفاتورة<b id="itot">0.00</b><span id="ibase" style="font-size:12px"></span></div><button class="btn grn" id="isave" onclick="saveInv()">' + (E ? 'حفظ التعديل' : 'حفظ الفاتورة') + '</button></div>';
  $('#isup').value = E ? E.sup : '';
  $('#iinv').value = E ? E.inv : '';
  $('#idate').value = E ? E.date : B.today;
  $('#ipay').value = E && E.pay ? E.pay : 'آجل';
  if (E && E.method) $('#imethod').value = E.method;
  curFill($('#icur'), $('#irate'), $('#iratew'), calcInv);
  if (E && E.cur) curSet($('#icur'), $('#irate'), $('#iratew'), E.cur, E.rate);
  setTimeout(function () { fxHook('#idate', '#icur', '#irate', '#iratew', E && (E.cur || E.arate)); }, 0);
  $('#ipay').onchange = payNote; payNote();
  if (E) E.lines.forEach(function (l) { addInvLine({ name: l.item, code: l.code, price: +(l.price / (E.cur ? E.rate : 1)).toFixed(6), qty: l.qty, base: l.base ? +(l.base / (E.cur ? E.rate : 1)).toFixed(6) : '' }); });
  else if (INVPRE) { /* 3.45: من طلبية */
    var P0 = INVPRE; $('#isup').value = P0.sup; P0.lines.forEach(function (l) { addInvLine({ name: l.n, code: l.c, price: l.p || '', qty: l.q }); });
    var bx = document.createElement('div'); bx.className = 'card'; bx.style.border = '2px solid var(--grn)'; bx.innerHTML = '<b>📦 من طلبية ' + esc(P0.sup) + '</b> — راجع الكميات والأسعار حسب الفاتورة الفعلية، ثم احفظ.'; $('#view').insertBefore(bx, $('#view').firstChild);
  }
  else addInvLine();
  calcInv();
  invAccInit(); /* مورد بحساب دولاري (tools.js) */
  invAiCard(); /* قراءة فاتورة المورد (tools.js) */
}
function payNote() {
  var cash = $('#ipay').value === 'نقدي';
  $('#imw').classList.toggle('hide', !cash);
  $('#ipaynote').textContent = cash ? 'نقدي: يُسجَّل إجمالي الفاتورة في حساب المورد ويُسدَّد فورًا، ويُسجَّل الدفع في اليومية كمدفوعات.'
    : 'آجل: يُضاف إجمالي الفاتورة إلى حساب المورد في قيود الموردين (وارد).';
}
function cancelInvEdit() { var k = INVEDIT && INVEDIT.key; INVEDIT = null; if (k) openInv(k); else go('pinv'); }

/* ---------- اختيار الصنف في سطر الفاتورة: قائمة منسدلة بالأكواد + إدخال بالكود ---------- */
var IDD = null, IDDFOR = null;
function itemList() { return (B.items || []).map(function (i) { return { n: String(i.name || ''), c: String(i.code || ''), u: String(i.unit || '') }; }).filter(function (r) { return r.n; }); }
function itemByCode(code) {
  code = String(code || '').trim().toUpperCase(); if (!code) return null;
  var L = itemList(), dig = /^\d+$/.test(code) ? +code : null;
  for (var i = 0; i < L.length; i++) {
    var c = L[i].c.toUpperCase(); if (!c) continue;
    if (c === code || (dig !== null && +(c.replace(/\D/g, '') || NaN) === dig)) return L[i];
  }
  return null;
}
function iddClose() { if (IDD) IDD.remove(); IDD = null; IDDFOR = null; }
function iddPlace() {
  if (!IDD || !IDDFOR) return;
  var r = IDDFOR.getBoundingClientRect(); if (!r.width) { iddClose(); return; }
  var below = innerHeight - r.bottom, up = below < 220 && r.top > below;
  IDD.style.left = Math.max(8, r.left) + 'px'; IDD.style.width = Math.min(innerWidth - 16, Math.max(r.width, 260)) + 'px';
  if (up) { IDD.style.top = ''; IDD.style.bottom = (innerHeight - r.top + 4) + 'px'; IDD.style.maxHeight = Math.min(r.top - 12, innerHeight * 0.46) + 'px'; }
  else { IDD.style.bottom = ''; IDD.style.top = (r.bottom + 4) + 'px'; IDD.style.maxHeight = Math.max(160, Math.min(below - 12, innerHeight * 0.46)) + 'px'; }
}
function iddOpen(inp, all) {
  var L = itemList(); if (!L.length) return;
  if (!IDD) { IDD = document.createElement('div'); IDD.className = 'idd'; document.body.appendChild(IDD); IDD.addEventListener('pointerdown', function (e) { e.preventDefault(); }); }
  IDDFOR = inp;
  var cur = inp.value.trim(), words = all ? [] : cur.toLowerCase().split(/\s+/).filter(Boolean), max = all ? 400 : 80;
  var res = L.filter(function (r) { var t = (r.n + ' ' + r.c).toLowerCase(); return words.every(function (w) { return t.indexOf(w) > -1; }); });
  IDD.innerHTML = res.length ? res.slice(0, max).map(function (r) {
    return '<div class="o' + (r.n === cur ? ' hl' : '') + '" data-i="' + L.indexOf(r) + '">' + (r.c ? '<code>' + esc(r.c) + '</code>' : '') + '<b>' + esc(r.n) + '</b>' + (r.u ? '<small>' + esc(r.u) + '</small>' : '') + '</div>';
  }).join('') + (res.length > max ? '<div class="e">اكتب للتصفية… (' + res.length + ' صنف)</div>' : '') : '<div class="e">لا يوجد صنف مطابق — سيُسجَّل كصنف جديد</div>';
  IDD.onclick = function (e) { var o = e.target.closest('.o'); if (!o) return; var r = L[+o.dataset.i]; iddClose(); inp._pick(r); };
  iddPlace();
  var h = IDD.querySelector('.o.hl'); IDD.scrollTop = h ? Math.max(0, h.offsetTop - 40) : 0;
}
window.addEventListener('scroll', iddPlace, true); window.addEventListener('resize', iddPlace);
document.addEventListener('pointerdown', function (e) { if (IDD && !IDD.contains(e.target) && e.target !== IDDFOR && !(e.target.classList && e.target.classList.contains('iar'))) iddClose(); }, true);
function pickInit(n, c) {
  var line = n.closest('.line'), ar = n.parentNode.querySelector('.iar'), cm = c.parentNode.querySelector('.cmsg'), tm = 0;
  var fire = function (el) { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
  var cmsg = function (r, bad) { cm.className = 'cmsg' + (r ? ' ok' : bad ? ' bad' : ''); cm.textContent = r ? '✓ ' + r.n : bad ? 'كود غير موجود' : ''; };
  n._pick = function (r) {
    n.value = r.n; fire(n);
    if (r.c) { c.value = r.c; cmsg(r); }
    var nx = $$('input:not([type=hidden]):not([type=checkbox])', line).filter(function (x) { return x !== n && x !== c && !x.readOnly; })[0];
    if (nx && !nx.value) setTimeout(function () { try { nx.focus(); } catch (e) { } }, 60); else n.blur();
  };
  ar.addEventListener('pointerdown', function (e) { e.preventDefault(); });
  ar.addEventListener('click', function () { if (IDDFOR === n) iddClose(); else iddOpen(n, true); });
  n.addEventListener('focus', function () { iddOpen(n, true); });
  n.addEventListener('click', function () { if (IDDFOR !== n) iddOpen(n, true); });
  n.addEventListener('input', function () { if (document.activeElement === n) iddOpen(n); });
  n.addEventListener('blur', function () { setTimeout(function () { if (IDDFOR === n && document.activeElement !== n) iddClose(); }, 150); });
  var tryCode = function (final) {
    if (c.readOnly) return;
    var v = c.value.trim(); if (!v) { cmsg(); return; }
    var r = itemByCode(v);
    if (r) { cmsg(r); if (n.value.trim() !== r.n) { n.value = r.n; fire(n); } }
    else cmsg(null, final || v.length >= 5);
  };
  c.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(function () { tryCode(false); }, 350); });
  c.addEventListener('change', function () { tryCode(true); });
  c.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return; e.preventDefault(); tryCode(true);
    if (itemByCode(c.value)) { var nx = $$('input:not([type=hidden]):not([type=checkbox])', line).filter(function (x) { return x !== n && x !== c && !x.value; })[0]; if (nx) nx.focus(); }
  });
  n.addEventListener('change', function () { var v = n.value.trim(), r = itemList().filter(function (x) { return x.n === v; })[0]; cmsg(r || null); });
}
function addInvLine(v) {
  v = v || {};
  var d = document.createElement('div');
  d.className = 'card line';
  d.innerHTML =
    '<div class="grid l4">' +
    '<div class="f wide"><label>الصنف</label><span class="ipw"><input class="n" autocomplete="off" placeholder="اكتب أو اختر الصنف"><button type="button" class="iar" aria-label="عرض الأصناف">▾</button></span></div>' +
    '<div class="f"><label>الكود <small>(اختياري)</small></label><input class="c" autocomplete="off" autocapitalize="characters" placeholder="P0001"><span class="cmsg"></span></div>' +
    '<div class="f"><label>سعر الشراء</label><input class="p" inputmode="decimal" autocomplete="off"></div>' +
    '<div class="f"><label>الكمية</label><input class="q" inputmode="decimal" autocomplete="off"></div>' +
    '<div class="f nw hide"><label>الوحدة <span class="badge">صنف جديد</span></label><input class="u" autocomplete="off"></div>' +
    '<div class="f nw hide"><label>التصنيف <span class="badge">صنف جديد</span></label><input class="g" autocomplete="off"></div></div>' +
    '<div class="pa note" style="margin-top:6px"></div>' +
    '<div class="ltot"><span>الإجمالي: <b class="lt">0.00</b></span><button type="button" class="x">حذف السطر</button></div>';
  $('#ilines').appendChild(d);
  var n = $('.n', d), c = $('.c', d);
  function onName() {
    var nm = n.value.trim().toLowerCase();
    var hit = B.items.filter(function (i) { return i.name.toLowerCase() === nm; })[0];
    if (hit) { c.value = hit.code; c.readOnly = true; $$('.nw', d).forEach(function (e) { e.classList.add('hide'); }); }
    else {
      if (c.readOnly) { c.value = ''; c.readOnly = false; }
      $$('.nw', d).forEach(function (e) { e.classList.toggle('hide', !nm); });
    }
  }
  n.addEventListener('input', onName); n.addEventListener('change', onName);
  pickInit(n, c);
  d.addEventListener('input', function () { calcInv(); });
  d.addEventListener('change', function () { calcInv(); });
  $('.x', d).onclick = function () { if ($$('.line').length > 1) { d.remove(); calcInv(); } else { toast('يجب أن تبقى فاتورة بسطر واحد على الأقل', 'err'); } };
  if (v.name) { n.value = v.name; onName(); if (v.code && !c.readOnly) c.value = v.code; }
  if (v.price !== undefined) $('.p', d).value = v.price;
  if (v.base) d.dataset.base = v.base;
  if (v.qty !== undefined) $('.q', d).value = v.qty;
}

/* كشف مورد مختصر للإرسال على واتساب (آخر 15 حركة) */
function supShortWA() {
  var sel = $('#k-sup'), name = sel && sel.selectedIndex >= 0 && sel.value ? sel.options[sel.selectedIndex].text.trim() : '';
  var from = ($('#k-from') || {}).value || '', to = ($('#k-to') || {}).value || '', tb = $('#k-tbl table');
  if (!name || !tb) { toast('اختر المورد أولًا', 'err'); return; }
  var st = {}; $$('#k-stats > div').forEach(function (x) { var a = $('small,span', x), b = $('b', x); if (a && b) st[a.textContent.trim()] = b.textContent.trim(); });
  var rows = $$('tbody tr', tb).filter(function (r) { return !r.classList.contains('detail'); }).map(function (r) {
    var c = r.querySelectorAll('td'); return { d: c[0].textContent.trim(), b: c[1].textContent.replace(/\s+/g, ' ').trim(), i: c[3].textContent.trim(), o: c[4].textContent.trim(), bal: c[5].textContent.trim() };
  });
  var last = rows.slice(-15), out = ['*كشف حساب مختصر — ' + name + '*', (B.set && B.set.shop) || 'مكتبة الصفاء', 'الفترة: ' + (from || 'من البداية') + ' إلى ' + (to || 'اليوم'), ''];
  if (st['الرصيد المرحّل']) out.push('الرصيد المرحّل: ' + st['الرصيد المرحّل']);
  if (rows.length > last.length) out.push('… ' + (rows.length - last.length) + ' حركة سابقة غير معروضة');
  last.forEach(function (x) { out.push('▫️ ' + x.d + ' | ' + x.b + ' | ' + (x.i ? 'وارد ' + x.i : '') + (x.i && x.o ? ' / ' : '') + (x.o ? 'صادر ' + x.o : '') + ' | الرصيد ' + x.bal); });
  out.push('');
  if (st['إجمالي الوارد']) out.push('إجمالي الوارد: ' + st['إجمالي الوارد']);
  if (st['إجمالي الصادر']) out.push('إجمالي الصادر: ' + st['إجمالي الصادر']);
  if (st['الرصيد الختامي']) out.push('*الرصيد الختامي: ' + st['الرصيد الختامي'] + '*');
  window.open('https://wa.me/?text=' + encodeURIComponent(out.join('\n').slice(0, 6000)), '_blank');
}
/* تنبيه ارتفاع السعر: الحد من الإعدادات (5 أو 10 أو 20%) */
function riseTh() { return Number(localStorage.getItem('u3_rise') || 10); }
function riseList() { return $$('.line').filter(function (d) { return d.dataset.rise; }).map(function (d) { return $('.n', d).value.trim() + ' (+' + d.dataset.rise + '%)'; }); }
function calcInv() {
  var t = 0, rate = curRateOf($('#icur'), $('#irate'));
  $$('.line').forEach(function (d) {
    var p = num($('.p', d).value), v = p * num($('.q', d).value);
    $('.lt', d).textContent = money(v, $('#icur') && $('#icur').value); t += v;
    var pa = $('.pa', d), nm = $('.n', d).value.trim().toLowerCase();
    if (!pa) return;
    var hit = B.items.filter(function (i) { return i.name.toLowerCase() === nm; })[0];
    if (hit && hit.last > 0 && p > 0) {
      var diff = (p * rate - hit.last) / hit.last * 100;
      var info = ' آخر سعر ' + money(hit.last) + (hit.lastSup ? ' من ' + esc(hit.lastSup) : '') + (hit.lastDate ? ' بتاريخ ' + esc(hit.lastDate) : '') + (hit.min > 0 && hit.min < hit.last ? ' · أقل سعر سابق ' + fmt(hit.min) : '');
      var big = diff >= riseTh();
      d.classList.toggle('rise', big);
      pa.innerHTML = Math.abs(diff) < 0.01 ? 'نفس آخر سعر.' + info
        : diff > 0 ? (big ? '<span class="rb">⚠ ارتفاع كبير</span> ' : '') + '<b class="neg">⬆ أعلى بنسبة ' + diff.toFixed(1) + '%</b> —' + info
        : '<b class="pos">⬇ أقل بنسبة ' + Math.abs(diff).toFixed(1) + '%</b> —' + info;
      d.dataset.rise = big ? diff.toFixed(1) : '';
    } else { pa.innerHTML = ''; d.classList.remove('rise'); d.dataset.rise = ''; }
  });
  $('#itot').textContent = money(t, $('#icur') && $('#icur').value);
  var ib = $('#ibase');
  if (ib) ib.textContent = rate !== 1 ? '≈ ' + money(t * rate) : '';
}

function saveInv(confirmDup) {
  if (!confirmDup) { calcInv(); var rl = riseList(); if (rl.length && !confirm('⚠ ارتفاع في السعر أكثر من ' + riseTh() + '% عن آخر سعر شراء:\n\n• ' + rl.join('\n• ') + '\n\nهل تريد حفظ الفاتورة؟')) return; }
  var btn = $('#isave'), E = INVEDIT;
  var p = { supplier: $('#isup').value, invoice: $('#iinv').value, date: $('#idate').value, pay: $('#ipay').value, method: $('#imethod').value,
    cur: $('#icur').value, rate: $('#irate').value, confirmDup: !!confirmDup,
    lines: $$('.line').map(function (d) {
      return { name: $('.n', d).value, code: $('.c', d).value, unit: $('.u', d).value, cat: $('.g', d).value, price: $('.p', d).value, qty: $('.q', d).value, base: d.dataset.base || '' };
    }) };
  if (E) { p.key = E.key; p.sig = E.sig; }
  var fi = $('#iphoto'), file = fi && fi.files && fi.files[0];
  busy(btn, true);
  call(E ? 'webInvReplace' : 'webSaveInvoice', p).then(function (r) {
    if (r.dup) {
      busy(btn, false);
      var old = $('#dupbox'); if (old) old.remove();
      var bx = document.createElement('div'); bx.id = 'dupbox'; bx.className = 'card';
      bx.innerHTML = '<b class="neg">' + esc(r.msg) + '</b><div class="row" style="margin-top:10px"><button class="btn grn" type="button">متابعة الحفظ</button><button class="btn sec" type="button">إلغاء</button></div>';
      $('#view').insertBefore(bx, $('#view').firstChild);
      var bs = $$('button', bx); bs[0].onclick = function () { bx.remove(); saveInv(true); }; bs[1].onclick = function () { bx.remove(); };
      window.scrollTo(0, 0); return;
    }
    if (!r.ok) { busy(btn, false); toast(r.msg, 'err'); return; }
    var done = function (extra) {
      busy(btn, false); toast(r.msg + (extra || ''), extra && extra.indexOf('تعذّر') > -1 ? 'err' : 'ok');
      INVEDIT = null; SUP.quiet(); DASH = null;
      if (INVPRE && INVPRE.ord) { ordKeep(ordList().filter(function (o) { return o.id !== INVPRE.ord; })); } INVPRE = null;
      var ML = p.lines.map(function (l) { return { c: String(l.code || '').trim(), n: String(l.name || '').trim() }; });
      reboot(function () { if (E) openInv(r.key); else if (CUR === 'inv') vInv(); setTimeout(function () { marginCheck(ML); }, 300); });
    };
    if (file) { btn.textContent = 'جارٍ رفع الصورة…'; uploadPhoto(r.key, file).then(function () { done(' مع الصورة'); }, function (e) { done(' (تعذّر رفع الصورة: ' + errMsg(e) + ')'); }); }
    else done('');
  }).catch(function (e) { busy(btn, false); toast(errMsg(e), 'err'); });
}

/* 3.47: رصيد المورد بعد هذه الفاتورة (من كشفه) */
function invBalNote(v) {
  if (!v || !v.key || !can('sup', 'v') || !window.SUP) return;
  SUP.balAfter(v.sup, 'INV|' + v.key).then(function (r) {
    if (!r || CUR !== 'pinv' || INVCUR !== v) return;
    var d = document.createElement('div'); d.className = 'card noprint'; d.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:10px;cursor:pointer';
    d.innerHTML = '<span>👥 رصيد <b>' + esc(v.sup) + '</b> بعد هذه الفاتورة</span><b class="' + (r.bal < 0 ? 'neg' : '') + '">' + money(r.bal, r.acur) + ' <small>← الكشف</small></b>';
    d.onclick = function () { SUP.openStmt(v.sup); };
    var vw = $('#view'), f = vw && vw.children[1]; if (vw) vw.insertBefore(d, f || null);
  }, function () { });
}
/* 3.47: سداد للمورد من كشفه — قيد في اليومية (صادر) مرتبط بالمورد فيُقيَّد في حسابه تلقائيًا */
function payPop(sup) {
  if (!sup) { toast('اختر المورد أولًا', 'err'); return; }
  var s = SUP.supRec(sup) || {}, bal = SUP.bal(sup), ac = s.acur || '';
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'paypop';
  o.innerHTML = '<div class="dbox" style="max-width:480px"><div class="dhd" style="background:linear-gradient(135deg,#2E7D32,#43A047)"><button onclick="this.closest(\'.dpop\').remove()">✕</button><b>💵 سداد للمورد</b><span style="min-width:40px"></span></div><div class="dbd">' +
    '<div class="note" style="margin-top:0">' + esc(sup) + ' — الرصيد المستحق: <b>' + money(bal, ac) + '</b></div><div class="grid">' +
    '<div class="f"><label>المبلغ' + (ac ? ' (' + esc(ac) + ')' : '') + '</label><input id="pyam" inputmode="decimal" value="' + (bal > 0 ? +bal.toFixed(2) : '') + '"></div>' +
    '<div class="f"><label>التاريخ</label><input id="pyd" type="date" value="' + esc(B.today || '') + '"></div>' +
    (ac ? '<div class="f"><label>سعر الصرف (' + esc(ac) + ')</label><input id="pyr" inputmode="decimal"></div>' : '') +
    '<div class="f wide"><label>البيان</label><input id="pyst" value="' + esc('دفعة للمورد ' + sup) + '"></div></div>' +
    '<div class="note">تُسجَّل في اليومية كمدفوعات من الصندوق، وتنزل من رصيد المورد تلقائيًا.</div><br><div class="row"><button class="btn grn" onclick="paySave(this,' + esc(JSON.stringify(sup)) + ',' + esc(JSON.stringify(ac)) + ')">تسجيل الدفعة</button><button class="btn sec" onclick="this.closest(\'.dpop\').remove()">إلغاء</button></div></div></div>';
  o.onclick = function (e) { if (e.target === o) o.remove(); };
  document.body.appendChild(o);
  if (ac && window.fxHook) try { fxHook('#pyd', null, '#pyr', null, ac); } catch (e) { /* */ }
}
function paySave(b, sup, ac) {
  var am = num($('#pyam').value), st = $('#pyst').value.trim() || ('دفعة للمورد ' + sup), r = ac ? $('#pyr').value.trim() : '';
  if (!(am > 0)) { toast('اكتب المبلغ', 'err'); return; }
  if (ac && !r) { toast('اكتب سعر الصرف', 'err'); return; }
  busy(b, true);
  call('webSaveJournal', { date: $('#pyd').value, cur: ac, rate: r, lines: [{ st: st, out: String(am), sup: sup }] }).then(function (x) {
    if (x && x.ok === false) throw new Error(x.msg);
    var p = $('#paypop'); if (p) p.remove(); toast('✓ سُجّلت الدفعة في اليومية وحساب المورد', 'ok'); SUP.quiet(); DASH = null;
  }, function (e) { busy(b, false); toast(errMsg(e), 'err'); });
}
/* 3.47: مرتجع للمورد — قيد «صادر» في حساب المورد بقيمة البضاعة المرتجعة، وتنقيص المخزون (للأصناف المجرودة) */
var RET = null;
function retPop(sup, item) {
  sbLoad(function () {
    RET = { sup: sup || '', lines: [] }; if (item) retAdd(item.c, item.n);
    retDraw();
  }).catch(function (e) { toast(errMsg(e), 'err'); });
}
function retItem(c, n) { return (c && SBX && SBX.c[String(c).toLowerCase()]) || (SB && SB.items.filter(function (y) { return y.n === n; })[0]); }
function retAdd(c, n) {
  var x = retItem(c, n); if (!x) return;
  var pr = SB.money && x.cost && SB.syp ? Math.round(x.cost * (x.pp || 1) / SB.syp * 100) / 100 : '';
  RET.lines.push({ c: x.c, n: x.n, u: x.pp > 1 ? (String(x.u || '').split(/\s+/)[0] || 'طرد') : 'حبة', pp: x.pp || 1, q: 1, p: pr, st: x.st });
}
function retDraw() {
  var old = $('#retpop'), sy = old ? old.querySelector('.dbd').scrollTop : 0; if (old) old.remove();
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'retpop';
  var tot = RET.lines.reduce(function (s, l) { return s + (num(l.q) || 0) * (num(l.p) || 0); }, 0);
  o.innerHTML = '<div class="dbox" style="max-width:620px"><div class="dhd" style="background:linear-gradient(135deg,#6D2E5B,#8E4A7C)"><button onclick="this.closest(\'.dpop\').remove()">✕</button><b>↩︎ مرتجع للمورد</b><span style="min-width:40px"></span></div><div class="dbd">' +
    '<div class="grid"><div class="f wide"><label>المورد</label><select id="rtsup" onchange="RET.sup=this.value">' + supOpts(RET.sup) + '</select></div><div class="f"><label>التاريخ</label><input id="rtd" type="date" value="' + esc(RET.d || B.today || '') + '" onchange="RET.d=this.value"></div></div>' +
    '<div class="f" style="margin:10px 0"><label>أضف صنفًا</label><input id="rtq" list="rtdl" autocomplete="off" placeholder="اسم الصنف أو الكود" onchange="retPick(this)"><datalist id="rtdl">' + SB.items.slice(0, 2000).map(function (x) { return '<option value="' + esc(x.n) + '">' + esc(x.c) + '</option>'; }).join('') + '</datalist></div>' +
    RET.lines.map(function (l, i) {
      return '<div class="phl" style="cursor:default;gap:6px;align-items:center;flex-wrap:wrap"><span style="flex:1;min-width:140px">' + thumb(l.c, l.n, 's') + esc(l.n) + '<small>' + (l.pp > 1 ? esc(l.u) + ' = ' + l.pp + ' قطعة · ' : '') + (l.st === null ? 'لم يُجرد (لن يتغير المخزون)' : 'المخزون ' + ls0(l.st)) + '</small></span>' +
        '<input type="number" min="0" step="any" value="' + esc(l.q) + '" style="width:64px" onchange="RET.lines[' + i + '].q=this.value;retDraw()"><small>' + esc(l.u) + ' ×</small>' +
        '<input inputmode="decimal" value="' + esc(l.p) + '" placeholder="السعر" style="width:80px" onchange="RET.lines[' + i + '].p=this.value;retDraw()"><small>' + esc(csym('')) + '</small><button class="btn sec sm" onclick="RET.lines.splice(' + i + ',1);retDraw()">✕</button></div>';
    }).join('') +
    '<div class="row" style="justify-content:space-between;margin-top:10px"><b>قيمة المرتجع: ' + money(tot) + '</b></div>' +
    '<div class="note">يُسجَّل قيد «صادر» في حساب المورد (ينقص ما عليك له)، وينقص المخزون بالكمية المرتجعة. السعر بالعملة الأساسية لكل ' + 'وحدة شراء.</div><br>' +
    '<div class="row"><button class="btn grn" onclick="retSave(this)">حفظ المرتجع</button><button class="btn sec" onclick="this.closest(\'.dpop\').remove()">إلغاء</button></div></div></div>';
  o.onclick = function (e) { if (e.target === o) o.remove(); };
  document.body.appendChild(o); o.querySelector('.dbd').scrollTop = sy;
}
function retPick(inp) { var v = inp.value.trim(); if (!v) return; var x = retItem(v, v) || SB.items.filter(function (y) { return y.n === v; })[0]; if (!x) { toast('الصنف غير موجود', 'err'); return; } retAdd(x.c, x.n); retDraw(); }
function retSave(b) {
  var sup = $('#rtsup').value, d = $('#rtd').value, L = RET.lines.filter(function (l) { return num(l.q) > 0; });
  if (!sup) { toast('اختر المورد', 'err'); return; }
  if (!L.length) { toast('أضف صنفًا بكمية', 'err'); return; }
  if (L.some(function (l) { return !(num(l.p) > 0); })) { toast('اكتب سعر كل صنف', 'err'); return; }
  var tot = Math.round(L.reduce(function (s, l) { return s + num(l.q) * num(l.p); }, 0) * 100) / 100, s = SUP.supRec(sup) || {};
  var desc = 'مرتجع بضاعة: ' + L.map(function (l) { return l.n + ' ' + num(l.q) + ' ' + l.u; }).join('، ');
  var go2 = function (rate) {
    busy(b, true);
    call('webSupSaveEntry', { sid: sup, date: d, desc: desc.slice(0, 300), inc: '', out: String(tot), method: '', cur: '', rate: rate || '' }).then(function (x) {
      if (x && x.ok === false) throw new Error(x.msg);
      var t = Date.now(), k = 0, cnt = L.filter(function (l) { var y = retItem(l.c, l.n); return y && y.st !== null; });
      var next = function () {
        if (k >= cnt.length) { var p = $('#retpop'); if (p) p.remove(); toast('✓ حُفظ المرتجع' + (cnt.length ? ' ونقص المخزون' : ''), 'ok'); SUP.quiet(); SB = null; DASH = null; return; }
        var l = cnt[k++], y = retItem(l.c, l.n), q = Math.max(0, Math.round(((y.st || 0) - num(l.q) * (l.pp || 1)) * 1000) / 1000);
        call('webStockCount', { id: 'ret-' + t + '-' + k, c: y.c, n: y.n, q: q, t: t, dev: 'مرتجع للمورد' }).then(next, function (e) { toast('حُفظ القيد، وتعذّر تعديل مخزون ' + y.n + ': ' + errMsg(e), 'err'); next(); });
      };
      next();
    }, function (e) { busy(b, false); toast(errMsg(e), 'err'); });
  };
  if (s.acur) { var r = prompt('حساب المورد بعملة ' + s.acur + ' — اكتب سعر الصرف لليوم:'); if (!r) return; go2(r); } else go2('');
}
/* 3.45: حماية هامش الربح — بعد فاتورة الشراء: الأصناف ذات السعر اليدوي (أو سعر وحدة يدوي) الأقل من السعر التلقائي بالتكلفة الجديدة */
var MCK = [];
function marginCheck(lines) {
  if (!can('sales', 'v')) return;
  SB = null;
  sbLoad(function () {
    if (!SB || !SB.money) return;
    var seen = {}; MCK = [];
    lines.forEach(function (l) {
      var x = (l.c && SBX.c[l.c.toLowerCase()]) || SB.items.filter(function (y) { return y.n === l.n; })[0]; if (!x || seen[x.n]) return; seen[x.n] = 1;
      var bad = [];
      if (x.pr > 0 && x.auto > 0 && x.pr < x.auto) bad.push({ u: 'حبة', k: 1, cur: x.pr, nw: x.auto });
      (x.un || []).forEach(function (y) { var rn = (SB.set && SB.set.rnd) || 100, a = Math.ceil(x.auto * y.n / rn) * rn; if (y.p > 0 && x.auto > 0 && y.p < a) bad.push({ u: y.u, k: y.n, cur: y.p, nw: a }); });
      if (bad.length) MCK.push({ x: x, bad: bad });
    });
    if (!MCK.length) return;
    var o = document.createElement('div'); o.className = 'dpop'; o.id = 'mckpop';
    o.innerHTML = '<div class="dbox" style="max-width:600px"><div class="dhd" style="background:linear-gradient(135deg,#E65100,#EF6C00)"><button onclick="this.closest(\'.dpop\').remove()">✕</button><b>⚠️ أسعار بيع أقل من التكلفة الجديدة</b><span style="min-width:40px"></span></div><div class="dbd">' +
      '<div class="note" style="margin-top:0">ارتفعت تكلفة هذه الأصناف بهذه الفاتورة، وسعر بيعها اليدوي صار أقل من التكلفة + نسبة الربح.</div>' +
      MCK.map(function (m, i) {
        return '<div class="phl" style="cursor:default;align-items:center"><span>' + thumb(m.x.c, m.x.n, 's') + esc(m.x.n) + '<small>تكلفة القطعة الآن ' + ls0(m.x.cost) + ' ل.س' + m.bad.map(function (b) { return ' · ' + (b.k > 1 ? esc(b.u) + ' (' + b.k + ')' : 'الحبة') + ': ' + ls0(b.cur) + ' ← <b style="color:#2E7D32">' + ls0(b.nw) + '</b>'; }).join('') + '</small></span><button class="btn grn sm" onclick="marginFix(' + i + ',this)">اعتمد</button></div>';
      }).join('') +
      '<div class="row" style="margin-top:10px"><button class="btn grn" onclick="marginAll(this)">اعتمد الأسعار الجديدة للكل</button><button class="btn sec" onclick="this.closest(\'.dpop\').remove()">لاحقًا</button></div></div></div>';
    o.onclick = function (e) { if (e.target === o) o.remove(); };
    document.body.appendChild(o);
  }, true).catch(function () { });
}
function marginFix(i, b) {
  var m = MCK[i]; if (!m || m.done) return Promise.resolve(); var x = m.x; if (b) busy(b, true);
  var nwPr = x.pr > 0 ? (m.bad.filter(function (q) { return q.k === 1; })[0] || {}).nw || x.pr : '';
  var un = (x.un || []).map(function (y) { var q = m.bad.filter(function (z) { return z.k === y.n && z.u === y.u; })[0]; return { u: y.u, n: y.n, p: q ? q.nw : y.p, bc: y.bc || [] }; });
  return call('webItemSaleSet', { c: x.c, n: x.n, pp: x.ppg ? '' : x.pp, mk: x.mks ? x.mk : '', pr: nwPr, bc: (x.bc || []).join(', '), un: un }).then(function (r) {
    if (r && r.ok === false) throw new Error(r.msg); m.done = 1; if (b) { b.textContent = '✓'; b.disabled = true; }
  }, function (e) { if (b) busy(b, false); toast(errMsg(e), 'err'); throw e; });
}
function marginAll(b) {
  busy(b, true); var k = 0, next = function () { if (k >= MCK.length) { toast('✓ حُدّثت الأسعار', 'ok'); var p = $('#mckpop'); if (p) p.remove(); SB = null; return; } var i = k++; return marginFix(i, $$('#mckpop .phl button')[i]).then(next, next); };
  next();
}
/* صورة الفاتورة: تصغير قبل الرفع لتسريع الإرسال من الآيباد */
function imgData(file) {
  return new Promise(function (res, rej) {
    var fr = new FileReader();
    fr.onload = function () {
      var im = new Image();
      im.onload = function () {
        var k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', 0.82).split(',')[1]);
      };
      im.onerror = function () { rej(new Error('تعذّر قراءة الصورة')); };
      im.src = fr.result;
    };
    fr.onerror = function () { rej(new Error('تعذّر قراءة الملف')); };
    fr.readAsDataURL(file);
  });
}
function uploadPhoto(key, file) { return imgData(file).then(function (d) { return call('webInvAttach', { key: key, data: d }); }); }

/* أسطر البحث والسجل تفتح الفاتورة كاملة */
function editPBtn(x) { return '<td><button class="btn sec sm" onclick="openInvRow(' + x.row + ')">فتح الفاتورة</button></td>'; }
function openInvRow(row) { var x = PR[row]; if (x) openInv(String(x.sup).trim() + '|' + en(x.inv) + '|' + x.date); }

/* ---------- صفحة الفواتير ---------- */
function vPInv() {
  if (PENDINV) { var k = PENDINV; PENDINV = null; showInv(k); return; }
  var vs = ''; try { vs = localStorage.getItem('safa_pinv_sup') || ''; } catch (e) { /* */ }
  if (vs && (B.suppliers || []).indexOf(vs) < 0) vs = '';
  $('#view').innerHTML = '<div class="card"><div class="grid"><div class="f wide"><label class="vsl">المورد</label><select id="vsup" class="vsup" onchange="try{localStorage.setItem(\'safa_pinv_sup\',this.value)}catch(e){}doPInv()"><option value="">كل الموردين</option>' +
    (B.suppliers || []).slice().sort(function (a, b) { return String(a).localeCompare(String(b), 'ar'); }).map(function (n) { return '<option' + (n === vs ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></div>' +
    '<div class="f"><label>من تاريخ</label><input id="vf" type="date"></div><div class="f"><label>إلى تاريخ</label><input id="vt" type="date"></div></div><br>' +
    '<button class="btn" onclick="doPInv()">عرض</button></div><div id="vres"></div>';
  doPInv();
}
function doPInv() {
  INVSIB = null;
  $('#vres').innerHTML = SPIN;
  call('webInvList', { sup: $('#vsup').value, from: $('#vf').value, to: $('#vt').value }).then(function (r) {
    INVROWS = r.rows;
    var h = '<div class="stats"><div class="stat hi"><span>إجمالي الفواتير</span><b>' + money(r.total) + '</b></div><div class="stat"><span>عدد الفواتير</span><b>' + r.count + '</b></div></div>';
    if (!r.rows.length) { $('#vres').innerHTML = h + '<div class="muted">لا توجد فواتير</div>'; return; }
    h += tbl(['التاريخ', 'المورد', 'رقم الفاتورة', 'الأصناف', 'الإجمالي', 'الدفع', ''], r.rows.map(function (x, i) {
      return '<tr class="dclk" title="فتح الفاتورة" onclick="openInvIdx(' + i + ')">' + td(esc(x.date)) + td(esc(x.sup), 'l') + td(esc(x.inv)) + td(x.n) + td(money(x.total)) +
        td(esc(x.pay || '—') + (x.cur ? ' <span class="badge">' + esc(x.cur) + '</span>' : '')) + td(x.photo ? '📎' : '') + '</tr>';
    }), '<tr class="tot"><td colspan="4">الإجمالي (' + r.count + ' فاتورة)</td>' + td(money(r.total)) + '<td colspan="2"></td></tr>');
    if (r.count > r.rows.length) h += '<div class="note">يُعرض أحدث ' + r.rows.length + ' فاتورة. اختر موردًا أو حدّد التاريخ لرؤية الباقي.</div>';
    $('#vres').innerHTML = h;
  }).catch(function (e) { $('#vres').innerHTML = ''; toast(errMsg(e), 'err'); });
}
function invSub() { if (!NAVSUB && window.RT && RT.navPush) RT.navPush(); NAVSUB = 'pinv'; }
function openInvIdx(i) { var x = INVROWS[i]; if (x) { showInv(x.key); invSub(); } }
function openInv(key) { if (CUR !== 'pinv') { PENDINV = key; go('pinv'); } else { showInv(key); invSub(); } }
function showInv(key) {
  window.scrollTo(0, 0);
  $('#view').innerHTML = '<div class="muted"><span class="spin"></span>جارٍ فتح الفاتورة…</div>';
  call('webInvGet', key).then(function (v) { INVCUR = v; if (CUR === 'pinv') renderInv(); }).catch(function (e) {
    $('#view').innerHTML = '<div class="muted">' + esc(errMsg(e)) + '<br><br><button class="btn sec" onclick="go(\'pinv\')">← كل الفواتير</button></div>';
  });
}
function renderInv() {
  setTimeout(function () { invBalNote(INVCUR); }, 0);
  var v = INVCUR, k = v.cur ? v.rate : 1, cu = ' (' + esc(csym(v.cur)) + ')';
  var hb = v.lines.some(function (l) { return l.base > 0; }), cs = hb ? 6 : 5;
  var pf = function (x) { return (+x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }); };
  var info = [['المورد', esc(v.sup)], ['رقم الفاتورة', esc(v.inv)], ['التاريخ', esc(v.date)], ['الدفع', esc(v.pay || 'غير محدد') + (v.method ? ' · ' + esc(v.method) : '')],
    ['العملة', v.cur ? esc(v.cur) + ' · سعر الصرف ' + fmtRate(v.rate, v.cur) : esc(v.base)], ['المصدر', esc(v.src) + (v.time ? ' · ' + esc(v.time) : '')]];
  $('#view').innerHTML = '<div class="row noprint" style="margin-bottom:12px"><button class="btn sec sm" onclick="go(\'pinv\')">← كل الفواتير</button>' + (window.RT && RT.notesBtn ? RT.notesBtn('inv:' + v.key, 'فاتورة ' + v.inv + ' — ' + v.sup) : '') + '</div>' +
    '<div class="invnav noprint" id="invnav"></div>' +
    '<div class="card"><h2>فاتورة شراء رقم ' + esc(v.inv) + '</h2><div class="stats">' + info.map(function (x) { return '<div class="st"><small>' + x[0] + '</small><b style="font-size:15.5px">' + x[1] + '</b></div>'; }).join('') + '</div>' +
    tbl(['#', 'كود الصنف', 'الصنف'].concat(hb ? ['السعر الأساسي' + cu, 'السعر بعد الخصم' + cu] : ['السعر' + cu], ['الكمية', 'الإجمالي' + cu]), v.lines.map(function (l, i) {
      var ic = can('items', 'v'); /* 3.48: الضغط على الصنف يفتح بطاقته */
      return '<tr' + (ic ? ' style="cursor:pointer" title="بطاقة الصنف" data-c="' + esc(l.code || '') + '" data-n="' + esc(l.item || '') + '" onclick="itemCard(this.dataset.c,this.dataset.n)"' : '') + '>' + td(i + 1) + td(esc(l.code)) + td((ic ? thumb(l.code, l.item, 's') : '') + esc(l.item) + (ic ? ' <span style="color:var(--blu,#2E6DA4);font-size:12px">📊</span>' : ''), 'l') + (hb ? td(l.base ? pf(l.base / k) : '') : '') + td(hb ? pf(l.price / k) : fmt(l.price / k)) + td(esc(l.qty)) + td(money(l.total / k, v.cur)) + '</tr>';
    }), '<tr class="tot"><td colspan="' + cs + '">الإجمالي' + cu + '</td>' + td(money(v.total / k, v.cur)) + '</tr>' + (v.cur ? '<tr class="tot"><td colspan="' + cs + '">الإجمالي بـ ' + esc(v.base) + '</td>' + td(money(v.total)) + '</tr>' : '')) +
    (hb ? '<div class="note">السعر الأساسي هو سعر الصنف قبل خصم المورد، والسعر بعد الخصم هو المحسوب في الإجمالي والرصيد.</div>' : '') +
    '<div class="note">' + (v.pay === 'نقدي' ? 'مسجّلة في حساب المورد (وارد وصادر) وفي اليومية كمدفوعات.' : v.pay ? 'مسجّلة في حساب المورد كـ وارد (آجل).' : 'فاتورة غير مربوطة بحساب المورد. عدّلها واختر نوع الدفع لربطها.') + '</div></div>' +
    '<div class="card"><h2>صور الفاتورة</h2><div class="thumbs">' + (v.photos.length ? v.photos.map(function (u) {
      var id = (/[-\w]{25,}/.exec(u) || [''])[0], cf = /\/i\/f%3A/.test(u); /* 3.70: الصور الجديدة في الخادم الجديد */
      return '<a href="' + esc(u) + '" target="_blank" rel="noopener"><img src="' + (cf ? esc(u) : 'https://drive.google.com/thumbnail?id=' + esc(id) + '&sz=w400') + '" alt="صورة الفاتورة" loading="lazy"></a>';
    }).join('') : '<span class="note" style="margin:0">لا توجد صور.</span>') + '</div>' +
    '<div class="row noprint" style="margin-top:10px"><input type="file" id="vphoto" accept="image/*" style="flex:1 1 220px"><button class="btn sec" id="vup" onclick="addInvPhoto()">رفع الصورة</button></div></div>' +
    '<div class="row noprint"><button class="btn" onclick="editInv()">تعديل الفاتورة</button><button class="btn sec" id="vpdf" onclick="invPdf()">PDF للمشاركة</button>' +
    '<button class="btn sec" onclick="window.print()">طباعة</button><button class="btn warn" id="vdel" onclick="delInv(this)">حذف الفاتورة</button></div><div id="pdfo" class="noprint"></div>';
  invNav();
}
/* التنقل بين فواتير نفس المورد (السابق = الأقدم، التالي = الأحدث) */
function invNav() {
  var v = INVCUR, box = $('#invnav'); if (!v || !box) return;
  function draw(list) {
    if (!INVCUR || INVCUR.key !== v.key || !$('#invnav')) return;
    var i = -1; list.forEach(function (x, j) { if (x.key === v.key) i = j; });
    if (i < 0 || list.length < 2) { box.innerHTML = ''; return; }
    var older = list[i + 1], newer = list[i - 1];
    box.innerHTML = '<button class="btn sec" ' + (older ? 'onclick="invGo(\'' + esc(older.key).replace(/'/g, '\\\'') + '\')"' : 'disabled') + '>→ السابق' + (older ? '<small>' + esc(older.inv) + ' · ' + esc(older.date) + '</small>' : '') + '</button>' +
      '<div class="invpos"><b>' + (list.length - i) + ' من ' + list.length + '</b><small>' + esc(v.sup) + '</small></div>' +
      '<button class="btn sec" ' + (newer ? 'onclick="invGo(\'' + esc(newer.key).replace(/'/g, '\\\'') + '\')"' : 'disabled') + '>التالي ←' + (newer ? '<small>' + esc(newer.inv) + ' · ' + esc(newer.date) + '</small>' : '') + '</button>';
  }
  if (INVSIB && INVSIB.sup === v.sup && INVSIB.rows.some(function (x) { return x.key === v.key; })) return draw(INVSIB.rows);
  call('webInvList', { sup: v.sup }).then(function (r) { INVSIB = { sup: v.sup, rows: r.rows }; draw(r.rows); }).catch(function () { box.innerHTML = ''; });
}
function invGo(key) { window.scrollTo(0, 0); showInv(key); }
function editInv() { INVSIB = null; INVEDIT = { key: INVCUR.key, sig: INVCUR.sig, data: INVCUR }; go('inv'); }
function invPdf() {
  /* 3.69: يُنشأ في الجهاز (كان webInvPdf في جوجل) */
  var v = INVCUR, c = v.cur || '';
  pdfRun($('#vpdf'), $('#pdfo'), function () { return Promise.resolve({ title: 'فاتورة شراء ' + (v.inv || ''), sub: v.sup,
    info: [['المورد', v.sup], ['رقم الفاتورة', v.inv || '—'], ['التاريخ', v.date || ''], ['الدفع', [v.pay, v.method].filter(String).join(' — ') || '—'], ['العملة', csym(c)]].concat(c && v.rate && v.rate !== 1 ? [['سعر الصرف', String(v.rate > 50 ? v.rate : Math.round(1 / v.rate))]] : []),
    head: ['#', 'الكود', 'الصنف', 'الكمية', 'السعر', 'الإجمالي'], numCols: [3, 4, 5],
    rows: (v.lines || []).map(function (l, i) { return [i + 1, l.code || '', l.item, l.qty, fmtA(l.price, c), fmtA(l.total, c)]; }),
    foot: ['', '', 'الإجمالي (' + (v.lines || []).length + ' صنف)', '', '', money(v.total, c)], name: 'فاتورة ' + (v.inv || '') + ' - ' + v.sup }); });
}
function addInvPhoto() {
  var f = $('#vphoto').files[0];
  if (!f) { toast('اختر صورة أولًا', 'err'); return; }
  var b = $('#vup'); busy(b, true); b.textContent = 'جارٍ الرفع…';
  uploadPhoto(INVCUR.key, f).then(function () { toast('تم رفع الصورة', 'ok'); showInv(INVCUR.key); },
    function (e) { busy(b, false); b.textContent = 'رفع الصورة'; toast(errMsg(e), 'err'); });
}
function delInv(b) {
  if (!b.dataset.armed) { b.dataset.armed = 1; b.textContent = 'تأكيد حذف الفاتورة نهائيًا'; b.classList.add('arm'); return; }
  busy(b, true);
  call('webInvDelete', { key: INVCUR.key, sig: INVCUR.sig }).then(function (r) {
    busy(b, false);
    if (!r.ok) { toast(r.msg, 'err'); return; }
    toast(r.msg, 'ok'); SUP.quiet(); DASH = null; reboot(function () { go('pinv'); });
  }, function (e) { busy(b, false); toast(errMsg(e), 'err'); });
}

/* ---------- مقارنة الأسعار ---------- */
function vPrice() {
  $('#view').innerHTML = '<h1>مقارنة أسعار الأصناف</h1><p class="sub">لكل صنف أسعار كل مورد، والمورد الأرخص بآخر سعر يظهر أولًا. الأسعار بعملة الفاتورة (مثل الليرة لكشوف 2025).</p>' +
    '<div class="card"><div class="row"><div class="f" style="flex:3 1 220px"><label>ابحث عن صنف أو كود</label><input id="cq" list="dl-items" autocomplete="off" onkeydown="if(event.key===\'Enter\')doPrice()"></div>' +
    '<button class="btn" onclick="doPrice()" style="align-self:flex-end">بحث</button></div></div><div id="cres"></div>';
  $('#cq').value = PQ; PQ = '';
  doPrice();
}
function doPrice() {
  $('#cres').innerHTML = SPIN;
  call('webPriceCompare', $('#cq').value).then(function (r) {
    if (!r.items.length) { $('#cres').innerHTML = '<div class="muted">لا توجد مشتريات مطابقة</div>'; return; }
    $('#cres').innerHTML = r.items.map(function (it) {
      var mix = it.sups.some(function (s) { return s.cur; });
      return '<div class="card"><h2>' + esc(it.item) + (it.code ? ' <span class="badge">' + esc(it.code) + '</span>' : '') + '</h2>' +
        tbl(['المورد', 'آخر سعر', 'تاريخ آخر شراء', 'أقل سعر', 'أعلى سعر', 'المتوسط', 'مرات الشراء'], it.sups.map(function (s, i) {
          var cu = ' <small>' + esc(csym(s.cur)) + '</small>';
          return '<tr>' + td(esc(s.sup) + (i === 0 && it.sups.length > 1 && !mix ? ' <span class="badge" style="background:#E8F5E9;color:var(--grn)">الأرخص</span>' : ''), 'l') +
            td(fmt(s.last) + cu) + td(esc(s.lastDate)) + td(fmt(s.min) + cu) + td(fmt(s.max) + cu) + td(fmt(s.avg) + cu) + td(s.n) + '</tr>';
        })) + '</div>';
    }).join('') + (r.count > r.items.length ? '<div class="note">يُعرض ' + r.items.length + ' صنف من ' + r.count + '. ضيّق البحث.</div>' : '');
  }).catch(function (e) { $('#cres').innerHTML = ''; toast(errMsg(e), 'err'); });
}
/* ======================= اليومية: العملات وربط دفعات الموردين ======================= */
/* إغلاق الصندوق (3.6): المبلغ الفعلي في الدرج مقابل رصيد النقد في اليومية (webCashExpected/webCashClose/webCashList) */
var CASHX = 0;
function cashPop() {
  var o = document.createElement('div'); o.className = 'dpop'; o.id = 'cashpop';
  o.innerHTML = '<div class="dbox" style="max-width:520px"><div class="dhd"><button onclick="this.closest(\'.dpop\').remove()">✕</button><b>🔒 إغلاق الصندوق</b><span style="min-width:40px"></span></div>' +
    '<div class="dbd"><div class="note" style="margin-top:0" id="cashe"><span class="spin"></span> جارٍ حساب رصيد الصندوق…</div>' +
    '<div class="grid"><div class="f"><label>المبلغ الموجود فعلًا (ل.س)</label><input id="cashc" inputmode="numeric" autocomplete="off" oninput="cashDiff()"></div>' +
    '<div class="f"><label>ملاحظة</label><input id="cashn" placeholder="اختياري"></div></div>' +
    '<div id="cashd" style="margin:10px 0;font-weight:800"></div>' +
    '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="cashp" checked style="width:20px;height:20px;min-height:0"> ترحيل الفرق لليومية (زيادة/عجز في الصندوق)</label><br>' +
    '<div class="row"><button class="btn grn" onclick="cashSave(this)">حفظ الإغلاق</button></div><h3 style="margin:16px 0 6px;font-size:15px">آخر الإغلاقات</h3><div id="cashl" class="muted">…</div></div></div>';
  o.onclick = function (e) { if (e.target === o) o.remove(); };
  document.body.appendChild(o);
  call('webCashExpected').then(function (r) { CASHX = r.lcash; $('#cashe').innerHTML = 'رصيد الصندوق حسب اليومية: <b>' + ls0(r.lcash) + '</b> ل.س'; cashDiff(); setTimeout(function () { $('#cashc').focus(); }, 50); })
    .catch(function (e) { $('#cashe').textContent = errMsg(e); });
  call('webCashList').then(function (L) {
    $('#cashl').innerHTML = L.length ? L.map(function (x) { return '<div class="phl" style="cursor:default"><span>' + esc(x.t) + '<small>المتوقع ' + ls0(x.exp) + ' · الفعلي ' + ls0(x.cnt) + (x.post ? ' · رُحّل' : '') + ' · ' + esc(x.u) + (x.note ? ' · ' + esc(x.note) : '') + '</small></span><b style="color:' + (x.diff < 0 ? 'var(--red)' : x.diff > 0 ? 'var(--grn)' : 'inherit') + '">' + (x.diff > 0 ? '+' : '') + ls0(x.diff) + '</b></div>'; }).join('') : 'لا توجد إغلاقات سابقة';
  }).catch(function () { $('#cashl').textContent = ''; });
}
function cashDiff() {
  var v = $('#cashc').value.trim(), d = num(v) - CASHX, b = $('#cashd');
  b.innerHTML = v === '' ? '' : d === 0 ? '<span style="color:var(--grn)">✓ مطابق</span>' : d > 0 ? '<span style="color:var(--grn)">زيادة ' + ls0(d) + ' ل.س</span>' : '<span style="color:var(--red)">عجز ' + ls0(-d) + ' ل.س</span>';
}
function cashSave(b) {
  busy(b, true);
  call('webCashClose', { counted: $('#cashc').value, note: $('#cashn').value, post: $('#cashp').checked }).then(function (r) {
    busy(b, false); if (r && r.ok === false) { toast(r.msg, 'err'); return; }
    var p = $('#cashpop'); if (p) p.remove();
    toast(r.diff === 0 ? '✓ الصندوق مطابق' : (r.diff > 0 ? 'زيادة ' : 'عجز ') + ls0(Math.abs(r.diff)) + ' ل.س' + (r.posted ? ' — رُحّل لليومية' : ''), r.diff === 0 ? 'ok' : 'err');
    if (CUR === 'jentry') loadDay();
  }, function (e) { busy(b, false); toast(errMsg(e), 'err'); });
}
function vJEntry() {
  var L = B.labels;
  $('#view').innerHTML =
    '<div class="stats"><div class="stat hi"><span>الرصيد الحالي</span><b id="bcash">' + jm(B.bal.lcash, B.bal.cash) + '</b></div>' +
    '<div class="stat hi"><span>رصيد ' + esc(L.due) + ' الحالي</span><b id="bdue">' + jm(B.bal.ldue, B.bal.due) + '</b></div>' +
    '<div class="stat"><span>' + esc(L.inn) + ' هذا التاريخ</span><b id="dIn">—</b></div>' +
    '<div class="stat"><span>' + esc(L.out) + ' هذا التاريخ</span><b id="dOut">—</b></div>' +
    '<div class="stat"><span>صافي النقد لهذا التاريخ</span><b id="dNet">—</b></div>' +
    '<div class="stat"><span>' + esc(L.due) + ' هذا التاريخ</span><b id="dDue">—</b></div></div>' +
    '<div class="card"><div class="grid"><div class="f"><label>التاريخ</label><input id="jdate" type="date" value="' + B.today + '" onchange="loadDay()"></div>' +
    '<div class="f"><label>العملة</label><select id="jcur"></select></div><div class="f" id="jratew"><label>سعر الصرف</label><input id="jrate" inputmode="decimal" autocomplete="off"></div></div></div>' +
    '<div id="jlines"></div><button class="btn sec" style="width:100%" onclick="addJLine()">+ إضافة سطر</button>' +
    '<div class="note">كل سطر حركة واحدة: ' + esc(L.out) + ' أو ' + esc(L.inn) + ' وليس الاثنين. ' + esc(L.due) + ' تُحسب منفصلة ولا تدخل في الرصيد، والسداد بالسالب (فعّل خانة سداد). ' +
    'لدفعة مورد: اكتب المبلغ في ' + esc(L.out) + ' واختر المورد، فتُرحَّل تلقائيًا إلى كشف حسابه في قيود الموردين.</div>' +
    '<div class="bar"><div class="tot" id="jtot">—</div><button class="btn grn" id="jsave" onclick="saveJ()">حفظ اليومية</button></div>';
  curFill($('#jcur'), $('#jrate'), $('#jratew'), calcJ);
  setTimeout(function () { fxHook('#jdate', '#jcur', '#jrate', '#jratew'); }, 0);
  if (canMoney() && can('jour', 'a')) { var st0 = $('#view .stats'); if (st0) st0.insertAdjacentHTML('afterend', '<button class="btn sec" style="width:100%;margin:0 0 12px" onclick="cashPop()">🔒 إغلاق الصندوق — مطابقة النقد الموجود</button>'); }
  addJLine();
  loadDay();
  jAccInit(); /* دفعة لمورد بحساب دولاري (tools.js) */
}
function addJLine() {
  var L = B.labels, d = document.createElement('div');
  d.className = 'card line';
  d.innerHTML =
    '<div class="grid i5"><div class="f wide"><label>البيان</label><input class="st" autocomplete="off"></div>' +
    '<div class="f"><label>' + esc(L.due) + '</label><input class="d" inputmode="decimal" autocomplete="off">' +
    '<label style="display:flex;gap:6px;align-items:center;font-weight:400"><input type="checkbox" class="ng" style="width:20px;min-height:20px"> سداد (يُحفظ بالسالب)</label></div>' +
    '<div class="f"><label>' + esc(L.out) + '</label><input class="o" inputmode="decimal" autocomplete="off"></div>' +
    '<div class="f"><label>' + esc(L.inn) + '</label><input class="i" inputmode="decimal" autocomplete="off"></div>' +
    '<div class="f wide"><label>المورد <small>(اختياري، لسطور ' + esc(L.out) + ')</small></label><select class="sp">' + supOpts('', 'بدون مورد') + '</select></div></div>' +
    '<div class="jsug"></div><div class="ltot"><span></span><button type="button" class="x">حذف السطر</button></div>';
  $('#jlines').appendChild(d);
  d.addEventListener('input', calcJ);
  var jt; $('.st', d).addEventListener('input', function () { clearTimeout(jt); jt = setTimeout(function () { jSug(d); }, 250); });
  $('.sp', d).addEventListener('change', function () { jSug(d); });
  $('.x', d).onclick = function () { if ($$('.line').length > 1) { d.remove(); calcJ(); } else { toast('يجب أن يبقى سطر واحد على الأقل', 'err'); } };
  calcJ();
}
/* ===== اقتراح الحساب عند إدخال قيد اليومية =====
   يتعلم من القيود المرحّلة سابقًا (webJHints: بيان → حساب) + أسماء الحسابات + قاعدة «دفعة/دفعة على الحساب = الوفاء»،
   ويعرض شارة «💡 الحساب المقترح» تحت البيان؛ الضغط عليها يختار الحساب (يُرحَّل عند الحفظ). إن لم يُعرف: زر «🤖 اسأل الذكاء الاصطناعي» (Gemini). */
var JH = null, JHP = null;
function jHints() {
  if (JH) return Promise.resolve(JH);
  if (!JH) { try { JH = JSON.parse(localStorage.getItem('safa_jhints') || 'null'); } catch (e) { JH = null; } }
  if (!JHP) JHP = call('webJHints').then(function (r) { JH = jHPrep(r); try { localStorage.setItem('safa_jhints', JSON.stringify(r)); } catch (e) { /* */ } return JH; }).catch(function () { JHP = null; return JH; });
  if (JH && !JH.prep) JH = jHPrep(JH);
  return JH ? Promise.resolve(JH) : JHP;
}
function jNorm(t) {
  return String(t || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[0-9٠-٩.,،\/\\()\-_:+$]+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
}
var JSTOP = ['علي', 'على', 'من', 'الي', 'الى', 'في', 'عن', 'مع', 'شهر', 'دولار', 'ليره', 'لس', 'ل', 'س', 'و', 'رقم', 'تاريخ', 'نقدا', 'نقدي', 'المبلغ', 'مبلغ'];
var JGEN = ['ابو', 'ام', 'احمد', 'محمد', 'مكتبه', 'شركه', 'دار', 'ال', 'حساب', 'الحساب', 'دفعه', 'رصيد', 'شراء'];
function jTok(t) { return jNorm(t).split(' ').filter(function (w) { return w.length >= 2 && JSTOP.indexOf(w) < 0; }); }
function jHPrep(r) {
  r = r || {}; var h = (r.hints || []).map(function (x) { return { k: jNorm(x.st), t: jTok(x.st), sup: x.sup, n: x.n || 1 }; });
  var a = (r.accts || []).map(function (x) { return { name: x.name, sub: x.sub, t: jTok(x.name).filter(function (w) { return w.length >= 3 && JGEN.indexOf(w) < 0; }) }; });
  return { prep: 1, hints: h, accts: a, raw: r };
}
function jGuess(st) {
  var H = JH, k = jNorm(st), T = jTok(st), sc = {}, why = {};
  if (!H || k.length < 2) return [];
  function add(sup, v, w) { if (v > (sc[sup] || 0)) { sc[sup] = v; why[sup] = w; } }
  /* قاعدة دائمة من المستخدم */
  if (/^دفعه( (علي|عاي|عل|على) ?(ال)?حساب)?$/.test(k)) add('الوفاء', 1, 'قاعدة');
  /* اسم الحساب مذكور في البيان */
  H.accts.forEach(function (a) { var m = a.t.filter(function (w) { return T.indexOf(w) > -1 || k.indexOf(w) > -1; }).length; if (m) add(a.name, Math.min(0.95, 0.6 + 0.2 * m), 'الاسم'); });
  /* القيود السابقة: تطابق تام أو تشابه الكلمات */
  H.hints.forEach(function (h) {
    if (h.k === k) { add(h.sup, 0.97, 'سابقًا'); return; }
    if (!T.length || !h.t.length) return;
    var c = T.filter(function (w) { return h.t.indexOf(w) > -1; }).length; if (!c) return;
    var j = c / (T.length + h.t.length - c), v = j * (0.75 + Math.min(0.2, Math.log(1 + h.n) / 15));
    add(h.sup, v, 'سابقًا');
  });
  return Object.keys(sc).filter(function (x) { return sc[x] >= 0.45; }).sort(function (a, b) { return sc[b] - sc[a]; }).slice(0, 2).map(function (x) { return { sup: x, s: sc[x], why: why[x] }; });
}
function jSetSup(d, name) {
  var sel = $('.sp', d);
  if (![].some.call(sel.options, function (o) { return o.value === name; })) { var o = document.createElement('option'); o.value = o.textContent = name; sel.appendChild(o); }
  sel.value = name; jSug(d);
}
function jSug(d) {
  var box = $('.jsug', d); if (!box) return;
  var st = $('.st', d).value.trim(), cur = $('.sp', d).value;
  if (st.length < 2) { box.innerHTML = ''; return; }
  jHints().then(function () {
    if ($('.st', d).value.trim() !== st) return;
    var G = jGuess(st).filter(function (g) { return g.sup !== cur; });
    if (cur && (!G.length || G[0].s < 0.9)) { box.innerHTML = ''; return; }
    box.innerHTML = G.length ? '<span class="jsl">💡 الحساب المقترح:</span>' + G.map(function (g) { return '<button type="button" class="jsc" data-s="' + esc(g.sup) + '">' + esc(g.sup) + (SUBN.indexOf(g.sup) > -1 ? ' <small>فرعي</small>' : '') + '</button>'; }).join('')
      : (cur ? '' : '<button type="button" class="jsc jai">🤖 اسأل الذكاء الاصطناعي عن الحساب</button>');
    [].forEach.call(box.querySelectorAll('.jsc[data-s]'), function (b) { b.onclick = function () { jSetSup(d, b.getAttribute('data-s')); toast('اختير «' + b.getAttribute('data-s') + '» — يُرحَّل عند الحفظ', 'ok'); }; });
    var ai = box.querySelector('.jai'); if (ai) ai.onclick = function () { jAsk(d, st, ai); };
  });
}
var JAI = null;
/* نداء Gemini من الجهاز مباشرة (المفتاح والنماذج من الخادم webAiCfg): نص أو JSON، مع الانتقال للنموذج التالي عند الازدحام */
function aiGen(prompt, json) {
  return (JAI ? Promise.resolve(JAI) : call('webAiCfg').then(function (c) { if (!c || !c.ok) throw new Error('الذكاء الاصطناعي غير مفعّل (أضف مفتاح Gemini من الإعدادات)'); JAI = c; return c; }))
    .then(function (c) {
      var models = c.models || [], i = 0, last = '';
      function one(t) {
        if (i >= models.length) return Promise.reject(new Error('خدمة الذكاء الاصطناعي مزدحمة الآن، حاول بعد دقيقة' + (last ? ' (' + last + ')' : '')));
        var m = models[i], gc = { temperature: json ? 0 : 0.4 };
        if (json) { gc.responseMimeType = 'application/json'; gc.maxOutputTokens = 65536; }
        if (/gemini-[3-9]/.test(m)) gc.thinkingConfig = { thinkingLevel: 'low' };
        return fetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': c.key }, body: JSON.stringify({ contents: [{ role: 'user', parts: Array.isArray(prompt) ? prompt : [{ text: prompt }] }], generationConfig: gc }) })
          .then(function (r) { return r.json().then(function (j) { return { code: r.status, j: j }; }); })
          .then(function (x) {
            if (x.code === 200) {
              var t = ((((x.j.candidates || [])[0] || {}).content || {}).parts || []).map(function (q) { return q.text || ''; }).join('').trim();
              if (!json) return t;
              try { return JSON.parse(t.replace(/^```(?:json)?|```$/g, '').trim()); } catch (e) { last = 'رد غير مكتمل'; i++; return one(0); }
            }
            last = (x.j.error && x.j.error.message) || ('HTTP ' + x.code);
            if (x.code === 400 || x.code === 401 || x.code === 403) throw new Error('تعذّر الاتصال بالذكاء الاصطناعي: ' + last);
            if (x.code === 503 && t < 1) return new Promise(function (r) { setTimeout(r, 1500); }).then(function () { return one(t + 1); });
            i++; return one(0);
          });
      }
      return one(0);
    });
}
function jAsk(d, st, btn) {
  btn.disabled = true; btn.textContent = '🤖 يفكّر…';
  Promise.resolve().then(function () {
      var H = JH || { hints: [], accts: [] }, names = H.accts.map(function (a) { return a.name + (a.sub ? ' (حساب فرعي)' : ''); });
      var ex = H.hints.slice().sort(function (a, b) { return b.n - a.n; }).slice(0, 80).map(function (h) { return '«' + h.k + '» → ' + h.sup; }).join('\n');
      var prompt = 'أنت محاسب لمكتبة قرطاسية. قيد مدفوعات في يومية الصندوق بيانه: «' + st + '».\nاختر الحساب الذي يُرحَّل إليه من هذه القائمة فقط:\n' + names.join('، ') +
        '\nأمثلة من قيود سابقة (بيان → حساب):\n' + ex + '\nقواعد: «دفعة» أو «دفعة على الحساب» وحدها = الوفاء. المصاريف الصغيرة المتنوعة = نثريات. شراء نقدي من محل/مكتبة غير موجودة = مشتريات نقدية.' +
        '\nأجب JSON فقط: {"sup":"اسم الحساب كما في القائمة أو فارغ إن لم تعرف","why":"سبب قصير"}';
      return aiGen(prompt, true);
    })
    .then(function (r) {
      var nm = String((r && r.sup) || '').trim(), ok = JH && JH.accts.some(function (a) { return a.name === nm; });
      if (!ok) { btn.disabled = false; btn.textContent = '🤖 لم يعرف الحساب — اختره من القائمة'; return; }
      var box = $('.jsug', d);
      box.innerHTML = '<span class="jsl">🤖 اقتراح الذكاء الاصطناعي:</span><button type="button" class="jsc" data-s="' + esc(nm) + '">' + esc(nm) + '</button>' + (r.why ? '<small class="jsw">' + esc(r.why) + '</small>' : '');
      box.querySelector('.jsc').onclick = function () { jSetSup(d, nm); toast('اختير «' + nm + '» — يُرحَّل عند الحفظ', 'ok'); };
    })
    .catch(function (e) { btn.disabled = false; btn.textContent = '🤖 اسأل الذكاء الاصطناعي عن الحساب'; toast(errMsg(e), 'err'); });
}
function calcJ() {
  var a = 0, o = 0, i = 0, L = B.labels, c = $('#jcur'), cu = ' ' + esc(csym(c && c.value)), F = c && c.value === 'ل.س' ? lsy : function (v) { return fmt(v) + cu; };
  $$('.line').forEach(function (d) { a += jDue(d); o += num($('.o', d).value); i += num($('.i', d).value); });
  $('#jtot').innerHTML = esc(L.inn) + ': <b style="display:inline">' + F(i) + '</b> · ' + esc(L.out) + ': <b style="display:inline">' + F(o) + '</b> · ' + esc(L.due) + ': <b style="display:inline">' + F(a) + '</b>';
}
function saveJ() {
  jRememberRate(); /* tools.js */
  var b = $('#jsave'), withSup = false;
  var p = { date: $('#jdate').value, cur: $('#jcur').value, rate: $('#jrate').value, lines: $$('.line').map(function (d) {
    var due = $('.d', d).value.trim(), sp = $('.sp', d).value.trim();
    if (sp) withSup = true;
    return { st: $('.st', d).value, due: due === '' ? '' : String(jDue(d)), out: $('.o', d).value, inn: $('.i', d).value, sup: sp };
  }) };
  busy(b, true);
  call('webSaveJournal', p).then(function (r) {
    busy(b, false);
    if (!r.ok) { toast(r.msg, 'err'); return; }
    toast(r.msg + (withSup ? '، ورُحّلت دفعات الموردين لكشوفهم' : ''), 'ok'); B.bal = r.bal; DASH = null;
    if (withSup) { SUP.quiet(); JH = null; JHP = null; }
    vJEntry();
  }).catch(function (e) { busy(b, false); toast(errMsg(e), 'err'); });
}
/* اليومية: الليرة هي العملة المعتمدة (l…) والدولار فرعي تحتها */
function fmtL(n) { return Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 }) + '<small class="cs"> ل.س</small>'; }
/* اليومية بالليرة السورية فقط (بطلب المستخدم)؛ الدولار فقط إن لم يصل مبلغ الليرة من الخادم */
function jm(l, b) { return l == null ? money(b) : fmtL(l); }
/* نص بالليرة بلا HTML (للتلميحات) */
function lsy(v) { return Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' ل.س'; }
/* حقل اليومية بالليرة إن وُجد (x.linn …) وإلا بالدولار */
function jf(x, f) { return jm(x['l' + f], x[f]); }
function jv(x, f) { return x[f] ? jm(x['l' + f], x[f]) : ''; }
function jNote(x) {
  return (x.sup ? ' <span class="badge">⇠ ' + esc(x.sup) + '</span>' : '') + (x.cur && x.cur !== 'ل.س' ? ' <span class="badge">' + esc(x.cur) + ' × ' + fmtRate(x.rate, x.cur) + '</span>' : '');
}
/* جدول اليومية المضغوط (لا بطاقات): التاريخ | البيان | الذمم (إن وُجدت) | المدفوعات | المقبوضات [| الرصيد]؛ الضغط على السطر = تعديل */
function jTable(rows, t, count, bal) {
  var L = B.labels, hd = rows.some(function (x) { return x.due; }) || !!t.due;
  var head = '<tr><th>التاريخ</th><th>البيان</th>' + (hd ? '<th>' + esc(L.due) + '</th>' : '') + '<th>' + esc(L.out) + '</th><th>' + esc(L.inn) + '</th>' + (bal ? '<th>الرصيد</th>' : '') + '</tr>';
  var body = rows.map(function (x) {
    var inv = x.link && x.link.indexOf('INV|') === 0, sub = (bal && x.time ? esc(String(x.time).slice(11) || x.time) : '') + (inv ? ' · فاتورة' : '');
    return '<tr class="dclk" onclick="editJ(' + x.row + ')"><td><small>' + esc(x.date) + '</small></td><td class="l" style="white-space:normal">' + esc(x.st) + jNote(x) + (sub ? '<small class="jusd">' + sub + '</small>' : '') + '</td>' +
      (hd ? '<td>' + jv(x, 'due') + '</td>' : '') + '<td>' + jv(x, 'out') + '</td><td>' + jv(x, 'inn') + '</td>' + (bal ? '<td>' + jm(x.lbal, x.bal) + '</td>' : '') + '</tr>';
  }).join('');
  var tot = '<tr class="tot"><td colspan="2">الإجمالي (' + count + ' حركة)</td>' + (hd ? '<td>' + jm(t.ldue, t.due) + '</td>' : '') + '<td>' + jm(t.lout, t.out) + '</td><td>' + jm(t.linn, t.inn) + '</td>' + (bal ? '<td></td>' : '') + '</tr>';
  return '<div class="note">اضغط على أي سطر لتعديله.</div><div class="tw"><table class="nocard dtbl">' + head + body + tot + '</table></div>';
}
function editJ(row) {
  var x = JR[row]; if (!x) return;
  if (x.link && x.link.indexOf('INV|') === 0) { openInv(x.link.slice(4)); return; }
  var L = B.labels, k = x.cur ? x.rate : 1, old = $('#jedit'); if (old) old.remove();
  var v = function (a) { return a ? +(a / k).toFixed(6) : ''; };
  var bx = document.createElement('div'); bx.id = 'jedit'; bx.className = 'card';
  bx.innerHTML = '<h2>تعديل حركة</h2><div class="grid">' +
    '<div class="f"><label>التاريخ</label><input id="ed" type="date" value="' + esc(x.date) + '"></div>' +
    '<div class="f wide"><label>البيان</label><input id="es" value="' + esc(x.st) + '" autocomplete="off"></div>' +
    '<div class="f"><label>' + esc(L.due) + ' <small>(السداد بالسالب)</small></label><input id="edu" inputmode="decimal" value="' + v(x.due) + '"></div>' +
    '<div class="f"><label>' + esc(L.out) + '</label><input id="eo" inputmode="decimal" value="' + v(x.out) + '"></div>' +
    '<div class="f"><label>' + esc(L.inn) + '</label><input id="ei" inputmode="decimal" value="' + v(x.inn) + '"></div>' +
    '<div class="f"><label>العملة</label><select id="ecur"></select></div><div class="f" id="eratew"><label>سعر الصرف</label><input id="erate" inputmode="decimal" autocomplete="off"></div>' +
    '<div class="f wide"><label>المورد <small>(اختياري، لسطور ' + esc(L.out) + ')</small></label><select id="esp">' + supOpts(x.sup || '', 'بدون مورد') + '</select></div></div><br>' +
    '<div class="row"><button class="btn grn" id="esv">حفظ التعديل</button><button class="btn sec" id="ecn">إلغاء</button>' +
    '<button class="btn" id="edl" style="background:var(--red);border-color:var(--red)">حذف الحركة</button></div>';
  $('#view').insertBefore(bx, $('#view').firstChild);
  window.scrollTo(0, 0);
  curFill($('#ecur'), $('#erate'), $('#eratew'));
  curSet($('#ecur'), $('#erate'), $('#eratew'), x.cur, x.rate);
  var orig = { date: x.date, st: x.st, due: x.due, out: x.out, inn: x.inn };
  var after = function (r, sup) { toast(r.msg, 'ok'); B.bal = r.bal; DASH = null; bx.remove(); refreshJ(); if (x.sup || sup) SUP.quiet(); };
  $('#ecn').onclick = function () { bx.remove(); };
  $('#esv').onclick = function () {
    var b = this, sup = $('#esp').value.trim(); busy(b, true);
    call('webJUpdate', { row: row, orig: orig, nw: { date: $('#ed').value, st: $('#es').value, due: $('#edu').value, out: $('#eo').value, inn: $('#ei').value,
      sup: sup, cur: $('#ecur').value, rate: $('#erate').value } }).then(function (r) {
      busy(b, false);
      if (!r.ok) { toast(r.msg, 'err'); return; }
      after(r, sup);
    }).catch(function (e) { busy(b, false); toast(errMsg(e), 'err'); });
  };
  var armed = false;
  $('#edl').onclick = function () {
    var b = this;
    if (!armed) { armed = true; b.textContent = 'تأكيد الحذف نهائيًا'; return; }
    busy(b, true);
    call('webJDelete', { row: row, orig: orig }).then(function (r) {
      busy(b, false);
      if (!r.ok) { toast(r.msg, 'err'); return; }
      after(r, '');
    }).catch(function (e) { busy(b, false); toast(errMsg(e), 'err'); });
  };
  jEditAcc(row); /* tools.js */
}
function doJSearch(off) {
  var L = B.labels, p = jParams(); p.off = off || 0; JOFF = p.off;
  $('#jres').innerHTML = '<div class="muted">جارٍ البحث…</div>';
  /* 3.8: «بحث وسجل اليومية» — نفس بيانات السجل (الرصيد التراكمي ووقت الإدخال) مع البحث والتصفية وPDF */
  call('webJLog', p).then(function (r) {
    var t = r.totals, h = jStats(t, r.count);
    regRows(r.rows);
    if (!r.rows.length) { $('#jres').innerHTML = h + '<div class="muted">لا توجد نتائج</div>'; return; }
    h += jTable(r.rows, t, r.count, true);
    h += pager(r, 'doJSearch') + pdfBox('jsearch', 'jParams()') + '<div class="note">الرصيد تراكمي بترتيب الإدخال، ووقت الإدخال تحت البيان. المبالغ بالليرة السورية.</div>';
    $('#jres').innerHTML = h;
  }).catch(function (e) { $('#jres').innerHTML = ''; toast(errMsg(e), 'err'); });
}
function doJLog(off) {
  var L = B.labels; JOFF = off || 0;
  $('#gres').innerHTML = '<div class="muted">جارٍ التحميل…</div>';
  call('webJLog', { q: $('#gq').value, from: $('#gf').value, to: $('#gt').value, type: $('#gy').value, off: off || 0 }).then(function (r) {
    var t = r.totals, h = jStats(t, r.count);
    regRows(r.rows);
    if (!r.rows.length) { $('#gres').innerHTML = h + '<div class="muted">لا توجد حركات</div>'; return; }
    h += jTable(r.rows, t, r.count, true);
    $('#gres').innerHTML = h + pager(r, 'doJLog') + '<div class="note">الرصيد تراكمي بترتيب الإدخال، ووقت الإدخال تحت البيان. المبالغ بالليرة السورية.</div>';
  }).catch(function (e) { $('#gres').innerHTML = ''; toast(errMsg(e), 'err'); });
}
