/* Smart PDF: تسجيل عامل الخدمة + لافتة تثبيت التطبيق */
(function () {
  'use strict';

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/service-worker.js', { scope: '/' }).catch(function () {});
    });
  }

  var KEY = 'smartpdf-install-hidden-until';
  var deferred = null;

  function hidden() {
    try {
      var until = parseInt(localStorage.getItem(KEY) || '0', 10);
      return Date.now() < until;
    } catch (e) { return false; }
  }

  function hide(banner, days) {
    try { localStorage.setItem(KEY, String(Date.now() + days * 86400000)); } catch (e) {}
    banner.remove();
  }

  function isStandalone() {
    return window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
  }

  function isIOS() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function card(text, buttons) {
    var wrap = document.createElement('div');
    wrap.setAttribute('dir', 'rtl');
    wrap.style.cssText = 'position:fixed;inset-inline:12px;bottom:12px;z-index:99999;' +
      'background:#fff;color:#111827;border:1px solid #e5e7eb;border-radius:14px;' +
      'box-shadow:0 8px 24px rgba(0,0,0,.14);padding:14px 16px;font:15px/1.6 system-ui,' +
      'Segoe UI,Tahoma,sans-serif;display:flex;gap:12px;align-items:center;flex-wrap:wrap;' +
      'max-width:520px;margin:0 auto';

    var txt = document.createElement('div');
    txt.innerHTML = text;
    txt.style.cssText = 'flex:1 1 200px';
    wrap.appendChild(txt);

    if (buttons) {
      buttons.forEach(function (b) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = b.label;
        btn.style.cssText = b.primary
          ? 'background:#1a56db;color:#fff;border:0;border-radius:10px;padding:9px 16px;font-size:14px;cursor:pointer'
          : 'background:transparent;color:#6b7280;border:0;padding:9px 8px;font-size:14px;cursor:pointer';
        btn.addEventListener('click', b.onClick);
        wrap.appendChild(btn);
      });
    }
    document.body.appendChild(wrap);
    return wrap;
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    if (hidden() || isStandalone()) return;

    card('أضف التطبيق إلى جهازك<br><span style="color:#6b7280;font-size:13px">يفتح من الشاشة الرئيسية وبدون شريط المتصفح</span>', [
      { label: 'تثبيت', primary: true, onClick: function () {
          var el = document.querySelector('[data-smartpdf-banner]');
          if (el) el.remove();
          deferred.prompt();
          deferred.userChoice.finally(function () { deferred = null; });
        } },
      { label: 'ليس الآن', onClick: function () {
          var el = document.querySelector('[data-smartpdf-banner]');
          if (el) hide(el, 30);
        } }
    ]).setAttribute('data-smartpdf-banner', '1');
  });

  window.addEventListener('appinstalled', function () { deferred = null; });

  if (isIOS() && !isStandalone() && !hidden()) {
    window.addEventListener('load', function () {
      setTimeout(function () {
        var el = card('أضف التطبيق إلى جهازك<br>' +
          '<span style="color:#6b7280;font-size:13px">اضغط زر المشاركة في سفاري، ثم اختر «إضافة إلى الشاشة الرئيسية»</span>', [
          { label: 'حسناً', primary: true, onClick: function () { el.remove(); } },
          { label: 'لا تظهر مجدداً', onClick: function () { hide(el, 365); } }
        ]);
        el.setAttribute('data-smartpdf-banner', '1');
      }, 2500);
    });
  }
})();
