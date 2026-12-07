import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import { AppError } from './error.js';

export const SESSION_COOKIE_NAME = 'glps_session';
export const CSRF_COOKIE_NAME = 'glps_csrf';

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: 'SUPER_ADMIN' | 'EDITOR';
  mustChangePassword: boolean;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function signSessionToken(user: {
  id: number;
  email: string;
  role: string;
}): string {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    env.jwtSecret,
    { expiresIn: '8h' },
  );
}

export function setAuthCookies(res: Response, token: string): string {
  const csrfToken = crypto.randomBytes(24).toString('hex');
  const cookieSecure = env.isProd;

  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: cookieSecure,
    sameSite: 'lax',
    path: '/',
    maxAge: 8 * 60 * 60 * 1000,
  });

  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: false,
    secure: cookieSecure,
    sameSite: 'lax',
    path: '/',
    maxAge: 8 * 60 * 60 * 1000,
  });

  return csrfToken;
}

export function clearAuthCookies(res: Response) {
  res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
  res.clearCookie(CSRF_COOKIE_NAME, { path: '/' });
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.[SESSION_COOKIE_NAME];
    if (!token || typeof token !== 'string') {
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.');
    }

    let payload: jwt.JwtPayload;
    try {
      payload = jwt.verify(token, env.jwtSecret) as jwt.JwtPayload;
    } catch {
      throw new AppError(401, 'INVALID_SESSION', 'Session expired or invalid. Please log in again.');
    }

    const userId = Number(payload.sub);
    if (!Number.isInteger(userId)) {
      throw new AppError(401, 'INVALID_SESSION', 'Invalid session token.');
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.isActive) {
      throw new AppError(401, 'UNAUTHORIZED', 'Account not found or disabled.');
    }

    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : 'EDITOR',
      mustChangePassword: user.mustChangePassword,
    };

    next();
  } catch (err) {
    next(err);
  }
}

export function requirePasswordChanged(req: Request, _res: Response, next: NextFunction) {
  if (req.user?.mustChangePassword) {
    return next(
      new AppError(
        403,
        'PASSWORD_CHANGE_REQUIRED',
        'You must change your initial password before accessing admin modules.',
      ),
    );
  }
  next();
}

export function requireRole(role: 'SUPER_ADMIN') {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Authentication required.'));
    }
    if (req.user.role !== role) {
      return next(
        new AppError(403, 'FORBIDDEN', 'You do not have permission to perform this action.'),
      );
    }
    next();
  };
}

export function requireCsrf(req: Request, _res: Response, next: NextFunction) {
  const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS']);
  if (safeMethods.has(req.method)) {
    return next();
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.header('X-CSRF-Token');

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return next(
      new AppError(403, 'CSRF_INVALID', 'Missing or invalid CSRF token.'),
    );
  }

  next();
}
