/**
 * Cloudflare Pages Function: POST /api/subscribe
 *
 * Optional bindings in Cloudflare Pages Settings:
 * - D1 Database binding: DB (table: subscribers(id, email, created_at))
 * - Environment variables: RESEND_API_KEY, RESEND_FROM
 */
export async function onRequestPost(context) {
  const { request, env } = context;
  const headers = { 'Content-Type': 'application/json; charset=utf-8' };

  try {
    const body = await request.json();
    const email = (body.email || '').trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(JSON.stringify({ error: '請輸入正確的 Email 格式' }), {
        status: 400,
        headers
      });
    }

    if (!env.DB) {
      return new Response(JSON.stringify({ error: '訂閱服務尚未設定，請稍後再試' }), { status: 503, headers });
    }

    // Save the subscription before sending the optional welcome email.
    await env.DB.prepare(
        'INSERT OR IGNORE INTO subscribers (email, created_at) VALUES (?, ?)'
      )
        .bind(email, new Date().toISOString())
        .run();

    // Send a welcome email when Resend is configured.
    if (env.RESEND_API_KEY && env.RESEND_FROM) {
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
        return new Response(JSON.stringify({ ok: true, message: '訂閱已保存，但歡迎信寄送失敗' }), { status: 200, headers });
      }
    }

    return new Response(
      JSON.stringify({ ok: true, message: `✓ 訂閱成功！已加入 ${email}` }),
      { status: 200, headers }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: '伺服器處理失敗，請稍後再試' }), {
      status: 500,
      headers
    });
  }
}
