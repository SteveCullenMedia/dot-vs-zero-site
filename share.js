/* Cullen Studios web-demo share button logic (game-agnostic apart from the words; used by the demo and by the site's pages).
   CSShare.config({slug, name, live, track}) ; CSShare.go(where, ui) -> opens the phone's share sheet (navigator.share), else copies the link,
   else asks ui.manual(url) to show the link to copy by hand. ui.copied() is called after a copy. A cancelled share is not an error.
   Never an alert. Events (through the stack's track): share_clicked {from}, share_done {how: native|copy}. */
(function (w) {
  'use strict';
  var C = { slug: '', name: '', live: false, track: null };
  function config(o) { for (var k in o) C[k] = o[k]; return api; }
  function url(where) { return 'https://' + C.slug + '.thecullenstudios.com/?utm_source=share_' + encodeURIComponent(where) + '&utm_medium=share'; }
  function text() { return C.live ? C.name + ' is out on iPhone and iPad. Try the free web demo or get the app.' : 'Play ' + C.name + ' free in your browser. Coming to iPad and iPhone.'; }
  function T(n, p) { try { if (C.track) C.track(n, p); } catch (e) {} }
  function copyText(u) {
    return new Promise(function (ok, no) {
      try { if (w.navigator.clipboard && w.navigator.clipboard.writeText && w.isSecureContext !== false) { w.navigator.clipboard.writeText(u).then(ok, function () { old(u) ? ok() : no(); }); return; } } catch (e) {}
      old(u) ? ok() : no();
    });
  }
  function old(u) {
    try { var t = document.createElement('textarea'); t.value = u; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; document.body.appendChild(t); t.select(); t.setSelectionRange(0, u.length); var r = document.execCommand && document.execCommand('copy'); document.body.removeChild(t); return !!r; } catch (e) { return false; }
  }
  function go(where, ui) {
    ui = ui || {}; var u = url(where); T('share_clicked', { from: where });
    function fallback() { copyText(u).then(function () { T('share_done', { how: 'copy' }); if (ui.copied) ui.copied(u); }, function () { if (ui.manual) ui.manual(u); }); }
    if (w.navigator && typeof w.navigator.share === 'function') {
      var p; try { p = w.navigator.share({ title: C.name, text: text(), url: u }); } catch (e) { fallback(); return; }
      Promise.resolve(p).then(function () { T('share_done', { how: 'native' }); }, function (e) { if (e && e.name === 'AbortError') return; fallback(); });
    } else fallback();
  }
  var api = w.CSShare = { config: config, go: go, url: url, text: text };
})(window);
