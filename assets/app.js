(function () {
  // Toast helper
  let toastTimer = null;
  window.showToast = function (msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('opacity-0');
    el.classList.add('opacity-100');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('opacity-100');
      el.classList.add('opacity-0');
    }, 2400);
  };

  // Copy helper with fallback
  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      window.showToast('已複製到剪貼簿');
    } catch (e) {
      window.showToast('複製失敗，請手動選取');
    }
    document.body.removeChild(ta);
  }

  window.copyText = function (text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => window.showToast('已複製到剪貼簿')).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  };

  // Mobile menu toggle
  const menuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
  }

  // Bind all copy buttons
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const text = btn.getAttribute('data-copy');
      if (text) window.copyText(text);
    });
  });

  // Bind newsletter forms (Cloudflare Pages Function: POST /api/subscribe)
  document.querySelectorAll('.subscribe-form').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      const submitBtn = form.querySelector('button[type="submit"]');
      const msg = form.querySelector('.subscribe-msg');
      if (!input || !msg) return;

      const email = input.value.trim();
      if (!email) return;

      if (submitBtn) submitBtn.disabled = true;
      msg.classList.remove('hidden', 'text-rose-400', 'text-rose-600');
      msg.textContent = '送出中...';

      try {
        const res = await fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        if (res.ok) {
          const data = await res.json().catch(() => ({}));
          msg.textContent = data.message || ('✓ 訂閱成功！已記錄 ' + email);
          input.value = '';
          window.showToast('訂閱成功');
        } else if (res.status === 404 || res.status === 405) {
          // Static preview / GitHub Pages fallback before Cloudflare Pages Function is active
          msg.textContent = '此網站目前沒有訂閱 API，訂閱尚未送出。請部署到 Cloudflare Pages 並設定 API。';
          window.showToast('尚未接上訂閱服務');
        } else {
          const err = await res.json().catch(() => ({}));
          msg.textContent = err.error || '訂閱失敗，請稍後再試。';
          window.showToast('訂閱失敗');
        }
      } catch (err) {
        msg.textContent = '無法連到訂閱服務，訂閱尚未送出。請稍後再試。';
        window.showToast('訂閱未送出');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  });
})();
