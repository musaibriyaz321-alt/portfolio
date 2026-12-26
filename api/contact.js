const mysql = require('mysql2/promise');
const nodemailer = require('nodemailer');

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (v, max) => String(v ?? '').trim().slice(0, max);

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ success: false, error: 'Method not allowed' });

  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (b.website) return res.status(200).json({ success: true });

  const name = clean(b.name, 100), email = clean(b.email, 150);
  const subject = clean(b.subject, 150) || 'New message from portfolio', message = clean(b.message, 3000);
  if (name.length < 2 || message.length < 5 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ success: false, error: 'Please fill all fields correctly.' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim().slice(0, 45);

  let saved = false, mailed = false;

  try {
    const db = await mysql.createConnection({
      host: process.env.DB_HOST, port: +(process.env.DB_PORT || 3306),
      user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME,
      ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true }
    });
    await db.execute('INSERT INTO contact_messages (name,email,subject,message,ip) VALUES (?,?,?,?,?)', [name, email, subject, message, ip]);
    await db.end(); saved = true;
  } catch (e) { console.error('DB error:', e.message); }

  try {
    const mail = nodemailer.createTransport({ service: 'gmail', auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS } });
    await mail.sendMail({
      from: `"Portfolio Contact" <${process.env.EMAIL_USER}>`, to: process.env.EMAIL_TO || process.env.EMAIL_USER,
      replyTo: email, subject: `Portfolio: ${subject}`,
      html: `<h3>New message from your portfolio</h3><p><b>Name:</b> ${esc(name)}<br><b>Email:</b> ${esc(email)}</p><p>${esc(message).replace(/\n/g, '<br>')}</p>`
    });
    mailed = true;
  } catch (e) { console.error('Mail error:', e.message); }

  if (saved || mailed) return res.status(200).json({ success: true });
  return res.status(500).json({ success: false, error: 'Could not send. Please email me directly.' });
};