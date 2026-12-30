/**
 * Cloudflare Pages Function: POST /api/subscribe
 *
 * Required Pages binding: D1 database named DB, with subscribers table.
 * Optional secrets: RESEND_API_KEY and RESEND_FROM for a welcome email.
 */
export async function onRequestPost({ request, env }) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  };
  const respond = (body, status = 200) =>
    new Response(JSON.stringify(body), { status, headers });

  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ error: '請提供有效的 JSON 資料' }, 400);
  }

  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return respond({ error: '請輸入正確的 Email 格式' }, 400);
  }

  if (!env.DB) {
    return respond({ error: '訂閱服務尚未設定，請稍後再試' }, 503);
  }

  try {
    const result = await env.DB.prepare(
      'INSERT OR IGNORE INTO subscribers (email, created_at) VALUES (?, ?)'
    )
      .bind(email, new Date().toISOString())
      .run();

    // Do not send another welcome email when someone submits the same address again.
    if (result.meta?.changes > 0 && env.RESEND_API_KEY && env.RESEND_FROM) {
      const mailResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: env.RESEND_FROM,
          to: [email],
          subject: '歡迎訂閱 AI Guide 每週實戰與新聞',
          html: '<p>嗨，歡迎加入 AI Guide！</p><p>每週我會精選值得關注的 AI 開發工具更新，並分享新的 0→1 實戰教學。</p>'
        })
      });
      if (!mailResponse.ok) {
        return respond({ ok: true, message: '已加入電子報名單，歡迎信暫時寄不出去' });
      }
    }

    return respond({ ok: true, message: '訂閱成功！你已加入 AI Guide 電子報名單。' });
  } catch {
    return respond({ error: '伺服器處理失敗，請稍後再試' }, 500);
  }
}
