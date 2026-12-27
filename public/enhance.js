(function () {
  var BASE = document.currentScript.src.replace(/\/enhance\.js.*$/, '');

  /* ---------- 1. LIVE CHAT ---------- */
  try {
    var u = JSON.parse(localStorage.getItem('enaUser') || 'null');
    if (u && u.name && !localStorage.getItem('enc_n')) {
      localStorage.setItem('enc_n', u.name);
      localStorage.setItem('enc_ph', u.phone || '');
    }
  } catch (e) {}
  var cs = document.createElement('style');
  cs.textContent = '#enc-btn{bottom:165px!important}#enc-box{bottom:80px!important}';
  document.head.appendChild(cs);
  var ws = document.createElement('script');
  ws.src = BASE + '/chat-widget.js?v=20261227-3';
  ws.onload = function () {
    var c = document.querySelector('#screen-help .why-card');
    if (c) { c.style.cursor = 'pointer'; c.onclick = function () { if (window.ENAChat) window.ENAChat.open(); }; }
  };
  document.head.appendChild(ws);
})();
