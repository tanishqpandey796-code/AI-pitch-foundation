import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from './ApiError.js';

function assertSecretsConfigured() {
  if (!env.jwtAccessSecret || !env.jwtRefreshSecret) {
    throw new ApiError(
      500,
      'JWT secrets are not configured in environment variables.'
    );
  }
}

export function generateAccessToken(user) {
  assertSecretsConfigured();
  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
    },
    env.jwtAccessSecret,
    { expiresIn: env.jwtAccessExpiresIn }
  );
}

export function generateRefreshToken(user) {
  assertSecretsConfigured();
  return jwt.sign(
    {
      sub: String(user._id),
      type: 'refresh',
      jti: crypto.randomUUID(),
    },
    env.jwtRefreshSecret,
    { expiresIn: env.jwtRefreshExpiresIn }
  );
}

export function verifyAccessToken(token) {
  assertSecretsConfigured();
  return jwt.verify(token, env.jwtAccessSecret);
}

export function verifyRefreshToken(token) {
  assertSecretsConfigured();
  return jwt.verify(token, env.jwtRefreshSecret);
}
