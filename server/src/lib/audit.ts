import { prisma } from './prisma.js';
import { logger } from './logger.js';

export interface AuditEntry {
  userId?: number | null;
  userEmail?: string | null;
  action: string;
  entity: string;
  entityId?: string | number | null;
  details?: Record<string, unknown> | string | null;
  ipAddress?: string | null;
}

export async function writeAuditLog(entry: AuditEntry): Promise<void> {
  try {
    const detailsStr =
      entry.details == null
        ? null
        : typeof entry.details === 'string'
          ? entry.details
          : JSON.stringify(entry.details);

    await prisma.auditLog.create({
      data: {
        userId: entry.userId ?? null,
        userEmail: entry.userEmail ?? null,
        action: entry.action,
        entity: entry.entity,
        entityId: entry.entityId != null ? String(entry.entityId) : null,
        details: detailsStr,
        ipAddress: entry.ipAddress ?? null,
      },
    });
  } catch (err) {
    logger.error({ err, entry }, 'Failed to write AuditLog');
  }
}
