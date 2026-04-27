const crypto = require('crypto');

const TOKENS = {};

function generateToken(email) {
  const token = crypto.randomBytes(32).toString('hex');
  TOKENS[token] = { email, expires: Date.now() + 15 * 60 * 1000 };
  return token;
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  let body;
  try { body = JSON.parse(event.body); } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON' }) };
  }

  const MAILGUN_API_KEY = process.env.MAILGUN_API_KEY;
  const MAILGUN_DOMAIN = process.env.MAILGUN_DOMAIN;
  const APP_URL = process.env.URL || 'http://localhost:8888';

  const { action, email, token } = body;

  if (action === 'send') {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Invalid email' }) };
    }

    const magicToken = generateToken(email.toLowerCase().trim());
    const magicLink = `${APP_URL}/?token=${magicToken}`;

    if (MAILGUN_API_KEY && MAILGUN_DOMAIN) {
      const FormData = require('form-data');
      const form = new FormData();
      form.append('from', `Chess Quest <noreply@${MAILGUN_DOMAIN}>`);
      form.append('to', email);
      form.append('subject', '♟️ Your Chess Quest Magic Link');
      form.append('html', `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px;background:#1a1a2e;color:#eaeaea;border-radius:16px;">
          <h1 style="color:#F5A623;font-size:24px;margin-bottom:8px;">♟️ Chess Quest</h1>
          <p style="color:#9da8c7;margin-bottom:24px;">Your magic link is ready. Click below to start your chess journey!</p>
          <a href="${magicLink}" style="display:inline-block;background:#F5A623;color:#1a1a2e;font-weight:800;padding:14px 28px;border-radius:12px;text-decoration:none;font-size:16px;">Enter Chess Quest →</a>
          <p style="color:#9da8c7;font-size:12px;margin-top:24px;">Link expires in 15 minutes. If you didn't request this, ignore it.</p>
        </div>
      `);

      await fetch(`https://api.mailgun.net/v3/${MAILGUN_DOMAIN}/messages`, {
        method: 'POST',
        headers: { 'Authorization': 'Basic ' + Buffer.from('api:' + MAILGUN_API_KEY).toString('base64') },
        body: form
      });
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        devToken: (!MAILGUN_API_KEY) ? magicToken : undefined
      })
    };
  }

  if (action === 'verify') {
    const entry = TOKENS[token];
    if (!entry) return { statusCode: 401, body: JSON.stringify({ error: 'Invalid token' }) };
    if (Date.now() > entry.expires) {
      delete TOKENS[token];
      return { statusCode: 401, body: JSON.stringify({ error: 'Token expired' }) };
    }
    delete TOKENS[token];
    return {
      statusCode: 200,
      body: JSON.stringify({ success: true, email: entry.email })
    };
  }

  return { statusCode: 400, body: JSON.stringify({ error: 'Unknown action' }) };
};
