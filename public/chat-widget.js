(function () {
  if (window.ENAChat) return;
  var base = document.currentScript.src.replace(/\/chat-widget\.js.*$/, '');
  // one logo URL for everything, so the browser downloads and caches it only once
  var LOGO = base + '/logo.png?v=20261124';
  // start downloading right away (before the widget is built) and hint the browser to prioritise it
  var logoPre = new Image(); logoPre.decoding = 'async'; logoPre.src = LOGO;
  try { var pl = document.createElement('link'); pl.rel = 'preload'; pl.as = 'image'; pl.href = LOGO; document.head.appendChild(pl); } catch (e) {}
  var awaitingBooking = false; // true while a website booking is about to arrive, so no generic greeting is shown
  var css = document.createElement('style');
  css.textContent = `
#enc-btn{position:fixed;right:16px;bottom:90px;width:60px;height:60px;border-radius:50%;background:#FF5C00;color:#fff;border:0;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(255,92,0,.55);z-index:99998}
#enc-btn::before{content:"";position:absolute;inset:0;border-radius:50%;background:#FF5C00;animation:encPulse 1.8s ease-out infinite;z-index:-1}
#enc-btn::after{content:"";position:absolute;top:2px;right:2px;width:14px;height:14px;background:#FF8C42;border:2px solid #fff;border-radius:50%}
@keyframes encPulse{0%{transform:scale(1);opacity:.6}100%{transform:scale(1.7);opacity:0}}
#enc-bd{position:absolute;top:-4px;left:-4px;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#ef4444;color:#fff;font:700 13px/22px system-ui,sans-serif;text-align:center;border:2px solid #fff;display:none}
#enc-lbl{position:fixed;right:88px;bottom:104px;background:#fff;color:#A63C00;padding:8px 12px;border-radius:18px;font:600 13px system-ui,sans-serif;box-shadow:0 4px 12px rgba(0,0,0,.18);z-index:99998}
#enc-box{position:fixed;inset:0;width:100%;height:100vh;height:100dvh;background:#f0f2f5;display:none;flex-direction:column;overflow:hidden;z-index:99999;font-family:system-ui,sans-serif}
#enc-box header{background:linear-gradient(135deg,#E8590A,#FF6A00);color:#fff;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 10px;display:flex;align-items:center;gap:10px}
#enc-back{background:none;border:0;color:#fff;font-size:26px;line-height:1;padding:4px 8px;cursor:pointer}
#enc-av{width:40px;height:40px;border-radius:50%;background:#ff5c00;display:flex;align-items:center;justify-content:center;font-weight:700}
#enc-ti{display:flex;flex-direction:column;line-height:1.25}
#enc-ti b{font-size:16px}
#enc-ti small{font-size:12px;color:#DCEBFF}
#enc-msgs{flex:1;overflow-y:auto;padding:14px;background:#efeae2;display:flex;flex-direction:column;gap:8px}
.enc-m{white-space:pre-wrap;max-width:80%;padding:9px 12px;border-radius:14px;font-size:15px;line-height:1.35;word-wrap:break-word;box-shadow:0 1px 1px rgba(0,0,0,.08)}
.enc-c{align-self:flex-end;background:#d9fdd3;color:#111;border-bottom-right-radius:4px}
.enc-a{align-self:flex-start;background:#fff;color:#111;border-bottom-left-radius:4px}
.enc-t{max-width:95%;padding:0;border:1px solid #e5e7eb;background:#fff;color:#111}
.tk{padding:14px 12px}
.tk .go{margin-top:8px;width:100%}
.enc-p{max-width:95%;padding:0;border:2px solid #FF5C00;background:#fff;color:#111}
.pay{padding:12px}.pay h4{margin:0 0 8px;color:#A63C00}.pay table{width:100%}.pay td{padding:4px 0;font-size:14px;vertical-align:middle}.pay td:first-child{color:#6b7280;padding-right:10px}
.pay .cp{background:#FFF3EC;color:#A63C00;border:1px solid #FF5C00;border-radius:12px;padding:3px 10px;font-size:12px;margin-left:6px}
.pay .amt{font-size:20px;color:#A63C00}
.pay p{margin:8px 0 0;font-size:12px;color:#6b7280}
#enc-chips{display:none;gap:6px;padding:8px 12px 0;overflow-x:auto;white-space:nowrap;background:#fff}
#enc-chips span{background:#FFF3EC;color:#A63C00;border:1px solid #FF5C00;border-radius:16px;padding:6px 12px;font-size:13px;flex:0 0 auto}
#enc-form,#enc-send{padding:10px 12px calc(env(safe-area-inset-bottom,0px) + 10px);display:flex;gap:8px;background:#fff;border-top:1px solid #eee}
#enc-send{border-top:0}
#enc-form{flex-direction:column;gap:10px;padding-top:16px}
#enc-box textarea{flex:1;padding:12px 14px;border:1px solid #d1d5db;border-radius:22px;font:16px/1.35 system-ui,sans-serif;outline:0;resize:none;max-height:120px;min-width:0}
#enc-send{align-items:flex-end}
#enc-box input{flex:1;padding:12px;border:1px solid #d1d5db;border-radius:22px;font-size:16px;outline:0}
#enc-box button.go{background:#FF5C00;color:#fff;border:0;border-radius:22px;padding:12px 20px;font-weight:700;font-size:15px}
body.enc-open{overflow:hidden}
#enc-box.kb #enc-send{padding-bottom:10px}
#enc-lbl{transition:opacity .6s,transform .6s;max-width:min(260px,64vw);line-height:1.35}
#enc-lbl.gone{opacity:0;transform:translateX(10px);pointer-events:none}
#enc-qa{position:absolute;inset:0;z-index:5;display:none;flex-direction:column;background:#fdf6f1;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
#enc-qa .qh{background:linear-gradient(135deg,#E8590A,#FF6A00);color:#fff;padding:calc(18px + env(safe-area-inset-top,0px)) 20px 20px;position:relative}
#enc-qa .qh b{display:block;font-size:22px;font-weight:800}#enc-qa .qh span{display:block;font-size:15px;margin-top:6px;opacity:.95}
#enc-qa .qx{position:absolute;top:calc(10px + env(safe-area-inset-top,0px));right:12px;background:rgba(255,255,255,.2);border:0;color:#fff;width:36px;height:36px;border-radius:50%;font-size:20px;line-height:1;cursor:pointer}
#enc-qa .qb{flex:1;overflow:auto;padding:20px 18px}
#enc-qa .qg{display:inline-block;background:#eef1f3;color:#222;border-radius:16px;border-bottom-left-radius:4px;padding:14px 18px;font-size:17px}
#enc-qa .qg small{display:block;text-align:right;color:#6b7280;font-size:12px;margin-top:6px}
#enc-qa .qa{display:flex;align-items:center;gap:12px;width:100%;margin-top:14px;padding:16px 16px;border:0;border-radius:14px;color:#fff;font-size:17px;font-weight:600;text-align:left;cursor:pointer;box-shadow:0 4px 10px rgba(0,0,0,.14)}
#enc-qa .qa:active{transform:scale(.98)}
#enc-qa .qa.g{background:linear-gradient(90deg,#43a047,#4caf50)}#enc-qa .qa.o{background:linear-gradient(90deg,#f57c00,#fb8c00)}#enc-qa .qa.r{background:linear-gradient(90deg,#e53935,#d32f2f)}
#enc-qa .qa i{font-style:normal;font-size:20px;width:26px;text-align:center}
#enc-qa .qo{display:block;margin:18px auto 0;background:none;border:0;color:#A63C00;font-size:15px;font-weight:600;text-decoration:underline;cursor:pointer;padding:8px}

.enc-b{max-width:92%;padding:0;background:#d9fdd3;color:#111;border-bottom-right-radius:4px;align-self:flex-end}
.bk{padding:0;background:#fff;color:#172033}.bk .bk-head{background:#34398e;color:#fff;padding:11px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px}.bk .bk-brand{font:800 15px system-ui,sans-serif;letter-spacing:.5px}.bk .bk-tag{font:800 9px system-ui,sans-serif;background:#fff1e8;color:#d94b00;border-radius:20px;padding:5px 8px;white-space:nowrap}.bk .bk-photo{display:block;width:100%;height:116px;object-fit:cover}.bk .bk-body{padding:10px 12px}.bk .bk-route{display:flex;align-items:center;justify-content:space-between;gap:8px;color:#34398e;font-weight:800;font-size:15px;text-transform:uppercase}.bk .bk-route span:nth-child(2){color:#ff5c00}.bk .bk-meta{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.bk .bk-meta div{font-size:12px;overflow-wrap:anywhere}.bk .bk-meta small{display:block;color:#7b8191;font-size:10px;text-transform:uppercase;margin-bottom:2px}.bk .bk-pass-title{font-size:11px;font-weight:800;color:#34398e;border-top:1px dashed #d8dbea;padding-top:9px;margin-top:8px}.bk .bk-pass{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid #f0f1f5;font-size:12px}.bk .bk-pass b{overflow-wrap:anywhere}.bk .bk-total{display:flex;justify-content:space-between;align-items:center;padding-top:9px;margin-top:4px;font-weight:800}.bk .bk-total strong{font-size:18px;color:#34398e}.bk .bk-qr{text-align:center;margin-top:12px}.bk .bk-qrbox{display:inline-block;padding:12px;border:1px solid #e2e5ee;border-radius:10px;background:#fff;line-height:0}.bk .bk-qrcap{font-size:11px;color:#7b8191;margin-top:8px}.bk .st{margin:10px 12px 12px;padding:8px;border-radius:8px;text-align:center;font-size:12px;font-weight:800;color:#b45309;background:#fff7ed;border:1px solid #fed7aa}.bk .st.ok{color:#047857;background:#ecfdf5;border-color:#a7f3d0}
.bk .st .hg{display:inline-block;animation:encHg 1.6s ease-in-out infinite}
@keyframes encHg{0%,40%{transform:rotate(0)}70%,100%{transform:rotate(180deg)}}
#enc-at{background:none;border:0;font-size:24px;padding:8px 4px;align-self:flex-end;cursor:pointer}
.enc-img{padding:4px}
.enc-img img{display:block;width:220px;max-width:100%;border-radius:10px;cursor:pointer;background:#eee;min-height:60px}
#enc-lb,#enc-prev{position:absolute;inset:0;background:rgba(0,0,0,.92);display:none;align-items:center;justify-content:center;flex-direction:column;z-index:7;padding:16px;gap:12px}
#enc-lb img,#enc-prev img{max-width:100%;max-height:68%;object-fit:contain;border-radius:8px}
#enc-lb img{max-height:92%}
#enc-prev input{flex:none;width:100%;max-width:420px}
#enc-prev .pb{display:flex;gap:10px;width:100%;max-width:420px}
#enc-prev .pb button{flex:1;border-radius:22px;padding:12px;font-weight:700;font-size:15px;border:0}
#enc-prev .pb .x{background:#fff;color:#111}
#enc-msgs,#enc-chips{scrollbar-width:none;-ms-overflow-style:none}
#enc-msgs::-webkit-scrollbar,#enc-chips::-webkit-scrollbar{display:none;width:0;height:0}
.enc-m{position:relative;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.enc-un{font-style:italic;color:#6b7280;background:#f3f4f6;border:1px dashed #d1d5db;box-shadow:none}
.enc-lk{position:absolute;bottom:-11px;right:10px;background:#fff;border-radius:12px;padding:0 6px;font-size:13px;line-height:20px;box-shadow:0 1px 3px rgba(0,0,0,.25)}
.enc-liked{margin-bottom:10px}
.enc-sel{outline:2px solid #FF5C00}
#enc-menu{position:absolute;inset:0;background:rgba(0,0,0,.4);display:none;align-items:flex-end;z-index:5}
.enc-mc{width:100%;background:#fff;border-radius:18px 18px 0 0;padding:8px 8px calc(env(safe-area-inset-bottom,0px) + 10px)}
.enc-mc button{display:flex;align-items:center;gap:12px;width:100%;background:none;border:0;padding:15px 14px;font:16px system-ui,sans-serif;text-align:left;color:#111;border-radius:10px}
.enc-mc button:active{background:#f0f2f5}
.enc-mc .dg{color:#dc2626}
.enc-pv{padding:8px 14px 10px;font-size:13px;color:#6b7280;border-bottom:1px solid #eee;margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#enc-toast{position:absolute;left:50%;bottom:90px;transform:translateX(-50%);background:#111;color:#fff;padding:8px 16px;border-radius:999px;font-size:13px;opacity:0;transition:opacity .2s;pointer-events:none;z-index:6}
.enc-p{width:300px;max-width:92%;border:2px solid #A63C00;border-radius:14px;overflow:hidden}
.pc-h{background:#A63C00;color:#fff;padding:10px 12px;display:flex;align-items:center;gap:10px}
.pc-lh{display:flex;flex:none}
.pc-lg{width:40px;height:40px;border-radius:50%;background:#fff;object-fit:contain}
.pc-lf{width:40px;height:40px;border-radius:50%;background:#ff5c00;color:#fff;font:700 18px/40px system-ui,sans-serif;text-align:center}
.pc-bn{font:800 16px system-ui,sans-serif;letter-spacing:.5px}
.pc-bs{font:12px system-ui,sans-serif;color:#FFE3D1}
.pc-b{padding:12px;background:#f7fbf8;text-align:center}
.pc-l{font:700 12px system-ui,sans-serif;color:#dc2626;letter-spacing:.8px;margin:8px 0 6px}
.pc-d{display:flex;justify-content:center;gap:4px;flex-wrap:wrap}
.pc-d span{min-width:26px;padding:4px 0;border:2px solid #16a34a;border-radius:4px;background:#fff;font:800 20px system-ui,sans-serif;color:#111}
.pc-cp{margin-top:6px;background:#FFF3EC;color:#A63C00;border:1px solid #FF5C00;border-radius:12px;padding:3px 12px;font-size:12px}
.pc-nm{display:inline-block;min-width:60%;padding:6px 10px;border:2px solid #16a34a;border-radius:4px;background:#fff;font:800 17px system-ui,sans-serif;color:#111}
.pc-am{margin-top:12px;background:#A63C00;color:#fff;border-radius:10px;padding:8px;font:800 22px system-ui,sans-serif}
.pc-am small{display:block;font:600 11px system-ui,sans-serif;color:#FFE3D1;letter-spacing:.6px}
.pc-nt{margin-top:8px;font:12px/1.35 system-ui,sans-serif;color:#6b7280}
#enc-chips.enc-hold{display:none!important}
.enc-mt{display:block;text-align:right;font-size:10.5px;line-height:1;color:#667781;margin-top:3px;white-space:nowrap}
.enc-img .enc-mt{padding:0 4px 2px}
.enc-tk{margin-left:4px;letter-spacing:-2px;font-size:11px}
.enc-tk.seen{color:#34b7f1}.enc-receipt{margin-left:4px;color:#667781;letter-spacing:0;font-size:10px}
.enc-ag{margin-left:34px;max-width:calc(80% - 20px)}
.enc-agent-name{display:block;margin:0 0 5px;color:#34398e;font:700 10px/1.2 system-ui,sans-serif;letter-spacing:.2px}\n.enc-customer-name{display:block;margin:0 0 5px;text-align:right;color:#34398e;font:700 10px/1.2 system-ui,sans-serif;letter-spacing:.2px}
.enc-lg{position:absolute;left:-34px;bottom:0;width:26px;height:26px;border-radius:50%;background:#fff;border:1px solid #e5e7eb;overflow:hidden;display:flex;align-items:center;justify-content:center;font:700 13px system-ui,sans-serif;color:#fff}
.enc-lg img{width:100%;height:100%;object-fit:contain}
`;
  document.head.appendChild(css);

  var box = document.createElement('div'); box.id = 'enc-box';
  box.innerHTML = '<header><button id="enc-back" aria-label="Back">←</button><div id="enc-av" style="background:#fff"><img src="' + LOGO + '" alt="" width="40" height="40" style="width:100%;height:100%;border-radius:50%;object-fit:contain" onerror="this.parentNode.style.background=\'#ff5c00\';this.parentNode.textContent=\'E\'"></div>' +
    '<div id="enc-ti"><b>ENA Coach Support</b><small>● Online</small></div></header>' +
    '<div id="enc-msgs"></div>' +
    '<div id="enc-form"><input id="enc-n" placeholder="Your name"><input id="enc-p" placeholder="Phone (07xx...)" type="tel"><button class="go" id="enc-start">Start chat</button></div>' +
    '<div id="enc-chips"><span>🎫 Book a ticket</span><span>💰 Check price</span><span>🕒 Departure times</span></div>' +
    '<div id="enc-send" style="display:none"><textarea id="enc-t" rows="1" placeholder="Type a message..."></textarea><button class="go" id="enc-s">Send</button></div>';
  var qa = document.createElement('div'); qa.id = 'enc-qa';
  qa.innerHTML = '<div class="qh"><button class="qx" type="button" aria-label="Close">\u00d7</button><b>Customer Support</b><span>How can we help you today?</span></div>' +
    '<div class="qb"><div class="qg">Hello! How can I help you today?<small id="enc-qt"></small></div>' +
    '<button class="qa g" type="button" data-q="I need help with my booking."><i>\uD83C\uDFAB</i>Need Help with Booking</button>' +
    '<button class="qa o" type="button" data-q="I would like to reschedule my booking."><i>\uD83D\uDCC5</i>Reschedule Booking</button>' +
    '<button class="qa r" type="button" data-q="I would like to cancel my booking."><i>\u2715</i>Cancel Booking</button>' +
    '<button class="qo" type="button" data-q="">Chat with an agent</button></div>';
  box.appendChild(qa);
  var btn = document.createElement('button'); btn.id = 'enc-btn'; btn.setAttribute('aria-label', 'Chat with us');
  btn.innerHTML = '<svg width="30" height="30" viewBox="0 0 24 24" fill="#fff"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/></svg>';
  var bd = document.createElement('span'); bd.id = 'enc-bd'; btn.appendChild(bd);
  var lbl = document.createElement('div'); lbl.id = 'enc-lbl'; lbl.textContent = 'Need help? Choose from our quick actions! 👋';
  document.body.appendChild(box); document.body.appendChild(lbl); document.body.appendChild(btn);

  var $ = function (id) { return document.getElementById(id); };
  var msgs = $('enc-msgs'), socket, pushed = false, unread = 0, AC;
  function unlock() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} }
  document.addEventListener('pointerdown', unlock);
  function note(f, t, d, v) { var o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(AC.destination);
    g.gain.setValueAtTime(0.0001, AC.currentTime + t); g.gain.exponentialRampToValueAtTime(v, AC.currentTime + t + .02);
    g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + t + d); o.start(AC.currentTime + t); o.stop(AC.currentTime + t + d + .02); }
  function tone(k) { try { unlock(); if (!AC) return; if (k === 'in') { note(880, 0, .18, .35); note(1175, .16, .28, .35); } else note(660, 0, .12, .18); } catch (e) {} }
  function setBadge() { bd.textContent = unread > 9 ? '9+' : unread; bd.style.display = unread ? 'block' : 'none'; }
  var id = localStorage.getItem('enc_id') || ('c' + Math.random().toString(36).slice(2, 12));
  localStorage.setItem('enc_id', id);

  // ---- ticket QR code (offline generator, nothing is sent anywhere) ----
/* Tiny QR code generator (byte mode, error correction M, versions 1-14). Exposes QRM.matrix(text) and QRM.svg(text). */
var QRM = (function () {
  var ECC = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24], BLK = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9];
  function utf8(s) { var o = [], e = unescape(encodeURIComponent(String(s))); for (var i = 0; i < e.length; i++) o.push(e.charCodeAt(i)); return o; }
  function raw(v) { var r = (16 * v + 128) * v + 64; if (v >= 2) { var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; }
  function mul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; }
  function rsDiv(d) { var r = [], i, j, root = 1; for (i = 0; i < d; i++) r.push(0); r[d - 1] = 1; for (i = 0; i < d; i++) { for (j = 0; j < d; j++) { r[j] = mul(r[j], root); if (j + 1 < d) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; }
  function rsRem(data, div) { var r = div.map(function () { return 0; }); data.forEach(function (b) { var f = b ^ r.shift(); r.push(0); div.forEach(function (c, i) { r[i] ^= mul(c, f); }); }); return r; }
  function codewords(bytes) {
    var v, cap, nb = bytes.length;
    for (v = 1; v <= 14; v++) { cap = Math.floor(raw(v) / 8) - ECC[v] * BLK[v]; if (4 + (v < 10 ? 8 : 16) + 8 * nb <= cap * 8) break; }
    if (v > 14) throw new Error('QR text too long');
    var bits = []; function put(val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    put(4, 4); put(nb, v < 10 ? 8 : 16); bytes.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    for (var pad = 0xEC; bits.length < cap * 8; pad ^= 0xEC ^ 0x11) put(pad, 8);
    var data = []; for (var i = 0; i < bits.length; i += 8) { var b = 0; for (var k = 0; k < 8; k++) b = (b << 1) | bits[i + k]; data.push(b); }
    var nbk = BLK[v], blockEcc = ECC[v], rawCw = Math.floor(raw(v) / 8), short = nbk - rawCw % nbk, shortLen = Math.floor(rawCw / nbk), div = rsDiv(blockEcc), blocks = [], k2 = 0;
    for (i = 0; i < nbk; i++) { var dat = data.slice(k2, k2 + shortLen - blockEcc + (i < short ? 0 : 1)); k2 += dat.length; var ecc = rsRem(dat, div); if (i < short) dat.push(0); blocks.push(dat.concat(ecc)); }
    var out = []; for (i = 0; i < blocks[0].length; i++) blocks.forEach(function (bl, j) { if (i !== shortLen - blockEcc || j >= short) out.push(bl[i]); });
    return { v: v, cw: out };
  }
  function build(v, cw) {
    var size = v * 4 + 17, m = [], fn = [], y, x;
    for (y = 0; y < size; y++) { m.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
    function set(x, y, c) { m[y][x] = c; fn[y][x] = true; }
    for (var i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    function finder(cx, cy) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var d = Math.max(Math.abs(dx), Math.abs(dy)), xx = cx + dx, yy = cy + dy; if (xx >= 0 && xx < size && yy >= 0 && yy < size) set(xx, yy, d !== 2 && d !== 4); } }
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    var ap = []; if (v > 1) { var na = Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (na * 2 - 2)) * 2; ap = [6]; for (var pos = size - 7; ap.length < na; pos -= step) ap.splice(1, 0, pos); }
    ap.forEach(function (cy, a) { ap.forEach(function (cx, b) { if ((a === 0 && b === 0) || (a === 0 && b === ap.length - 1) || (a === ap.length - 1 && b === 0)) return; for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }); });
    function format(mask) {
      var d = (0 << 3) | mask, r = d; for (var i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      var bits = ((d << 10) | r) ^ 0x5412; function bit(i) { return ((bits >>> i) & 1) !== 0; }
      for (i = 0; i <= 5; i++) set(8, i, bit(i)); set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8)); for (i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i)); for (i = 8; i < 15; i++) set(8, size - 15 + i, bit(i)); set(8, size - 8, true);
    }
    format(0);
    if (v >= 7) { var r = v; for (i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); var vb = (v << 12) | r; for (i = 0; i < 18; i++) { var c = ((vb >>> i) & 1) !== 0, a = size - 11 + i % 3, b = Math.floor(i / 3); set(a, b, c); set(b, a, c); } }
    var k = 0; for (var right = size - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (var vert = 0; vert < size; vert++) for (var j = 0; j < 2; j++) { x = right - j; y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert; if (!fn[y][x] && k < cw.length * 8) { m[y][x] = ((cw[k >>> 3] >>> (7 - (k & 7))) & 1) !== 0; k++; } } }
    function mask(mk) { for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) { if (fn[y][x]) continue; var inv; switch (mk) { case 0: inv = (x + y) % 2 === 0; break; case 1: inv = y % 2 === 0; break; case 2: inv = x % 3 === 0; break; case 3: inv = (x + y) % 3 === 0; break; case 4: inv = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; break; case 5: inv = x * y % 2 + x * y % 3 === 0; break; case 6: inv = (x * y % 2 + x * y % 3) % 2 === 0; break; default: inv = ((x + y) % 2 + x * y % 3) % 2 === 0; } if (inv) m[y][x] = !m[y][x]; } }
    function penalty() {
      var p = 0, y, x, dark = 0, lines = [];
      for (y = 0; y < size; y++) { var row = '', col = ''; for (x = 0; x < size; x++) { row += m[y][x] ? '1' : '0'; col += m[x][y] ? '1' : '0'; if (m[y][x]) dark++; } lines.push(row, col); }
      lines.forEach(function (s) { var run = 1; for (var i = 1; i <= s.length; i++) { if (s[i] === s[i - 1]) run++; else { if (run >= 5) p += 3 + run - 5; run = 1; } } p += 40 * ((s.match(/10111010000/g) || []).length + (s.match(/00001011101/g) || []).length); });
      for (y = 0; y < size - 1; y++) for (x = 0; x < size - 1; x++) { var c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; }
      p += (Math.ceil(Math.abs(dark * 20 - size * size * 10) / (size * size)) - 1) * 10; return p;
    }
    var best = 0, bp = Infinity; for (var mk = 0; mk < 8; mk++) { mask(mk); format(mk); var pn = penalty(); if (pn < bp) { bp = pn; best = mk; } mask(mk); }
    mask(best); format(best); return m;
  }
  function matrix(text) { var c = codewords(utf8(text)); return build(c.v, c.cw); }
  function svg(text, px, fg) {
    var m = matrix(text), n = m.length, q = 4, d = '';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (m[y][x]) { var x0 = x; while (x + 1 < n && m[y][x + 1]) x++; d += 'M' + (x0 + q) + ' ' + (y + q) + 'h' + (x - x0 + 1) + 'v1h-' + (x - x0 + 1) + 'z'; }
    var s = n + q * 2; return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + s + ' ' + s + '" width="' + (px || 140) + '" height="' + (px || 140) + '" shape-rendering="crispEdges" role="img" aria-label="Ticket QR code"><rect width="' + s + '" height="' + s + '" fill="#fff"/><path d="' + d + '" fill="' + (fg || '#000') + '"/></svg>';
  }
  return { matrix: matrix, svg: svg };
})();
if (typeof module !== 'undefined') module.exports = QRM;

  function tkQR(t, px) { try { return QRM.svg('ENA COACH|' + [t.no, t.name, t.from + '-' + t.to, t.date + ' ' + t.time, 'Seat ' + t.seat].join('|'), px); } catch (e) { return ''; } }
  function bkQR(b, px) { try { return QRM.svg('ENA COACH|BOOKING|' + [b.ref, b.pax, b.from + '-' + b.to, b.date + ' ' + b.time, 'Seat ' + b.seat].join('|'), px); } catch (e) { return ''; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // thermal-receipt style ticket (like the printed ENA Coach receipt): no company phone number in the header
  function reportTime(tm) {
    var m = /^\s*(\d{1,2}):(\d{2})\s*([AaPp][Mm])?\s*$/.exec(String(tm || '')); if (!m) return '';
    var h = +m[1], mi = +m[2], ap = m[3] ? m[3].toUpperCase() : '';
    var mins = (ap ? (h % 12) + (ap === 'PM' ? 12 : 0) : h) * 60 + mi - 30; if (mins < 0) mins += 1440;
    var H = Math.floor(mins / 60), M = mins % 60, pad = function (n) { return (n < 10 ? '0' : '') + n; };
    if (ap) return pad(H % 12 === 0 ? 12 : H % 12) + ':' + pad(M) + ' ' + (H >= 12 ? 'PM' : 'AM');
    return pad(H) + ':' + pad(M);
  }
  function issuedStamp(ts) {
    var d = new Date(ts || Date.now()), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function rows(t) { return [['TICKET NUMBER', t.no], ['PASSENGER', t.name], ['TEL NO', t.phone], ['TRAVEL DATE', t.date], ['SEAT NO', t.seat],
    ['BUS NUMBER', t.bus], ['TRIP', (t.from && t.to) ? (String(t.from) + ' - ' + String(t.to)).toUpperCase() : ''],
    ['REPORT TIME', reportTime(t.time)], ['DEPARTURE TIME', t.time], ['FARE PRICE', t.price ? fmt(t.price) + ' KES' : '']]; }
  function receiptHtml(t, ts, px) {
    var dash = '<div style="border-top:1px dashed #555;margin:8px 0"></div>';
    var qr = '<div style="display:flex;justify-content:space-around;align-items:center;margin:10px 0">' + tkQR(t, px) + tkQR(t, px) + '</div>';
    return '<div style="font-family:\'Courier New\',monospace;color:#111;text-align:center">' +
      '<div style="font-size:19px;font-weight:700;letter-spacing:1px">ENA COACH</div>' +
      '<div style="font-size:12px;margin-top:4px">Bus Ticket Receipt</div>' + dash +
      '<table style="width:100%;border-collapse:collapse;text-align:left;font-size:13px">' +
      rows(t).filter(function (r) { return r[1]; }).map(function (r) { return '<tr><td style="padding:2px 4px 2px 0;white-space:nowrap;vertical-align:top">' + r[0] + '</td><td style="padding:2px 4px;vertical-align:top">:</td><td style="padding:2px 0;word-break:break-word">' + esc(r[1]) + '</td></tr>'; }).join('') +
      '</table>' + dash + '<div style="font-size:12px">Issued: ' + issuedStamp(ts) + '</div>' + dash + qr + dash +
      '<div style="font-size:12px;line-height:1.5">Terms &amp; Conditions Apply<br>www.enacoachonlinebooking.co.ke</div></div>';
  }
  // prints the ticket from a hidden frame (works on phones, where pop-up windows are often blocked); falls back to a new window
  function printReceipt(t, ts) {
    var html = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(t.no) + '</title><style>@page{margin:8mm}body{margin:0 auto;max-width:360px;padding:12px;background:#fff}</style></head><body>' + receiptHtml(t, ts, 120) + '</body></html>';
    function fallback() {
      var w = window.open('', '_blank'); if (!w) return;
      w.document.write(html); w.document.close(); w.focus(); setTimeout(function () { try { w.print(); } catch (e) {} }, 250);
    }
    try {
      var f = document.createElement('iframe');
      f.setAttribute('aria-hidden', 'true');
      f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0';
      document.body.appendChild(f);
      var fd = f.contentWindow.document; fd.open(); fd.write(html); fd.close();
      var done = false;
      var go = function () {
        if (done) return; done = true;
        try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { fallback(); }
        setTimeout(function () { try { f.parentNode.removeChild(f); } catch (e) {} }, 60000);
      };
      f.onload = go; setTimeout(go, 400);
    } catch (e) { fallback(); }
  }
  function ticket(t, ts) {
    var d = document.createElement('div'); d.className = 'enc-m enc-a enc-t';
    d.innerHTML = '<div class="tk">' + receiptHtml(t, ts, 112) +
      '<div style="margin-top:12px;padding:10px 12px;border:1px solid #86d6a0;border-left:5px solid #16803c;border-radius:10px;background:#effaf2;color:#244b35;text-align:left;font:600 12px/1.5 Arial,sans-serif">Please print or save your ticket and present it to our staff when boarding. To keep a copy on your phone, tap Print Ticket, then choose Save as PDF.</div>' +
      '<button class="go" style="margin-top:10px">\uD83D\uDDA8\uFE0F Print Ticket</button></div>';
    d.querySelector('button').onclick = function () { printReceipt(t, ts); };
    return d;
  }

  function bookingCard(b) {
    var d = document.createElement('div'); d.className = 'enc-m enc-b';
    var passengers = Array.isArray(b.passengers) && b.passengers.length ? b.passengers : [];
    if (!passengers.length) {
      var names = String(b.pax || 'Passenger').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
      var seats = String(b.seat || '').split(',').map(function (x) { return x.trim(); });
      passengers = names.map(function (name, i) { return { name: name, seat: seats[i] || (seats.length === 1 ? seats[0] : '') }; });
    }
    var passengerHtml = passengers.map(function (p, i) {
      return '<div class="bk-pass"><b>' + esc(p.name || ('Passenger ' + (i + 1))) + '</b><span>' + (p.seat ? 'Seat ' + esc(p.seat) : '') + '</span></div>';
    }).join('');
    var paid = b.status === 'paid';
    d.innerHTML = '<div class="bk"><div class="bk-head"><span class="bk-brand">ENA COACH · BOOKING</span><span class="bk-tag">' + (paid ? 'CONFIRMED' : 'AWAITING PAYMENT') + '</span></div>' +
      '<div class="bk-body"><div style="font-size:10px;color:#7b8191;font-weight:700;margin-bottom:4px">BOOKING REFERENCE · ' + esc(b.ref) + '</div>' +
      '<div class="bk-route"><span>' + esc(b.from) + '</span><span>→</span><span>' + esc(b.to) + '</span></div>' +
      '<div class="bk-meta"><div><small>Travel date</small><b>' + esc(b.date) + '</b></div><div><small>Departure</small><b>' + esc(b.time) + '</b></div>' +
      '<div><small>Contact</small><b>' + esc(b.phone || '') + '</b></div><div><small>Passengers</small><b>' + passengers.length + '</b></div></div>' +
      '<div class="bk-pass-title">PASSENGER DETAILS</div>' + passengerHtml +
      '<div class="bk-total"><span>TOTAL FARE</span><strong>KES ' + esc(fmt(b.amount)) + '</strong></div>' +
      '<div class="bk-qr"><div class="bk-qrbox">' + bkQR(b, 150) + '</div><div class="bk-qrcap">Booking QR · ' + (paid ? 'payment confirmed' : 'valid once payment is confirmed') + '</div></div></div>' +
      '<div class="st' + (paid ? ' ok' : ' wait') + '">' + (paid ? '✅ Payment confirmed · ticket issued' : '' + (b.paidClaimed ? 'Payment verification in progress' : 'Waiting for payment')) + '</div></div>';
    return d;
  }
  // green Pay button label: M-PESA logo badge + wording (drop an official mpesa-logo.png in /public to replace the text badge)
  function hpLabel(btn, amt, prov) {
    btn.textContent = '';
    var badge = document.createElement('span');
    badge.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;background:#fff;border-radius:5px;padding:2px 5px;flex:none';
    // text badge drawn straight away (no image download), so the button never shifts or flickers when the card is shown or updated
    var tx = document.createElement('b'); tx.textContent = 'M-PESA';
    tx.style.cssText = 'font:900 10px Arial,sans-serif;color:#43b02a;letter-spacing:.2px;white-space:nowrap';
    badge.appendChild(tx);
    var provider = prov === 'paybuddy' ? 'PayBuddy' : (prov === 'giftedpay' ? 'GiftedPay' : (prov === 'lipawin' ? 'LipaWin' : (prov === 'pesaflux' ? 'PesaFlux' : 'HashBack')));
    var tx2 = document.createElement('span');
    tx2.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;text-align:center;line-height:1.15;width:100%';
    var main = document.createElement('b'); main.textContent = 'Tap to Get M-PESA Payment Prompt';
    var sub = document.createElement('small'); sub.textContent = 'ENA Coach Ticket'; sub.style.cssText = 'display:block;font:600 10px Arial,sans-serif;opacity:.92;line-height:1.1';
    tx2.appendChild(main); tx2.appendChild(sub);
    btn.appendChild(tx2);
  }
  // Small reusable popup used by the payment steps (sits inside the chat window, centred)
  function hpModal(o) {
    if (!document.getElementById('enc-hpm-style')) {
      var ms = document.createElement('style'); ms.id = 'enc-hpm-style';
      ms.textContent = '@keyframes enc-hpm-in{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}.enc-hpm-card{animation:enc-hpm-in .22s ease-out}@media (prefers-reduced-motion:reduce){.enc-hpm-card{animation:none}}';
      document.head.appendChild(ms);
    }
    var host = document.getElementById('enc-box') || document.body;
    var ov = document.createElement('div'); ov.className = 'enc-hpm';
    ov.style.cssText = 'position:absolute;inset:0;z-index:60;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box';
    var card = document.createElement('div'); card.className = 'enc-hpm-card'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true');
    card.style.cssText = 'width:100%;max-width:330px;max-height:100%;overflow:auto;background:#fff;color:#172033;border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.35);font-family:Arial,sans-serif';
    var hd = document.createElement('div'); hd.style.cssText = 'background:#FF5C00;color:#fff;padding:10px 14px;display:flex;align-items:center;gap:10px';
    var lg = document.createElement('img'); lg.src = LOGO; lg.alt = ''; lg.style.cssText = 'width:30px;height:30px;border-radius:50%;background:#fff;object-fit:contain;flex:none';
    var tt = document.createElement('b'); tt.textContent = o.title || ''; tt.style.cssText = 'flex:1;font:bold 15px Arial,sans-serif';
    hd.appendChild(lg); hd.appendChild(tt);
    var x = null;
    if (o.onClose) { x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', 'Close'); x.style.cssText = 'background:none;border:0;color:#fff;font-size:18px;line-height:1;padding:4px;cursor:pointer'; hd.appendChild(x); }
    var body = document.createElement('div');
    card.appendChild(hd); card.appendChild(body); ov.appendChild(card); host.appendChild(ov);
    var api = { card: card, body: body, close: function () { if (ov.parentNode) ov.parentNode.removeChild(ov); } };
    if (x) x.onclick = function () { api.close(); o.onClose(); };
    return api;
  }
  // ---- Payment card helpers: provider name, ONE shared error slot, and the "Check Your Phone" panel ----
  function provName(prov) { return prov === 'paybuddy' ? 'PAYBUDDY' : (prov === 'giftedpay' ? 'GIFTEDPAY' : (prov === 'lipawin' ? 'LIPAWIN' : (prov === 'pesaflux' ? 'PESAFLUX' : 'HASHBACK'))); }
  function cardOf(el) { while (el && !(el.getAttribute && el.getAttribute('data-hp-card') !== null)) el = el.parentNode; return el || null; }
  // Every payment error (bad number, no connection, failed / cancelled / wrong PIN / timeout, provider rejection) lands here.
  // The card keeps a single slot, so a new error always replaces the previous one.
  function setPayError(card, text, opt) {
    if (!card) return false;
    opt = opt || {};
    var slot = card.querySelector('.enc-hp-err');
    if (!text) { if (slot && slot.parentNode) slot.parentNode.removeChild(slot); return true; }
    if (!slot) {
      slot = document.createElement('div'); slot.className = 'enc-hp-err'; slot.setAttribute('role', 'alert');
      // Errors always sit BELOW the Pay button (same for HashBack, GiftedPay and LipaWin), so the button never jumps when one appears.
      // Anchor = the "Secure payment via ..." note under the button; fallback = right after the Pay button.
      var note = card.querySelector('.enc-hp-note'), payBtn = card.querySelector('button[data-hp-ref]');
      if (note && note.parentNode) note.parentNode.insertBefore(slot, note.nextSibling);
      else if (payBtn && payBtn.parentNode) payBtn.parentNode.insertBefore(slot, payBtn.nextSibling);
      else (card.querySelector('.enc-hp-body') || card).appendChild(slot);
    }
    var info = !!opt.info;
    slot.style.cssText = 'margin:4px 0 0;padding:4px 7px;border-radius:7px;font:10px/1.25 Arial,sans-serif;white-space:pre-line;max-width:100%;box-sizing:border-box;' +
      (info ? 'border:1px solid #bfdbfe;border-left:5px solid #2563eb;background:#eff6ff;color:#1e3a8a' : 'border:1px solid #fdba74;border-left:5px solid #f59e0b;background:#fff7ed;color:#7c2d12');
    slot.textContent = '';
    var t = document.createElement('strong'); t.textContent = opt.title || (info ? 'Payment reminder' : 'Your M-Pesa payment was not completed');
    t.style.cssText = 'display:block;margin-bottom:1px;font:bold 10px Arial,sans-serif';
    slot.appendChild(t);
    slot.appendChild(document.createTextNode(String(text).replace(/\s*Need help\? Chat with us\.\s*$/i, '').trim() + (info ? '' : ' Need help? Chat with us.')));
    return true;
  }
  // The dark "Check Your Phone" panel shown inside the card after the customer taps Pay (same for HashBack, GiftedPay and LipaWin)
  function buildPesafluxWaitPanel(txId, onRetry, onChangeNumber, details) {
    details = details || {};
    if (!document.getElementById('enc-pf-wait-style')) {
      var css = document.createElement('style'); css.id = 'enc-pf-wait-style';
      css.textContent = '@keyframes enc-pf-ring{0%{transform:scale(.78);opacity:.65}100%{transform:scale(1.28);opacity:0}}@keyframes enc-pf-phone{0%,100%{transform:rotate(0)}15%{transform:rotate(-13deg)}30%{transform:rotate(13deg)}45%{transform:rotate(-8deg)}60%{transform:rotate(8deg)}75%{transform:rotate(0)}}@keyframes enc-pf-progress{0%{transform:translateX(-105%)}100%{transform:translateX(330%)}}.enc-pf-ring{animation:enc-pf-ring 1.8s ease-out infinite}.enc-pf-phone{animation:enc-pf-phone 1.1s ease-in-out infinite;transform-origin:50% 50%}.enc-pf-progress{animation:enc-pf-progress 1.8s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.enc-pf-ring,.enc-pf-phone,.enc-pf-progress{animation:none}}';
      document.head.appendChild(css);
    }
    var w=document.createElement('div'); w.className='enc-hp-wait enc-pesaflux-wait'; w.setAttribute('role','status');
    w.style.cssText='margin-top:12px;border:1px solid #b8f2df;border-radius:24px;overflow:hidden;background:linear-gradient(180deg,#effff9 0%,#f8fffc 100%);color:#0c2348;text-align:center;font-family:Arial,sans-serif;box-shadow:0 8px 24px rgba(16,150,92,.10)';
    var head=document.createElement('div'); head.style.cssText='display:flex;align-items:center;gap:11px;padding:8px 12px;background:linear-gradient(110deg,#07834b,#05a84e);color:#fff;text-align:left';
    var logo=document.createElement('img'); logo.src=LOGO; logo.alt='ENA Coach'; logo.style.cssText='width:38px;height:38px;object-fit:contain;border-radius:50%;background:#fff;flex:none';
    var brand=document.createElement('div'); brand.style.cssText='font:800 17px Arial,sans-serif;line-height:1.15';
    var brandName=document.createElement('div'); brandName.textContent='ENA Coach';
    var tagline=document.createElement('div'); tagline.textContent='Safe • Reliable • On Time'; tagline.style.cssText='font:italic 10px Arial,sans-serif;margin-top:2px;opacity:.95';
    brand.appendChild(brandName); brand.appendChild(tagline); head.appendChild(logo); head.appendChild(brand); w.appendChild(head);
    var main=document.createElement('div'); main.style.cssText='padding:10px 12px 10px;background:radial-gradient(ellipse at 50% 8%,#d9fff0 0%,#fff 42%)';
    var ico=document.createElement('div'); ico.style.cssText='position:relative;width:76px;height:76px;margin:0 auto 8px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#e4fff1;border:2px solid #b5f4d5;box-shadow:0 0 0 10px rgba(16,185,129,.06)';
    var ring=document.createElement('span'); ring.className='enc-pf-ring'; ring.style.cssText='position:absolute;inset:6px;border:2px solid #63e6a6;border-radius:50%';
    var phoneIcon=document.createElement('span'); phoneIcon.className='enc-pf-phone'; phoneIcon.textContent=''; phoneIcon.style.cssText='position:relative;width:23px;height:39px;border:4px solid #07994e;border-radius:8px;box-sizing:border-box;background:#dfffee';
    var waves=document.createElement('span'); waves.textContent='))'; waves.style.cssText='position:absolute;left:8px;top:25px;color:#07994e;font:bold 19px Arial,sans-serif;letter-spacing:-5px;transform:rotate(180deg)';
    var waves2=document.createElement('span'); waves2.textContent='))'; waves2.style.cssText='position:absolute;right:8px;top:25px;color:#07994e;font:bold 19px Arial,sans-serif;letter-spacing:-5px';
    ico.appendChild(ring); ico.appendChild(phoneIcon); ico.appendChild(waves); ico.appendChild(waves2); main.appendChild(ico);
    var title=document.createElement('div'); title.textContent='Check your phone'; title.style.cssText='font:800 20px Arial,sans-serif;letter-spacing:-.4px;color:#0b2148'; main.appendChild(title);
    function maskPhone(value){var n=String(value||'').replace(/\\D/g,''); if(n.indexOf('254')===0)n='0'+n.slice(3); if(n.length===10)return n.slice(0,4)+' ••• '+n.slice(-3); return n||'your phone';}
    var msg=document.createElement('div'); msg.style.cssText='margin:6px 0 10px;font:13px/1.4 Arial,sans-serif;color:#10254a';
    msg.appendChild(document.createTextNode('We sent an M-Pesa prompt to ')); var masked=document.createElement('span'); masked.textContent=maskPhone(details.phone); masked.style.cssText='white-space:nowrap;display:inline-block;font-weight:700'; msg.appendChild(masked); msg.appendChild(document.createTextNode('. Enter your PIN to pay KES '+Number(details.amount||0).toLocaleString('en-KE')+' to ENA Coach.')); main.appendChild(msg);
    var track=document.createElement('div'); track.style.cssText='height:6px;border-radius:20px;background:#c9f6e4;overflow:hidden;margin:0 0 7px';
    var bar=document.createElement('div'); bar.className='enc-pf-progress'; bar.style.cssText='height:100%;width:28%;border-radius:20px;background:#08ad50'; track.appendChild(bar); main.appendChild(track);
    var seconds=60; var timer=document.createElement('div'); timer.style.cssText='font:600 14px Arial,sans-serif;color:#078a45;margin:0 0 10px';
    function updateTimer(){timer.textContent='◷  Waiting for M-Pesa... 0:'+String(seconds).padStart(2,'0');}
    updateTimer(); main.appendChild(timer);
    var actions=document.createElement('div'); actions.style.cssText='display:grid;gap:7px;margin:0 0 9px';
    var retry=document.createElement('button'); retry.type='button'; retry.textContent='↻  Send the prompt again'; retry.disabled=true; retry.style.cssText='width:100%;padding:9px 8px;border:1px solid #dbe3f0;border-radius:13px;background:#f7f8fc;color:#10254a;font:700 14px Arial,sans-serif;opacity:.5;cursor:not-allowed';
    retry.onclick=function(){if(!retry.disabled&&onRetry)onRetry();};
    var change=document.createElement('button'); change.type='button'; change.textContent='✎  Use another number'; change.style.cssText='width:100%;padding:13px 9px;border:1px solid #dbe3f0;border-radius:17px;background:#f7f8fc;color:#10254a;font:700 15px Arial,sans-serif';
    change.onclick=function(){if(onChangeNumber)onChangeNumber();}; actions.appendChild(retry); actions.appendChild(change); main.appendChild(actions);
    var tx=document.createElement('div'); tx.style.cssText='padding:7px 9px;border:1px solid #b8f2df;border-radius:14px;background:#effcf6;text-align:left';
    var txLabel=document.createElement('div'); txLabel.textContent='Transaction ID'; txLabel.style.cssText='font:700 11px Arial,sans-serif;color:#64748b';
    var txValue=document.createElement('div'); txValue.textContent=String(txId||''); txValue.style.cssText='margin-top:2px;font:700 12px "Courier New",monospace;color:#07994e;word-break:break-all';
    tx.appendChild(txLabel); tx.appendChild(txValue); main.appendChild(tx);
    w.appendChild(main);
    var countdown=setInterval(function(){seconds=Math.max(0,seconds-1);updateTimer();if(seconds===0){clearInterval(countdown);retry.disabled=false;retry.style.opacity='1';retry.style.cursor='pointer';}},1000);
    w.setTxId=function(id){if(id)txValue.textContent=String(id);};
    w.destroy=function(){clearInterval(countdown);};
    return w;
  }
  function buildWaitPanel(prov, txId, onRetry, onChangeNumber) {
    if (prov === 'pesaflux') return buildPesafluxWaitPanel(txId, onRetry, onChangeNumber, arguments[4]);
    if (!document.getElementById('enc-wait-style')) {
      var st = document.createElement('style'); st.id = 'enc-wait-style';
      st.textContent = '@keyframes enc-wait-spin{to{transform:rotate(360deg)}}@keyframes enc-wait-ring{0%{transform:scale(.92);opacity:.55}100%{transform:scale(1.25);opacity:0}}@keyframes enc-wait-phone{0%,100%{transform:rotate(0)}15%{transform:rotate(-12deg)}30%{transform:rotate(12deg)}45%{transform:rotate(-8deg)}60%{transform:rotate(8deg)}75%{transform:rotate(0)}}' +
        '.enc-wait-spin{animation:enc-wait-spin .9s linear infinite}.enc-wait-ring{animation:enc-wait-ring 2s ease-out infinite}.enc-wait-phone{animation:enc-wait-phone 1.1s ease-in-out infinite;transform-origin:50% 50%}' +
        '@media (prefers-reduced-motion:reduce){.enc-wait-spin,.enc-wait-ring,.enc-wait-phone{animation:none}}';
      document.head.appendChild(st);
    }
    var w = document.createElement('div'); w.className = 'enc-hp-wait'; w.setAttribute('role', 'status');
    w.style.cssText = 'margin-top:12px;border:1px solid rgba(129,140,248,.25);border-radius:18px;overflow:hidden;background:linear-gradient(160deg,#1b1b3a 0%,#12122a 60%,#0d0d1f 100%);color:#fff;text-align:center;font-family:Arial,sans-serif';
    var top = document.createElement('div'); top.style.cssText = 'padding:14px 14px 10px';
    var ico = document.createElement('div'); ico.style.cssText = 'position:relative;width:60px;height:60px;margin:0 auto 8px';
    var ring = document.createElement('span'); ring.className = 'enc-wait-ring'; ring.style.cssText = 'position:absolute;inset:0;border-radius:50%;border:2px solid #b45309';
    var circ = document.createElement('span'); circ.style.cssText = 'position:absolute;inset:6px;border-radius:50%;border:2.5px solid #9a4a1f;display:flex;align-items:center;justify-content:center';
    var ph = document.createElement('span'); ph.className = 'enc-wait-phone'; ph.style.cssText = 'display:block;width:12px;height:20px;border:2px solid #a5b4fc;border-radius:3px;position:relative';
    var dot = document.createElement('span'); dot.style.cssText = 'position:absolute;left:50%;bottom:2px;width:4px;height:1.5px;margin-left:-2px;background:#a5b4fc;border-radius:1px';
    ph.appendChild(dot); circ.appendChild(ph); ico.appendChild(ring); ico.appendChild(circ); top.appendChild(ico);
    var h = document.createElement('div'); h.textContent = 'Check Your Phone'; h.style.cssText = 'font:800 19px Arial,sans-serif;letter-spacing:-.2px'; top.appendChild(h);
    var p = document.createElement('div'); p.textContent = 'An M-Pesa STK push has been sent. Enter your PIN to complete the payment.'; p.style.cssText = 'margin:7px 4px 0;font:13px/1.5 Arial,sans-serif;color:#9ca3af'; top.appendChild(p);
    var pill = document.createElement('div'); pill.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:9px;margin-top:12px;padding:10px 12px;border:1px solid rgba(180,83,9,.55);border-radius:10px;background:rgba(120,53,15,.28);color:#fb923c;font:600 13px Arial,sans-serif';
    var sp = document.createElement('span'); sp.className = 'enc-wait-spin'; sp.style.cssText = 'display:inline-block;width:14px;height:14px;flex:none;border:2.5px solid rgba(251,146,60,.28);border-top-color:#fb923c;border-radius:50%';
    var pt = document.createElement('span'); pt.textContent = 'Waiting for M-Pesa... 1:00'; pill.appendChild(sp); pill.appendChild(pt); top.appendChild(pill);
    var seconds = 60;
    var countdown = setInterval(function () {
      seconds = Math.max(0, seconds - 1);
      pt.textContent = seconds > 0 ? 'Waiting for M-Pesa... 0:' + String(seconds).padStart(2, '0') : 'Still waiting for M-Pesa confirmation';
      if (seconds === 0) { clearInterval(countdown); retryBtn.disabled = false; retryBtn.style.opacity = '1'; retryBtn.style.cursor = 'pointer'; }
    }, 1000);
    var actions = document.createElement('div'); actions.style.cssText = 'display:grid;gap:9px;padding:0 14px 14px';
    var retryBtn = document.createElement('button'); retryBtn.type = 'button'; retryBtn.textContent = '↻  Send the prompt again'; retryBtn.disabled = true; retryBtn.style.cssText = 'width:100%;padding:11px;border:1px solid rgba(255,255,255,.18);border-radius:10px;background:rgba(255,255,255,.08);color:#fff;font:600 13px Arial,sans-serif;opacity:.45;cursor:not-allowed';
    retryBtn.onclick = function () { if (!retryBtn.disabled && onRetry) onRetry(); };
    var changeBtn = document.createElement('button'); changeBtn.type = 'button'; changeBtn.textContent = '✎  Use another number'; changeBtn.style.cssText = 'width:100%;padding:11px;border:1px solid rgba(255,255,255,.12);border-radius:10px;background:transparent;color:#d1d5db;font:600 13px Arial,sans-serif;cursor:pointer';
    changeBtn.onclick = function () { if (onChangeNumber) onChangeNumber(); };
    actions.appendChild(retryBtn); actions.appendChild(changeBtn); w.appendChild(actions);
    var tx = document.createElement('div'); tx.className = 'enc-wait-tx'; tx.style.cssText = 'display:' + (txId ? 'block' : 'none') + ';margin-top:10px;padding:10px 12px;border:1px solid rgba(255,255,255,.08);border-radius:10px;background:rgba(255,255,255,.04);text-align:left';
    var tl = document.createElement('div'); tl.textContent = 'TRANSACTION ID'; tl.style.cssText = 'font:600 10px Arial,sans-serif;letter-spacing:1px;color:#6b7280';
    var tv = document.createElement('div'); tv.className = 'enc-wait-txv'; tv.textContent = String(txId || ''); tv.style.cssText = 'margin-top:4px;font:600 13px "Courier New",monospace;color:#a5b4fc;word-break:break-all';
    tx.appendChild(tl); tx.appendChild(tv); top.appendChild(tx); w.appendChild(top);
    var ft = document.createElement('div'); ft.textContent = '\uD83D\uDD12 Secured by ' + provName(prov) + ' \u2022 M-Pesa'; ft.style.cssText = 'padding:11px 10px;border-top:1px solid rgba(255,255,255,.07);font:12px Arial,sans-serif;color:#6b7280';
    w.appendChild(ft);
    w.setTxId = function (id) { if (!id) return; tv.textContent = String(id); tx.style.display = 'block'; };
    w.destroy = function () { clearInterval(countdown); };
    return w;
  }
  // The panel replaces the Pay button and number field while a prompt is pending; hide() brings them back.
  function waitShow(card, txId) {
    if (!card || !card.encWait) return; card.encWait.show(txId);
  }
  function waitHide(card) {
    if (!card || !card.encWait) return; card.encWait.hide();
  }
  function hideAllWait() { Array.prototype.forEach.call(msgs.querySelectorAll('[data-hp-card]'), waitHide); }
  function hashpayCard(m) {
    var d = document.createElement('div'); d.className = 'enc-m enc-a';
    d.setAttribute('data-hp-card', String(m.ref || '')); d.setAttribute('data-hp-paid', m.hpState === 'paid' ? '1' : '0');
    d.style.cssText = 'flex:none;width:340px;max-width:96%;padding:0;border:2px solid #16803c;border-radius:16px;overflow:hidden;background:#fff;color:#172033;box-shadow:0 4px 14px rgba(8,124,69,.10)';
    var head = document.createElement('div'); head.textContent = '▣  Booking Payment Method · ENA COACH';
    head.style.cssText = 'background:#087c45;color:#fff;padding:11px 15px;font:bold 17px Arial,sans-serif;letter-spacing:.1px'; d.appendChild(head);
    var method = document.createElement('div'); method.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 13px;border-bottom:1px solid #dcfce7;background:#fff';
    var methodText = document.createElement('div'); methodText.style.cssText = 'font:700 12px/1.4 Arial,sans-serif;color:#1f2937;flex:1;min-width:0;white-space:normal';
    var bookingRef = document.createElement('div'); bookingRef.textContent = 'BOOKING REF: ' + String(m.ref || ''); bookingRef.style.cssText = 'font:700 11px/1.35 Arial,sans-serif;color:#64748b;margin-bottom:3px;overflow-wrap:anywhere';
    var bookingRoute = document.createElement('div'); bookingRoute.textContent = String(m.trip || ''); bookingRoute.style.cssText = 'font:700 13px/1.35 Arial,sans-serif;color:#1f2937;overflow-wrap:anywhere';
    methodText.appendChild(bookingRef); if (m.trip) methodText.appendChild(bookingRoute);
    var mpesa = document.createElement('img'); mpesa.alt = 'M-PESA'; mpesa.src = 'data:image/jpeg;base64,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'; mpesa.style.cssText = 'display:block;width:82px;height:42px;object-fit:contain;flex:none;border-left:1px solid #e5e7eb;padding-left:8px;box-sizing:content-box';
    method.appendChild(methodText); method.appendChild(mpesa); d.appendChild(method);
    var body = document.createElement('div'); body.className = 'enc-hp-body'; body.style.cssText = 'padding:11px 13px;background:#eaf8ef';
    if (m.backup) {
      var bn = document.createElement('div');
      bn.textContent = 'We are experiencing a temporary delay on our main payment channel. Please use this secure alternative to complete your booking.';
      bn.style.cssText = 'background:#fff7ed;border:1px solid #fdba74;color:#9a3412;border-radius:8px;padding:8px 10px;margin-bottom:10px;font:12px/1.45 Arial,sans-serif';
      body.appendChild(bn);
    }
    var amountWrap = document.createElement('div'); amountWrap.style.cssText = 'margin:0 -13px 9px;padding:8px 13px 7px;text-align:center;border-bottom:1px dashed #9ac9aa';
    var amount = document.createElement('div'); amount.textContent = 'KES ' + fmt(m.amount);
    amount.style.cssText = 'font:800 25px Arial,sans-serif;color:#14532d;line-height:1.2'; amountWrap.appendChild(amount); body.appendChild(amountWrap);
    var instructions = document.createElement('div'); instructions.style.cssText = 'display:grid;gap:6px;margin:0 0 10px';
    [
      'Enter your M-PESA number below and tap Pay.',
      'When the prompt appears, enter your M-PESA PIN.',
      'Your ticket will be sent by SMS after payment.'
    ].forEach(function (copy, i) {
      var item = document.createElement('div'); item.style.cssText = 'display:flex;align-items:flex-start;gap:8px;color:#334155;font:500 13px/1.35 Arial,sans-serif';
      var num = document.createElement('span'); num.textContent = String(i + 1); num.style.cssText = 'display:flex;align-items:center;justify-content:center;flex:none;width:23px;height:23px;border-radius:50%;background:#16803c;color:#fff;font:bold 12px Arial,sans-serif';
      var words = document.createElement('span'); words.textContent = copy; words.style.cssText = 'flex:1;padding-top:2px';
      item.appendChild(num); item.appendChild(words); instructions.appendChild(item);
    });
    body.appendChild(instructions);
    var label = document.createElement('label'); label.textContent = 'M-PESA phone number';
    label.style.cssText = 'display:block;font:700 13px Arial,sans-serif;margin-bottom:5px;color:#1f2937'; body.appendChild(label);
    var input = document.createElement('input'); input.type = 'tel'; input.inputMode = 'tel'; input.autocomplete = 'tel';
    input.placeholder = 'Enter M-Pesa number you will pay with, e.g. 0712345678'; input.value = m.phone ? String(m.phone) : '';
    // Hide the mobile keyboard once a complete valid 10-digit Kenyan mobile number is entered.
    input.addEventListener('input', function () {
      var digits = input.value.replace(/[^0-9]/g, '');
      if (/^0[17][0-9]{8}$/.test(digits)) input.blur();
    });
    input.style.cssText = 'box-sizing:border-box;width:100%;padding:11px 12px;border:2px solid #16803c;border-radius:10px;font:16px Arial,sans-serif;color:#111;background:#fff'; body.appendChild(input);
    var prov = m.provider === 'paybuddy' ? 'paybuddy' : (m.provider === 'giftedpay' ? 'giftedpay' : (m.provider === 'lipawin' ? 'lipawin' : (m.provider === 'pesaflux' ? 'pesaflux' : 'hashback')));
    var pay = document.createElement('button'); pay.type = 'button'; hpLabel(pay, fmt(m.amount), prov);
    pay.style.cssText = 'width:100%;margin-top:7px;padding:8px 9px;border:0;border-radius:10px;background:#087c45;color:#fff;font:bold 13px Arial,sans-serif;display:flex;align-items:center;justify-content:center;gap:6px;box-shadow:0 2px 6px rgba(8,124,69,.14)';
    if (!document.getElementById('enc-hp-style')) {
      var st = document.createElement('style'); st.id = 'enc-hp-style';
      st.textContent = '@keyframes enc-hp-pulse{0%{box-shadow:0 0 0 0 rgba(8,124,69,.65);transform:scale(1)}70%{box-shadow:0 0 0 14px rgba(8,124,69,0);transform:scale(1.04)}100%{box-shadow:0 0 0 0 rgba(8,124,69,0);transform:scale(1)}}.enc-hp-go{animation:enc-hp-pulse 1.3s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.enc-hp-go{animation:none}}';
      document.head.appendChild(st);
    }
    pay.setAttribute('data-hp-ref', String(m.ref || '')); pay.setAttribute('data-hp-amt', fmt(m.amount)); pay.setAttribute('data-hp-prov', prov);
    pay.onclick = function () {
      if (pay.disabled) return;
      var phone = input.value.trim();
      if (!/^((0[17][0-9]{8})|(254[17][0-9]{8})|(\+254[17][0-9]{8}))$/.test(phone.replace(/[\s-]/g, ''))) {
        setPayError(d, 'Enter a valid M-Pesa number, for example 0712345678.', { title: 'Check your M-Pesa number' }); input.focus(); return;
      }
      if (!socket || !socket.connected) return setPayError(d, 'Not connected. Please check your internet and try again.', { title: 'Connection problem' });
      sendRequest(phone);
    };
    // One tap: Pay sends the M-Pesa prompt straight away; the "Check your phone" popup opens when the request is accepted
    function sendRequest(phone) {
      if (!socket || !socket.connected) { setPayError(d, 'Not connected. Please check your internet and try again.', { title: 'Connection problem' }); return; }
      setPayError(d, '');
      pay.disabled = true; pay.classList.remove('enc-hp-go'); pay.textContent = prov === 'paybuddy' ? 'Sending request…' : 'Requesting M-Pesa prompt…'; pay.style.opacity = '.7';
      pay.setAttribute('data-hp-phone', phone.replace(/[\s-]/g, '')); socket.emit('hashpay:request', { ref: String(m.ref || ''), phone: phone }); tone('out');
    }
    body.appendChild(pay);
    if (m.hpState !== 'paid' && m.hpState !== 'pending') pay.classList.add('enc-hp-go');
    if (m.hpState === 'paid') { pay.disabled = true; pay.textContent = '✅ Payment confirmed'; pay.style.opacity = '.7'; input.disabled = true; }
    else if (m.hpState === 'pending') { pay.disabled = true; pay.textContent = prov === 'paybuddy' ? 'Request received. Keep your phone nearby' : 'M-Pesa prompt requested. Check your phone'; pay.style.opacity = '.7'; }
    // "Check Your Phone" panel: replaces the Pay button + number field while the M-Pesa prompt is pending
    var waitEl = null;
    d.encWait = {
      show: function (txId) {
        setPayError(d, '');
        clearTimeout(d._wt); d._wt = setTimeout(function () {
          if (!waitEl) return; d.encWait.hide();
          setPayError(d, 'Prompt not completed. Check your phone or tap Pay to try again.', { title: 'Payment pending' });
        }, 150000);
        if (!waitEl) { waitEl = buildWaitPanel(prov, txId, function () { d.encWait.hide(); sendRequest(input.value.trim()); }, function () { d.encWait.hide(); input.focus(); }, { phone: input.value.trim(), amount: m.amount }); pay.parentNode.insertBefore(waitEl, pay.nextSibling); }
        else waitEl.setTxId(txId);
        pay.style.display = 'none'; label.style.display = 'none'; input.style.display = 'none';
        // Bring the whole "Check Your Phone" panel into view so the customer never has to scroll down to read it
        [60, 400].forEach(function (ms) { setTimeout(function () {
          if (!waitEl || !d.isConnected) return;
          try { d.scrollIntoView({ block: 'end', behavior: ms < 100 ? 'auto' : 'smooth' }); } catch (e) { msgs.scrollTop = msgs.scrollHeight; }
        }, ms); });
      },
      hide: function () {
        clearTimeout(d._wt);
        if (waitEl && waitEl.destroy) waitEl.destroy();
        if (waitEl && waitEl.parentNode) waitEl.parentNode.removeChild(waitEl); waitEl = null;
        if (m.hpState === 'paid') return;
        pay.style.display = ''; label.style.display = 'block'; input.style.display = '';
        if (prov !== 'paybuddy') { hpLabel(pay, fmt(m.amount), prov); pay.disabled = false; pay.style.opacity = '1'; pay.classList.add('enc-hp-go'); }
      }
    };
    if (m.hpState === 'pending' && prov !== 'paybuddy') d.encWait.show(m.transactionId);
    var note = document.createElement('div');
    note.textContent = '🔒 Secure payment via ' + (prov === 'paybuddy' ? 'PayBuddy' : (prov === 'giftedpay' ? 'GiftedPay' : (prov === 'lipawin' ? 'LipaWin' : (prov === 'pesaflux' ? 'PesaFlux' : 'HashBack')))) + ' · Ticket sent by SMS after payment';
    note.className = 'enc-hp-note';
    note.style.cssText = 'margin-top:8px;padding:6px 5px;font:11px/1.35 Arial,sans-serif;color:#52616b;text-align:center;border-top:1px solid #cce6d4'; body.appendChild(note);
    d.appendChild(body);
    // Saved error (card rebuilt after a failed GiftedPay / LipaWin / HashBack payment): added only now that the Pay button and note are in the card, so it lands BELOW the button
    if (m.paymentError && m.hpState !== 'paid' && m.hpState !== 'pending') setPayError(d, m.paymentError, m.paymentTitle ? { title: m.paymentTitle } : null);
    return d;
  }

  var store = {};
  // pc-poster
  function fmt(n) { var v = Number(String(n).replace(/[^0-9.]/g, '')); return v ? v.toLocaleString('en-US') : String(n); }
  // animated phone: shows the customer how to pay with Lipa na M-PESA > Paybill (business no, account no, amount)
  function payPhoneDemo(p) {
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var kind = String(p.accountLabel || 'Paybill');
    var steps = [
      { top: 'M-PESA', rows: ['Send Money', 'Withdraw Cash', 'Buy Airtime', 'Lipa na M-PESA'], hi: 3, cap: 'Select <b>Lipa na M-PESA</b>' },
      { top: 'Lipa na M-PESA', rows: ['Buy Goods', kind, 'Pochi la Biashara'], hi: 1, cap: 'Select <b>' + esc(kind) + '</b>' },
      { top: kind, label: 'Enter business no.', val: String(p.number || ''), cap: 'Enter ' + esc(kind.toLowerCase()) + ' number <b>' + esc(p.number || '') + '</b>' }
    ];
    if (p.account) steps.push({ top: kind, label: 'Enter account no.', val: String(p.account), cap: 'Enter account number <b>' + esc(p.account) + '</b>' });
    if (p.amount) steps.push({ top: kind, label: 'Enter amount', val: fmt(p.amount), cap: 'Enter amount <b>KES ' + esc(fmt(p.amount)) + '</b>' });
    steps.push({ top: 'M-PESA', label: 'Enter M-PESA PIN', val: '\u2022\u2022\u2022\u2022', cap: 'Enter your PIN, then <b>OK</b>' });
    var N = steps.length, W = 100 / N, SEC = 2.8, T = N * SEC;
    var f = function (x) { return Math.round(x * 100) / 100; };
    if (!document.getElementById('enc-pd-style-' + N)) {
      var st = document.createElement('style'); st.id = 'enc-pd-style-' + N;
      st.textContent =
        '@keyframes encPdS' + N + '{0%{opacity:0}1.5%{opacity:1}' + f(W - 1.5) + '%{opacity:1}' + f(W) + '%{opacity:0}100%{opacity:0}}' +
        '@keyframes encPdT' + N + '{0%,' + f(W * .08) + '%{max-width:0}' + f(W * .62) + '%,100%{max-width:var(--w)}}' +
        '@keyframes encPdH' + N + '{0%,' + f(W * .3) + '%{background:#f3f4f6;color:#111}' + f(W * .4) + '%,100%{background:#2f9e44;color:#fff}}' +
        '@keyframes encPdBlink{50%{border-color:transparent}}' +
        '.enc-pd-s{position:absolute;left:0;right:0;top:0;bottom:0;opacity:0;animation-name:encPdS' + N + ';animation-duration:' + T + 's;animation-iteration-count:infinite;animation-timing-function:linear}' +
        '.enc-pd-c{position:absolute;left:0;right:0;top:0;opacity:0;animation-name:encPdS' + N + ';animation-duration:' + T + 's;animation-iteration-count:infinite;animation-timing-function:linear}' +
        '.enc-pd-t{display:inline-block;overflow:hidden;white-space:nowrap;vertical-align:bottom;max-width:0;border-right:1.5px solid #111;animation-name:encPdT' + N + ',encPdBlink;animation-duration:' + T + 's,.8s;animation-iteration-count:infinite}' +
        '.enc-pd-hi{animation-name:encPdH' + N + ';animation-duration:' + T + 's;animation-iteration-count:infinite;animation-timing-function:linear}' +
        '@media (prefers-reduced-motion:reduce){.enc-pd-s,.enc-pd-c,.enc-pd-t,.enc-pd-hi{animation:none!important}.enc-pd-s,.enc-pd-c{opacity:0}.enc-pd-key{opacity:1!important}.enc-pd-t{max-width:none!important;border-right:0}}';
      document.head.appendChild(st);
    }
    var screens = '', caps = '';
    steps.forEach(function (s, i) {
      var dl = 'animation-delay:' + f(i * SEC) + 's;';
      var keyCls = (i === (p.account ? 3 : 2)) ? ' enc-pd-key' : '';
      var inner = '<div style="background:#2f9e44;color:#fff;font:bold 10px Arial,sans-serif;padding:6px;text-align:center">' + esc(s.top) + '</div>';
      if (s.rows) {
        s.rows.forEach(function (r, j) {
          var hi = j === s.hi;
          inner += '<div class="' + (hi ? 'enc-pd-hi' : '') + '" style="margin:5px 6px;padding:6px 6px;border-radius:6px;background:#f3f4f6;color:#111;font:600 10px Arial,sans-serif;text-align:left;' + (hi ? dl : '') + '">' + esc(r) + '</div>';
        });
      } else {
        var n = s.val.length;
        inner += '<div style="margin:14px 8px 6px;font:600 10px Arial,sans-serif;color:#374151;text-align:left">' + esc(s.label) + '</div>' +
          '<div style="margin:0 8px;border-bottom:2px solid #2f9e44;padding:3px 0;text-align:left;min-height:17px"><span class="enc-pd-t" style="--w:' + n + 'ch;font:bold 12px \'Courier New\',monospace;color:#111;' + dl + 'animation-timing-function:steps(' + n + ',end),step-end">' + esc(s.val) + '</span></div>' +
          '<div style="margin:14px 8px 0;background:#2f9e44;color:#fff;border-radius:14px;padding:5px;font:bold 10px Arial,sans-serif;text-align:center">OK</div>';
      }
      screens += '<div class="enc-pd-s' + keyCls + '" style="' + dl + '">' + inner + '</div>';
      caps += '<div class="enc-pd-c' + keyCls + '" style="font:600 12px/1.35 Arial,sans-serif;color:#14532d;' + dl + '"><span style="color:#e5252a;font-weight:800">Step ' + (i + 1) + '</span> &middot; ' + s.cap + '</div>';
    });
    var w = document.createElement('div');
    w.style.cssText = 'margin:6px 12px 8px;padding:10px 8px 10px;background:#f1f8f3;border:1px solid #bfe3c8;border-radius:12px;text-align:center';
    w.innerHTML = '<div style="font:bold 11px Arial,sans-serif;color:#166534;letter-spacing:.5px;margin-bottom:8px">HOW TO PAY ON YOUR PHONE</div>' +
      '<div style="width:128px;height:196px;margin:0 auto;background:#111827;border-radius:22px;padding:8px 6px;box-sizing:border-box;box-shadow:0 4px 10px rgba(0,0,0,.25)">' +
      '<div style="width:34px;height:4px;background:#374151;border-radius:2px;margin:0 auto 5px"></div>' +
      '<div style="position:relative;height:168px;background:#fff;border-radius:12px;overflow:hidden">' + screens + '</div></div>' +
      '<div style="position:relative;height:36px;margin-top:9px">' + caps + '</div>';
    return w;
  }
  function payment(p) {
    var d = document.createElement('div'); d.className = 'enc-m enc-a';
    d.style.cssText = 'flex:none;width:300px;max-width:92%;padding:0;border:2px solid #2f9e44;border-radius:14px;overflow:hidden;background:#fff';
    // professional copy control that sits inside the value box
    function copyBtn(value, aria) {
      var ic = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>';
      var ok = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', aria);
      var idle = function () { b.innerHTML = ic + '<span>Copy</span>'; b.style.background = '#ecfdf3'; b.style.color = '#166534'; b.style.borderColor = '#86d6a0'; };
      b.style.cssText = 'flex:none;display:inline-flex;align-items:center;gap:5px;border:1px solid #86d6a0;border-radius:7px;padding:7px 10px;font:700 12px Arial,sans-serif;letter-spacing:0;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .15s,color .15s';
      idle();
      b.onclick = function (e) {
        if (e) e.stopPropagation();
        var done = function () {
          b.innerHTML = ok + '<span>Copied</span>'; b.style.background = '#2f9e44'; b.style.color = '#fff'; b.style.borderColor = '#2f9e44';
          clearTimeout(b._t); b._t = setTimeout(idle, 1800);
        };
        var fb = function () {
          var ta = document.createElement('textarea'); ta.value = value; ta.style.cssText = 'position:fixed;opacity:0;left:0;top:0';
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); done(); } catch (er) {}
          document.body.removeChild(ta);
        };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(value).then(done).catch(fb); else fb();
      };
      return b;
    }
    function row(label, val, size, fill, copyAria) {
      var r = document.createElement('div'); r.style.cssText = 'padding:8px 12px 0;text-align:center';
      var l = document.createElement('div'); l.textContent = label; l.style.cssText = 'color:#e5252a;font:bold 12px Arial,sans-serif;letter-spacing:.5px';
      var v = document.createElement('div'); var vt = document.createElement('span'); vt.textContent = val; v.appendChild(vt);
      v.style.cssText = 'margin:4px 0 6px;border:2px solid #2f9e44;border-radius:8px;padding:8px 6px;font:bold ' + size + 'px Arial,sans-serif;letter-spacing:1px;word-break:break-all;' + (fill ? 'background:#2f9e44;color:#fff' : 'background:#fff;color:#111');
      if (copyAria) {
        v.style.display = 'flex'; v.style.alignItems = 'center'; v.style.gap = '8px'; v.style.padding = '6px 6px 6px 10px';
        var fs = Math.max(14, Math.min(size, Math.floor((142 - 0.5 * val.length) / (0.6 * val.length))));
        vt.style.cssText = 'flex:1;min-width:0;text-align:center;white-space:nowrap;font-size:' + fs + 'px;letter-spacing:' + (fs < size ? '.5px' : '1px');
        v.appendChild(copyBtn(val, copyAria));
      }
      r.appendChild(l); r.appendChild(v); return r;
    }
    var h = document.createElement('div'); h.style.cssText = 'background:#2f9e44;color:#fff;padding:10px 12px;display:flex;align-items:center;gap:10px';
    var lg = document.createElement('img'); lg.src = LOGO; lg.style.cssText = 'width:38px;height:38px;border-radius:50%;background:#fff;object-fit:contain';
    var t = document.createElement('div'); t.innerHTML = '<b style="font:bold 17px Arial,sans-serif">ENA COACH</b><br><span style="font:11px Arial,sans-serif;color:#d7f5dd">OFFICIAL PAYMENT DETAILS</span>';
    h.appendChild(lg); h.appendChild(t); d.appendChild(h);

    // Show the payment instructions and animated phone first; keep the Paybill details below.
    var how = document.createElement('div');
    how.textContent = 'HOW TO PAY';
    how.style.cssText = 'margin:12px 12px 6px;color:#166534;font:bold 14px Arial,sans-serif;letter-spacing:.6px;text-align:center';
    d.appendChild(how);
    d.appendChild(payPhoneDemo(p));

    var details = document.createElement('div');
    details.textContent = 'PAYBILL DETAILS';
    details.style.cssText = 'margin:14px 12px 6px;padding-top:12px;border-top:1px solid #dcfce7;color:#166534;font:bold 14px Arial,sans-serif;letter-spacing:.6px;text-align:center';
    d.appendChild(details);
    d.appendChild(row(String(p.accountLabel || 'Paybill').toUpperCase() + ' NUMBER', String(p.number || ''), 26, false, 'Copy ' + String(p.accountLabel || 'Paybill').toLowerCase() + ' number'));
    if (p.account) d.appendChild(row('ACCOUNT NUMBER', String(p.account), 22, false, 'Copy account number'));
    if (p.showAccountName !== false) d.appendChild(row('ACCOUNT NAME', String(p.name || 'ENA COACH'), 20));
    if (p.amount) d.appendChild(row('AMOUNT TO PAY', 'KES ' + fmt(p.amount), 24, true));
    // an account number that is not plain digits (e.g. enacoach, or 394694#58727) must be typed exactly as shown
    var acct = p.account ? String(p.account) : '';
    if (acct && !/^[0-9\s]+$/.test(acct)) {
      var aw = document.createElement('div');
      aw.textContent = 'Important: use account number ' + acct + ' exactly as shown.';
      aw.style.cssText = 'margin:0 12px 6px;padding:8px 8px;border-radius:8px;background:#fff7ed;border:1px solid #fdba74;color:#9a3412;text-align:center;font:700 13px/1.4 Arial,sans-serif';
      d.appendChild(aw);
    }
    if (p.showPaymentNotice !== false) {
      var n = document.createElement('div');
      n.style.cssText = 'margin:4px 12px 12px;padding:15px 14px;border:1px solid #86d6a0;border-left:5px solid #16803c;border-radius:10px;background:#effaf2;color:#244b35;text-align:left;box-sizing:border-box;font:600 14px/1.65 Arial,sans-serif;white-space:pre-line;overflow-wrap:anywhere';
      n.appendChild(document.createTextNode('After payment, you will receive an M-Pesa confirmation message from '));
      var brand = document.createElement('strong');
      brand.textContent = 'ENACOACH';
      brand.style.cssText = 'color:#126332;font-weight:800;letter-spacing:.5px';
      n.appendChild(brand);
      n.appendChild(document.createTextNode('. Your ticket will be sent to the M-Pesa number you used to pay and will also appear here in this chat.\n\nPlease keep your ticket safe and present it to our staff when boarding.\n\nKindly arrive at your boarding point at least 30 minutes before departure.'));
      d.appendChild(n);
    }
    var pw = document.createElement('div'); pw.style.cssText = 'padding:0 12px 12px';
    var hint = document.createElement('div');
    hint.textContent = 'After you pay, share your M-Pesa confirmation message here in this chat so we can verify your payment and issue your ticket.';
    hint.style.cssText = 'margin:0 0 8px;font:600 12px/1.5 Arial,sans-serif;color:#244b35;text-align:center';
    var pbtn = document.createElement('button'); pbtn.type = 'button'; pbtn.className = 'enc-paid-btn'; pbtn.setAttribute('data-ref', String(p.ref || ''));
    pbtn.style.cssText = 'width:100%;border:0;border-radius:14px;padding:12px 14px;color:#fff;font:bold 14px/1.3 system-ui,sans-serif';
    setPaidBtn(pbtn, SHARE_LABEL, true);
    // it no longer tells staff "I have paid": it only takes the customer to the message box to paste the M-Pesa confirmation
    pbtn.onclick = function () {
      if (pbtn.disabled) return;
      var ta = $('enc-t'); if (ta) { try { ta.focus(); } catch (e) {} }
      toast('Paste your M-Pesa confirmation message below, then tap Send.');
    };
    pw.appendChild(hint); pw.appendChild(pbtn); d.appendChild(pw);

    return d;
  }

  // small time + delivery ticks under a bubble, and the ENA logo circle beside our replies
  function clock(t) { try { return new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function logoDot() {
    var s = document.createElement('span'); s.className = 'enc-lg';
    var im = new Image();
    im.onerror = function () { s.removeChild(im); s.textContent = 'E'; s.style.background = '#ff5c00'; };
    im.src = LOGO; im.alt = ''; s.appendChild(im);
    return s;
  }
  function decorate(d, m) {
    if (m.t) {
      var mt = document.createElement('span'); mt.className = 'enc-mt';
      mt.appendChild(document.createTextNode(clock(m.t)));
      if (m.from === 'client') {
        var tk = document.createElement('span');
        var readAt = m.seenAt || 0;
        tk.className = 'enc-tk' + (m.seen ? ' seen' : '');
        tk.textContent = m.seen ? '✓✓' : '✓';
        mt.appendChild(tk);
        var receipt = document.createElement('span');
        receipt.className = 'enc-receipt';
        receipt.textContent = m.seen && readAt ? 'Seen ' + clock(readAt) : 'Sent';
        mt.appendChild(receipt);
      }
      d.appendChild(mt);
    }
    if (m.from === 'agent') { d.classList.add('enc-ag'); d.appendChild(logoDot()); }
  }

  function build(m) {
    var d;
    if (m.type === 'booking' && m.booking) d = bookingCard(m.booking);
    else if (m.type === 'hashpay') d = hashpayCard(m);
    else if (m.type === 'payment') d = payment(m.payment);
    else if (m.type === 'ticket') d = ticket(m.ticket, m.t);
    else if (m.type === 'status') {
      d = document.createElement('div'); d.className = 'enc-m enc-a';
      var stxt = String(m.text || 'Payment update');
      if (m.statusKind === 'paybuddy_pending') {
        d.style.cssText = 'width:300px;max-width:94%;padding:0;overflow:hidden;border:1px solid #9bd5b2;border-radius:16px;background:#fff;color:#123b2b;box-shadow:0 5px 18px rgba(0,0,0,.08)';
        if (!document.getElementById('enc-pb-cinema-css')) {
          var pcs = document.createElement('style'); pcs.id = 'enc-pb-cinema-css';
          pcs.textContent = '@keyframes encPbPhone{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}@keyframes encPbNotice{0%{opacity:0;transform:translateY(-12px)}18%,82%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-8px)}}@keyframes encPbRing{0%{box-shadow:0 0 0 0 rgba(24,135,75,.35)}70%{box-shadow:0 0 0 12px rgba(24,135,75,0)}100%{box-shadow:0 0 0 0 rgba(24,135,75,0)}}@media(prefers-reduced-motion:reduce){.enc-pb-phone,.enc-pb-notice,.enc-pb-ring{animation:none!important}}';
          document.head.appendChild(pcs);
        }
        var top = document.createElement('div'); top.style.cssText = 'background:#087c45;color:#fff;padding:12px 14px';
        var brand = document.createElement('div'); brand.textContent = 'ENA COACH  ×  PAYBUDDY'; brand.style.cssText = 'font:800 14px Arial,sans-serif;letter-spacing:.45px';
        var sub = document.createElement('div'); sub.textContent = 'SECURE M-PESA PAYMENT'; sub.style.cssText = 'margin-top:3px;font:600 10px Arial,sans-serif;color:#d7f5df;letter-spacing:1px';
        top.appendChild(brand); top.appendChild(sub); d.appendChild(top);
        var content = document.createElement('div'); content.style.cssText = 'padding:13px 14px;text-align:center';
        var headline = document.createElement('div'); headline.textContent = 'Your payment request has been received'; headline.style.cssText = 'font:800 15px Arial,sans-serif;color:#14532d;line-height:1.3';
        var intro = document.createElement('div'); intro.textContent = 'An ENA Coach agent has been alerted to send your M-Pesa prompt through PAYBUDDY.'; intro.style.cssText = 'margin:6px 0 12px;font:12px/1.45 Arial,sans-serif;color:#52616b';
        content.appendChild(headline); content.appendChild(intro);
        var phoneShell = document.createElement('div'); phoneShell.className = 'enc-pb-phone'; phoneShell.style.cssText = 'position:relative;width:142px;height:218px;margin:0 auto 12px;padding:8px;border:5px solid #1f2937;border-radius:23px;background:#111827;box-sizing:border-box;animation:encPbPhone 2.6s ease-in-out infinite';
        var screen = document.createElement('div'); screen.style.cssText = 'height:100%;border-radius:13px;background:linear-gradient(160deg,#f4fff7,#e3f6e9);overflow:hidden;padding:18px 7px 7px;box-sizing:border-box;text-align:left';
        var notch = document.createElement('div'); notch.style.cssText = 'position:absolute;top:5px;left:50%;transform:translateX(-50%);width:48px;height:9px;border-radius:8px;background:#111827';
        var time = document.createElement('div'); time.textContent = 'M-PESA'; time.style.cssText = 'font:800 12px Arial,sans-serif;color:#087c45;text-align:center;margin-bottom:10px';
        var notification = document.createElement('div'); notification.className = 'enc-pb-notice'; notification.style.cssText = 'background:#fff;border:1px solid #b7dfc5;border-radius:9px;padding:8px 6px;box-shadow:0 3px 9px rgba(0,0,0,.1);animation:encPbNotice 4.8s ease-in-out infinite';
        var ntitle = document.createElement('div'); ntitle.textContent = 'M-PESA PROMPT'; ntitle.style.cssText = 'font:800 9px Arial,sans-serif;color:#087c45';
        var nbody = document.createElement('div'); nbody.textContent = 'PAYBUDDY payment request'; nbody.style.cssText = 'margin-top:5px;font:700 9px Arial,sans-serif;color:#263238;line-height:1.35';
        var namount = document.createElement('div'); namount.textContent = 'KES ' + String(m.paybuddy && m.paybuddy.amount || '—'); namount.style.cssText = 'margin-top:5px;font:800 14px Arial,sans-serif;color:#14532d';
        var nfoot = document.createElement('div'); nfoot.textContent = 'Enter PIN on your phone'; nfoot.style.cssText = 'margin-top:5px;font:8px Arial,sans-serif;color:#64748b';
        notification.appendChild(ntitle); notification.appendChild(nbody); notification.appendChild(namount); notification.appendChild(nfoot);
        var preview = document.createElement('div'); preview.textContent = 'ILLUSTRATION · WHAT TO EXPECT'; preview.style.cssText = 'margin-top:8px;text-align:center;font:700 8px Arial,sans-serif;color:#64748b;letter-spacing:.35px';
        screen.appendChild(time); screen.appendChild(notification); screen.appendChild(preview); phoneShell.appendChild(screen); phoneShell.appendChild(notch); content.appendChild(phoneShell);
        var amt = document.createElement('div'); amt.textContent = 'KES ' + String(m.paybuddy && m.paybuddy.amount || '—'); amt.style.cssText = 'font:800 22px Arial,sans-serif;color:#087c45';
        var num = document.createElement('div'); num.textContent = 'M-Pesa number: ' + String(m.paybuddy && m.paybuddy.phone || 'your selected number'); num.style.cssText = 'margin-top:3px;font:12px Arial,sans-serif;color:#475569';
        content.appendChild(amt); content.appendChild(num);
        var note = document.createElement('div'); note.textContent = 'The phone above is a preview only. It does not confirm that a real STK prompt has reached your phone.'; note.style.cssText = 'margin-top:10px;padding:8px;background:#f1f5f9;border-radius:8px;text-align:left;font:11px/1.4 Arial,sans-serif;color:#475569';
        content.appendChild(note);
        var help = document.createElement('div'); help.style.cssText = 'margin-top:11px;padding:11px;background:#fff7ed;border:1px solid #fdba74;border-radius:10px;text-align:left';
        var helpTitle = document.createElement('div'); helpTitle.textContent = 'NO M-PESA PROMPT?'; helpTitle.style.cssText = 'font:800 12px Arial,sans-serif;color:#9a3412';
        var helpText = document.createElement('div'); helpText.textContent = 'If the prompt does not arrive within 60 seconds, return to this chat and message ENA Coach Support. Never share your M-Pesa PIN.'; helpText.style.cssText = 'margin-top:4px;font:11px/1.45 Arial,sans-serif;color:#7c2d12';
        var chatHelp = document.createElement('div'); chatHelp.textContent = 'Need help? Chat with us.'; chatHelp.style.cssText = 'display:block;margin-top:8px;padding:10px;text-align:center;background:#087c45;color:#fff;border-radius:8px;font:800 13px Arial,sans-serif';
        help.appendChild(helpTitle); help.appendChild(helpText); help.appendChild(chatHelp); content.appendChild(help);
        d.appendChild(content);
      } else if (/payment request is now being initiated/i.test(stxt)) {
        if (!document.getElementById('enc-spin-css')) { var sty0 = document.createElement('style'); sty0.id = 'enc-spin-css'; sty0.textContent = '@keyframes encSpin{to{transform:rotate(360deg)}}'; document.head.appendChild(sty0); }
        d.style.display = 'flex'; d.style.alignItems = 'flex-start';
        if (m.t && Date.now() - m.t < 125000) { // only spin while the prompt is still pending
          var sp = document.createElement('span'); sp.className = 'enc-hp-spin';
          sp.style.cssText = 'display:inline-block;width:16px;height:16px;flex:none;margin:3px 10px 0 0;border:3px solid #BBF7D0;border-top-color:#087c45;border-radius:50%;animation:encSpin .9s linear infinite';
          d.appendChild(sp);
        }
        var tx = document.createElement('span'); tx.textContent = stxt; d.appendChild(tx);
      } else if (stxt.indexOf('PAYBUDDY') > -1) {
        d.style.cssText = 'background:#E8F5E9;border:1px solid #2E9E4F;border-left:5px solid #1B8A3E;color:#14532D;';
        var ttl = document.createElement('div'); ttl.style.cssText = 'font-weight:700;font-size:13px;letter-spacing:.3px;margin-bottom:4px;color:#166534';
        if (!document.getElementById('enc-spin-css')) { var sty = document.createElement('style'); sty.id = 'enc-spin-css'; sty.textContent = '@keyframes encSpin{to{transform:rotate(360deg)}}'; document.head.appendChild(sty); }
        ttl.style.display = 'flex'; ttl.style.alignItems = 'center';
        var spn = document.createElement('span'); spn.style.cssText = 'display:inline-block;width:14px;height:14px;flex:none;margin-right:8px;border:2.5px solid #BBF7D0;border-top-color:#1B8A3E;border-radius:50%;animation:encSpin .9s linear infinite';
        var lgo = document.createElement('img'); lgo.src = LOGO; lgo.alt = 'ENA Coach'; lgo.style.cssText = 'width:32px;height:32px;flex:none;margin-right:8px;border-radius:50%;background:#fff;object-fit:contain;border:1px solid #BBF7D0'; lgo.onerror = function () { lgo.style.display = 'none'; };
        ttl.appendChild(lgo); ttl.appendChild(spn); ttl.appendChild(document.createTextNode('M-PESA PAYMENT PROMPT SENT')); d.appendChild(ttl);
        var parts = stxt.replace(/^\S+\s*/, '').split('PAYBUDDY');
        parts.forEach(function (p, i) { if (i) { var bb = document.createElement('b'); bb.textContent = 'PAYBUDDY'; bb.style.cssText = 'background:#1B8A3E;color:#fff;padding:1px 6px;border-radius:4px'; d.appendChild(bb); } d.appendChild(document.createTextNode(p)); });
      } else {
        d.textContent = stxt;
        if (m.statusKind === 'pending') d.style.cssText = 'background:#EFF6FF;border:1px solid #93C5FD;border-left:5px solid #087CF0;color:#1E3A8A;font-weight:600;';
        else if (m.statusKind === 'insufficient') d.style.cssText = 'background:#FFF7ED;border:1px solid #FDBA74;border-left:5px solid #D97706;color:#9A3412;font-weight:600;';
        else if (m.statusKind === 'wrong-pin' || m.statusKind === 'failed' || m.statusKind === 'cancelled' || m.error) d.style.cssText = 'background:#FEF2F2;border:1px solid #FCA5A5;border-left:5px solid #DC2626;color:#7F1D1D;font-weight:600;';
      }
    }
    else if (m.type === 'image' && m.file) d = imageBubble(m);
    else {
      d = document.createElement('div'); d.className = 'enc-m ' + (m.from === 'client' ? 'enc-c' : 'enc-a') + (m.unsent ? ' enc-un' : '');
      var messageText = String(m.text || '');
      if (m.from === 'agent' && !m.unsent && /^Welcome .+! 👋 We have received your booking .+Please use the HASHBACK payment card/.test(messageText)) {
        var pieces = messageText.split(/(HASHBACK|Pay|0[17][0-9]{8})/g);
        pieces.forEach(function (piece) {
          if (piece === 'HASHBACK' || piece === 'Pay' || /^0[17][0-9]{8}$/.test(piece)) {
            var mark = document.createElement('strong'); mark.textContent = piece;
            mark.style.cssText = 'color:#dc2626;font-weight:900'; d.appendChild(mark);
          } else d.appendChild(document.createTextNode(piece));
        });
      } else d.textContent = messageText;
    }
    // Show the agent's name only on ordinary text replies, never inside booking/payment/ticket/status/image cards.
    if (m.from === 'agent' && !m.unsent && (!m.type || m.type === 'text')) {
      var sender = document.createElement('span');
      sender.className = 'enc-agent-name';
      sender.textContent = 'ENA Coach Online Booking';
      d.insertBefore(sender, d.firstChild);
    }
    // Show the customer's saved name above their ordinary text messages only.
    if (m.from === 'client' && !m.unsent && (!m.type || m.type === 'text')) {
      var customer = document.createElement('span');
      customer.className = 'enc-customer-name';
      customer.textContent = localStorage.getItem('enc_n') || 'Customer';
      d.insertBefore(customer, d.firstChild);
    }
    if (m.type !== 'payment' && m.type !== 'ticket' && !m.unsent) decorate(d, m);
    if (m.id) { d.setAttribute('data-id', m.id); store[m.id] = m; }
    if (m.likes && m.likes.client) { d.classList.add('enc-liked'); var h = document.createElement('span'); h.className = 'enc-lk'; h.textContent = '\u2764\uFE0F'; d.appendChild(h); }
    return d;
  }
  function imageBubble(m) {
    var d = document.createElement('div'); d.className = 'enc-m enc-img ' + (m.from === 'client' ? 'enc-c' : 'enc-a');
    var im = document.createElement('img'), src = base + '/chatfile/' + encodeURIComponent(m.file);
    im.src = src; im.alt = 'Photo';
    im.onload = function () { if (msgs.lastChild === d) msgs.scrollTop = msgs.scrollHeight; };
    im.onclick = function () { if (Date.now() - menuAt > 700) viewImg(src); };
    d.appendChild(im);
    if (m.caption) { var cp = document.createElement('div'); cp.textContent = m.caption; cp.style.cssText = 'margin:6px 6px 2px'; d.appendChild(cp); }
    return d;
  }
  // keep the customer on the payment card: it must not get buried under later messages
  var histLoad = false;
  function liveCard() { var cs = msgs.querySelectorAll('[data-hp-card]'); for (var i = cs.length - 1; i >= 0; i--) { if (cs[i].getAttribute('data-hp-paid') !== '1') return cs[i]; } return null; }
  function showPayCard() {
    var c = liveCard(); if (!c) return false;
    var b = c.querySelector('button[data-hp-ref]') || c;
    try { b.scrollIntoView({ block: 'center' }); } catch (e) { msgs.scrollTop = c.offsetTop; }
    return true;
  }
  function showPayCardIfRecent() {
    var c = liveCard(); if (!c) return false;
    var kids = Array.prototype.slice.call(msgs.children), idx = kids.indexOf(c);
    if (idx < 0 || idx < kids.length - 12) return false; // old card, many messages ago: leave the chat at the bottom
    return showPayCard();
  }
  function isPayStatus(m) { return m && m.from === 'agent' && m.type === 'status' && /^(pending|insufficient|wrong-pin|cancelled|failed|pay_nudge)$/.test(String(m.statusKind || '')); }
  var PAY_TITLES = { insufficient: 'Insufficient M-Pesa balance', 'wrong-pin': 'Incorrect M-Pesa PIN', cancelled: 'Payment cancelled', pending: 'Payment not confirmed yet', pay_nudge: 'Payment reminder' };
  // Every payment status message is shown on the payment card itself; a newer one replaces the previous one.
  function payNote(m) {
    var c = liveCard(); if (!c) return false;
    var info = m.statusKind === 'pay_nudge';
    if (!info) waitHide(c);
    return setPayError(c, String(m.text || ''), { info: info, title: PAY_TITLES[m.statusKind] || 'Your M-Pesa payment was not completed' });
  }
  function add(m) {
    // payment reminder / failure: it goes on the payment card (replacing the previous one) instead of a chat bubble
    if (isPayStatus(m) && payNote(m)) { if (!histLoad) showPayCard(); return; }
    msgs.appendChild(build(m));
    msgs.scrollTop = msgs.scrollHeight;
  }
  // ---- payment state: hide quick buttons while a payment is pending, keep "I have paid" buttons in sync ----
  var SHARE_LABEL = '\uD83D\uDCE9 Share M-Pesa confirmation message here';
  function setPaidBtn(btn, label, on) { btn.textContent = label; btn.disabled = !on; btn.style.opacity = on ? '1' : '.75'; btn.style.background = on ? '#2f9e44' : '#6b7280'; }
  function lastBooking(ref) {
    var best = null;
    Object.keys(store).forEach(function (k) {
      var m = store[k];
      if (m.type === 'booking' && m.booking && !m.unsent && (!ref || m.booking.ref === ref) && (!best || m.t >= best.t)) best = m;
    });
    return best;
  }
  function payPending() {
    var bm = lastBooking(); if (!bm) return false;
    var st = bm.booking.status; if (st === 'paid' || st === 'cancelled') return false;
    return Object.keys(store).some(function (k) {
      var m = store[k];
      return m.type === 'payment' && !m.unsent && m.t >= bm.t && (!m.payment || !m.payment.ref || m.payment.ref === bm.booking.ref);
    });
  }
  function updateUI() {
    try { pushGate(); } catch (e) {}
    // hide the quick buttons (Book a ticket / Check price / Departure times) once the customer has a booking:
    // while it is being paid and after it is paid / ticket issued
    var hasBk = !!lastBooking(), hasTk = Object.keys(store).some(function (k) { return store[k].type === 'ticket' && !store[k].unsent; });
    $('enc-chips').classList.toggle('enc-hold', hasBk || hasTk || payPending());
    Array.prototype.forEach.call(msgs.querySelectorAll('.enc-paid-btn'), function (btn) {
      var bm = lastBooking(btn.getAttribute('data-ref')), b = bm && bm.booking; if (!b) return;
      if (b.status === 'paid') setPaidBtn(btn, 'Payment confirmed ✓', false);
      else if (b.paidClaimed) setPaidBtn(btn, 'We are verifying your payment ✓', false);
      else setPaidBtn(btn, SHARE_LABEL, true);
    });
  }
  // last agent message the customer has actually seen (kept on this phone, used for the red badge)
  function getSeen() { try { return +localStorage.getItem('enc_seen') || 0; } catch (e) { return 0; } }
  function setSeen(t) { try { if (t > getSeen()) localStorage.setItem('enc_seen', String(t)); } catch (e) {} }
  var lastT = 0;
  function stopSpin() { Array.prototype.forEach.call(msgs.querySelectorAll('.enc-hp-spin'), function (e) { e.parentNode.removeChild(e); }); }
  function findEl(mid) { return msgs.querySelector('[data-id="' + mid + '"]'); }

  /* ---- press & hold a message: Like / Copy / Unsend / Delete ---- */
  var menu = document.createElement('div'); menu.id = 'enc-menu'; menu.innerHTML = '<div class="enc-mc"></div>'; box.appendChild(menu);
  var toastEl = document.createElement('div'); toastEl.id = 'enc-toast'; box.appendChild(toastEl);
  var menuOpen = false, menuAt = 0, selEl = null, selId = null, lpTimer, lpX = 0, lpY = 0;
  function toast(t) { toastEl.textContent = t; toastEl.style.opacity = 1; clearTimeout(toastEl._h); toastEl._h = setTimeout(function () { toastEl.style.opacity = 0; }, 4000); }
  function copyText(t) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t);
      else { var ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0'; box.appendChild(ta); ta.select(); document.execCommand('copy'); box.removeChild(ta); }
      toast('Copied');
    } catch (e) {}
  }
  function closeMenu() {
    menuOpen = false; menu.style.display = 'none';
    if (selEl) selEl.classList.remove('enc-sel'); selEl = null;
  }
  function openMenu(b) {
    var mid = b.getAttribute('data-id'), m = store[mid];
    if (!m || menuOpen) return;
    menuOpen = true; menuAt = Date.now(); selEl = b; selId = mid; b.classList.add('enc-sel');
    try { navigator.vibrate && navigator.vibrate(15); } catch (e) {}
    var liked = !!(m.likes && m.likes.client), mine = m.from === 'client' && !m.unsent;
    var h = '<div class="enc-pv">' + esc(m.text || '') + '</div>';
    if (!m.unsent) h += '<button data-a="like">' + (liked ? '\uD83D\uDC94 Remove like' : '\u2764\uFE0F Like') + '</button>' + (m.type === 'image' ? '' : '<button data-a="copy">\uD83D\uDCCB Copy</button>');
    if (mine) h += '<button data-a="unsend">\u21A9\uFE0F Unsend</button>';
    h += '<button data-a="del" class="dg">\uD83D\uDDD1\uFE0F Delete</button><button data-a="x">Cancel</button>';
    menu.firstChild.innerHTML = h; menu.style.display = 'flex';
  }
  menu.onclick = function (e) {
    if (Date.now() - menuAt < 350) return;
    var a = e.target.closest ? e.target.closest('[data-a]') : null;
    if (!a) { if (e.target === menu) closeMenu(); return; }
    var act = a.getAttribute('data-a'), mid = selId, m = store[mid];
    closeMenu();
    if (!m || act === 'x') return;
    if (act === 'copy') return copyText(m.text || '');
    if (!socket) return;
    if (act === 'like') socket.emit('like', mid);
    else if (act === 'unsend') socket.emit('unsend', mid);
    else if (act === 'del') socket.emit('delete', mid);
  };
  function cancelLP() { clearTimeout(lpTimer); }
  function bubbleOf(t) { return t && t.closest ? t.closest('.enc-m') : null; }
  msgs.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    var b = bubbleOf(e.target);
    if (!b || !b.getAttribute('data-id') || e.target.closest('button')) return;
    lpX = e.clientX; lpY = e.clientY; cancelLP();
    lpTimer = setTimeout(function () { openMenu(b); }, 450);
  });
  msgs.addEventListener('pointermove', function (e) { if (Math.abs(e.clientX - lpX) > 10 || Math.abs(e.clientY - lpY) > 10) cancelLP(); });
  ['pointerup', 'pointercancel', 'pointerleave', 'scroll'].forEach(function (ev) { msgs.addEventListener(ev, cancelLP); });
  msgs.addEventListener('contextmenu', function (e) {
    var b = bubbleOf(e.target); if (!b) return;
    e.preventDefault();
    if (b.getAttribute('data-id')) openMenu(b);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen) closeMenu(); });

  /* ---- send a photo / screenshot (e.g. payment proof) ---- */
  var sendBar = $('enc-send'), at = document.createElement('button'), fi = document.createElement('input');
  at.id = 'enc-at'; at.type = 'button'; at.setAttribute('aria-label', 'Attach photo'); at.textContent = '\uD83D\uDCCE';
  fi.type = 'file'; fi.accept = 'image/*'; fi.style.display = 'none';
  sendBar.insertBefore(at, sendBar.firstChild); sendBar.appendChild(fi);
  var prev = document.createElement('div'); prev.id = 'enc-prev';
  prev.innerHTML = '<img alt=""><input id="enc-cap" placeholder="Add a message (optional)" maxlength="200"><div class="pb"><button type="button" class="x">Cancel</button><button type="button" class="go ok">Send</button></div>';
  box.appendChild(prev);
  var lb = document.createElement('div'); lb.id = 'enc-lb'; lb.innerHTML = '<img alt="">'; box.appendChild(lb);
  var pendingImg = null;
  function viewImg(src) { lb.firstChild.src = src; lb.style.display = 'flex'; }
  lb.onclick = function () { lb.style.display = 'none'; };
  function closeOverlays() { lb.style.display = 'none'; prev.style.display = 'none'; pendingImg = null; }
  function compress(file, cb) {
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var r = Math.min(1, 1600 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(img.width * r)); cv.height = Math.max(1, Math.round(img.height * r));
      var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      var q = 0.8, out = cv.toDataURL('image/jpeg', q);
      while (out.length > 1000000 && q > 0.35) { q -= 0.1; out = cv.toDataURL('image/jpeg', q); }
      cb(out.length > 1900000 ? null : out);
    };
    img.onerror = function () { URL.revokeObjectURL(url); cb(null); };
    img.src = url;
  }
  at.onclick = function () { if (!socket) return toast('Please wait, connecting...'); fi.click(); };
  fi.onchange = function () {
    var f = fi.files && fi.files[0]; fi.value = '';
    if (!f) return;
    if (!/^image\//.test(f.type)) return toast('Please choose a photo or screenshot');
    toast('Preparing photo...');
    compress(f, function (d) {
      if (!d) return toast('Could not use that image');
      pendingImg = d; prev.querySelector('img').src = d; $('enc-cap').value = ''; prev.style.display = 'flex';
    });
  };
  prev.querySelector('.x').onclick = closeOverlays;
  prev.querySelector('.ok').onclick = function () {
    if (!pendingImg) return;
    if (!socket || !socket.connected) return toast('Not connected. Please try again.');
    socket.emit('file', { data: pendingImg, caption: $('enc-cap').value.trim() });
    tone('out'); closeOverlays(); toast('Sending...');
  };

  // ---- phone notifications (Web Push): shown once after the customer has started a chat ----
  var pushBar = null, pushWant = false;
  function pushSupported() { return !!(window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window); }
  var pushSame = (base === location.origin); // false when the website is on another address than the chat server (the usual case)
  function b64ToU8(b) { var p = '='.repeat((4 - b.length % 4) % 4), r = atob((b + p).replace(/-/g, '+').replace(/_/g, '/')), o = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o; }
  function swActive(reg) {
    return new Promise(function (res, rej) {
      var w = reg.installing || reg.waiting || reg.active; if (!w || w.state === 'activated') return res(reg);
      var t = setTimeout(function () { rej(new Error('sw')); }, 10000);
      w.addEventListener('statechange', function () { if (w.state === 'activated') { clearTimeout(t); res(reg); } });
    });
  }
  function pushSubscribe() {
    return fetch(base + '/api/push/key').then(function (r) { return r.json(); }).then(function (k) {
      if (!k || !k.key) throw new Error('off');
      return navigator.serviceWorker.register('/push-sw.js', { scope: '/push-scope/' }).then(swActive).then(function (reg) {
        return reg.pushManager.getSubscription().then(function (sub) { return sub || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(k.key) }); });
      });
    }).then(function (sub) { if (socket) socket.emit('push:subscribe', { sub: sub.toJSON(), icon: LOGO }); return sub; });
  }
  function hidePushBar(days) { pushWant = false; if (pushBar && pushBar.parentNode) pushBar.parentNode.removeChild(pushBar); pushBar = null; if (days) { try { localStorage.setItem('enc_pushno', String(Date.now() + days * 864e5)); } catch (e) {} } }
  function showPushBar() {
    if (pushBar) return;
    // centred permission dialog (bell, one question, Allow / Don't allow), shown inside the chat window
    pushBar = document.createElement('div'); pushBar.setAttribute('role', 'dialog'); pushBar.setAttribute('aria-modal', 'true');
    pushBar.style.cssText = 'position:absolute;left:0;right:0;top:0;bottom:0;z-index:50;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:20px';
    var card = document.createElement('div');
    card.style.cssText = 'width:100%;max-width:330px;background:#fff;border-radius:22px;padding:26px 18px 10px;text-align:center;font-family:Arial,sans-serif;color:#111;box-shadow:0 10px 30px rgba(0,0,0,.3)';
    var bell = document.createElement('div');
    bell.innerHTML = '<svg width="30" height="30" viewBox="0 0 24 24" fill="#ff5c00" aria-hidden="true"><path d="M12 22a2.2 2.2 0 0 0 2.2-2.2h-4.4A2.2 2.2 0 0 0 12 22zm6.6-6.2V11a6.6 6.6 0 0 0-5.1-6.4V3.9a1.5 1.5 0 0 0-3 0v.7A6.6 6.6 0 0 0 5.4 11v4.8L3.5 17.7V19h17v-1.3z"/></svg>';
    var q = document.createElement('div'); q.style.cssText = 'margin:14px 0 18px;font-size:16px;line-height:1.4';
    q.appendChild(document.createTextNode('Allow ')); var qb = document.createElement('b'); qb.textContent = 'ENA Coach'; q.appendChild(qb);
    q.appendChild(document.createTextNode(' to send you notifications about your booking?'));
    var on = document.createElement('button'); on.type = 'button'; on.textContent = 'Allow'; on.style.cssText = 'display:block;width:100%;border:0;background:none;color:#ff5c00;padding:16px 8px;font:600 16px Arial,sans-serif;cursor:pointer';
    var no = document.createElement('button'); no.type = 'button'; no.textContent = 'Don’t allow'; no.style.cssText = 'display:block;width:100%;border:0;background:none;color:#ff5c00;padding:16px 8px;font:600 16px Arial,sans-serif;cursor:pointer';
    on.onclick = function () {
      if (!pushSame) { openPushPopup(); return; }
      var done = false;
      function after(p) {
        if (done) return; done = true; hidePushBar(p === 'granted' ? 0 : 7);
        if (p === 'granted') pushSubscribe().then(function () { toast('Notifications turned on ✅'); }).catch(function () { toast('Could not turn on notifications on this device.'); });
      }
      try { var r = Notification.requestPermission(after); if (r && r.then) r.then(after); } catch (e) { hidePushBar(7); }
    };
    no.onclick = function () { hidePushBar(7); };
    card.appendChild(bell); card.appendChild(q); card.appendChild(on); card.appendChild(no); pushBar.appendChild(card);
    var host = $('enc-box'); if (host) { if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; host.appendChild(pushBar); }
  }
  // website and chat server are on different addresses: notifications are set up in a small page on the chat server's address
  function openPushPopup() {
    var w = window.open(location.origin + '/push-enable.html?id=' + encodeURIComponent(id) + '&site=' + encodeURIComponent(location.origin) + '&icon=' + encodeURIComponent(LOGO) + '&api=' + encodeURIComponent(base), 'encpush', 'width=420,height=520');
    if (!w) toast('Please allow pop-ups for this site, then tap Turn on again.');
  }
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data || e.data.type !== 'enc-push') return;
    hidePushBar(e.data.ok ? 0 : 7);
    if (e.data.ok) { try { localStorage.setItem('enc_pushon', '1'); } catch (x) {} toast('Notifications turned on ✅'); } else toast('Notifications were not turned on.');
  });
  function pushVis() { if (socket && socket.connected) socket.emit('push:vis', document.visibilityState !== 'hidden'); }
  document.addEventListener('visibilitychange', pushVis);
  function pushInit() {
    pushVis();
    if (!pushSupported()) return;
    if (!pushSame) { try { if (localStorage.getItem('enc_pushon') || +localStorage.getItem('enc_pushno') > Date.now()) return; } catch (e) {} pushWant = true; pushGate(); return; }
    if (Notification.permission === 'granted') { pushSubscribe().catch(function () {}); return; } // refresh this device's subscription on every visit
    if (Notification.permission !== 'default') return;
    try { if (+localStorage.getItem('enc_pushno') > Date.now()) return; } catch (e) {}
    pushWant = true; pushGate();
  }
  // ask only once the customer has written to us or booked, and never while a booking / payment is in progress
  function hasClientMsg() { return Object.keys(store).some(function (k) { return store[k].from === 'client' && store[k].type !== 'booking'; }); }
  function hasBooking() { return !!lastBooking(); }
  function bookingActive() { var lb = lastBooking(); return !!(lb && lb.booking && lb.booking.status !== 'paid' && lb.booking.status !== 'cancelled'); }
  function pushGate() {
    if (!pushWant) return;
    var ok = (hasClientMsg() || hasBooking()) && !bookingActive() && !payPending();
    if (ok && !pushBar) showPushBar();
    else if (!ok && pushBar && pushBar.parentNode) { pushBar.parentNode.removeChild(pushBar); pushBar = null; }
  }

  function connect(name, phone) {
    if (socket || connecting) { applyStartUI(); return; }
    connecting = true;
    var s = document.createElement('script');
    s.src = base + '/socket.io/socket.io.js';
    s.onload = function () {
      socket = io(base, {
        transports: ['websocket', 'polling'], reconnection: true, reconnectionDelay: 500, reconnectionDelayMax: 3000, timeout: 8000,
        auth: function (cb) { cb({ id: id, name: localStorage.getItem('enc_n') || name, phone: localStorage.getItem('enc_ph') || phone }); }
      });
      socket.on('history', function (h) {
        try { pushInit(); } catch (e) {}
        // Seen status comes only from the agent's explicit read event on the server.
        msgs.innerHTML = ''; store = {}; closeMenu(); histLoad = true; h.forEach(function (x) { add(x); }); histLoad = false; updateUI(); showPayCardIfRecent();
        h.forEach(function (m) { if (m.t > lastT) lastT = m.t; });
        if (!h.length && !awaitingBooking) add({ from: 'agent', text: 'Welcome to ENA Coach. How may we assist you today? Kindly share your departure town, destination and travel date, and we will gladly arrange your booking.' });
        if (box.style.display === 'flex') setSeen(lastT);
        else {
          // customer came back to the site: count agent messages sent while they were away
          var seen = getSeen(); unread = h.filter(function (m) { return m.from === 'agent' && m.t > seen; }).length; setBadge(); sync();
        }
        flushOut();
      });
      socket.on('msg', function (m) {
        if (m.id && store[m.id]) return; // already shown
        add(m); updateUI(); if (m.t > lastT) lastT = m.t;
        if (m.type === 'ticket' || (m.type === 'status' && !/being initiated/i.test(m.text || ''))) stopSpin();
        if (m.type === 'ticket' && m.ticket) { try { window.dispatchEvent(new CustomEvent('enaTicket', { detail: m.ticket })); } catch (e) {} }
        if (m.from === 'agent') {
          if (box.style.display === 'flex') setSeen(m.t);
          else { tone('in'); try { navigator.vibrate && navigator.vibrate([150, 80, 150]); } catch (e) {} unread++; setBadge(); sync(); }
          if (box.style.display === 'flex' && !m.auto) { tone('in'); try { navigator.vibrate && navigator.vibrate([150, 80, 150]); } catch (e) {} }
        }
      });
      socket.on('seen', function (items) {
        (items || []).forEach(function (item) {
          var mid = typeof item === 'string' ? item : item.id;
          var m = store[mid]; if (!m) return;
          m.seen = true; m.seenAt = (typeof item === 'object' && item.seenAt) || Date.now();
          var e = findEl(mid);
          if (e) { var n = build(m); msgs.replaceChild(n, e); }
        });
      });
      socket.on('hashpay:result', function (r) {
        if (!r || !r.ref) return;
        if (!r.success) stopSpin();
        Array.prototype.forEach.call(msgs.querySelectorAll('[data-hp-card]'), function (card) {
          if (card.getAttribute('data-hp-card') !== String(r.ref)) return;
          var b = card.querySelector('button[data-hp-ref]'); if (!b) return;
          if (r.success && r.manual) { b.classList.remove('enc-hp-go'); b.textContent = 'Request received. Keep your phone nearby'; b.disabled = true; }
          else if (r.success) { setPayError(card, ''); waitShow(card, r.transactionId); }
          else { waitHide(card); if (!r.silent) setPayError(card, r.message || 'Payment not completed. Use Tap to Pay to try again.'); }
        });
      });
      socket.on('fileError', function (t) { toast(t); });
      socket.on('msgUpdate', function (m) {
        var old = findEl(m.id), n = build(m);
        if (old) msgs.replaceChild(n, old); else add(m);
        updateUI();
      });
      socket.on('msgDelete', function (mid) {
        if (menuOpen && selId === mid) closeMenu();
        var e = findEl(mid); if (e) msgs.removeChild(e); delete store[mid]; updateUI();
      });
    };
    document.head.appendChild(s);
    applyStartUI();
  }
  function applyStartUI() { $('enc-form').style.display = 'none'; $('enc-chips').style.display = 'flex'; $('enc-send').style.display = 'flex'; }
  // actions waiting for the socket to be ready (e.g. booking opened straight after "Proceed to Payment")
  var outbox = [], connecting = false;
  function flushOut() { if (!socket || !socket.connected) return; while (outbox.length) outbox.shift()(); }

  // quick-actions screen: shown each time the page loads (a refresh brings it back), until the customer picks something
  var qaDone = false;
  function showQA() { var d = new Date(), h = d.getHours() % 12 || 12, m = ('0' + d.getMinutes()).slice(-2); $('enc-qt').textContent = h + ':' + m + ' ' + (d.getHours() < 12 ? 'AM' : 'PM'); qa.style.display = 'flex'; }
  function hideQA() { qaDone = true; qa.style.display = 'none'; }
  qa.querySelector('.qx').onclick = function () { closeChat(); };
  Array.prototype.forEach.call(qa.querySelectorAll('[data-q]'), function (b) {
    b.onclick = function () {
      var q = b.getAttribute('data-q'); hideQA();
      if (q) { outbox.push(function () { socket.emit('msg', q); }); flushOut(); }
    };
  });
  function openChat() {
    if (!qaDone && unread > 0) qaDone = true;
    if (!qaDone) showQA();
    box.style.display = 'flex'; btn.style.display = 'none'; lbl.style.display = 'none'; lblGone = true;
    document.body.classList.add('enc-open'); unread = 0; setBadge(); setSeen(lastT); baseH = 0; fit(); setTimeout(showPayCardIfRecent, 80); setTimeout(showPayCardIfRecent, 400);
    if (!pushed) { history.pushState({ enc: 1 }, ''); pushed = true; }
    var n = localStorage.getItem('enc_n'); if (n && !socket) connect(n, localStorage.getItem('enc_ph'));
  }
  function closeUI() {
    closeMenu(); closeOverlays(); box.style.display = 'none';
    document.body.classList.remove('enc-open'); box.style.height = ''; box.style.top = ''; box.classList.remove('kb'); sync();
    if (afterClose) { var f = afterClose; afterClose = null; try { f(); } catch (e) {} }
  }
  var afterClose = null;
  function closeChat() { if (pushed) { pushed = false; history.back(); } else closeUI(); }
  window.addEventListener('popstate', function () { if (box.style.display === 'flex') { pushed = false; closeUI(); } });

  var baseH = 0;
  function fit() {
    if (box.style.display !== 'flex') return;
    var vv = window.visualViewport; if (!vv) return;
    baseH = Math.max(baseH, vv.height + vv.offsetTop);
    box.style.height = vv.height + 'px'; box.style.top = vv.offsetTop + 'px'; box.style.bottom = 'auto';
    box.classList.toggle('kb', vv.height < baseH - 120);
    msgs.scrollTop = msgs.scrollHeight;
  }
  if (window.visualViewport) { visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); }
  window.addEventListener('resize', fit);
  $('enc-t').addEventListener('focus', function () { setTimeout(fit, 150); setTimeout(fit, 400); });
  btn.onclick = openChat;
  lbl.onclick = openChat;
  $('enc-back').onclick = closeChat;
  $('enc-start').onclick = function () {
    var n = $('enc-n').value.trim(), p = $('enc-p').value.trim();
    if (!n || !p) return alert('Enter your name and phone');
    localStorage.setItem('enc_n', n); localStorage.setItem('enc_ph', p); connect(n, p);
  };
  Array.prototype.forEach.call($('enc-chips').children, function (c) {
    c.onclick = function () { if (socket) socket.emit('msg', c.textContent.replace(/^\S+\s/, '')); };
  });
  function send() { var v = $('enc-t').value.trim(); if (v && socket) { $('enc-t').focus(); tone('out'); socket.emit('msg', v); $('enc-t').value = ''; $('enc-t').placeholder = 'Type a message...'; $('enc-t').style.height = 'auto'; } }
  $('enc-s').onclick = send;
  $('enc-t').oninput = function () { this.style.height = 'auto'; this.style.height = Math.min(this.scrollHeight, 120) + 'px'; };
  $('enc-t').onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && window.matchMedia('(pointer:fine)').matches) { e.preventDefault(); send(); } };
  // show the button and label on the Home screen only
  function onHome() {
    var h = document.getElementById('screen-home');
    return !!(h && h.classList.contains('active'));
  }
  function sync() {
    if (box.style.display === 'flex') return;
    [lbl, btn].forEach(function (el) { if (!document.body.contains(el)) document.body.appendChild(el); });
    var home = onHome(), showBtn = home || unread > 0;
    if (home && !lblTimer && !lblGone) lblTimer = setTimeout(function () { lblGone = true; lbl.classList.add('gone'); setTimeout(function () { lbl.style.display = 'none'; }, 700); }, 7000);
    lbl.style.display = (home && !lblGone && !unread) ? 'block' : 'none';
    btn.style.display = showBtn ? 'flex' : 'none';
  }
  var lblTimer = null, lblGone = false;
  setInterval(sync, 400); sync();
  // returning customers reconnect in the background so replies still reach them
  if (localStorage.getItem('enc_n')) connect(localStorage.getItem('enc_n'), localStorage.getItem('enc_ph'));
  // reconnect right away when the phone wakes up / comes back online, so new messages never need a refresh
  var hiddenAt = 0;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (socket && Date.now() - hiddenAt > 4000) { socket.disconnect(); socket.connect(); }
  });
  window.addEventListener('online', function () { if (socket) { socket.disconnect(); socket.connect(); } });
  setInterval(function () { if (socket && !socket.connected) socket.connect(); }, 5000);
  // called by the booking page when the customer presses "Proceed to Payment"
  function openBooking(b, done) {
    try { if (b.pax && !localStorage.getItem('enc_n')) localStorage.setItem('enc_n', String(b.pax).split(',')[0].trim()); } catch (e) {}
    try { if (b.phone && !localStorage.getItem('enc_ph')) localStorage.setItem('enc_ph', b.phone); } catch (e) {}
    afterClose = done || null;
    qaDone = true;
    openChat();
    awaitingBooking = true;
    $('enc-t').placeholder = 'Type a message...';
    outbox.push(function () { socket.emit('booking', b); });
    flushOut();
  }
  window.ENAChat = { open: openChat, openBooking: openBooking };
})();