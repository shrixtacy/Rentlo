import bcrypt from 'bcryptjs';
import User from '../models/user.model.js';
import Otp from '../models/otp.model.js';
import { generateToken } from '../utils/generateToken.js';
import { generateOTP, hashOTP, verifyOTP } from '../utils/generateOTP.js';
import { sendEmail } from '../configs/email.config.js';
import { buildOtpEmailHtml, buildWelcomeEmailHtml } from '../utils/emailTemplates.js';

export const isGoogleAccount = (user) =>
  Boolean(user && (user.authProvider === 'google' || (user.googleId && !user.passwordHash)));

export const isManualAccount = (user) =>
  Boolean(user && user.authProvider === 'manual' && !user.googleId);

export async function recordDailyActivity(user) {
  if (!user) return;
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const yesterday = new Date(now.getTime() - 86400000).toISOString().slice(0, 10);

  const last = user.loginStreak?.lastActiveDate || '';
  if (last === today) return;

  let nextCount = 1;
  if (last === yesterday) {
    nextCount = (user.loginStreak?.count || 0) + 1;
  }

  if (nextCount >= 7) {
    user.rentalPoints = (user.rentalPoints || 0) + 5;
    nextCount = 0; // Awarded weekly 7/7 streak bonus (+5 pts)
  }

  user.loginStreak = { count: nextCount, lastActiveDate: today };
  await user.save();
}

export async function sendWelcomeIfFirstTime(user) {
  if (!user || user.welcomeEmailSent) return;
  try {
    const html = buildWelcomeEmailHtml({
      name: user.name,
      userCode: user.userCode,
      appUrl: process.env.CLIENT_URL || 'https://rentlo-app.vercel.app',
    });
    await sendEmail(user.email, 'Welcome to Rentlo — Your Member Pass is Ready', html);
    user.welcomeEmailSent = true;
    await user.save();
  } catch (err) {
    console.warn('Welcome email skipped:', err.message);
  }
}

export const registerUser = async ({ name, email, phone, password }) => {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    if (isGoogleAccount(existing)) {
      const err = new Error('This email is registered with Google. Please sign in with Google.');
      err.statusCode = 409;
      throw err;
    }
    const err = new Error('Email already registered');
    err.statusCode = 409;
    throw err;
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const today = new Date().toISOString().slice(0, 10);
  const user = await User.create({
    name,
    email: normalizedEmail,
    phone,
    passwordHash,
    authProvider: 'manual',
    rentalPoints: 10,
    loginStreak: { count: 1, lastActiveDate: today },
  });
  sendWelcomeIfFirstTime(user);
  const token = generateToken(user);
  return { user, token };
};

export const loginWithPassword = async ({ email, password }) => {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    const err = new Error('Invalid credentials');
    err.statusCode = 401;
    throw err;
  }
  if (isGoogleAccount(user)) {
    const err = new Error('This account uses Google Sign-In. Please click "Continue with Google".');
    err.statusCode = 409;
    throw err;
  }
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    const err = new Error('Invalid credentials');
    err.statusCode = 401;
    throw err;
  }
  await recordDailyActivity(user);
  const token = generateToken(user);
  return { user, token };
};

export const sendOTPEmail = async (email) => {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing && isGoogleAccount(existing)) {
    const err = new Error('This account is registered with Google. Please use "Continue with Google".');
    err.statusCode = 409;
    throw err;
  }
  const otp = generateOTP();
  const hashedOtp = await hashOTP(otp);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await Otp.deleteMany({ email: normalizedEmail, purpose: 'LOGIN' });
  await Otp.create({
    email: normalizedEmail,
    otp: hashedOtp,
    purpose: 'LOGIN',
    expiresAt,
  });

  const html = buildOtpEmailHtml({ otp });
  await sendEmail(normalizedEmail, 'Your Rentlo Sign-In Code', html);
  return { message: 'OTP sent to your email' };
};

export const verifyOTPAndLogin = async (email, otp) => {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing && isGoogleAccount(existing)) {
    const err = new Error('This account is registered with Google. Please use "Continue with Google".');
    err.statusCode = 409;
    throw err;
  }

  const cleanOtp = String(otp || '').trim();
  const otpDoc = await Otp.findOne({
    email: normalizedEmail,
    purpose: 'LOGIN',
    expiresAt: { $gt: new Date() },
  }).sort({ _id: -1 });

  if (!otpDoc) {
    const err = new Error('OTP expired or not found');
    err.statusCode = 401;
    throw err;
  }

  const valid = await verifyOTP(cleanOtp, otpDoc.otp);
  if (!valid) {
    const err = new Error('Invalid OTP');
    err.statusCode = 401;
    throw err;
  }

  let user = existing;
  if (!user) {
    const today = new Date().toISOString().slice(0, 10);
    user = await User.create({
      name: normalizedEmail.split('@')[0],
      email: normalizedEmail,
      authProvider: 'manual',
      kycStatus: 'VERIFIED',
      role: 'both',
      rentalPoints: 10,
      loginStreak: { count: 1, lastActiveDate: today },
    });
  } else {
    await recordDailyActivity(user);
  }

  await Otp.deleteOne({ _id: otpDoc._id });
  await sendWelcomeIfFirstTime(user);
  const token = generateToken(user);
  return { user, token };
};
