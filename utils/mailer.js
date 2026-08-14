require('dotenv').config();
const nodemailer = require('nodemailer');

function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.MAIL_HOST || 'smtp.office365.com',
    port: parseInt(process.env.MAIL_PORT || '587'),
    secure: false, // MUST be false for 587
    auth: {
      user: process.env.MAIL_USER || 'enquiry.roh@acaindia.org',
      pass: process.env.MAIL_PASS || 'Rayofhope@2026'
    },
    tls: {
      ciphers: 'SSLv3'
    }
  });
}

module.exports = async function sendMail({ to, subject, html }) {
  const mailUser = process.env.MAIL_USER || 'enquiry.roh@acaindia.org';
  const recipient = to || process.env.MAIL_TO || 'keziah.george@acaindia.org';
  const transporter = getTransporter();
  return transporter.sendMail({
    from: `"Ray of Hope" <${mailUser}>`,
    to: recipient,
    subject,
    html
  });
};
