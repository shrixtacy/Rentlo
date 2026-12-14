import nodemailer from 'nodemailer';

const isEmailConfigured = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  return (
    user &&
    pass &&
    !user.includes('placeholder') &&
    !pass.includes('placeholder')
  );
};

export const sendEmail = async (to, subject, html) => {
  if (!isEmailConfigured()) {
    const err = new Error('Email service not configured (set EMAIL_USER and EMAIL_PASS)');
    err.statusCode = 503;
    throw err;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: `"Rentlo" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });
};
