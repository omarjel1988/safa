/* محمّل التطبيق: يعرض الواجهة المحفوظة فورًا، أو يجلبها أول مرة من الخادم */
(function () {
  'use strict';
  var APP = window.APP;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register((APP.root || './') + 'sw.js', { scope: APP.root || './' }).catch(function () {});
  function msg(t, retry) {
    document.getElementById('st').innerHTML = t + (retry ? '<br><br><button onclick="location.reload()">إعادة المحاولة</button>' : '');
  }
  function head() {
    return '<title>' + APP.short + '</title><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">' +
      '<meta name="apple-mobile-web-app-title" content="' + APP.short + '"><meta name="apple-mobile-web-app-status-bar-style" content="default">' +
      '<meta name="theme-color" content="' + APP.color + '"><link rel="apple-touch-icon" href="' + APP.icon + '"><link rel="icon" href="' + APP.icon + '">' +
      '<link rel="manifest" href="' + APP.manifest + '">';
  }
  function render(shell, core) {
    var inj = head() + '<script>window.__ASM=1;window.APP=' + JSON.stringify(APP) + ';<\/script><script>' + core + '<\/script>';
    var html = shell.replace(/<base[^>]*>/i, '');
    html = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, function (m) { return m + inj; }) : inj + html;
    document.open(); document.write(html); document.close();
  }
  /* 3.55: سكربتات الصفاء في ملفات js/ ؛ shell.html فيه <script data-src="js/a.js js/b.js"></script> فيُستبدل بسكربت واحد مضمَّن
     فيه محتوى الملفات بالترتيب (نفس الصفحة السابقة حرفيًا). الصفحة المجمّعة هي التي تُحفظ في الجهاز للعمل دون اتصال. */
  var ASM_RE = /<script data-src="([^"]+)"><\/script>/g;
  function assemble(s) {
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
  /* يُحقن هنا core.js (الاتصال والمزامنة دون اتصال) */
  var coreP = fetch((APP.root || './') + 'core.js', { cache: navigator.onLine ? 'no-cache' : 'default' }).then(function (r) { return r.text(); });
  /* صفحة الواجهة من المستودع (shell.html بجانب index.html)، والنسخة المحفوظة في الجهاز احتياطًا دون اتصال */
  var shellP = fetch('shell.html', { cache: navigator.onLine ? 'no-cache' : 'default' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
    .then(assemble)
    .then(function (s) { if (!s || s.length < 1000 || s.indexOf('<script data-src=') >= 0) throw new Error('short'); RT.kset('shell', s); return s; })
    .catch(function () {
      /* نسخة محفوظة خام (من 3.55) تُجمَّع من ملفات js/ المحفوظة في الجهاز */
      return RT.kget('shell').then(function (s) { return s && s.indexOf('<script data-src=') >= 0 ? assemble(s).catch(function () { return s; }) : s; });
    });
  Promise.all([shellP, coreP]).then(function (x) {
    var shell = x[0], core = x[1];
    if (shell) { render(shell, core); return; }
    if (!navigator.onLine) { msg('📴 لا يوجد اتصال.<br>افتح التطبيق مرة واحدة مع الإنترنت ليُحفظ على هذا الجهاز.', true); return; }
    msg('جارٍ تجهيز التطبيق لأول مرة…');
    return RT.post(RT.M.shell).then(function (s) {
      s = RT.M.shellOut(s);
      if (!s || s.length < 1000) throw new Error('لم تصل الواجهة من الخادم');
      return RT.kset('shell', s).then(function () { render(s, core); });
    });
  }).catch(function (e) {
    msg('تعذّر فتح التطبيق: ' + (e && e.message || e) + '<br><small>تأكد من الاتصال، ومن نشر الواجهة بوصول «أي شخص» مع دالة doPost.</small>', true);
  });
})();
