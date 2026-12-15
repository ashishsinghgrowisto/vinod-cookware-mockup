/* Client-side password gate (not server-enforced). */
(function () {
  var KEY = 'vinod_gate_ok', PASS = 'vinod2026';
  try { if (localStorage.getItem(KEY) === '1') return; } catch (e) {}
  var css = '#kgate{position:fixed;inset:0;z-index:2147483647;background:#fbf3ee;display:flex;align-items:center;justify-content:center;font-family:Lato,system-ui,sans-serif}' +
    '#kgate .b{width:min(92vw,380px);text-align:center;padding:40px 28px;background:#fff;border:1px solid #eed6cf;border-radius:14px;box-shadow:0 10px 40px rgba(120,20,20,.08)}' +
    '#kgate img{height:52px;margin:0 auto 22px;display:block}#kgate p{margin:0 0 18px;color:#4a3a36;font-size:14px}' +
    '#kgate input{width:100%;box-sizing:border-box;height:46px;border:1px solid #dcc0b8;border-radius:8px;padding:0 14px;font-size:15px;outline:none}' +
    '#kgate input:focus{border-color:#b71c1c}#kgate button{margin-top:12px;width:100%;height:46px;border:0;border-radius:8px;background:#b71c1c;color:#fff;font-size:15px;cursor:pointer}' +
    '#kgate button:hover{background:#951515}#kgate .e{color:#c0392b;font-size:13px;min-height:18px;margin-top:10px}';
  document.write('<style id="kgate-css">' + css + 'html.kg-lock,html.kg-lock body{overflow:hidden!important}</style>');
  document.documentElement.classList.add('kg-lock');
  function mount() {
    if (document.getElementById('kgate')) return;
    var d = document.createElement('div'); d.id = 'kgate';
    d.innerHTML = '<form class="b"><img src="https://vinodcookware.com/cdn/shop/files/Vinod_PNG_red_logo_f6fa8948-be9c-47f7-8ac1-7a29f6af9a33.png?v=1779791753&width=380" alt="Vinod Cookware">' +
      '<p>This preview is password protected.</p><input type="password" placeholder="Enter password" autocomplete="off" autofocus>' +
      '<button type="submit">Enter</button><div class="e"></div></form>';
    d.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (d.querySelector('input').value === PASS) {
        try { localStorage.setItem(KEY, '1'); } catch (x) {}
        document.documentElement.classList.remove('kg-lock'); d.remove();
      } else { d.querySelector('.e').textContent = 'Incorrect password'; }
    });
    document.body.appendChild(d);
    d.querySelector('input').focus();
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  var iv = setInterval(function () { if (document.body) { mount(); clearInterval(iv); } }, 10);
})();
