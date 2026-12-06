import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  loginUser,
  logoutUser,
  refreshUserToken,
  registerUser,
} from '../services/authService.js';

const REFRESH_COOKIE_NAME = 'refreshToken';

function getRefreshCookieOptions() {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
    path: '/api/v1/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

export const register = asyncHandler(async (req, res) => {
  const result = await registerUser(req.body);
  res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, getRefreshCookieOptions());
  res
    .status(201)
    .json(new ApiResponse(201, result, 'Account registered successfully'));
});

export const login = asyncHandler(async (req, res) => {
  const result = await loginUser(req.body);
  res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, getRefreshCookieOptions());
  res.status(200).json(new ApiResponse(200, result, 'Login successful'));
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
  if (!token) {
    throw new ApiError(400, 'Refresh token is required');
  }
  const result = await refreshUserToken(token);
  res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, getRefreshCookieOptions());
  res
    .status(200)
    .json(new ApiResponse(200, result, 'Tokens refreshed successfully'));
});

export const logout = asyncHandler(async (req, res) => {
  await logoutUser(req.user._id);
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
    path: '/api/v1/auth',
  });
  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
});

export const me = asyncHandler(async (req, res) => {
  res
    .status(200)
    .json(
      new ApiResponse(200, { user: req.user.toJSON() }, 'Current user profile')
    );
});
