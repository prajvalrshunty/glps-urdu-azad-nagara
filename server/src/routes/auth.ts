import bcrypt from 'bcryptjs';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { writeAuditLog } from '../lib/audit.js';
import { prisma } from '../lib/prisma.js';
import {
  clearAuthCookies,
  CSRF_COOKIE_NAME,
  requireAuth,
  requireCsrf,
  setAuthCookies,
  signSessionToken,
} from '../middleware/auth.js';
import { AppError } from '../middleware/error.js';
import { changePasswordSchema, loginSchema } from '../schemas/validation.js';

export const authRouter = Router();

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.LOGIN_RATE_LIMIT_MAX || 20),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many login attempts. Please wait 15 minutes and try again.',
    },
  },
});

authRouter.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

authRouter.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const normalizedEmail = email.toLowerCase();

    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!user || !user.isActive) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }

    if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
      const minutesLeft = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
      throw new AppError(
        423,
        'ACCOUNT_LOCKED',
        `Account temporarily locked due to multiple failed login attempts. Try again in ${minutesLeft} minute(s).`,
      );
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      const nextAttempts = user.failedAttempts + 1;
      const shouldLock = nextAttempts >= MAX_FAILED_ATTEMPTS;
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedAttempts: nextAttempts,
          lockedUntil: shouldLock ? new Date(Date.now() + LOCKOUT_DURATION_MS) : null,
        },
      });
      await writeAuditLog({
        userId: user.id,
        userEmail: user.email,
        action: shouldLock ? 'ACCOUNT_LOCKED' : 'LOGIN_FAILED',
        entity: 'User',
        entityId: user.id,
        details: { failedAttempts: nextAttempts },
        ipAddress: req.ip,
      });

      if (shouldLock) {
        throw new AppError(
          423,
          'ACCOUNT_LOCKED',
          'Account locked for 15 minutes after 5 failed login attempts.',
        );
      }
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      },
    });

    const token = signSessionToken(user);
    const csrfToken = setAuthCookies(res, token);

    await writeAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'LOGIN_SUCCESS',
      entity: 'User',
      entityId: user.id,
      ipAddress: req.ip,
    });

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        mustChangePassword: user.mustChangePassword,
      },
      csrfToken,
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    await writeAuditLog({
      userId: req.user?.id,
      userEmail: req.user?.email,
      action: 'LOGOUT',
      entity: 'User',
      entityId: req.user?.id,
      ipAddress: req.ip,
    });
    clearAuthCookies(res);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', requireAuth, (req, res) => {
  const csrfToken = req.cookies?.[CSRF_COOKIE_NAME] || null;
  res.json({
    user: req.user,
    csrfToken,
  });
});

authRouter.post(
  '/change-password',
  requireAuth,
  requireCsrf,
  async (req, res, next) => {
    try {
      const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
      const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
      if (!user) {
        throw new AppError(404, 'USER_NOT_FOUND', 'User not found.');
      }

      const ok = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!ok) {
        throw new AppError(400, 'INVALID_PASSWORD', 'Current password is incorrect.');
      }

      if (currentPassword === newPassword) {
        throw new AppError(
          400,
          'PASSWORD_REUSE',
          'New password must differ from your current password.',
        );
      }

      const passwordHash = await bcrypt.hash(newPassword, 12);
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash, mustChangePassword: false },
      });

      await writeAuditLog({
        userId: user.id,
        userEmail: user.email,
        action: 'CHANGE_PASSWORD',
        entity: 'User',
        entityId: user.id,
        ipAddress: req.ip,
      });

      res.json({ ok: true, mustChangePassword: false });
    } catch (err) {
      next(err);
    }
  },
);
