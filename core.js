/* مكتبة الصفاء / يومية غدق — تشغيل دون اتصال + مزامنة
   - يحفظ صفحة الواجهة نفسها في الجهاز فتفتح حتى دون إنترنت
   - يحفظ آخر نتيجة لكل صفحة عرض، ويعرضها دون اتصال
   - الإدخالات الجديدة دون اتصال تُحفظ في الجهاز وتُرسل تلقائيًا عند عودة الإنترنت */
(function () {
  'use strict';
  var APP = window.APP;
  if (!APP) return;
  var W = window;
  /* بعد عرض الواجهة تعمل نسخة واحدة فقط من هذا الملف */
  var GEN = W.__RT_GEN = (W.__RT_GEN || 0) + 1;
  function live() { return GEN === W.__RT_GEN; }
  /* متغيرات الواجهة المعرّفة بـ const ليست على window، نقرؤها من النطاق العام */
  function gS() { try { return (0, eval)('typeof S !== "undefined" ? S : null'); } catch (e) { return null; } }

  /* ---------- تخزين IndexedDB بسيط ---------- */
  var DBP = null;
  function db() {
    if (DBP) return DBP;
    DBP = new Promise(function (res, rej) {
      var r = indexedDB.open('rt_' + APP.id, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
    return DBP;
  }
  function kget(k) { return db().then(function (d) { return new Promise(function (res) { var q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = function () { res(q.result); }; q.onerror = function () { res(undefined); }; }); }).catch(function () { return undefined; }); }
  function kset(k, v) { return db().then(function (d) { return new Promise(function (res) { var t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = function () { res(); }; t.onerror = function () { res(); }; }); }).catch(function () {}); }
  function sha(s) {
    try { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
    catch (e) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Promise.resolve('h' + h); }
  }

  /* ---------- الاتصال بالخادم ---------- */
  /* Cloudflare (الصفاء 3.19 / غدق 1.13): القراءات تُطلب أولًا من الخادم الجديد؛ يردّ فقط إن كانت نسخته مطابقة لآخر حفظ،
     وإلا { fb:1 } أو أي فشل ← جوجل كالمعتاد (وعند خطأ شبكة يُتجاوز 10 دقائق) */
  var CFB = 'https://safa.omarjel-1988.workers.dev', CFBAD = 0;
  var DEVID = (function () { try { var k = 'rt_dev_' + APP.id, v = localStorage.getItem(k); if (!v) { v = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); localStorage.setItem(k, v); } return v; } catch (e) { return ''; } })();
  var CFR = { webDownloadBackup: 1, webLogError: 1, webAiMonth: 1, webSetGeminiKey: 1, webDevPing: 1, webDevList: 1, webSecLog: 1, webDevOut: 1, webAlerts: 1, webFxRate: 1, webAiState: 1, webAiCfg: 1, webInvExtract: 1, webCheckPin: 1, webUsers: 1, webCashList: 1, webSearchPurchases: 1, webPLog: 1, webJHints: 1, webListSuppliers: 1, webGetSettings: 1, webCashExpected: 1, webSupLoad: 1, webDash: 1, webDaily: 1, webReport: 1, webPFind: 1, webInvList: 1, webListItems: 1, webJLog: 1, webSearchJournal: 1, webPriceCompare: 1, webGlobalSearch: 1, webJDay: 1, webBoot: 1, webInvGet: 1, webSalesBoot: 1, webSaleList: 1, webSalesReport: 1, webSalesToday: 1, webInsights: 1, webItemCard: 1 };
  var CFG = { bootstrap: 1, account: 1, statement: 1, search: 1, monthly: 1, yearly: 1, charts: 1, prices: 1, priceIdx: 1, receipts: 1, match: 1, allSettings: 1, log: 1 };
  function cfTry(path, body) {
    var ac = typeof AbortController === 'function' ? new AbortController() : null, tm = setTimeout(function () { if (ac) ac.abort(); }, body && body.fn === 'webInvExtract' ? 150000 : 6000); /* 3.68: قراءة الفاتورة بالذكاء الاصطناعي قد تأخذ دقيقة */
    return fetch(CFB + path, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: ac ? ac.signal : undefined, cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) { clearTimeout(tm); if (j && j.cfonly && body && body.a) { try { localStorage.setItem('gh_cfonly', '1'); } catch (e) { /* */ } } if (j && j.rej) { var er = new Error(j.rej); er.app = true; er.cfrej = true; throw er; } if (!j || j.fb || !('v' in j)) throw new Error('fb'); if (body && body.fn === 'webBoot' && j.v && typeof j.v === 'object') { try { localStorage.setItem('safa_cfonly', j.v.cfonly ? '1' : '0'); } catch (e) { /* */ } } if (body && body.a && /^bootstrap/.test(String(body.a[0] || ''))) { try { localStorage.setItem('gh_cfonly', /"cfonly":1/.test(String(j.v)) ? '1' : '0'); } catch (e) { /* */ } } return j.v; })
      .catch(function (e) { clearTimeout(tm); if (e && e.cfrej) throw e; if (!e || e.message !== 'fb') CFBAD = Date.now() + 600000; return gpost(body); }); /* 3.78: rej = خطأ من الخادم الجديد (مثل كلمة مرور خاطئة) */
  }
  function post(body) {
    if (navigator.onLine !== false && Date.now() > CFBAD && body) {
      if (APP.mode !== 'ghadaq' && body.fn && CFR[body.fn]) return cfTry('/api', body);
      if (APP.mode === 'ghadaq' && body.a) { var n = String(body.a[0] || '').split('#')[0].split('@')[0]; if (CFG[n]) return cfTry('/gapi', body); }
    }
    return gpost(body);
  }
  var CFWQ = APP.mode === 'ghadaq' ? { add: 1, update: 1, remove: 1 } : { webAiCategorize: 1, webFillCodes: 1, webStmtImport: 1, webInvAttach: 1, webUserSave: 1, webUserDelete: 1, webMyPass: 1, webLogout: 1, webCashClose: 1, webSaleSave: 1, webStockCount: 1, webItemBarcode: 1, webSaveJournal: 1, webSaveInvoice: 1, webSupSaveEntry: 1, webAddItem: 1, webItemEdit: 1, webInvReplace: 1, webInvDelete: 1, webJDelete: 1, webJUpdate: 1, webSaleDelete: 1, webSupDeleteEntry: 1, webItemSaleSet: 1, webItemListPrice: 1, webSupSaveSupplier: 1, webAddSupplier: 1, webSupDeleteSupplier: 1, webSaveSettings: 1, webSetRate: 1, webSalesSet: 1, webItemRename: 1, webItemMerge: 1, webItemsImport: 1, webItemDelete: 1 };
  /* الرد المؤقت: نفس رد «دون اتصال» لكن بلا علامة الانقطاع */
  function cfLive(r) {
    var fix = function (o) { if (o && typeof o === 'object') { o.offline = false; o.queued = true; if (o.msg && /📴/.test(o.msg)) o.msg = '✓ تم الحفظ'; } return o; };
    if (typeof r === 'string') { try { return JSON.stringify(fix(JSON.parse(r))); } catch (e) { return r; } }
    return fix(r);
  }
  /* بعد الحفظ الفوري: انتظر حتى تنتهي جوجل ثم حدّث الصفحة بالأرقام الصحيحة (الأرصدة) */
  var CFWT = null, CFWN = 0;
  function cfWatch() {
    CFWN = 0; clearTimeout(CFWT);
    var tick = function () {
      CFWN++;
      cfFailed().then(function (j) {
        if (j && j.pending === 0) {
          try { if (W.qClear) W.qClear(); } catch (e) {}
          try { var S = gS(); if (S && S.cache) { S.cache = {}; S.pidx = null; } } catch (e) {}
          try { if (APP.mode === 'ghadaq') { var S2 = gS(); if (W.boot) W.boot(); if (W.go && S2 && S2.page && !document.querySelector('#ov[style*="flex"]')) W.go(S2.page); } else if (W.refreshView && !(document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))) W.refreshView(); } catch (e) {}
          return;
        }
        if (CFWN < 40) CFWT = setTimeout(tick, 3000);
      });
    };
    CFWT = setTimeout(tick, 2500);
  }
  function cfW(body) {
    var ac = typeof AbortController === 'function' ? new AbortController() : null, tm = setTimeout(function () { if (ac) ac.abort(); }, 6000);
    body.dev = DEVID; if (body.a && GOID.get(body.a)) body.oid = GOID.get(body.a);
    return fetch(CFB + '/w', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: ac ? ac.signal : undefined, cache: 'no-store' })
      .then(function (r) { return r.json(); }, function (e) { clearTimeout(tm); CFBAD = Date.now() + 600000; throw e; })
      .then(function (j) { clearTimeout(tm); if (j && j.cfonly && body && body.a) { try { localStorage.setItem('gh_cfonly', '1'); } catch (e) { /* */ } } if (j && j.rej) { var er = new Error(j.rej); er.app = true; er.cfrej = true; throw er; } if (!j || !j.q) throw new Error('fb'); return j; }); /* 3.77: rej = رفض برسالة من الخادم الجديد (كخطأ جوجل) */
  }
  /* عمليات رفضها جوجل بعد قبولها في الخادم الجديد: تعود لطابور الجهاز فيرسلها لجوجل بنفسه ويظهر سبب الرفض */
  function cfFailed() {
    if (!LASTTOK || !navigator.onLine) return Promise.resolve(null);
    return fetch(CFB + '/failed', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ tok: LASTTOK }) })
      .then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.failed || !j.failed.length) return j;
        return ready.then(function () {
          j.failed.forEach(function (f) {
            var a = f.body.a ? f.body.a : [f.body.fn, f.body.args || []], c = M.parse(a);
            OUT.push({ a: a, fn: c.fn, at: Date.now(), d: label(c) + ' (' + (f.err || '') + ')' });
          });
          saveOut(); setTimeout(sync, 1000); return j;
        });
      }).catch(function () { return null; });
  }
  setTimeout(cfFailed, 15000); setInterval(cfFailed, 300000);

  /* ===== الصفاء 3.34 / غدق 1.21: العمل دون إنترنت بالكامل =====
     نسخة من بيانات الخادم الجديد في الجهاز + منطق الحساب نفسه (/logic.js). دون اتصال: القراءات تُحسب هنا،
     والعمليات تُطبَّق هنا فورًا وتُحفظ في الطابور، ثم تُرسل للخادم الجديد عند عودة الاتصال (ويُعاد تطبيق المعلّق بعد كل تحديث). */
  var LOC = { L: null, data: null, ver: '', me: null, busy: false, at: 0 };
  var LAPP = APP.mode === 'ghadaq' ? 'gh' : 'safa';
  function locImport(src) {
    try { var u = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })); return import(u).then(function (m) { LOC.L = m; return m; }); } catch (e) { return Promise.resolve(null); }
  }
  function locClone(o) { try { return structuredClone(o); } catch (e) { return JSON.parse(JSON.stringify(o)); } }
  function locSave() { return kset('loc_data', JSON.stringify({ ver: LOC.ver, data: LOC.data, at: LOC.at })); }
  /* إعادة تطبيق العمليات المعلّقة (التي حُفظت دون اتصال) على البيانات الجديدة */
  function locReplay() {
    if (!LOC.L || !LOC.data) return;
    OUT.forEach(function (x) { if (!x.loc) return; try { var c = M.parse(x.a), d = locClone(LOC.data); if (locApply(d, c)) LOC.data = d; } catch (e) { /* */ } });
  }
  function locApply(d, c) {
    var L = LOC.L, p = c.args[0];
    if (LAPP === 'safa') return L.OPT[c.fn] ? L.OPT[c.fn](d, p, { me: LOC.me }) : null;
    if (d.std && L.grRun) { /* غدق 1.36: البيانات الأساسية كاملة — كل العمليات هنا */
      if (!L.GOPT[c.fn] || /^(pdfHtml|allSettings|ptypes|coGet|archInfo|mergePrev|match2|matchFixList|tplGet|log)$/.test(c.fn)) return null;
      try { var r0 = L.grRun(d, c.fn, c.args, { who: GUSER(), now: Date.now() }); return JSON.stringify(r0 === undefined ? null : r0); } catch (e) { if (e && e.__no) return e; return null; }
    }
    var S = { boot: d.boot, meta: d.meta, acc: d.acc };
    return c.fn === 'add' ? L.ghAdd(S, p) : (c.fn === 'update' || c.fn === 'remove') ? L.ghEdit(S, p, c.fn) : null;
  }
  function locRefresh() {
    if (LOC.busy || !live() || navigator.onLine === false || Date.now() < CFBAD) return Promise.resolve();
    var t = tokNow();
    LOC.busy = true;
    var src = fetch(CFB + '/logic.js', { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : null; }).then(function (s) {
      if (!s) return; return kget('loc_src').then(function (old) { if (old !== s || !LOC.L) { kset('loc_src', s); return locImport(s); } });
    });
    var raw = fetch(CFB + '/raw', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ app: LAPP, tok: t }), cache: 'no-store' }).then(function (r) { return r.json(); });
    return Promise.all([src, raw]).then(function (x) {
      var j = x[1]; LOC.busy = false;
      if (!j || !j.data) return;
      LOC.data = j.data; LOC.ver = j.ver; LOC.at = Date.now(); locReplay(); locSave();
    }, function () { LOC.busy = false; });
  }
  /* عند الفتح: آخر نسخة محفوظة في الجهاز، ثم تحديثها في الخلفية */
  setTimeout(function () {
    Promise.all([kget('loc_src'), kget('loc_data'), kget('loc_me')]).then(function (x) {
      if (x[2]) { try { LOC.me = JSON.parse(x[2]); } catch (e) { /* */ } }
      var p = x[0] && !LOC.L ? locImport(x[0]) : Promise.resolve();
      return p.then(function () { if (x[1] && !LOC.data) { try { var o = JSON.parse(x[1]); LOC.data = o.data; LOC.ver = o.ver; LOC.at = o.at; } catch (e) { /* */ } } });
    }).then(function () { setTimeout(locRefresh, 2500); });
  }, 1200);
  /* توفير الإنترنت: التحميل الكامل عند الفتح وعودة الاتصال، ومع تغييرات الأجهزة الأخرى مرة كل 15 دقيقة على الأكثر؛ عمليات هذا الجهاز تُطبَّق على النسخة مباشرة */
  var LOCT = null, LOCSV = null;
  function locSoon(now) { clearTimeout(LOCT); var w = now ? 1500 : Math.max(2500, LOC.at + 15 * 60000 - Date.now()); LOCT = setTimeout(locRefresh, w); }
  function locSaveSoon() { clearTimeout(LOCSV); LOCSV = setTimeout(locSave, 3000); }
  function locOwn(c) { if (!LOC.L || !LOC.data) return; try { var d = locClone(LOC.data); if (locApply(d, c)) { LOC.data = d; locSaveSoon(); } } catch (e) { /* */ } }
  W.addEventListener('online', function () { locSoon(true); });
  W.RT_LOCCLEAR = function () { LOC.data = null; LOC.me = null; kset('loc_data', ''); kset('loc_me', ''); };
  /* قراءة محلية (دون اتصال) */
  function locRead(c) {
    var L = LOC.L, d = LOC.data; if (!L || !d) return undefined;
    try {
      if (LAPP === 'safa') {
        var me = LOC.me, money = !me || !!(me.admin || me.money);
        if (L.C[c.fn]) { var v = L.C[c.fn](d, c.args[0], { money: money, me: me }); if (v && c.fn === 'webBoot' && me && typeof v === 'object') v.me = me; /* 3.85 */ if (v !== undefined && c.fn === 'webSalesBoot' && !money) { v.money = 0; (v.items || []).forEach(function (x) { delete x.cost; delete x.auto; }); } return v; }
        return undefined;
      }
      var a = c.args || [];
      if (d.std && L.grRun) {
        if (c.fn === 'bootstrap') return JSON.stringify(Object.assign(L.grBoot(d), { cfonly: 1 }));
        if (c.fn === 'account') return L.grNames(d, true).indexOf(String(a[0])) > -1 ? JSON.stringify(L.grAccount(d, String(a[0]))) : undefined;
        if (/^(allSettings|ptypes|coGet|archInfo|mergePrev|match2|matchFixList|tplGet|log)$/.test(c.fn)) return JSON.stringify(L.grRun(d, c.fn, a, {}));
        if (L.GC[c.fn]) { if (!LOC.G || LOC.Gd !== d) { LOC.G = L.grG(d); LOC.Gd = d; } var g0 = L.GC[c.fn](LOC.G, a[0]); return g0 === undefined ? undefined : JSON.stringify(g0); }
        return undefined;
      }
      if (c.fn === 'bootstrap') return JSON.stringify(d.boot);
      if (c.fn === 'account') return d.acc[a[0]] ? JSON.stringify(d.acc[a[0]]) : undefined;
      if (L.GC[c.fn]) { var g = L.GC[c.fn](d, a[0]); return g === undefined ? undefined : JSON.stringify(g); }
    } catch (e) { /* */ }
    return undefined;
  }
  /* حفظ محلي (دون اتصال) لعمليات الخادم الجديد */
  function locWrite(c, a) {
    var gr = LAPP === 'gh' && LOC.data && LOC.data.std && LOC.L && LOC.L.GOPT && LOC.L.GOPT[c.fn];
    if (!LOC.L || !LOC.data || (!gr && (!CFWQ[c.fn] || !c.args[0] || !c.args[0].__oid))) return null;
    var d = locClone(LOC.data), r = null;
    try { r = locApply(d, c); } catch (e) { r = null; }
    if (!r) return null;
    if (r.__no) { if (r.__thr) { var er = new Error(r.msg); er.app = true; er.cfrej = true; return Promise.reject(er); } return Promise.resolve({ ok: false, msg: r.msg }); } /* 3.77 */
    LOC.data = d; locSave();
    return ready.then(function () {
      OUT.push({ a: a, fn: c.fn, at: Date.now(), d: label(c) + ' (دون اتصال)', loc: 1, oid: GOID.get(a) || '' });
      saveOut(); offline(true);
      try { if (W.qClear) W.qClear(); var S = gS(); if (S && S.cache) { S.cache = {}; S.pidx = null; } } catch (e) { /* */ }
      return LAPP === 'safa' && r && typeof r === 'object' ? Object.assign({ offline: true }, r) : r;
    });
  }
  /* 3.81: بعد العكس (الخادم يعلن cfonly في webBoot) لا طلبات لجوجل للصفاء: كل شيء للخادم الجديد، وفشله = خطأ/دون اتصال */
  function cfOnly() { try { return localStorage.getItem(LAPP + '_cfonly') === '1'; } catch (e) { return false; } }
  /* غدق 1.36: رقم العملية لمنع التكرار عند إعادة الإرسال (للعمليات التي وسيطها ليس كائنًا) */
  var GOID = new WeakMap();
  function cfDirect(body) {
    var w = body && body.fn && CFWQ[body.fn] && body.args && body.args[0] && body.args[0].__oid;
    body.dev = DEVID;
    if (body && body.a) { var p0 = (body.a[1] || [])[0]; body.oid = GOID.get(body.a) || (p0 && typeof p0 === 'object' && p0.__oid) || ''; }
    return fetch(CFB + (body && body.a ? '/gapi' : w ? '/w' : '/api'), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new TypeError('HTTP ' + r.status); return r.json(); })
      .then(function (j) {
        if (j && j.rej) { var er = new Error(j.rej); er.app = true; er.cfrej = true; throw er; }
        if (j && j.err !== undefined) { var e2 = new Error(j.err); e2.app = true; throw e2; }
        if (!j || !('v' in j)) { var e3 = new Error('تعذّر تنفيذ الطلب في الخادم، أعد المحاولة'); e3.app = true; throw e3; }
        try { localStorage.setItem('rt_lastok_' + APP.id, String(Date.now())); } catch (e) { /* */ }
        return j.v;
      });
  }
  function gpost(body) {
    if (cfOnly()) return cfDirect(body);
    return fetch(APP.exec, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new TypeError('HTTP ' + r.status); return r.text(); })
      .then(function (t) {
        var j; try { j = JSON.parse(t); } catch (e) { throw new TypeError('رد غير متوقع من الخادم — تأكد من نشر الواجهة بوصول «أي شخص»'); }
        if (j && j.err !== undefined && /انتقل التطبيق إلى الخادم الجديد/.test(String(j.err))) { try { localStorage.setItem(LAPP + '_cfonly', '1'); } catch (e) { /* */ } return cfDirect(body); } /* 1.36: جهاز لم يعرف بالانتقال بعد */
        if (j && j.err !== undefined) { var er = new Error(j.err); er.app = true; throw er; }
        try { localStorage.setItem('rt_lastok_' + APP.id, String(Date.now())); } catch (e) { /* */ }
        return j ? j.v : j;
      });
  }
  function netErr(e) { return !(e && e.app); }

  /* ---------- وصف العمليات لكل تطبيق ---------- */
  var M = APP.mode === 'ghadaq' ? {
    parse: function (a) { var n = String(a[0] || ''), h = n.indexOf('#'); return { fn: h > -1 ? n.slice(0, h) : n, tok: h > -1 ? n.slice(h + 1) : '', args: a[1] || [] }; },
    body: function (c, a) { return { a: a }; },
    retok: function (a, tok) { var n = String(a[0] || ''), at = n.lastIndexOf('@'), u = at > -1 ? n.slice(at) : ''; if (at > -1) n = n.slice(0, at); var h = n.indexOf('#'); a = a.slice(); a[0] = (h > -1 ? n.slice(0, h) : n) + (tok ? '#' + tok : '') + u; return a; },
    shell: { a: ['shell', []] },
    shellOut: function (v) { return typeof v === 'string' ? JSON.parse(v) : v; },
    ok: function (v) { try { var o = typeof v === 'string' ? JSON.parse(v) : v; return o && o.ok === false ? (o.msg || 'خطأ') : ''; } catch (e) { return ''; } },
    writes: ['add', 'update', 'remove', 'newAccount', 'archive', 'unarchive', 'saveSettings', 'upload', 'undo', 'flush', 'renameAcc', 'closeAcc',
      'saveOrder', 'mergeAcc', 'savePT', 'rescanPT', 'coSave', 'pinSet', 'pinOff', 'lockNow', 'backupNow', 'mailNow', 'matchFixApply', 'tplSet', 'remSet', 'devOut'],
    nocache: ['devPing', 'devList', 'devOut', 'remGet', 'remTest', 'matchFixList', 'matchFixApply', 'match2'],
    swr: ['bootstrap', 'charts', 'account'],
    prefetch: function () { var S = gS(); return ((S && S.acc) || []).map(function (x) { return ['account', [x.name]]; }); },
    offline: {
      add: function (e) { return JSON.stringify({ ok: true, offline: true, mirror: !!(e && e.mirror) }); }
    }
  } : {
    parse: function (a) { var args = (a[1] || []).slice(), tok = args.length ? args.pop() : ''; return { fn: String(a[0] || ''), tok: tok, args: args }; },
    body: function (c, a) { return { fn: a[0], args: a[1] || [] }; },
    retok: function (a, tok) { var args = (a[1] || []).slice(); args[args.length - 1] = tok; return [a[0], args]; },
    shell: { fn: 'webShell', args: [''] },
    shellOut: function (v) { return v; },
    ok: function (v) { return v && v.ok === false ? (v.msg || 'خطأ') : ''; },
    prefetch: function () { return []; },
    writes: ['webSaveInvoice', 'webSaveJournal', 'webJUpdate', 'webJDelete', 'webPUpdate', 'webPDelete', 'webAddItem', 'webFillCodes', 'webAddSupplier',
      'webSupSaveEntry', 'webSupDeleteEntry', 'webSupSaveSupplier', 'webSupDeleteSupplier', 'webInvReplace', 'webInvDelete', 'webInvAttach',
      'webSaveSettings', 'webSetPin', 'webBackupNow', 'webAutoBackup', 'webSetRate', 'webSetGeminiKey',
      'webSaleSave', 'webSaleDelete', 'webItemBarcode', 'webItemSaleSet', 'webSalesSet', 'webStockCount', 'webItemRename', 'webCashClose', 'webItemMerge', 'webItemsImport', 'webItemListPrice', 'webItemEdit', 'webItemDelete',
      'webUserSave', 'webUserDelete', 'webMyPass', 'webLogout'], /* 3.84: كانت تُرسل بلا رقم عملية فتذهب لمسار القراءة (snap) بعد الانتقال */
    nocache: ['webDevPing', 'webDevList', 'webDevOut', 'webPdf', 'webInvPdf', 'webSupPdf', 'webInvExtract', 'webAiState', 'webAiCfg', 'webStmtImport', 'webPFindPdf', 'webAiCategorize', 'webAiMonth', 'webFxRate', 'webCashExpected'],
    swr: ['webBoot', 'webDash'],
    offline: {
      /* المبيعات: الفاتورة تُحفظ في الجهاز وتُرسل عند عودة الاتصال (الخادم يتجاهل المعرّف المكرر) */
      webSaleSave: function (p) { return { ok: true, offline: true, id: p && p.id, no: p && p.no }; },
      webItemBarcode: function () { return { ok: true, offline: true }; },
      webStockCount: function (p) { return { ok: true, offline: true, st: p && p.q }; },
      webSaveJournal: function (p) {
        return { ok: true, offline: true, msg: '📴 حُفظت دون اتصال، وستُرسل تلقائيًا عند عودة الإنترنت', bal: (W.B && W.B.bal) || { cash: 0, due: 0 } };
      },
      webSaveInvoice: function (p) {
        return { ok: true, offline: true, key: '', msg: '📴 حُفظت الفاتورة دون اتصال، وستُرسل تلقائيًا عند عودة الإنترنت' };
      },
      webSupSaveEntry: function (rec) {
        if (rec && rec.id) return null; /* تعديل قيد قديم يحتاج اتصالًا */
        return kget('lastSup').then(function (d) {
          d = d ? JSON.parse(d) : { suppliers: [], entries: [], audit: [] };
          var k = Number(rec.rate) > 0 && rec.cur ? Number(rec.rate) : 1;
          d.entries.push({ id: 'offline|' + Date.now(), sid: rec.sid, date: rec.date, desc: (rec.desc || '') + ' (بانتظار المزامنة)', inc: (Number(rec.inc) || 0) * k, out: (Number(rec.out) || 0) * k,
            method: rec.method || '', link: 'OFFLINE', cur: rec.cur || '', rate: Number(rec.rate) || 0 });
          return d;
        });
      }
    }
  };
  function isWrite(fn) { return M.writes.indexOf(fn) > -1; }

  /* ---------- صندوق الإرسال (العمليات المنتظرة) ---------- */
  var OUT = [], LASTTOK = '', SYNCING = false;
  var ready = kget('outbox').then(function (v) { OUT = v ? JSON.parse(v) : []; badge(); });
  function saveOut() { badge(); return kset('outbox', JSON.stringify(OUT)); }

  var DELS = APP.mode === 'ghadaq' ? ['remove'] : ['webJDelete', 'webPDelete', 'webInvDelete', 'webSupDeleteEntry', 'webSupDeleteSupplier'];
  function call(a, now, noCf) {
    var c0 = M.parse(a);
    if (!now && DELS.indexOf(c0.fn) > -1) return undoWait().then(function () { return call(a, true); });
    var c = c0;
    if (c.tok) LASTTOK = c.tok;
    var keyP = sha(c.fn + '|' + JSON.stringify(c.args));
    if (isWrite(c.fn)) {
      SWROFF = true;
      if (c.args[0] && typeof c.args[0] === 'object' && (M.offline[c.fn] || CFWQ[c.fn]) && !c.args[0].__oid) c.args[0].__oid = APP.id + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      if (LAPP === 'gh' && !GOID.get(a)) GOID.set(a, (c.args[0] && c.args[0].__oid) || APP.id + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8));
      var a2 = a; /* الكائن نفسه داخل a صار يحمل __oid لمنع التكرار عند إعادة الإرسال */
      if (!navigator.onLine) { var lw0 = locWrite(c, a2); if (lw0) return lw0; if (M.offline[c.fn]) return queue(c, a2); }
      /* غدق بعد الانتقال: كل العمليات للخادم الجديد مباشرة، وتعذّر الشبكة ← تُطبَّق في الجهاز وتُرسل لاحقًا */
      if (LAPP === 'gh' && cfOnly()) return cfDirect(M.body(c, a2)).then(function (v) { locOwn(c); afterWrite(c.fn, v); OWNAT = Date.now(); return v; }, function (e) { if (netErr(e)) { var lw2 = locWrite(c, a2); if (lw2) return lw2; throw offErr(); } throw e; });
      /* حفظ فوري عبر الخادم الجديد (الصفاء 3.21 / غدق 1.14): يُحفظ هناك ويُرسل لجوجل في الخلفية؛ الرد المؤقت من معالج «دون اتصال»
         نفسه، ثم تُحدَّث الصفحة تلقائيًا حين تنتهي جوجل. أي رفض/فشل ← جوجل مباشرة كالمعتاد */
      if (!noCf && CFWQ[c.fn] && navigator.onLine !== false && Date.now() > CFBAD && c.args[0] && c.args[0].__oid) {
        /* الصفاء 3.25: إضافة/تعديل صنف تُطبَّق في الخادم الجديد نفسه ويعيد الرد الحقيقي */
        if (!M.offline[c.fn]) return cfW(M.body(c, a2)).then(function (j) {
          if (!j || !j.v) throw new Error('fb');
          if (j.v.ok === false) return j.v; /* 3.77: رفض برسالة — لا يُطبَّق محليًا */
          locOwn(c); afterWrite(c.fn, j.v); OWNAT = Date.now(); cfWatch(); return j.v;
        }).catch(function (e) { if (e && e.cfrej) throw e; return call(a, true, true); });
        var off0 = M.offline[c.fn](c.args[0]);
        if (off0 !== null) return Promise.resolve(off0).then(function (r0) {
          if (r0 === null) return call(a, true, true);
          return cfW(M.body(c, a2)).then(function (j) {
            /* الصفاء 3.26: إن طبّق الخادم الجديد العملية بنفسه (اليومية) فرده هو الصحيح (الرصيد الجديد) */
            if (j && j.v && j.v.ok === false) return j.v;
            var v = j && j.v ? j.v : cfLive(r0); if (j && j.v) locOwn(c); afterWrite(c.fn, v); OWNAT = Date.now(); cfWatch(); return v;
          }, function (e) { if (e && e.cfrej) throw e; return call(a, true, true); });
        });
      }
      return post(M.body(c, a2)).then(function (v) { afterWrite(c.fn, v); OWNAT = Date.now(); setTimeout(verCheck, 7000, true); return v; }, function (e) {
        if (e && e.app && /^DUP\|/.test(e.message) && APP.mode !== 'ghadaq' && c.args[0] && typeof c.args[0] === 'object') {
          if (confirm(e.message.slice(4) + '\n\nهل تريد الحفظ على أي حال؟')) { c.args[0].confirmDup = true; return call(a2, true); }
          var er = new Error('لم يُحفظ شيء (تكرار)'); er.app = true; er.undo = true; throw er;
        }
        if (netErr(e)) { var lw1 = locWrite(c, a2); if (lw1) return lw1; }
        if (netErr(e) && M.offline[c.fn]) return queue(c, a2);
        throw netErr(e) ? offErr() : e;
      });
    }
    if (M.nocache.indexOf(c.fn) > -1) return post(M.body(c, a)).catch(function (e) { throw netErr(e) ? offErr() : e; });
    var fromCache = function (e) {
      if (netErr(e)) { var lv = locRead(c); if (lv !== undefined) { offline(true); return Promise.resolve(lv); } }
      return keyP.then(function (k) { return kget('c|' + k); }).then(function (v) {
        if (v === undefined) throw netErr(e) ? new Error('📴 لا يوجد اتصال، ولم تُفتح هذه الصفحة من قبل على هذا الجهاز.') : e;
        offline(true);
        return JSON.parse(v);
      });
    };
    if (!navigator.onLine) return fromCache(new TypeError('offline'));
    var net = function () {
      return post(M.body(c, a)).then(function (v) {
        offline(false);
        keyP.then(function (k) { kset('c|' + k, JSON.stringify(v === undefined ? null : v)); });
        if (c.fn === 'webSupLoad') kset('lastSup', JSON.stringify(v));
        if (c.fn === 'webBoot' && v && v.me) { LOC.me = v.me; kset('loc_me', JSON.stringify(v.me)); }
        return v;
      }, function (e) { if (!netErr(e)) throw e; return fromCache(e); });
    };
    /* فتح سريع: أول قراءة لبيانات الصفحة الأولى بعد فتح التطبيق تُعرض فورًا من آخر نسخة محفوظة في الجهاز،
       وتُجلب الحديثة في الخلفية؛ إن اختلفت يُطلق حدث rt-fresh لتعيد الصفحة رسم نفسها (وإن رفض الخادم: rt-fresh-err) */
    return keyP.then(function (k) {
      var f = FRESH[k];
      if (f && Date.now() - f.t < 60000) { delete FRESH[k]; return f.v; }
      if (SWROFF || !M.swr || M.swr.indexOf(c.fn) < 0 || SWRUSED[c.fn] || Date.now() - T0 > 20000) return net();
      SWRUSED[c.fn] = 1;
      return kget('c|' + k).then(function (cv) {
        if (cv === undefined) return net();
        net().then(function (v) {
          if (JSON.stringify(v === undefined ? null : v) === cv) return;
          FRESH[k] = { v: v, t: Date.now() };
          W.dispatchEvent(new CustomEvent('rt-fresh', { detail: { fn: c.fn, v: v } }));
        }, function (e) { W.dispatchEvent(new CustomEvent('rt-fresh-err', { detail: { fn: c.fn, msg: String((e && e.message) || e) } })); });
        return JSON.parse(cv);
      });
    });
  }
  var T0 = Date.now(), SWRUSED = {}, FRESH = {}, SWROFF = false;
  function afterWrite(fn, v) {
    if (fn.indexOf('webSup') === 0 && v && v.entries) kset('lastSup', JSON.stringify(v));
  }
  function offErr() { return new Error('📴 هذه العملية تحتاج اتصالًا بالإنترنت. حاول بعد عودة الاتصال.'); }
  function queue(c, a) {
    var r = M.offline[c.fn](c.args[0]);
    return Promise.resolve(r).then(function (res) {
      if (res === null) throw offErr();
      return ready.then(function () {
        OUT.push({ a: a, fn: c.fn, at: Date.now(), d: label(c) });
        saveOut(); offline(true);
        return res;
      });
    });
  }
  function label(c) {
    var p = c.args[0] || {};
    if (c.fn === 'webSaveInvoice') return 'فاتورة ' + (p.invoice || '') + ' — ' + (p.supplier || '');
    if (c.fn === 'webSaveJournal') return 'يومية ' + (p.date || '') + ' (' + ((p.lines || []).length) + ' سطر)';
    if (c.fn === 'webSupSaveEntry') return 'قيد ' + (p.sid || '') + ' ' + (p.date || '');
    if (c.fn === 'webSaleSave') return 'فاتورة بيع ' + (p.no || '');
    if (c.fn === 'webStockCount') return 'جرد ' + (p.n || '') + ': ' + (p.q || 0);
    if (c.fn === 'webItemBarcode') return 'ربط باركود ' + (p.bc || '') + ' — ' + (p.n || '');
    return c.fn;
  }

  /* ---------- المزامنة ---------- */
  function sync() {
    if (!live() || SYNCING || !navigator.onLine) return Promise.resolve();
    return ready.then(function () {
      if (!OUT.length) return;
      SYNCING = true; badge();
      var done = 0, failed = [];
      return (function next() {
        if (!OUT.length) return;
        var x = OUT[0], a = LASTTOK ? M.retok(x.a, LASTTOK) : x.a;
        try { var p0 = APP.mode === 'ghadaq' ? (a[1] || [])[0] : (a[1] || [])[0]; if (p0 && typeof p0 === 'object') p0.__dupok = true; } catch (e) { /* */ }
        if (x.oid) GOID.set(a, x.oid);
        var c1 = M.parse(a), b1 = M.body(c1, a);
        var send = CFWQ[c1.fn] && Date.now() > CFBAD ? cfW(b1).then(function (j) { return j.v !== undefined ? j.v : { ok: true, queued: true }; }, function (e) { if (e && e.message === 'fb') return post(b1); throw e; }) /* cfrej يمر كخطأ */ : post(b1);
        return send.then(function (v) {
          var bad = M.ok(v);
          if (bad) failed.push(x.d + ': ' + bad);
          afterWrite(x.fn, v);
          OUT.shift(); done++; saveOut(); return next();
        }, function (e) {
          if (netErr(e)) throw e;
          if (/PIN_REQUIRED|LOCKED/.test(e.message)) throw e; /* ننتظر فتح القفل */
          failed.push(x.d + ': ' + e.message); OUT.shift(); saveOut(); return next();
        });
      })().then(function () { fin(done, failed); }, function () { fin(done, failed); });
    });
  }
  function fin(done, failed) {
    SYNCING = false; badge();
    if (done) {
      try { if (W.qClear) W.qClear(); } catch (e) {}
      try { var S = gS(); if (S && S.cache) { S.cache = {}; S.pidx = null; } } catch (e) {}
      note('✅ تمت مزامنة ' + done + ' عملية', '#2E7D32');
      try { if (W.refreshView && APP.mode !== 'ghadaq') W.refreshView(); } catch (e) {}
      try { var S2 = gS(); if (APP.mode === 'ghadaq' && W.go && S2 && S2.page) W.go(S2.page); } catch (e) {}
    }
    if (failed.length) alert('تعذّر حفظ بعض العمليات المرسلة بعد عودة الاتصال، أعد إدخالها:\n\n' + failed.join('\n'));
    locSoon(true);
  }

  /* ---------- شارة الحالة ---------- */
  var OFF = false;
  function offline(v) { if (OFF !== v) { OFF = v; badge(); } }
  /* مكان الشارة: بجانب اسم التطبيق في الأعلى إن وُجد، وإلا أسفل الشاشة */
  function slot() { return document.querySelector('header .hb h1') || document.querySelector('header .top .brand'); }
  function placeBadge(b) {
    var s = slot();
    if (s) {
      if (b.parentNode !== s) s.appendChild(b);
      b.style.cssText = 'position:static;display:none;margin-inline-start:8px;vertical-align:middle;padding:3px 10px;border-radius:14px;font:700 12px system-ui,-apple-system,sans-serif;color:#fff;cursor:pointer;direction:rtl;white-space:nowrap;line-height:1.5;box-shadow:none';
      b.dataset.hd = '1';
    }
  }
  if (!document.getElementById('rt-bcss')) { var cs = document.createElement('style'); cs.id = 'rt-bcss'; cs.textContent = '#rt-badge .lg{display:inline}#rt-badge .sh{display:none}@media (max-width:640px){#rt-badge[data-hd] .lg{display:none}#rt-badge[data-hd] .sh{display:inline}}header .brand #rt-badge{font-size:11.5px}#rt-badge .xs{display:none}header .hb #rt-badge{flex-shrink:0}@media (max-width:480px){header .hb h1{position:relative}header .hb #rt-badge .lg,header .hb #rt-badge .sh{display:none!important}header .hb #rt-badge .xs{display:inline}header .hb #rt-badge{position:absolute!important;left:0;top:50%;transform:translateY(-50%);width:24px;height:24px;padding:0!important;margin:0!important;border-radius:50%!important;text-align:center;line-height:24px!important;font-size:12px!important}}'; (document.head || document.documentElement).appendChild(cs); }
  function setB(b, lg, sh) { b.innerHTML = '<span class="lg">' + lg + '</span><span class="sh">' + (sh || lg) + '</span><span class="xs">' + Array.from(sh || lg)[0] + '</span>'; b.title = lg; }
  function el() {
    var b = document.getElementById('rt-badge');
    if (b && !b.dataset.hd) placeBadge(b);
    if (!b && document.body) {
      b = document.createElement('div'); b.id = 'rt-badge';
      b.style.cssText = 'position:fixed;bottom:calc(10px + env(safe-area-inset-bottom));left:10px;z-index:9999;padding:7px 12px;border-radius:20px;font:600 13px system-ui,-apple-system,sans-serif;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.2);display:none;cursor:pointer;direction:rtl';
      b.onclick = function (e) { if (e) e.stopPropagation(); if (OUT.length) alert('بانتظار المزامنة:\n\n' + OUT.map(function (x) { return '• ' + x.d; }).join('\n')); sync(); };
      document.body.appendChild(b);
      placeBadge(b);
    }
    return b;
  }
  var NOTE = 0;
  function badge() {
    var b = el(); if (!b || Date.now() < NOTE) return;
    var n = OUT.length;
    if (SYNCING) { setB(b, '⟳ جارٍ المزامنة…', '⟳ مزامنة'); b.style.background = '#1565C0'; }
    else if (n) { setB(b, '📴 بانتظار المزامنة: ' + n, '⏳ ' + n); b.style.background = '#EF6C00'; }
    else if (OFF || !navigator.onLine) { setB(b, '📴 دون اتصال — تعرض آخر نسخة محفوظة', '📴 دون اتصال'); b.style.background = '#E65100'; }
    else { b.style.display = 'none'; return; }
    b.style.display = b.dataset.hd ? 'inline-block' : 'block';
  }
  function note(t, c) { var b = el(); if (!b) return; setB(b, t); b.style.background = c; b.style.display = b.dataset.hd ? 'inline-block' : 'block'; NOTE = Date.now() + 4000; setTimeout(function () { NOTE = 0; badge(); }, 4100); }

  /* ---------- تنبيه بوجود بيانات جديدة من جهاز آخر ---------- */
  var OWNAT = 0, KNOWN = null, VERAT = 0;
  function GUSER() { try { var S = gS(); return (S && S.user) || ''; } catch (e) { return ''; } }
  function tokNow() { if (APP.mode === 'ghadaq') { var S = gS(); return S && S.tok ? S.tok : ''; } return W.TOK || ''; }
  function verCheck(own) {
    if (cfOnly()) return;
    if (!live() || !navigator.onLine || document.hidden || (!own && Date.now() - VERAT < 50000) || (!own && Date.now() > CFBAD)) return;
    VERAT = Date.now();
    var t = tokNow();
    post(APP.mode === 'ghadaq' ? { a: ['ver' + (t ? '#' + t : ''), []] } : { fn: 'webVer', args: [t] }).then(function (v) {
      if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { /* */ } }
      var k = JSON.stringify(v);
      if (own || KNOWN === null || Date.now() - OWNAT < 20000) { KNOWN = k; return; }
      if (k !== KNOWN) { KNOWN = k; newData(); }
    }).catch(function () { /* */ });
  }
  /* تحديث البيانات المعروضة (نفس زر «توجد بيانات جديدة») */
  function refreshNow() {
    try { if (APP.mode === 'ghadaq') { var S = gS(); if (S) { S.cache = {}; S.pidx = null; S.charts = null; } if (W.boot) W.boot(); if (W.go && S) W.go(S.page); } else { if (W.qClear) W.qClear(); W.DASH = null; if (W.refreshView) W.refreshView(); } } catch (e) { /* */ }
  }
  /* الصفاء 3.32 / غدق 1.20: تحديث لحظي — يسأل الخادم الجديد كل 4 ثوانٍ عن «نسخة البيانات»؛ إن غيّرها جهاز آخر تُحدَّث الشاشة تلقائيًا
     (وإن كنت تكتب أو في نافذة مفتوحة يظهر شريط «بيانات جديدة» بدل مقاطعتك) */
  var DVN = null, DVBUSY = false;
  function dvCheck() {
    if (DVBUSY || !live() || document.hidden || navigator.onLine === false || Date.now() < CFBAD) return;
    DVBUSY = true;
    fetch(CFB + '/dv?app=' + (APP.mode === 'ghadaq' ? 'gh' : 'safa'), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
      DVBUSY = false; var n = d && d.n;
      if (DVN === null || n === DVN) { DVN = n; return; }
      DVN = n; locSoon(); imgLoad(); commLoad();
      if ((d.dev && d.dev === DEVID) || Date.now() - OWNAT < 15000) return;
      try { if (W.RT_DV && W.RT_DV()) return; } catch (e) { /* 3.41 */ }
      var a = document.activeElement, typing = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
      if (typing || topOv() || document.querySelector('#ov[style*="flex"],.modal.open')) newData();
      else refreshNow();
    }, function () { DVBUSY = false; });
  }
  setInterval(dvCheck, 4000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(dvCheck, 300); });
  function newData() {
    if (document.getElementById('rt-new')) return;
    var b = document.createElement('div'); b.id = 'rt-new';
    b.style.cssText = 'position:fixed;top:calc(64px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:9994;background:#1565C0;color:#fff;border-radius:22px;padding:9px 16px;font:700 14px Cairo,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);direction:rtl;cursor:pointer;white-space:nowrap';
    b.textContent = '🔄 توجد بيانات جديدة من جهاز آخر — اضغط للتحديث';
    b.onclick = function () {
      b.remove();
      refreshNow();
    };
    document.body.appendChild(b);
  }
  setInterval(function () { verCheck(false); }, 15000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(verCheck, 1500, false); });
  setTimeout(verCheck, 8000, true);

  /* ---------- التراجع عن الحذف: الحذف يُنفَّذ بعد 5 ثوانٍ إلا إذا ضغطت «تراجع» ---------- */
  function undoWait() {
    return new Promise(function (res, rej) {
      var old = document.getElementById('rt-undo'); if (old) old.remove();
      var n = 5, b = document.createElement('div'); b.id = 'rt-undo';
      b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(150px + env(safe-area-inset-bottom));z-index:9995;background:#1F2933;color:#fff;border-radius:14px;padding:10px 12px 10px 16px;display:flex;align-items:center;gap:14px;box-shadow:0 10px 30px rgba(0,0,0,.3);font:700 15px Cairo,system-ui,sans-serif;direction:rtl;white-space:nowrap';
      b.innerHTML = '<span>🗑 سيتم الحذف خلال <b id="rt-un">5</b> ث</span><button style="border:0;border-radius:10px;background:#FFB74D;color:#1F2933;font:800 15px Cairo,system-ui,sans-serif;padding:8px 16px">تراجع</button>';
      document.body.appendChild(b);
      var t = setInterval(function () { n--; var x = document.getElementById('rt-un'); if (x) x.textContent = n; if (n <= 0) { clearInterval(t); b.remove(); res(); } }, 1000);
      b.querySelector('button').onclick = function () { clearInterval(t); b.remove(); var e = new Error('↩︎ تم التراجع، لم يُحذف شيء'); e.app = true; e.undo = true; rej(e); };
    });
  }

  /* ---------- سجل الأخطاء: يُرسل تلقائيًا إلى الملف لتشخيصه ---------- */
  var ERRN = 0, ERRS = {};
  function logErr(kind, m, extra) {
    try {
      m = String(m || '').slice(0, 500);
      if (!m || ERRS[m] || ERRN > 15 || !navigator.onLine || /PIN_REQUIRED|LOCKED|تم التراجع|Failed to fetch|NetworkError|Load failed|اتصال/.test(m)) return;
      ERRS[m] = 1; ERRN++;
      var S = gS(), view = APP.mode === 'ghadaq' ? (S && S.page) : (W.CUR || '');
      var rec = { app: APP.id, kind: kind, msg: m, extra: String(extra || '').slice(0, 1500), view: String(view || ''), ua: navigator.userAgent.slice(0, 200), at: new Date().toISOString() };
      post(APP.mode === 'ghadaq' ? { a: ['logErr', [rec]] } : { fn: 'webLogError', args: [rec] }).catch(function () {});
    } catch (e) { /* */ }
  }
  W.addEventListener('error', function (e) { if (live()) logErr('js', e.message, (e.filename || '') + ':' + (e.lineno || '') + ' ' + (e.error && e.error.stack || '')); });
  W.addEventListener('unhandledrejection', function (e) { if (live()) { var r = e.reason; logErr('promise', r && r.message || r, r && r.stack); } });

  /* ---------- بديل google.script.run ---------- */
  function runner(ok, fail) {
    return new Proxy({}, {
      get: function (t, k) {
        if (k === 'withSuccessHandler') return function (h) { return runner(h, fail); };
        if (k === 'withFailureHandler') return function (h) { return runner(ok, h); };
        if (k === 'withUserObject') return function () { return runner(ok, fail); };
        return function () {
          var a = Array.prototype.slice.call(arguments);
          call(a).then(function (v) { if (ok) ok(v); }, function (e) { if (e && e.app && !e.undo) logErr('server', e.message, String(a[0]).split('#')[0]); if (fail) fail(e); else console.error(e); });
        };
      }
    });
  }
  W.google = W.google || {};
  W.google.script = { run: runner(null, null), host: { close: function () {}, setHeight: function () {}, setWidth: function () {}, editor: { focus: function () {} } } };

  /* ---------- تشغيل ---------- */
  W.addEventListener('online', function () { if (live()) { offline(false); setTimeout(sync, 1500); } });
  W.addEventListener('offline', function () { if (live()) offline(true); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) sync(); });
  setInterval(function () { if (live() && OUT.length) sync(); }, 30000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { badge(); setTimeout(sync, 3000); });
  else { badge(); setTimeout(sync, 3000); }

  /* تحديث صفحة الواجهة نفسها: تُحفظ النسخة الجديدة وتُطبَّق تلقائيًا عند العودة للتطبيق */
  var SHELLNEW = false, SHELLAT = 0;
  /* 3.56: shell.html فيه <script data-src="js/..."> ؛ يُجمَّع كما في loader.js قبل المقارنة والحفظ
     (كان يقارن الخام بالمجمّعة فيظهر «تحديث جديد متاح» دائمًا، ويحفظ الخام فيتعطل الفتح دون اتصال) */
  var ASM_RE = /<script data-src="([^"]+)"><\/script>/g;
  function asmShell(s) {
    var names = [], m; ASM_RE.lastIndex = 0;
    while ((m = ASM_RE.exec(s))) m[1].split(' ').forEach(function (n) { if (names.indexOf(n) < 0) names.push(n); });
    if (!names.length) return Promise.resolve(s);
    return Promise.all(names.map(function (n) {
      return fetch(n, { cache: navigator.onLine ? 'no-cache' : 'default' }).then(function (r) { if (!r.ok) throw new Error(n + ' HTTP ' + r.status); return r.text(); });
    })).then(function (txt) {
      var T = {}; names.forEach(function (n, i) { T[n] = txt[i]; });
      return s.replace(ASM_RE, function (_, l) { return '<script>\n' + l.split(' ').map(function (n) { return T[n]; }).join('') + '<\/script>'; });
    });
  }
  function checkShell() {
    if (!live() || !navigator.onLine || Date.now() - SHELLAT < 300000) return;
    SHELLAT = Date.now();
    fetch('shell.html', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (s) {
      if (!s || s.length < 1000) return;
      return asmShell(s);
    }).then(function (s) {
      if (!s || s.length < 1000 || s.indexOf('<script data-src=') >= 0) return;
      return kget('shell').then(function (old) { if (old !== s) return kset('shell', s).then(function () { if (old) { SHELLNEW = true; updBar(); } }); });
    }).catch(function () {});
  }
  /* شريط «تحديث جديد متاح» — الضغط يحدّث فورًا (بعد إرسال أي إدخالات معلّقة) */
  function updBar() {
    if (document.getElementById('rt-upd') || !document.body) return;
    var b = document.createElement('div'); b.id = 'rt-upd';
    b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom));z-index:9996;background:#2E7D32;color:#fff;border-radius:22px;padding:10px 18px;font:800 14.5px Cairo,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.28);direction:rtl;cursor:pointer;white-space:nowrap';
    b.textContent = '✨ تحديث جديد متاح — اضغط للتحديث';
    b.onclick = function () {
      b.textContent = '⟳ جارٍ التحديث…';
      var go = function () { location.reload(); };
      if (OUT.length) { try { Promise.resolve(sync()).then(go, go); } catch (e) { go(); } setTimeout(go, 8000); } else go();
    };
    document.body.appendChild(b);
  }
  /* 3.88 / غدق 1.38: بعد التحديث أو إعادة التحميل يعود التطبيق لنفس الصفحة (لا للرئيسية) */
  W.addEventListener('pagehide', function () {
    try {
      var ev = function (x) { try { return (0, eval)(x); } catch (e) { return ''; } };
      var p = APP.mode === 'ghadaq' ? ev('typeof S!=="undefined"&&S.page') : W.CUR, cur = APP.mode === 'ghadaq' ? ev('typeof S!=="undefined"&&S.cur') : '', sp = ev('typeof SETPG!=="undefined"&&SETPG');
      if (p) sessionStorage.setItem('rt_pg_' + LAPP, JSON.stringify({ p: p, cur: cur || '', sp: sp || '', t: Date.now() }));
    } catch (e) { /* */ }
  });
  function lastPg() { try { var x = JSON.parse(sessionStorage.getItem('rt_pg_' + LAPP) || 'null'); sessionStorage.removeItem('rt_pg_' + LAPP); return x && x.p && Date.now() - x.t < 600000 ? x : null; } catch (e) { return null; } }
  setInterval(checkShell, 300000);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    if (SHELLNEW && !OUT.length && !(document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))) { location.reload(); return; }
    checkShell();
  });
  setTimeout(checkShell, 6000);

  /* تحميل مسبق للحسابات/الصفحات لتعمل دون اتصال */
  var PFAT = 0;
  function prefetch() {
    if (!live() || !navigator.onLine || Date.now() - PFAT < 600000) return;
    var list = M.prefetch(); if (!list.length) return;
    PFAT = Date.now();
    var i = 0;
    (function next() {
      if (i >= list.length || !navigator.onLine) return;
      var x = list[i++];
      call(M.retok([x[0], x[1].concat(APP.mode === 'ghadaq' ? [] : [''])], LASTTOK)).then(function () { setTimeout(next, 400); }, function () { setTimeout(next, 400); });
    })();
  }
  setTimeout(prefetch, 9000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(prefetch, 3000); });

  /* ---------- تأكيد الخروج عند زر الرجوع ---------- */
  var LEAVING = false;
  /* الخروج (الصفاء 3.22): window.close، ثم خطوة رجوع أخيرة؛ إن منع المتصفح الإغلاق (بعض الأجهزة) يبقى التطبيق على أول خانة
     فيكفي زر الرجوع في الجهاز مرة واحدة للخروج، ونخبر المستخدم بذلك */
  function tryClose() {
    try { window.close(); } catch (e) { /* */ }
    try { history.back(); } catch (e) { /* */ }
    setTimeout(function () {
      if (document.hidden) return;
      var b = document.getElementById('rt-exit'); if (!b) return;
      try { localStorage.setItem('rt_noclose', '1'); } catch (e) { /* */ }
      var m = b.querySelector('#rt-msg'); if (m) m.innerHTML = '<b style="color:#B00020">اضغط زر الرجوع في جهازك الآن للخروج</b>';
      var g = b.querySelector('#rt-go'); if (g) g.style.display = 'none';
    }, 600);
  }
  /* الخروج (الصفاء 3.24 / غدق 1.17): رسالة صغيرة أسفل الشاشة «اضغط رجوع مرة أخرى للخروج»؛ التطبيق على أول خانة،
     فضغطة الرجوع التالية تخرج منه. لا تُعاد خانة الرجوع ما دامت الرسالة ظاهرة (لمس الشاشة بعدها يعيدها) */
  function exitBox() {
    var n = OUT.length, t = document.getElementById('rt-extoast');
    if (!t) { t = document.createElement('div'); t.id = 'rt-extoast'; document.body.appendChild(t); }
    t.style.cssText = 'position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);transform:translateX(-50%);z-index:10000;background:rgba(20,28,36,.92);color:#fff;padding:10px 18px;border-radius:22px;font:600 14px system-ui,-apple-system,sans-serif;direction:rtl;text-align:center;max-width:88vw;box-shadow:0 6px 20px rgba(0,0,0,.25);pointer-events:none;transition:opacity .25s;opacity:1';
    t.textContent = 'اضغط رجوع مرة أخرى للخروج' + (n ? ' — لديك ' + n + ' عملية بانتظار المزامنة' : '');
    LEAVING = true; clearTimeout(exitBox.t);
    exitBox.t = setTimeout(function () { t.style.opacity = '0'; LEAVING = false; setTimeout(function () { if (t.parentNode && t.style.opacity === '0') t.remove(); }, 300); }, 2500);
  }
  function exitBoxOld() {
    if (document.getElementById('rt-exit')) return;
    var n = OUT.length, o = document.createElement('div'); o.id = 'rt-exit';
    o.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(15,23,32,.5);display:flex;align-items:center;justify-content:center;padding:20px;direction:rtl;font-family:system-ui,-apple-system,sans-serif';
    o.innerHTML = '<div style="background:#fff;border-radius:16px;max-width:360px;width:100%;padding:22px 20px 16px;box-shadow:0 20px 50px rgba(0,0,0,.3);text-align:center">' +
      '<div style="font-size:19px;font-weight:700;margin-bottom:8px">الخروج من ' + (APP.short || 'التطبيق') + '؟</div>' +
      '<div id="rt-msg" style="color:#555;font-size:15px;line-height:1.7;margin-bottom:16px">' + (n ? '⚠︎ لديك ' + n + ' عملية بانتظار المزامنة، وستُرسل عند فتح التطبيق مع الإنترنت.' : 'هل تريد الخروج من التطبيق؟') + '</div>' +
      '<div style="display:flex;gap:10px"><button id="rt-stay" style="flex:1;min-height:46px;border:0;border-radius:11px;background:' + (APP.color || '#1F4E79') + ';color:#fff;font:700 16px inherit">البقاء</button>' +
      '<button id="rt-go" style="flex:1;min-height:46px;border:1px solid #ccc;border-radius:11px;background:#fff;color:#B00020;font:700 16px inherit">خروج</button></div></div>';
    document.body.appendChild(o);
    /* جهاز يمنع الإغلاق البرمجي (عُرف من محاولة سابقة): نعرض مباشرة أن زر الرجوع يخرج */
    var nc = false; try { nc = localStorage.getItem('rt_noclose') === '1'; } catch (e) { /* */ }
    if (nc) { LEAVING = true; var g0 = o.querySelector('#rt-go'); if (g0) g0.style.display = 'none'; var m0 = o.querySelector('#rt-msg'); if (m0) m0.innerHTML = (n ? m0.innerHTML + '<br>' : '') + '<b style="color:#B00020">اضغط زر الرجوع مرة أخرى للخروج</b>'; }
    document.getElementById('rt-stay').onclick = function () { LEAVING = false; LEAVE2 = false; o.remove(); arm(); };
    document.getElementById('rt-go').onclick = function () {
      LEAVING = true;
      /* الرجوع فوق كل خانات التطبيق ثم الإغلاق */
      if (DEPTH > 0) { var n = DEPTH; DEPTH = 0; LEAVE2 = true; history.go(-n); }
      else tryClose();
    };
  }
  /* المتصفحات تتجاهل خانة الرجوع إن لم تُنشأ بعد لمسة من المستخدم، لذلك نُنشئها عند أول لمسة */
  /* DEPTH: عدد خانات الرجوع التي أضافها التطبيق فوق الصفحة الأصلية.
     كل انتقال لصفحة جديدة (navPush من go) يضيف خانة، فيبقى لكل خطوة رجوع خانة ولا يخرج التطبيق قبل الرئيسية */
  var DEPTH = 0, LEAVE2 = false;
  function push() { try { history.pushState({ rt: 1 }, ''); DEPTH++; } catch (e) { /* */ } }
  function arm(e) { if (!live() || DEPTH > 0 || LEAVING) return; if (e && e.target && e.target.closest && e.target.closest('#rt-exit')) return; push(); }
  function navPush() { if (!live() || LEAVING) return; push(); }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (t) { W.addEventListener(t, arm, true); });
  /* كل نافذة منبثقة تُفتح تضيف خانة رجوع، فيغلقها زر الرجوع دون أن يخرج من الصفحة */
  var OVSEL = '.ui-sheet,.dpop,#dpop,#aikey,#rmenu,.scan,#rt-exit';
  function topOv() { var a = document.querySelectorAll(OVSEL); return a.length ? a[a.length - 1] : null; }
  function hookOv() { /* نافذة يومية غدق #ov تُظهَر وتُخفى بالـ style */
    var g = document.getElementById('ov'); if (!g || g._rt) return; g._rt = 1; var was = false;
    new MutationObserver(function () { var on = g.style.display && g.style.display !== 'none'; if (on && !was) navPush(); was = !!on; }).observe(g, { attributes: true, attributeFilter: ['style'] });
  }
  function watchOv() {
    hookOv();
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { for (var i = 0; i < m.addedNodes.length; i++) { var n = m.addedNodes[i]; if (n.nodeType === 1 && n.id !== 'rt-exit' && n.matches && n.matches(OVSEL)) navPush(); } });
      hookOv();
    }).observe(document.body, { childList: true });
  }
  if (document.body) watchOv(); else document.addEventListener('DOMContentLoaded', watchOv);
  /* رقم الإصدار بخط صغير بجانب اسم التطبيق في الأعلى (الصفاء 3.22 / غدق 1.15) */
  function verTag() {
    var s = slot(); if (!s || !W.APP_VER || document.getElementById('rt-ver')) return;
    var v = document.createElement('small'); v.id = 'rt-ver'; v.textContent = 'v' + W.APP_VER;
    v.style.cssText = 'display:inline!important;font-size:11px;font-weight:500;opacity:.7;margin-inline-start:6px;vertical-align:middle;letter-spacing:0';
    var b = document.getElementById('rt-badge'); if (b && b.parentNode === s) s.insertBefore(v, b); else s.appendChild(v);
    s.style.whiteSpace = 'nowrap'; s.style.flexShrink = '0'; /* بجانب الاسم لا أسفله */
  }
  var VT = setInterval(function () { verTag(); if (document.getElementById('rt-ver')) clearInterval(VT); }, 500);
  setTimeout(function () { clearInterval(VT); }, 30000);
  W.addEventListener('popstate', function () {
    if (LEAVING) { if (LEAVE2) { LEAVE2 = false; tryClose(); } return; }
    if (!live() || !document.body) return;
    if (DEPTH > 0) DEPTH--;
    /* نافذة مفتوحة: الرجوع يغلق أعلاها (كل النوافذ المنبثقة .dpop والماسح والقوائم) */
    var ov = topOv();
    if (ov) { if (ov.id === 'scan' && typeof W.scanClose === 'function') W.scanClose(); else ov.remove(); if (!topOv()) document.body.style.overflow = ''; if (ov.id === 'rt-exit') arm(); return; }
    /* نافذة يومية غدق (قيد جديد، تعديل، حذف…) */
    var gov = document.getElementById('ov');
    if (gov && getComputedStyle(gov).display !== 'none') { if (typeof W.closeM === 'function') W.closeM(); else gov.style.display = 'none'; return; }
    /* مكتبة الصفاء: الرجوع خطوة للخلف (navBack في الصفحة)، وإلا إلى الرئيسية */
    if (APP.mode !== 'ghadaq' && typeof W.navBack === 'function') { if (W.navBack()) return; }
    else if (APP.mode !== 'ghadaq' && W.CUR && W.CUR !== 'home' && typeof W.go === 'function') { W.go('home'); return; }
    /* يومية غدق: من أي صفحة يعود الرجوع إلى الرئيسية */
    if (APP.mode === 'ghadaq' && typeof W.navBack === 'function') { if (W.navBack()) return; }
    else if (APP.mode === 'ghadaq' && typeof W.go === 'function') { var gp = ''; try { gp = (0, eval)('typeof S!=="undefined"&&S.page'); } catch (e) { /* */ } if (gp && gp !== 'dash') { W.go('dash'); return; } }
    exitBox();
  });

  /* مسح البيانات المحفوظة مؤقتًا على الجهاز (مع الإبقاء على العمليات المعلّقة) */
  function clearCache() {
    return db().then(function (d) { return new Promise(function (res) {
      var t = d.transaction('kv', 'readwrite'), st = t.objectStore('kv'), q = st.openCursor(), n = 0;
      q.onsuccess = function () { var c = q.result; if (!c) return; if (c.key !== 'outbox') { c.delete(); n++; } c.continue(); };
      t.oncomplete = function () { res(n); }; t.onerror = function () { res(n); };
    }); }).catch(function () { return 0; });
  }
  function countCache() {
    return db().then(function (d) { return new Promise(function (res) { var q = d.transaction('kv').objectStore('kv').count(); q.onsuccess = function () { res(q.result); }; q.onerror = function () { res(0); }; }); }).catch(function () { return 0; });
  }
  /* ---------- واجهة الدخول الموحّدة للتطبيقين (شاشة الرمز + القفل التلقائي) ---------- */
  (function () {
    var c = APP.color || '#1F4E79', st = document.createElement('style');
    st.id = 'lgate-css';
    st.textContent = '.lgate{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;direction:rtl;' +
      'background:linear-gradient(160deg,' + c + ',#0f172a);font-family:Cairo,system-ui,sans-serif}' +
      '.lgate .lcard{width:100%;max-width:340px;background:#fff;color:#1f2937;border-radius:22px;padding:26px 22px 22px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.3)}' +
      '.lgate .lic{width:64px;height:64px;border-radius:16px;display:block;margin:0 auto 10px;box-shadow:0 4px 14px rgba(0,0,0,.18)}' +
      '.lgate h2{margin:0 0 2px;font:800 21px Cairo,system-ui,sans-serif;color:#1f2937}.lgate .lsub{margin:0 0 14px;color:#637082;font-size:14px}' +
      '.lgate input[type=password]{width:100%;box-sizing:border-box;min-height:54px;margin:0;text-align:center;font-size:26px;letter-spacing:8px;border:1px solid #d5dbe3;border-radius:14px;background:#f8fafc;color:#1f2937}' +
      '.lgate input[type=password]:focus{outline:none;border-color:' + c + ';box-shadow:0 0 0 3px ' + c + '33}' +
      '.lgate .lbtn{display:block;width:100%;min-height:52px;margin-top:12px;border:0;border-radius:14px;background:' + c + ';color:#fff;font:800 17px Cairo,system-ui,sans-serif;cursor:pointer}' +
      '.lgate .bio-btn{display:block;width:100%;min-height:52px;margin-top:10px;border:0;border-radius:14px;background:#111827;color:#fff;font:800 16px Cairo,system-ui,sans-serif;cursor:pointer}' +
      '.lgate .lchk{display:flex;gap:6px;justify-content:center;align-items:center;margin-top:12px;font-size:13px;color:#637082}.lgate .lchk input{width:auto;min-height:0;accent-color:' + c + '}' +
      '.lgate .lerr{color:#C62828;font-weight:700;min-height:20px;margin-top:10px;font-size:14px}.lgate .lerr .msg,.lgate .lerr .warn{margin:0}';
    (document.head || document.documentElement).appendChild(st);
  })();
  /* ---------- اسم مستخدم الجهاز (للتحية) ---------- */
  /* الآيباد وهواوي: محمد — سامسونج والكمبيوتر: عمر. يمكن تغييره من «المظهر والإعدادات» (rt_uname) */
  function lsg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lss(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* */ } }
  function userName() { var o = lsg('rt_uname'); return o !== null ? o : (lsg('rt_uname_auto') || ''); }
  function setUserName(v) { lss('rt_uname', v === null ? null : String(v).trim()); W.dispatchEvent(new Event('rt-uname')); }
  function greet() {
    var h = new Date().getHours(), n = userName();
    return (h >= 4 && h < 12 ? 'صباح الخير' : 'مساء الخير') + (n ? ' ' + n.replace(/</g, '&lt;') : '') + (h >= 4 && h < 12 ? ' ☀️' : ' 🌙');
  }
  (function () {
    var ua = navigator.userAgent || '', n = '';
    var byModel = function (m) { return /^SM-|samsung/i.test(m) ? 'عمر' : (/huawei|honor|^[A-Z]{3}-[A-Z]{1,2}\d/i.test(m) ? 'محمد' : ''); };
    if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) n = 'محمد';
    else if (/SamsungBrowser|SM-[A-Z0-9]/i.test(ua)) n = 'عمر';
    else if (/HUAWEI|HuaweiBrowser|HarmonyOS|HONOR/i.test(ua)) n = 'محمد';
    else if (!/Android|iPhone|iPod|Mobile/i.test(ua)) n = 'عمر';
    if (n) lss('rt_uname_auto', n);
    /* أندرويد يخفي اسم الجهاز في userAgent؛ نطلبه من userAgentData */
    if (!n && /Android/.test(ua) && navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
      navigator.userAgentData.getHighEntropyValues(['model']).then(function (v) {
        var x = byModel((v && v.model) || '');
        if (x && x !== lsg('rt_uname_auto')) { lss('rt_uname_auto', x); W.dispatchEvent(new Event('rt-uname')); }
      }).catch(function () {});
    }
  })();
  /* التاريخ الميلادي + الهجري (أم القرى) للتحية */
  function dateLine() {
    var d = new Date(), g = '', h = '';
    try { g = d.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { g = d.toDateString(); }
    try { h = d.toLocaleDateString('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { h = ''; }
    return g + (h ? ' · ' + h : '');
  }
  function dateHtml() { var p = dateLine().split(' · '); return '<span>' + p[0] + '</span>' + (p[1] ? '<span>' + p[1] + '</span>' : ''); }
  function gateHead(sub) {
    return '<div class="lcard"><img class="lic" src="' + (APP.icon || 'icon-180.png') + '" alt=""><h2>' + String(APP.short || '').replace(/</g, '&lt;') + '</h2><div class="lsub">' + sub + '</div>';
  }
  /* مؤشر تحميل في منتصف الشاشة (الصفاء 3.16 / غدق 1.12): يظهر إذا تأخر الطلب أكثر من 350 ث.م ويختفي عند انتهاء كل الطلبات */
  var SPN = 0, SPT = null, SPX = null;
  function spin(d) {
    SPN = Math.max(0, SPN + d);
    var el = document.getElementById('rt-spin');
    if (SPN > 0) {
      if (!el && !SPT) SPT = setTimeout(function () {
        SPT = null; if (SPN <= 0 || document.getElementById('rt-spin') || !document.body) return;
        if (!document.getElementById('rt-spcss')) { var s = document.createElement('style'); s.id = 'rt-spcss'; s.textContent = '#rt-spin{position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;pointer-events:none;animation:rtspf .2s ease}#rt-spin>div{background:rgba(20,30,40,.78);color:#fff;border-radius:18px;padding:18px 22px;display:flex;flex-direction:column;align-items:center;gap:10px;font-size:14px;box-shadow:0 10px 30px rgba(0,0,0,.25)}#rt-spin i{width:42px;height:42px;border-radius:50%;border:4px solid rgba(255,255,255,.25);border-top-color:#fff;animation:rtsp .8s linear infinite}@keyframes rtsp{to{transform:rotate(360deg)}}@keyframes rtspf{from{opacity:0}}@media(prefers-reduced-motion:reduce){#rt-spin i{animation-duration:2s}}'; document.head.appendChild(s); }
        var e = document.createElement('div'); e.id = 'rt-spin'; e.setAttribute('role', 'status'); e.innerHTML = '<div><i></i>جارٍ التحميل…</div>'; document.body.appendChild(e);
        clearTimeout(SPX); SPX = setTimeout(function () { SPN = 0; spin(0); }, 45000); /* أمان: لا يبقى عالقًا */
      }, 350);
    } else { clearTimeout(SPT); SPT = null; clearTimeout(SPX); if (el) el.remove(); }
  }
  /* ===== الصفاء 3.36 / غدق 1.24: التنبيهات على هذا الجهاز (Web Push من الخادم الجديد) ===== */
  var PUSHK = LAPP === 'gh' ? [['acc', 'تنبيهات الحسابات (رصيد سالب، تجاوز الحد، تأخر الدفع)'], ['sec', 'دخول جهاز جديد']]
    : [['low', 'نفاد الأصناف ووصولها لحد التنبيه'], ['daily', 'ملخص المبيعات اليومي (9:30 مساءً)'], ['maint', 'تقرير الصيانة الأسبوعية (فجر الجمعة)'], ['sec', 'دخول جهاز جديد']];
  function u8(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  function pushOk() { return 'serviceWorker' in navigator && 'PushManager' in W && 'Notification' in W; }
  function pushSave(kinds, test) {
    if (!pushOk()) return Promise.reject(new Error('هذا المتصفح لا يدعم التنبيهات'));
    var reg;
    return (kinds.length ? Notification.requestPermission() : Promise.resolve('granted')).then(function (p) {
      if (p !== 'granted') throw new Error('لم يُسمح بالتنبيهات — فعّلها من إعدادات الجوال للتطبيق');
      return navigator.serviceWorker.ready;
    }).then(function (r) { reg = r; return r.pushManager.getSubscription(); }).then(function (s) {
      if (s || !kinds.length) return s;
      return fetch(CFB + '/push/key').then(function (x) { return x.json(); }).then(function (k) { return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(k.k) }); });
    }).then(function (s) {
      if (!s) return { ok: 1 };
      return fetch(CFB + '/push/sub', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ app: LAPP, tok: tokNow(), sub: s.toJSON(), kinds: kinds, test: test ? 1 : 0 }) }).then(function (x) { return x.json(); });
    }).then(function (j) { if (!j || !j.ok) throw new Error('تعذّر الحفظ، حاول مرة أخرى'); try { localStorage.setItem('rt_push_' + APP.id, JSON.stringify(kinds)); } catch (e) { /* */ } return j; });
  }
  function pushCard(host) {
    if (!host) return;
    var on = []; try { on = JSON.parse(localStorage.getItem('rt_push_' + APP.id) || '[]'); } catch (e) { /* */ }
    var d = document.createElement('div'); d.className = 'card'; d.id = 'rt-push';
    var ios = /iPhone|iPad/.test(navigator.userAgent) && !(W.matchMedia && matchMedia('(display-mode: standalone)').matches);
    d.innerHTML = '<h2>🔔 التنبيهات على هذا الجهاز</h2>' + (!pushOk() || ios ? '<p style="opacity:.8">' + (ios ? 'على الآيفون: أضف التطبيق إلى الشاشة الرئيسية (زر المشاركة ← «إضافة إلى الشاشة الرئيسية») ثم افتحه منها لتفعيل التنبيهات.' : 'هذا المتصفح لا يدعم التنبيهات.') + '</p>' :
      '<p style="opacity:.8;margin:4px 0 10px">تصل حتى والتطبيق مغلق. اختر ما تريد على هذا الجهاز:</p>' + PUSHK.map(function (k) { return '<label style="display:flex;gap:8px;align-items:center;margin:6px 0;font-weight:400"><input type="checkbox" data-pk="' + k[0] + '"' + (on.indexOf(k[0]) > -1 ? ' checked' : '') + ' style="width:auto"> ' + k[1] + '</label>'; }).join('') +
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn grn" id="rt-pk-save">' + (on.length ? 'حفظ' : 'تفعيل التنبيهات') + '</button>' + (on.length ? '<button class="btn sec" id="rt-pk-off">إيقاف</button>' : '') + '</div><div id="rt-pk-msg" style="margin-top:8px;font-size:13px"></div>');
    host.appendChild(d);
    var msg = function (t, bad) { var m = d.querySelector('#rt-pk-msg'); if (m) { m.textContent = t; m.style.color = bad ? '#C62828' : '#2E7D32'; } };
    var sv = d.querySelector('#rt-pk-save'), off = d.querySelector('#rt-pk-off');
    if (sv) sv.onclick = function () { var ks = [].map.call(d.querySelectorAll('[data-pk]:checked'), function (x) { return x.dataset.pk; }); if (!ks.length) { msg('اختر نوعًا واحدًا على الأقل', true); return; } sv.disabled = true; msg('…'); pushSave(ks, true).then(function () { msg('✔ تم — ستصلك رسالة تجربة الآن'); }, function (e) { msg(e.message, true); }).then(function () { sv.disabled = false; }); };
    if (off) off.onclick = function () { pushSave([], false).then(function () { msg('أُوقفت التنبيهات على هذا الجهاز'); }, function (e) { msg(e.message, true); }); };
  }
  /* 3.37: رابط كشف الحساب (يتحدث تلقائيًا من الخادم الجديد) */
  function share(name, del) {
    return fetch(CFB + '/share', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ app: LAPP, tok: tokNow(), name: name, del: del ? 1 : 0 }) })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok) throw new Error('تعذّر إنشاء الرابط'); return j; });
  }
  function shareBox(box, name) {
    if (!box) return;
    box.innerHTML = '<div style="margin-top:8px;opacity:.8">… جارٍ إنشاء الرابط</div>';
    share(name).then(function (j) {
      var msg = 'كشف حساب ' + name + ' (يتحدث تلقائيًا):\n' + j.url;
      box.innerHTML = '<div style="margin-top:8px;padding:10px;border:1px dashed #9ca3af;border-radius:10px"><div style="direction:ltr;text-align:left;word-break:break-all;font-size:13px">' + j.url + '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(msg) + '">واتساب</a><button class="btn sec sm" data-x="cp">نسخ الرابط</button><a class="btn sec sm" target="_blank" rel="noopener" href="' + j.url + '">فتح</a><button class="btn sec sm" data-x="del">إلغاء الرابط</button></div>' +
        '<div style="font-size:12px;opacity:.75;margin-top:6px">من معه الرابط يرى هذا الكشف فقط. «إلغاء الرابط» يوقفه، والإنشاء بعده يعطي رابطًا جديدًا.</div></div>';
      box.querySelector('[data-x="cp"]').onclick = function (e) { try { navigator.clipboard.writeText(j.url); e.target.textContent = '✔ نُسخ'; } catch (x) { /* */ } };
      box.querySelector('[data-x="del"]').onclick = function () { if (!confirm('إلغاء رابط كشف ' + name + '؟ لن يفتح بعدها.')) return; share(name, true).then(function () { box.innerHTML = '<div style="margin-top:8px">أُلغي الرابط.</div>'; }); };
    }, function (e) { box.innerHTML = '<div style="margin-top:8px;color:#C62828">' + e.message + '</div>'; });
  }
  /* 3.38: بطاقة «قائمة الأسعار للزبائن» (الصفاء): رابط عام + رمز QR للطباعة */
  function pricesCard(host) {
    if (!host || LAPP !== 'safa') return;
    var d = document.createElement('div'); d.className = 'card'; d.id = 'rt-prices';
    d.innerHTML = '<h2>🏷️ قائمة الأسعار للزبائن</h2><p style="opacity:.8;margin:4px 0 10px">صفحة عامة بالأصناف التي لها سعر بيع، مع التوفر والبحث — تتحدث تلقائيًا. شاركها أو اطبع رمز QR وضعه في المحل.</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn grn" data-x="mk">إنشاء/عرض الرابط</button></div><div data-x="box"></div>';
    host.appendChild(d);
    d.querySelector('[data-x="mk"]').onclick = function () {
      var box = d.querySelector('[data-x="box"]'); box.innerHTML = '<div style="margin-top:8px;opacity:.8">…</div>';
      share('#prices').then(function (j) {
        box.innerHTML = '<div style="margin-top:10px;padding:10px;border:1px dashed #9ca3af;border-radius:10px"><div style="direction:ltr;text-align:left;word-break:break-all;font-size:13px">' + j.url + '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><a class="btn sm" target="_blank" rel="noopener" href="' + j.url + '">فتح</a><a class="btn sec sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('قائمة أسعار مكتبة الصفاء:\n' + j.url) + '">واتساب</a><button class="btn sec sm" data-x="qr">رمز QR للطباعة</button><button class="btn sec sm" data-x="del">إلغاء الرابط</button></div><div data-x="qrb" style="margin-top:10px;text-align:center"></div></div>';
        box.querySelector('[data-x="del"]').onclick = function () { if (!confirm('إلغاء رابط قائمة الأسعار؟')) return; share('#prices', true).then(function () { box.innerHTML = '<div style="margin-top:8px">أُلغي الرابط.</div>'; }); };
        box.querySelector('[data-x="qr"]').onclick = function () {
          var qb = box.querySelector('[data-x="qrb"]'); qb.textContent = '…';
          var go = function () { var q = W.qrcode(0, 'M'); q.addData(j.url); q.make(); var svg = q.createSvgTag({ cellSize: 6, margin: 2 });
            qb.innerHTML = svg + '<div style="margin-top:6px"><button class="btn sm" data-x="pr">طباعة</button></div>';
            qb.querySelector('[data-x="pr"]').onclick = function () { var w = W.open('', '_blank'); w.document.write('<html dir="rtl"><body style="text-align:center;font-family:system-ui;padding:30px"><h1>مكتبة الصفاء</h1><h2>قائمة الأسعار</h2>' + svg.replace(/width="\d+" height="\d+"/, 'width="320" height="320"') + '<p>امسح الرمز بكاميرا الجوال</p></body></html>'); w.document.close(); setTimeout(function () { w.print(); }, 400); }; };
          if (W.qrcode) go(); else { var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js'; s.onload = go; s.onerror = function () { qb.textContent = 'تعذّر تحميل مولّد الرمز — تحقق من الاتصال'; }; document.head.appendChild(s); }
        };
      }, function (e) { box.innerHTML = '<div style="margin-top:8px;color:#C62828">' + e.message + '</div>'; });
    };
  }
  /* 3.42: سجل التعديلات القابل للتراجع (الصفاء) — من الخادم الجديد */
  function undoApi(o) { return fetch(CFB + '/undo', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ tok: tokNow(), dev: DEVID }, o)) }).then(function (r) { return r.json(); }); }
  function undoPop() {
    var old = document.getElementById('rt-undo'); if (old) old.remove();
    var o = document.createElement('div'); o.className = 'dpop'; o.id = 'rt-undo';
    o.innerHTML = '<div class="dbox" style="max-width:720px"><div class="dhd" style="background:linear-gradient(135deg,#6D2E5B,#8E2440)"><button data-x="c">✕</button><b>↶ سجل التعديلات — تراجع</b><span style="min-width:40px"></span></div><div class="dbd">' +
      '<div class="note" style="margin-top:0">كل فاتورة بيع أو شراء أو قيد يومية أو قيد مورد (إضافة/تعديل/حذف) يمكن التراجع عنها من هنا، والتراجع نفسه يمكن التراجع عنه.</div><div data-x="l"><div class="muted">…</div></div></div></div>';
    document.body.appendChild(o);
    o.addEventListener('click', function (e) { if (e.target === o || e.target.getAttribute('data-x') === 'c') o.remove(); });
    var box = o.querySelector('[data-x="l"]'), E = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var load = function () {
      undoApi({ op: 'list' }).then(function (j) {
        if (!j || !j.ok) { box.innerHTML = '<div class="note">' + E((j && j.err) || 'تعذّر التحميل') + '</div>'; return; }
        if (!j.rows.length) { box.innerHTML = '<div class="muted">لا توجد تعديلات بعد — تظهر هنا العمليات من الآن فصاعدًا.</div>'; return; }
        box.innerHTML = j.rows.map(function (x) {
          var d = new Date(x.at), t = d.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('ar-SA-u-nu-latn', { hour: '2-digit', minute: '2-digit' });
          return '<div class="phl" style="cursor:default;' + (x.st ? 'opacity:.55' : '') + '"><span>' + E(x.lbl) + '<small>' + E(x.u || '—') + ' · ' + t + '</small></span>' +
            (x.st ? '<small style="white-space:nowrap">تم التراجع</small>' : '<button class="btn sec sm" data-u="' + x.id + '">↶ تراجع</button>') + '</div>';
        }).join('');
      }, function () { box.innerHTML = '<div class="note">تعذّر الاتصال بالخادم</div>'; });
    };
    box.onclick = function (e) {
      var b = e.target.closest('[data-u]'); if (!b) return;
      var lbl = b.parentNode.querySelector('span').firstChild.textContent;
      if (!confirm('التراجع عن «' + lbl + '»؟')) return;
      b.disabled = true; b.textContent = '…';
      undoApi({ op: 'do', id: Number(b.getAttribute('data-u')) }).then(function (j) {
        if (j && j.ok) { if (W.toast) W.toast('✓ تم التراجع', 'ok'); try { locSoon(true); refreshNow(); } catch (er) { /* */ } load(); }
        else { if (W.toast) W.toast((j && j.err) || 'تعذّر التراجع', 'err'); b.disabled = false; b.textContent = '↶ تراجع'; }
      }, function () { if (W.toast) W.toast('تعذّر الاتصال', 'err'); b.disabled = false; b.textContent = '↶ تراجع'; });
    };
    load();
  }
  function undoCard(host) {
    if (!host || LAPP !== 'safa') return;
    var d = document.createElement('div'); d.className = 'card';
    d.innerHTML = '<h2>↶ سجل التعديلات والتراجع</h2><p style="opacity:.8;margin:4px 0 10px">تراجع عن أي فاتورة بيع أو شراء أو قيد يومية أو قيد مورد أُضيف أو عُدّل أو حُذف بالخطأ.</p><button class="btn sec">فتح السجل</button>';
    d.querySelector('button').onclick = undoPop; host.appendChild(d);
  }
  /* 3.43: صور الأصناف (الصفاء) — الخريطة {مفتاح: وقت} محفوظة في الجهاز، والصور نفسها تُحفظ في المتصفح عند أول ظهور */
  var IMGM = {}; try { IMGM = JSON.parse(localStorage.getItem('safa_imgs') || '{}') || {}; } catch (e) { IMGM = {}; }
  function imgKey(c, n) { c = String(c == null ? '' : c).trim(); return c ? 'c:' + c.toLowerCase() : 'n:' + String(n == null ? '' : n).trim().toLowerCase(); }
  function imgUrl(c, n) { var k = imgKey(c, n), v = IMGM[k]; return v ? CFB + '/i/' + encodeURIComponent(k) + '?v=' + v : ''; }
  function imgSet(m) { if (!m) return; IMGM = m; try { localStorage.setItem('safa_imgs', JSON.stringify(m)); } catch (e) { /* */ } try { W.dispatchEvent(new Event('rt-imgs')); } catch (e) { /* */ } }
  var IMGAT = 0;
  function imgLoad() {
    if (LAPP !== 'safa' || !tokNow() || Date.now() - IMGAT < 3000) return; IMGAT = Date.now();
    fetch(CFB + '/img', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ op: 'list', tok: tokNow() }) }).then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) imgSet(j.m); }, function () { });
  }
  /* تصغير الصورة في الجهاز قبل الرفع: أطول ضلع 640 بكسل، JPEG بجودة 0.8 (≈ 40–70 كيلوبايت) */
  function imgShrink(file) {
    return new Promise(function (ok, no) {
      var fr = new FileReader(); fr.onerror = function () { no(new Error('تعذّرت قراءة الصورة')); };
      fr.onload = function () {
        var im = new Image(); im.onerror = function () { no(new Error('صيغة صورة غير مدعومة')); };
        im.onload = function () {
          var M = 640, s = Math.min(1, M / Math.max(im.width, im.height)), cv = document.createElement('canvas');
          cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s);
          var g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height);
          var q = 0.8, d = cv.toDataURL('image/jpeg', q); while (d.length > 380000 && q > 0.4) { q -= 0.1; d = cv.toDataURL('image/jpeg', q); }
          ok(d.split(',')[1]);
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  function imgOp(o) {
    return fetch(CFB + '/img', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ tok: tokNow(), dev: DEVID }, o)) })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok) throw new Error((j && j.err) || 'تعذّر الحفظ'); OWNAT = Date.now(); imgSet(j.m); return j; });
  }
  function imgPut(c, n, file) { if (navigator.onLine === false) return Promise.reject(new Error('رفع الصورة يحتاج اتصالًا بالإنترنت')); return imgShrink(file).then(function (d) { return imgOp({ op: 'put', k: imgKey(c, n), data: d, ct: 'image/jpeg' }); }); }
  function imgDel(c, n) { return imgOp({ op: 'del', k: imgKey(c, n) }); }
  /* عرض الصورة مكبّرة */
  function imgZoom(src) { var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:10050;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center'; o.innerHTML = '<img src="' + src + '" style="max-width:94vw;max-height:88vh;border-radius:12px">'; o.onclick = function () { o.remove(); }; document.body.appendChild(o); }
  setTimeout(imgLoad, 1500);
  W.IMG = { url: imgUrl, key: imgKey, put: imgPut, del: imgDel, load: imgLoad, zoom: imgZoom, has: function (c, n) { return !!IMGM[imgKey(c, n)]; }, count: function () { return Object.keys(IMGM).length; } };
  /* 3.49: بطاقة «الصيانة الأسبوعية» (المدير) — آخر تقرير + تشغيل الآن */
  function maintApi(o) { return fetch(CFB + '/maint', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ tok: tokNow() }, o)) }).then(function (r) { return r.json(); }); }
  function maintCard(host) {
    if (!host || LAPP !== 'safa') return;
    var d = document.createElement('div'); d.className = 'card'; d.id = 'rt-maint';
    d.innerHTML = '<h2>🛠️ الصيانة الأسبوعية الآلية</h2><p style="opacity:.8;margin:4px 0 8px">كل جمعة 3:30 فجرًا يفحص النظام نفسه ويصلح ما يمكن إصلاحه تلقائيًا، ثم يرسل لك التقرير.</p><div data-x="b"><div style="opacity:.7">…</div></div>';
    host.appendChild(d);
    var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var sec = function (t, L, col, ic) { return L && L.length ? '<div style="margin:8px 0 2px;font-weight:800;color:' + col + '">' + t + ' (' + L.length + ')</div>' + L.map(function (x) { return '<div style="font-size:14px;padding:3px 0">' + ic + ' ' + E(x) + '</div>'; }).join('') : ''; };
    var load = function () {
      maintApi({ op: 'get' }).then(function (j) {
        var b = d.querySelector('[data-x="b"]'); if (!j || !j.ok) { b.innerHTML = '<div style="opacity:.7">' + E((j && j.err) || 'تعذّر التحميل') + '</div>'; return; }
        var r = j.rep, running = j.run && (!r || j.run > r.at) && Date.now() - j.run < 600000;
        var head = r ? '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><b>آخر صيانة: ' + E(new Date(r.at).toLocaleString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) + '</b><span style="font-size:13px;padding:2px 10px;border-radius:12px;background:' + (r.warn.length ? '#FFF3E0;color:#E65100' : '#E8F5E9;color:#2E7D32') + '">' + (r.warn.length ? 'يحتاج انتباهك' : 'سليم ✓') + '</span></div>' : '<div style="opacity:.75">لم تُشغَّل بعد — أول تشغيل تلقائي فجر الجمعة.</div>';
        b.innerHTML = head + (running ? '<div style="margin-top:6px;color:#1565C0">⏳ الصيانة تعمل الآن… (دقيقة إلى دقيقتين)</div>' : '') +
          (r ? sec('يحتاج انتباهك', r.warn, '#E65100', '⚠️') + sec('أُصلح تلقائيًا', r.fixed, '#1565C0', '🔧') + sec('سليم', r.ok, '#2E7D32', '✓') + sec('تنظيف', r.house, '#6b7785', '🧹') : '') +
          '<div style="margin-top:10px"><button class="btn sec sm" data-x="run"' + (running ? ' disabled' : '') + '>تشغيل الآن</button></div>';
        var rb = b.querySelector('[data-x="run"]'); if (rb) rb.onclick = function () { rb.disabled = true; maintApi({ op: 'run' }).then(function (x) { if (x && x.ok) { if (W.toast) W.toast('بدأت الصيانة — النتيجة خلال دقيقتين', 'ok'); setTimeout(load, 1500); setTimeout(load, 90000); setTimeout(load, 180000); } else { rb.disabled = false; if (W.toast) W.toast((x && x.err) || 'تعذّر', 'err'); } }, function () { rb.disabled = false; }); };
        if (running) setTimeout(load, 30000);
      }, function () { });
    };
    load();
  }
  /* ===================== 3.50: التواصل بين المستخدمين (الصفاء) ===================== */
  var CM = { items: [], users: [], me: '', admin: 0 }, CMQ = [], CMAT = 0, CMTAB = 'msg';
  try { var c0 = JSON.parse(localStorage.getItem('safa_comm') || 'null'); if (c0) CM = c0; CMQ = JSON.parse(localStorage.getItem('safa_comm_q') || '[]') || []; } catch (e) { /* */ }
  var cE = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var cJ = function (s) { return cE(JSON.stringify(String(s))); };
  function cApi(o) { return fetch(CFB + '/comm', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ tok: tokNow(), dev: DEVID }, o)) }).then(function (r) { return r.json(); }); }
  function cKeep() { try { localStorage.setItem('safa_comm', JSON.stringify(CM)); localStorage.setItem('safa_comm_q', JSON.stringify(CMQ)); } catch (e) { /* */ } }
  function cName(u) { var x = CM.users.filter(function (y) { return y.u === u; })[0]; return x ? x.name : (u === '*' ? 'الجميع' : u); }
  function cTime(t) { var d = new Date(t), n = new Date(), s = d.toLocaleTimeString('ar-SA-u-nu-latn', { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === n.toDateString() ? 'اليوم ' + s : d.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'short' }) + ' ' + s; }
  function cUnread(x) {
    if (x.frm === CM.me || (x.reads && x.reads[CM.me])) return false;
    if (x.t === 'msg') return x.to === '*' || x.to === CM.me;
    if (x.t === 'task') return x.to === CM.me && !x.st;
    if (x.t === 'note') return (x.men || []).indexOf(CM.me) > -1;
    return x.t === 'board' || x.t === 'shift';
  }
  function commLoad(force) {
    if (LAPP !== 'safa' || !tokNow() || (!force && Date.now() - CMAT < 2500)) return Promise.resolve();
    CMAT = Date.now(); cFlush();
    return cApi({ op: 'list' }).then(function (j) { if (!j || !j.ok) return; CM = { items: j.items, users: j.users, me: j.me, admin: j.admin }; cKeep(); cBadge(); cRedraw(); }, function () { });
  }
  /* صندوق الإرسال: ما كُتب دون اتصال يُرسل تلقائيًا */
  var CMF = 0;
  function cFlush() {
    if (!CMQ.length || CMF || navigator.onLine === false) return; CMF = 1;
    var x = CMQ[0];
    cApi(x).then(function (j) { CMF = 0; if (j && (j.ok || j.err)) { CMQ.shift(); cKeep(); if (j.err && W.toast) W.toast('لم تُرسل: ' + j.err, 'err'); } if (CMQ.length) cFlush(); else commLoad(true); }, function () { CMF = 0; });
  }
  W.addEventListener('online', function () { cFlush(); });
  function cAdd(o) {
    o = Object.assign({ op: 'add', oid: DEVID + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6) }, o);
    var tmp = Object.assign({ id: 'q' + Date.now(), at: Date.now(), frm: CM.me, to: o.to || '*', st: 0, men: o.men || [], reads: {}, pend: 1 }, o); CM.items.unshift(tmp); CMQ.push(o); cKeep(); cRedraw(); cFlush();
    return Promise.resolve();
  }
  function cAct(o, okMsg) { return cApi(o).then(function (j) { if (!j || !j.ok) throw new Error((j && j.err) || 'تعذّر'); if (okMsg && W.toast) W.toast(okMsg, 'ok'); return commLoad(true); }).catch(function (e) { if (W.toast) W.toast(e.message || 'تعذّر الاتصال', 'err'); }); }

  /* 3.51: ترتيب الشريط العلوي (الصفاء) — يبقى ظاهرًا: الرئيسية، البحث، التواصل، وزر «⋯» يجمع الباقي (تحديث، الإعدادات، المظهر، عرض أفقي، طباعة ومشاركة).
     الأزرار الأصلية تبقى في الصفحة مخفية حتى تعمل وظائفها كما هي، والقائمة تضغطها نيابةً عنك. */
  var HBM = [['[data-ui="ref"]', 'تحديث البيانات'], ['[data-ui="set"]', 'الإعدادات'], ['.ui-aa', 'المظهر وحجم الخط'], ['.ui-rot', 'عرض أفقي'], ['.ui-share', 'طباعة ومشاركة']];
  /* 3.62: الأزرار في shell.html؛ هنا الأنماط وقائمة «⋯» فقط */
  if (!document.getElementById('hbm-css')) { var hst = document.createElement('style'); hst.id = 'hbm-css'; hst.textContent = '.hbm-hr{height:1px;background:#E3E8EE;margin:4px 8px}.hbm-sheet button.hbm-out{background:#C62828;color:#fff;justify-content:center;margin-top:8px;font-weight:700}.hbm-sheet button.hbm-out:hover{background:#B71C1C}.hbm-sheet .bx{max-height:calc(100vh - 80px);overflow:auto}.hb .hbm-hid,.ui-hgrp .hbm-hid{display:none!important}.hbm-sheet{position:fixed;inset:0;z-index:10060;background:rgba(0,0,0,.35)}.hbm-sheet .bx{position:absolute;top:58px;left:10px;background:#fff;color:#1d2733;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.25);min-width:220px;padding:6px;font:600 15px Cairo,-apple-system,sans-serif}.hbm-sheet button{display:flex;gap:12px;align-items:center;width:100%;background:none;border:0;padding:11px 12px;border-radius:10px;font:inherit;color:inherit;text-align:right;cursor:pointer}.hbm-sheet button:hover{background:#f1f4f8}.hbm-sheet svg{width:20px;height:20px;flex:none}.hbm-sheet .ic{width:22px;text-align:center;flex:none;font-weight:900}body.dark .hbm-sheet .bx,html.dark .hbm-sheet .bx{background:#1e2733;color:#e8edf3}body.dark .hbm-sheet button:hover{background:#2a3644}'; (document.head || document.documentElement).appendChild(hst); }
  function hbMenu() {
    var hb = document.querySelector('header .hb') || document.querySelector('header .ui-hgrp'); if (!hb) return;
    var o = document.createElement('div'); o.className = 'hbm-sheet';
    var bx = document.createElement('div'); bx.className = 'bx'; o.appendChild(bx);
    var add = function (ic, t, fn, cls) { var it = document.createElement('button'); it.type = 'button'; if (cls) it.className = cls; it.innerHTML = '<span class="ic">' + ic + '</span><span>' + t + '</span>'; it.onclick = function () { o.remove(); fn(); }; bx.appendChild(it); };
    var SG = typeof W.setGroups === 'function' ? W.setGroups() : null; /* 3.86: مجموعات الإعدادات في القائمة */
    HBM.forEach(function (m, i) {
      if (SG && m[0] === '[data-ui="set"]') return;
      var src = hb.querySelector(m[0]); if (!src) return;
      var it = document.createElement('button'); it.type = 'button';
      var svg = src.querySelector('svg'); it.innerHTML = (svg ? svg.outerHTML : '<span class="ic">' + (src.textContent || '').trim().slice(0, 2) + '</span>') + '<span>' + m[1] + '</span>';
      it.onclick = function () { o.remove(); src.click(); };
      bx.appendChild(it);
      if (SG && i === 0) { var hr = document.createElement('div'); hr.className = 'hbm-hr'; bx.appendChild(hr); SG.forEach(function (g) { add(g[1], g[2], function () { W.openSet(g[0]); }); }); hr = document.createElement('div'); hr.className = 'hbm-hr'; bx.appendChild(hr); }
    });
    if (SG && typeof W.logoutMe === 'function' && W.logoutLbl !== '') add(W.logoutIc || '🚪', W.logoutLbl || 'تسجيل الخروج', function () { W.logoutMe(); }, 'hbm-out');
    o.onclick = function (e) { if (e.target === o) o.remove(); };
    document.body.appendChild(o);
  }
  function cBadge() { var n = CM.items.filter(cUnread).length, s = document.querySelector('.cm-n'); if (s) { s.textContent = n > 99 ? '99+' : n; s.style.display = n ? 'inline-block' : 'none'; } }
  /* ---------- مركز التواصل ---------- */
  var CTABS = [['msg', '💬 الرسائل'], ['task', '📋 المهام'], ['note', '📝 الملاحظات'], ['board', '📌 اللوحة'], ['shift', '🔁 الورديات']];
  function commOpen(tab) {
    if (tab) CMTAB = tab; var old = document.getElementById('cm-pop'); if (old) old.remove();
    var o = document.createElement('div'); o.className = 'dpop'; o.id = 'cm-pop';
    o.innerHTML = '<div class="dbox" style="max-width:680px"><div class="dhd" style="background:linear-gradient(135deg,#1F4E79,#2E6DA4)"><button data-x="c">✕</button><b>💬 التواصل</b><span style="min-width:40px"></span></div><div class="dbd"><div class="cm-tabs" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px"></div><div class="cm-body"></div></div></div>';
    o.addEventListener('click', function (e) { if (e.target === o || e.target.getAttribute('data-x') === 'c') o.remove(); });
    document.body.appendChild(o); cRedraw(); commLoad(true);
  }
  function cRedraw() {
    cBadge(); try { if (W.CUR === 'home') { var hc = document.getElementById('cm-home'); if (hc) hc.remove(); homeComm(document.getElementById('view')); } } catch (e) { /* */ }
    var o = document.getElementById('cm-pop'); if (!o) { cNotesRedraw(); return; }
    var cnt = function (t) { return CM.items.filter(function (x) { return x.t === t && cUnread(x); }).length; };
    o.querySelector('.cm-tabs').innerHTML = CTABS.map(function (t) { var n = cnt(t[0]); return '<button class="btn sm ' + (t[0] === CMTAB ? '' : 'sec') + '" data-t="' + t[0] + '">' + t[1] + (n ? ' <b style="background:#E53935;color:#fff;border-radius:8px;padding:0 6px;font-size:11px">' + n + '</b>' : '') + '</button>'; }).join('');
    o.querySelectorAll('.cm-tabs button').forEach(function (b) { b.onclick = function () { CMTAB = b.getAttribute('data-t'); cRedraw(); }; });
    var body = o.querySelector('.cm-body'), keep = body.querySelector('textarea'), kv = keep ? keep.value : '';
    body.innerHTML = cTab(CMTAB); var ta = body.querySelector('textarea'); if (ta && kv) ta.value = kv;
    cWire(body);
    /* تعليم المعروض مقروءًا */
    var ids = CM.items.filter(function (x) { return x.t === CMTAB && cUnread(x) && typeof x.id === 'number'; }).map(function (x) { return x.id; });
    if (ids.length) { CM.items.forEach(function (x) { if (ids.indexOf(x.id) > -1) { x.reads = x.reads || {}; x.reads[CM.me] = Date.now(); } }); cKeep(); setTimeout(cBadge, 0); cApi({ op: 'read', ids: ids }).catch(function () { }); setTimeout(function () { var oo = document.getElementById('cm-pop'); if (oo) oo.querySelectorAll('.cm-tabs button').forEach(function (b) { var t = b.getAttribute('data-t'), n = cnt(t), s = b.querySelector('b'); if (!n && s) s.remove(); }); }, 0); }
  }
  function cUsersOpt(sel, all) { return (all ? '<option value="*">الجميع</option>' : '<option value="">— اختر —</option>') + CM.users.filter(function (u) { return u.u !== CM.me; }).map(function (u) { return '<option value="' + cE(u.u) + '"' + (u.u === sel ? ' selected' : '') + '>' + cE(u.name) + '</option>'; }).join(''); }
  function cRefLink(x) { return x.ref ? ' <a href="#" data-ref="' + cE(x.ref) + '" style="font-size:12px">↗ ' + cE(x.rl || 'فتح') + '</a>' : ''; }
  function cItem(x, extra) {
    var rd = Object.keys(x.reads || {}).filter(function (u) { return u !== x.frm; }).map(cName);
    return '<div class="phl" style="cursor:default;display:block;' + (cUnread(x) ? 'border-right:4px solid #E53935;' : '') + (x.pend ? 'opacity:.6;' : '') + '"><div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><span><b>' + cE(cName(x.frm)) + '</b>' + (x.t === 'msg' ? ' ← ' + cE(cName(x.to)) : '') + '<small> · ' + cTime(x.at) + (x.pend ? ' · ⏳ بانتظار الإرسال' : '') + '</small></span>' +
      ((x.frm === CM.me || CM.admin) && !x.pend ? '<button class="btn sec sm" data-del="' + x.id + '" style="padding:0 8px;min-height:24px">✕</button>' : '') + '</div>' +
      '<div style="white-space:pre-wrap;margin:4px 0">' + cE(x.txt).replace(/@([^\s@،,]+)/g, '<b style="color:#1565C0">@$1</b>') + '</div>' + (extra || '') + cRefLink(x) +
      (x.frm === CM.me && x.t === 'msg' && rd.length ? '<div style="font-size:11px;color:#2E7D32">✓✓ قرأها: ' + cE(rd.join('، ')) + '</div>' : '') + '</div>';
  }
  function cTab(t) {
    var L = CM.items.filter(function (x) { return x.t === t; }), h = '';
    if (t === 'msg') {
      h = '<div class="card" style="margin:0 0 10px"><div class="grid"><div class="f"><label>إلى</label><select data-f="to">' + cUsersOpt('*', 1) + '</select></div></div><textarea data-f="txt" rows="2" placeholder="اكتب رسالة…" style="width:100%;margin-top:6px"></textarea><div style="margin-top:6px"><button class="btn grn sm" data-go="msg">إرسال</button></div></div>';
      h += L.length ? L.map(function (x) { return cItem(x); }).join('') : '<div class="muted">لا رسائل بعد.</div>';
    } else if (t === 'task') {
      var today = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
      var mine = L.filter(function (x) { return x.to === CM.me && !x.st; }), byme = L.filter(function (x) { return x.frm === CM.me && x.to !== CM.me && !x.st; }), done = L.filter(function (x) { return x.st; }).slice(0, 20);
      var row = function (x) { var late = x.due && !x.st && x.due < today; return cItem(x, '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px">' + (x.to !== CM.me ? '<span>👤 ' + cE(cName(x.to)) + '</span>' : '') + (x.due ? '<span style="color:' + (late ? '#C62828' : '#546E7A') + '">📅 ' + cE(x.due) + (late ? ' (متأخرة)' : '') + '</span>' : '') + (x.st ? '<span style="color:#2E7D32">✅ أنجزها ' + cE(cName(x.by2)) + ' · ' + cTime(x.at2) + '</span> <button class="btn sec sm" data-undo="' + x.id + '" style="min-height:24px">إعادة فتح</button>' : (typeof x.id === 'number' && (x.to === CM.me || x.frm === CM.me || CM.admin) ? '<button class="btn grn sm" data-done="' + x.id + '" style="min-height:26px">✓ تمت</button>' : '')) + '</div>'); };
      h = '<div class="card" style="margin:0 0 10px"><div class="grid"><div class="f"><label>تكليف</label><select data-f="to">' + cUsersOpt('', 0) + '<option value="' + cE(CM.me) + '">أنا</option></select></div><div class="f"><label>الموعد</label><input type="date" data-f="due"></div></div><textarea data-f="txt" rows="2" placeholder="المهمة…" style="width:100%;margin-top:6px"></textarea><div style="margin-top:6px"><button class="btn grn sm" data-go="task">إضافة المهمة</button></div></div>';
      h += '<h3 style="margin:8px 0">مهامي (' + mine.length + ')</h3>' + (mine.map(row).join('') || '<div class="muted">لا مهام عليك 👍</div>') +
        (byme.length ? '<h3 style="margin:12px 0 8px">كلّفت بها غيري (' + byme.length + ')</h3>' + byme.map(row).join('') : '') +
        (done.length ? '<h3 style="margin:12px 0 8px">المنجزة مؤخرًا</h3>' + done.map(row).join('') : '');
    } else if (t === 'note') {
      var me2 = L.filter(function (x) { return (x.men || []).indexOf(CM.me) > -1; }), rest = L.filter(function (x) { return (x.men || []).indexOf(CM.me) < 0; }).slice(0, 40);
      h = '<div class="note" style="margin-top:0">الملاحظات تُكتب على الفواتير والأصناف والموردين من زر «💬 ملاحظات» في كل منها. اكتب @ ثم اسم الموظف ليصله إشعار.</div>' +
        '<h3 style="margin:8px 0">ذُكرتَ فيها (' + me2.length + ')</h3>' + (me2.map(function (x) { return cItem(x); }).join('') || '<div class="muted">لا شيء.</div>') +
        '<h3 style="margin:12px 0 8px">أحدث الملاحظات</h3>' + (rest.map(function (x) { return cItem(x); }).join('') || '<div class="muted">لا ملاحظات بعد.</div>');
    } else if (t === 'board') {
      var P = L.filter(function (x) { return x.pin; }), O = L.filter(function (x) { return !x.pin; }).slice(0, 10);
      h = (CM.admin ? '<div class="card" style="margin:0 0 10px"><textarea data-f="txt" rows="2" placeholder="إعلان يظهر للجميع في الرئيسية…" style="width:100%"></textarea><div style="margin-top:6px"><button class="btn grn sm" data-go="board">نشر في اللوحة</button></div></div>' : '') +
        (P.map(function (x) { return cItem(x, CM.admin && typeof x.id === 'number' ? '<button class="btn sec sm" data-pin="' + x.id + '" data-v="0" style="min-height:24px">إزالة من الرئيسية</button>' : ''); }).join('') || '<div class="muted">لا إعلانات.</div>') +
        (O.length ? '<h3 style="margin:12px 0 8px">إعلانات سابقة</h3>' + O.map(function (x) { return cItem(x, CM.admin ? '<button class="btn sec sm" data-pin="' + x.id + '" data-v="1" style="min-height:24px">تثبيت</button>' : ''); }).join('') : '');
    } else if (t === 'shift') {
      h = '<div class="card" style="margin:0 0 10px"><b>تسليم ورديتي</b><div class="note" style="margin:4px 0">يُرفق تلقائيًا ملخص مبيعاتك اليوم، ويصل إشعار لكل الموظفين.</div><textarea data-f="txt" rows="3" placeholder="ملاحظات للوردية التالية: نقص، طلبات زبائن، مبالغ…" style="width:100%"></textarea><div style="margin-top:6px"><button class="btn grn sm" data-go="shift">تسليم الوردية</button></div></div>' +
        (L.slice(0, 30).map(function (x) { return cItem(x); }).join('') || '<div class="muted">لا تسليمات بعد.</div>');
    }
    return h;
  }
  function cOpenRef(ref) {
    var p = document.getElementById('cm-pop'); if (p) p.remove(); var q = document.getElementById('cm-npop'); if (q) q.remove();
    var i = ref.indexOf(':'), k = ref.slice(0, i), v = ref.slice(i + 1);
    try {
      if (k === 'inv' && W.openInv) W.openInv(v);
      else if (k === 'item' && W.itemCard) { var j = v.indexOf('|'); W.itemCard(v.slice(0, j), v.slice(j + 1)); }
      else if (k === 'sup' && W.SUP) W.SUP.openStmt(v);
      else if (k === 'sale' && W.go) W.go('sinv');
    } catch (e) { /* */ }
  }
  function cMentions(txt) { var m = []; CM.users.forEach(function (u) { if (txt.indexOf('@' + u.name) > -1 || txt.indexOf('@' + u.u) > -1) m.push(u.u); }); return m; }
  function cWire(root) {
    root.querySelectorAll('[data-go]').forEach(function (b) {
      b.onclick = function () {
        var t = b.getAttribute('data-go'), box = b.closest('.card'), f = function (n) { var e = box.querySelector('[data-f="' + n + '"]'); return e ? e.value.trim() : ''; };
        var txt = f('txt'); if (!txt) { if (W.toast) W.toast('اكتب النص', 'err'); return; }
        if (t === 'task' && !f('to')) { if (W.toast) W.toast('اختر الموظف', 'err'); return; }
        var o = { t: t, txt: txt, to: f('to') || '*', due: f('due'), men: cMentions(txt), ref: box.getAttribute('data-ref') || '', rl: box.getAttribute('data-rl') || '' };
        var go2 = function () { cAdd(o); box.querySelectorAll('textarea,input[type=date]').forEach(function (e) { e.value = ''; }); if (W.toast) W.toast(navigator.onLine === false ? '📴 ستُرسل عند عودة الاتصال' : '✓ أُرسلت', 'ok'); };
        if (t === 'shift' && W.call) {
          b.disabled = true;
          W.call('webSalesToday').then(function (r) { var nm = cName(CM.me), D = (r && r.devs || []).filter(function (d) { return d.user === nm; }), s = D.reduce(function (a, d) { return a + d.s; }, 0), n = D.reduce(function (a, d) { return a + d.n; }, 0); o.txt += '\n— ملخص مبيعاتي اليوم: ' + n + ' فاتورة بقيمة ' + Math.round(s).toLocaleString('en-US') + ' ل.س'; b.disabled = false; go2(); }, function () { b.disabled = false; go2(); });
        } else go2();
      };
    });
    root.querySelectorAll('[data-done]').forEach(function (b) { b.onclick = function () { b.disabled = true; cAct({ op: 'done', id: +b.getAttribute('data-done') }, '✓ أُنجزت'); }; });
    root.querySelectorAll('[data-undo]').forEach(function (b) { b.onclick = function () { cAct({ op: 'done', id: +b.getAttribute('data-undo'), undo: 1 }); }; });
    root.querySelectorAll('[data-del]').forEach(function (b) { b.onclick = function () { if (confirm('حذف؟')) cAct({ op: 'del', id: +b.getAttribute('data-del') }, 'حُذفت'); }; });
    root.querySelectorAll('[data-pin]').forEach(function (b) { b.onclick = function () { cAct({ op: 'pin', id: +b.getAttribute('data-pin'), pin: +b.getAttribute('data-v') }); }; });
    root.querySelectorAll('[data-ref]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); cOpenRef(a.getAttribute('data-ref')); }; });
    root.querySelectorAll('textarea[data-f="txt"]').forEach(cMentionHelp);
  }
  /* مساعد الإشارة: كتابة @ تُظهر أسماء الموظفين */
  function cMentionHelp(ta) {
    if (ta._mh) return; ta._mh = 1; var bar = document.createElement('div'); bar.style.cssText = 'display:none;gap:6px;flex-wrap:wrap;margin-top:4px'; ta.parentNode.insertBefore(bar, ta.nextSibling);
    ta.addEventListener('input', function () {
      var v = ta.value.slice(0, ta.selectionStart), m = /@([^\s@]*)$/.exec(v); if (!m) { bar.style.display = 'none'; return; }
      var L = CM.users.filter(function (u) { return u.u !== CM.me && u.name.indexOf(m[1]) === 0; }); if (!L.length) { bar.style.display = 'none'; return; }
      bar.innerHTML = L.map(function (u) { return '<button type="button" class="btn sec sm" data-n="' + cE(u.name) + '">@' + cE(u.name) + '</button>'; }).join(''); bar.style.display = 'flex';
      bar.querySelectorAll('button').forEach(function (b) { b.onclick = function () { var p = ta.selectionStart, s = ta.value.slice(0, p).replace(/@([^\s@]*)$/, '@' + b.getAttribute('data-n') + ' '); ta.value = s + ta.value.slice(p); ta.focus(); bar.style.display = 'none'; }; });
    });
  }
  /* ---------- ملاحظات على سجل (فاتورة، صنف، مورد، فاتورة بيع) ---------- */
  var CNREF = null;
  function notesBtn(ref, rl) {
    if (LAPP !== 'safa') return ''; var n = CM.items.filter(function (x) { return x.t === 'note' && x.ref === ref; }).length;
    return '<button type="button" class="btn sec sm cm-nb" data-ref="' + cE(ref) + '" data-rl="' + cE(rl) + '" onclick="event.stopPropagation();RT.notes(this.getAttribute(\'data-ref\'),this.getAttribute(\'data-rl\'))">💬 ملاحظات' + (n ? ' (' + n + ')' : '') + '</button>';
  }
  function notes(ref, rl) {
    CNREF = { ref: ref, rl: rl }; var old = document.getElementById('cm-npop'); if (old) old.remove();
    var o = document.createElement('div'); o.className = 'dpop'; o.id = 'cm-npop'; o.style.zIndex = 10040;
    o.innerHTML = '<div class="dbox" style="max-width:560px"><div class="dhd" style="background:linear-gradient(135deg,#2E6DA4,#1F4E79)"><button data-x="c">✕</button><b>💬 ملاحظات: ' + cE(rl) + '</b><span style="min-width:40px"></span></div><div class="dbd"><div class="cm-nl"></div>' +
      '<div class="card" style="margin:10px 0 0" data-ref="' + cE(ref) + '" data-rl="' + cE(rl) + '"><textarea data-f="txt" rows="2" placeholder="ملاحظة… اكتب @ لذكر موظف" style="width:100%"></textarea>' +
      '<label style="display:flex;gap:6px;align-items:center;margin-top:6px;font-weight:400"><input type="checkbox" data-f2="task" style="width:auto"> اجعلها مهمة لـ <select data-f2="to" style="width:auto">' + cUsersOpt('', 0) + '</select></label>' +
      '<div style="margin-top:6px"><button class="btn grn sm" data-nadd="1">إضافة</button></div></div></div></div>';
    o.addEventListener('click', function (e) { if (e.target === o || e.target.getAttribute('data-x') === 'c') o.remove(); });
    document.body.appendChild(o);
    var box = o.querySelector('[data-nadd]').closest('.card'); cMentionHelp(box.querySelector('textarea'));
    o.querySelector('[data-nadd]').onclick = function () {
      var txt = box.querySelector('textarea').value.trim(); if (!txt) return;
      var tk = box.querySelector('[data-f2="task"]').checked, to = box.querySelector('[data-f2="to"]').value;
      if (tk && !to) { if (W.toast) W.toast('اختر الموظف للمهمة', 'err'); return; }
      cAdd({ t: 'note', txt: txt, ref: ref, rl: rl, men: cMentions(txt).concat(tk && to ? [to] : []) });
      if (tk) cAdd({ t: 'task', txt: txt, to: to, ref: ref, rl: rl });
      box.querySelector('textarea').value = ''; box.querySelector('[data-f2="task"]').checked = false;
    };
    cNotesRedraw(); commLoad(true);
  }
  function cNotesRedraw() {
    var o = document.getElementById('cm-npop'); if (o && CNREF) {
      var L = CM.items.filter(function (x) { return x.ref === CNREF.ref && (x.t === 'note' || x.t === 'task'); }).sort(function (a, b) { return a.at - b.at; });
      var l = o.querySelector('.cm-nl'); l.innerHTML = L.length ? L.map(function (x) { return cItem(x, x.t === 'task' ? '<div style="font-size:13px">📋 مهمة لـ ' + cE(cName(x.to)) + (x.st ? ' — ✅ أُنجزت' : '') + '</div>' : ''); }).join('') : '<div class="muted">لا ملاحظات على هذا السجل بعد.</div>';
      l.querySelectorAll('[data-del]').forEach(function (b) { b.onclick = function () { if (confirm('حذف؟')) cAct({ op: 'del', id: +b.getAttribute('data-del') }); }; });
      var ids = L.filter(cUnread).filter(function (x) { return typeof x.id === 'number'; }).map(function (x) { return x.id; });
      if (ids.length) { L.forEach(function (x) { if (ids.indexOf(x.id) > -1) { x.reads = x.reads || {}; x.reads[CM.me] = Date.now(); } }); cKeep(); cBadge(); cApi({ op: 'read', ids: ids }).catch(function () { }); }
    }
    document.querySelectorAll('.cm-nb').forEach(function (b) { var r = b.getAttribute('data-ref'), n = CM.items.filter(function (x) { return x.t === 'note' && x.ref === r; }).length; b.textContent = '💬 ملاحظات' + (n ? ' (' + n + ')' : ''); });
  }
  /* ---------- الرئيسية: اللوحة ومهامي ---------- */
  function homeComm(host) {
    if (!host || LAPP !== 'safa') return;
    var P = CM.items.filter(function (x) { return x.t === 'board' && x.pin; }), T = CM.items.filter(function (x) { return x.t === 'task' && x.to === CM.me && !x.st; }), U = CM.items.filter(cUnread).length;
    if (!P.length && !T.length && !U) return;
    var d = document.createElement('div'); d.className = 'card'; d.id = 'cm-home'; d.style.borderRight = '4px solid #F2B640';
    d.innerHTML = P.map(function (x) { return '<div style="margin-bottom:6px">📌 <b>' + cE(x.txt) + '</b> <small style="opacity:.65">— ' + cE(cName(x.frm)) + '</small></div>'; }).join('') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">' + (T.length ? '<button class="btn sm" data-t="task">📋 مهامي (' + T.length + ')</button>' : '') + (U ? '<button class="btn sec sm" data-t="msg">💬 غير مقروء (' + U + ')</button>' : '') + '</div>';
    d.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { commOpen(b.getAttribute('data-t')); }; });
    var f = host.querySelector('.hero'); if (f && f.nextSibling) host.insertBefore(d, f.nextSibling); else host.insertBefore(d, host.firstChild);
  }
  if (/#comm/.test(location.hash)) setTimeout(function () { commOpen(); }, 2500);
  setTimeout(function () { commLoad(true); }, 2000);
  (function b0(n) { if (document.querySelector('.cm-n')) cBadge(); else if (n) setTimeout(function () { b0(n - 1); }, 300); })(10); /* 3.62: العدد من النسخة المحفوظة فور الفتح */
  W.RT = { lastPg: lastPg, hbMenu: hbMenu, notes: notes, notesBtn: notesBtn, commOpen: commOpen, homeComm: homeComm, maintCard: maintCard, undoPop: undoPop, undoCard: undoCard, pricesCard: pricesCard, share: share, shareBox: shareBox, pushCard: pushCard, spin: spin, navPush: navPush, gateHead: gateHead, greet: greet, dateLine: dateLine, dateHtml: dateHtml, userName: userName, setUserName: setUserName, call: call, sync: sync, kget: kget, kset: kset, asm: asmShell, post: post, M: M, out: function () { return OUT.slice(); }, clearCache: clearCache, countCache: countCache };
})();
/* 3.58: النوافذ المنبثقة فوق الكيبورد — نقيس الجزء الظاهر من الشاشة (visualViewport) ونرفع أسفل النافذة بقدر الكيبورد،
   ونصغّر أقصى ارتفاعها، ونُظهر الحقل المركَّز في الوسط. يخص النوافذ فقط (لا الشريط السفلي ولا الصفحة). */
(function () {
  var W = window, vv = W.visualViewport, R = document.documentElement; if (!vv) return;
  var st = document.createElement('style');
  st.textContent = '.dpop,.ui-sheet,#ov{bottom:var(--kb,0px)!important;transition:bottom .15s}' +
    '.kbo .dpop .dbox,.kbo .ui-sheet>*,.kbo #ov>*{max-height:calc(100% - 8px)!important}';
  (document.head || R).appendChild(st);
  function f() {
    var kb = Math.round(W.innerHeight - vv.height - vv.offsetTop); kb = kb > 80 ? kb : 0;
    R.style.setProperty('--kb', kb + 'px'); R.classList.toggle('kbo', kb > 0);
  }
  vv.addEventListener('resize', f); vv.addEventListener('scroll', f);
  document.addEventListener('focusin', function (e) {
    var t = e.target; if (!t || !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || !t.closest('.dpop,.ui-sheet,#ov')) return;
    setTimeout(function () { f(); try { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) { } }, 350);
  }, true);
  document.addEventListener('focusout', function () { setTimeout(f, 400); }, true);
})();
