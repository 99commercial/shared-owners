const nodemailer = require('nodemailer');
const config = require('../config');

let transporter;

const getTransporter = () => {
  if (!transporter) {
    transporter = config.mail.host
      ? nodemailer.createTransport({
          host: config.mail.host,
          port: config.mail.port,
          secure: config.mail.secure,
          requireTLS: !config.mail.secure && config.mail.port === 587,
          auth: config.mail.user ? { user: config.mail.user, pass: config.mail.pass } : undefined,
          connectionTimeout: 20_000,
          greetingTimeout: 20_000,
          socketTimeout: 30_000,
        })
      : nodemailer.createTransport({ jsonTransport: true });
  }
  return transporter;
};

const formatMailError = (err) => {
  const message = err?.message || String(err);
  const looksLikeTimeout = /timeout|ETIMEDOUT|ECONNREFUSED/i.test(message);
  const onRender = process.env.RENDER === 'true' || Boolean(process.env.RENDER_EXTERNAL_URL);

  if (looksLikeTimeout && onRender) {
    return (
      `${message}. Render free web services block outbound SMTP (ports 465/587). ` +
      'Upgrade the service to a paid instance, or send mail over an HTTPS API (e.g. Resend/SendGrid).'
    );
  }
  return message;
};

/** message: { to, subject, text, html } */
const sendMail = async (message) => {
  const info = await getTransporter().sendMail({ from: config.mail.from, ...message });
  if (!config.mail.host) {
    console.log(`[email not sent: SMTP_HOST is not set] to=${message.to} subject="${message.subject}"`);
    if (config.nodeEnv !== 'production' && message.text) console.log(message.text);
  }
  return info;
};

/**
 * Notifications must never undo or fail the action that triggered them,
 * so delivery errors are logged and reported back instead of thrown.
 */
const sendMailSafely = async (message) => {
  try {
    await sendMail(message);
    return { to: message.to, sent: true };
  } catch (err) {
    const error = formatMailError(err);
    console.error(`Failed to send email to ${message.to}:`, error);
    return { to: message.to, sent: false, error };
  }
};

/** Logs whether the SMTP server accepts our credentials; used at startup when enabled */
const verifyMailTransport = async () => {
  if (!config.mail.host) return;
  try {
    await getTransporter().verify();
    console.log(`SMTP ready (${config.mail.host}:${config.mail.port} as ${config.mail.user})`);
  } catch (err) {
    console.error(`SMTP verification failed for ${config.mail.host}:`, err.message);
  }
};

module.exports = { sendMail, sendMailSafely, verifyMailTransport };
