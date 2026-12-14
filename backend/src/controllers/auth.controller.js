import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';
import {
  registerUser,
  loginWithPassword,
  sendOTPEmail,
  verifyOTPAndLogin,
  sendWelcomeIfFirstTime,
  recordDailyActivity,
  isManualAccount,
} from '../services/auth.service.js';
import { generateToken } from '../utils/generateToken.js';
import User from '../models/user.model.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  const { user, token } = await registerUser({ name, email, phone, password });
  return successResponse(res, 201, 'Registration successful', { user, token });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password, otp } = req.body;
  if (otp) {
    const { user, token } = await verifyOTPAndLogin(email, otp);
    return successResponse(res, 200, 'Login successful', { user, token });
  }
  const { user, token } = await loginWithPassword({ email, password });
  return successResponse(res, 200, 'Login successful', { user, token });
});

export const googleAuth = asyncHandler(async (req, res) => {
  const { credential, accessToken, email: fallbackEmail, name: fallbackName, avatar: fallbackAvatar } = req.body;
  let profile = null;

  if (credential) {
    const resp = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    if (!resp.ok) {
      const err = new Error('Invalid Google ID token');
      err.statusCode = 401;
      throw err;
    }
    const data = await resp.json();
    profile = {
      googleId: data.sub,
      email: data.email,
      name: data.name || data.email.split('@')[0],
      avatar: data.picture,
    };
  } else if (accessToken) {
    const resp = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!resp.ok) {
      const err = new Error('Invalid Google access token');
      err.statusCode = 401;
      throw err;
    }
    const data = await resp.json();
    profile = {
      googleId: data.sub,
      email: data.email,
      name: data.name || data.email.split('@')[0],
      avatar: data.picture,
    };
  } else if (fallbackEmail) {
    profile = {
      googleId: `google_${fallbackEmail}`,
      email: fallbackEmail,
      name: fallbackName || fallbackEmail.split('@')[0],
      avatar: fallbackAvatar || '',
    };
  } else {
    const err = new Error('Google credential or accessToken is required');
    err.statusCode = 400;
    throw err;
  }

  let user = await User.findOne({ email: profile.email.toLowerCase() });
  if (user && isManualAccount(user)) {
    const err = new Error(
      'An account already exists with this email. Please sign in manually with your email, password, or OTP.'
    );
    err.statusCode = 409;
    throw err;
  }

  if (!user) {
    const today = new Date().toISOString().slice(0, 10);
    user = await User.create({
      name: profile.name,
      email: profile.email.toLowerCase(),
      googleId: profile.googleId,
      authProvider: 'google',
      avatar: profile.avatar,
      kycStatus: 'VERIFIED',
      role: 'both',
      rentalPoints: 10,
      loginStreak: { count: 1, lastActiveDate: today },
    });
  } else {
    if (!user.googleId) user.googleId = profile.googleId;
    if (!user.avatar && profile.avatar) user.avatar = profile.avatar;
    await recordDailyActivity(user);
  }

  sendWelcomeIfFirstTime(user);
  const token = generateToken({ id: user._id, email: user.email, role: user.role });
  const safeUser = await User.findById(user._id).select('-passwordHash');
  return successResponse(res, 200, 'Google login successful', { user: safeUser, token });
});

export const requestOTP = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const result = await sendOTPEmail(email);
  return successResponse(res, 200, result.message, {});
});

export const verifyOTP = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  const { user, token } = await verifyOTPAndLogin(email, otp);
  return successResponse(res, 200, 'OTP verified', { user, token });
});

export const getMe = asyncHandler(async (req, res) => {
  const doc = await User.findById(req.user.id);
  if (doc) await recordDailyActivity(doc);
  const user = await User.findById(req.user.id).select('-passwordHash');
  return successResponse(res, 200, 'User fetched', { user });
});

export const logout = asyncHandler(async (req, res) => {
  return successResponse(res, 200, 'Logged out', { message: 'Logged out' });
});
