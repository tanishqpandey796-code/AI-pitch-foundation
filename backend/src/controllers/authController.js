import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  loginUser,
  logoutUser,
  refreshUserToken,
  registerUser,
} from '../services/authService.js';

export const register = asyncHandler(async (req, res) => {
  const result = await registerUser(req.body);
  res
    .status(201)
    .json(new ApiResponse(201, result, 'Account registered successfully'));
});

export const login = asyncHandler(async (req, res) => {
  const result = await loginUser(req.body);
  res.status(200).json(new ApiResponse(200, result, 'Login successful'));
});

export const refresh = asyncHandler(async (req, res) => {
  const result = await refreshUserToken(req.body.refreshToken);
  res
    .status(200)
    .json(new ApiResponse(200, result, 'Tokens refreshed successfully'));
});

export const logout = asyncHandler(async (req, res) => {
  await logoutUser(req.user._id);
  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
});

export const me = asyncHandler(async (req, res) => {
  res
    .status(200)
    .json(
      new ApiResponse(200, { user: req.user.toJSON() }, 'Current user profile')
    );
});
