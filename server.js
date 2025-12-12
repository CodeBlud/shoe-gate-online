// server.js
// Backend for your shoe order form using Mailjet SMTP

const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname)));

/*
 * ===============================
 *   MAILJET CONFIG (FILL THESE)
 * ===============================
 *
 * You must regenerate your Mailjet Primary API Key + Secret Key, then paste:
 *
 * MAILJET_SMTP_USER = new Primary API Key
 * MAILJET_SMTP_PASS = new Primary Secret Key
 * EMAIL_FROM        = your verified sender email (Hayden4822@gmail.com)
 *
 */

const MAILJET_SMTP_USER = process.env.MAILJET_SMTP_USER;
const MAILJET_SMTP_PASS = process.env.MAILJET_SMTP_PASS;
const EMAIL_FROM = '"Top Reps Orders" <TopReps-Orders@outlook.com>';


// All orders will be delivered here:
const ORDER_DESTINATION = 'Hayden4822@gmail.com';

// Mailjet SMTP Transporter
const transporter = nodemailer.createTransport({
  host: 'in-v3.mailjet.com',
  port: 587,
  secure: false, // must be false for 587
  auth: {
    user: MAILJET_SMTP_USER,
    pass: MAILJET_SMTP_PASS
  },
  tls: {
    rejectUnauthorized: false
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 10000
});

// Test SMTP connection on startup
transporter.verify((err) => {
  if (err) {
    console.error('Mailjet SMTP error:', err.message);
  } else {
    console.log('Mailjet SMTP ready to send emails.');
  }
});

// Handle orders from frontend
app.post('/api/order', async (req, res) => {
  try {
    const {
      name,
      phone,
      shoeName,
      shoeColour,
      shoeSize,
      address,
      amount,
      amountDisplay,
      reference,
      testMode
    } = req.body || {};

    if (!name || !phone || !shoeName || !shoeColour || !shoeSize || !address || !amountDisplay || !reference) {
      return res.status(400).send('Missing required fields.');
    }

    const subjectPrefix = testMode ? '[TEST ORDER]' : '[NEW ORDER]';
    const subject = `${subjectPrefix} ${shoeName} - ${reference}`;

    const html = `
      <div style="font-family: system-ui; font-size: 14px; color: #111827;">
        <h2>${testMode ? 'Test order (no real payment)' : 'New shoe order'}</h2>

        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Shoe:</strong> ${shoeName}</p>
        <p><strong>Colour:</strong> ${shoeColour}</p>
        <p><strong>Size:</strong> ${shoeSize}</p>

        <p><strong>Address:</strong><br>
        ${String(address || '').replace(/\n/g, '<br>')}</p>

        <p><strong>Amount:</strong> ${amountDisplay}</p>
        <p><strong>Reference:</strong> ${reference}</p>

        <hr>

        <p><strong>Mode:</strong> ${testMode ? 'TEST' : 'LIVE'}<br>
        <strong>Time:</strong> ${new Date().toLocaleString()}</p>
      </div>
    `;

    await transporter.sendMail({
      from: `"Shoe Orders" <${EMAIL_FROM}>`,
      to: ORDER_DESTINATION,
      subject,
      html
    });

    res.status(200).send('Email sent');
  } catch (err) {
    console.error('Failed to send order email:', err);
    res.status(500).send('Failed to send email');
  }
});

// Start backend
app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
