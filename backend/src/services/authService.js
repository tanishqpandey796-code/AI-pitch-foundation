import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { WorkerProfile } from '../models/WorkerProfile.js';
import {
  ACCOUNT_STATUSES,
  PUBLIC_REGISTER_ROLES,
  USER_ROLES,
} from '../constants/userRoles.js';
import { notifyActiveAdmins } from './notificationService.js';
import { ApiError } from '../utils/ApiError.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/generateToken.js';

function digestToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

async function issueAuthSession(user) {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  const refreshTokenHash = await bcrypt.hash(digestToken(refreshToken), 10);

  await User.findByIdAndUpdate(user._id, { refreshTokenHash });

  return {
    user: user.toJSON(),
    accessToken,
    refreshToken,
  };
}

export async function registerUser(payload) {
  if (!PUBLIC_REGISTER_ROLES.includes(payload.role)) {
    throw new ApiError(
      403,
      'Public registration is restricted to customer and worker accounts'
    );
  }

  const existing = await User.findOne({
    $or: [{ email: payload.email.toLowerCase() }, { phone: payload.phone }],
  });

  if (existing) {
    throw new ApiError(
      409,
      'An account with this email or phone number already exists'
    );
  }

  const user = await User.create({
    name: payload.name,
    email: payload.email.toLowerCase(),
    phone: payload.phone,
    passwordHash: payload.password,
    role: payload.role,
    accountStatus: ACCOUNT_STATUSES.ACTIVE,
  });

  if (user.role === USER_ROLES.WORKER) {
    await WorkerProfile.create({
      user: user._id,
      profession: payload.profession || 'Service Professional',
      experienceYears: payload.experienceYears ?? 0,
    });

    await notifyActiveAdmins({
      title: 'New Worker Registration',
      message: `${user.name} (${payload.profession || 'Service Professional'}) registered and awaits verification.`,
      type: 'verification',
    });
  }

  return issueAuthSession(user);
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    '+passwordHash'
  );

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (user.accountStatus !== ACCOUNT_STATUSES.ACTIVE) {
    throw new ApiError(
      403,
      `Account is ${user.accountStatus}. Please contact support.`
    );
  }

  return issueAuthSession(user);
}

export async function refreshUserToken(refreshToken) {
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  if (decoded.type !== 'refresh') {
    throw new ApiError(401, 'Invalid refresh token type');
  }

  const user = await User.findById(decoded.sub).select('+refreshTokenHash');
  if (!user || !user.refreshTokenHash) {
    throw new ApiError(401, 'Refresh session is no longer active');
  }

  const matches = await bcrypt.compare(
    digestToken(refreshToken),
    user.refreshTokenHash
  );
  if (!matches) {
    throw new ApiError(401, 'Refresh token mismatch');
  }

  if (user.accountStatus !== ACCOUNT_STATUSES.ACTIVE) {
    throw new ApiError(
      403,
      `Account is ${user.accountStatus}. Refresh denied.`
    );
  }

  return issueAuthSession(user);
}

export async function logoutUser(userId) {
  await User.findByIdAndUpdate(userId, { refreshTokenHash: null });
}
