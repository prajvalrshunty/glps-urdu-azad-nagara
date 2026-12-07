import bcrypt from 'bcryptjs';
import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { writeAuditLog } from '../lib/audit.js';
import { testSmtpConnection } from '../lib/mailer.js';
import { prisma } from '../lib/prisma.js';
import { sanitizePlainText, sanitizeRichText } from '../lib/sanitize.js';
import { computeDataCheckWarnings, computeDerivedMetrics } from '../lib/stats.js';
import {
  ALLOWED_ATTACHMENT_MIMES,
  ALLOWED_IMAGE_MIMES,
  MAX_UPLOAD_BYTES,
  uploadStorage,
} from '../lib/upload.js';
import {
  requireAuth,
  requireCsrf,
  requirePasswordChanged,
  requireRole,
} from '../middleware/auth.js';
import { AppError } from '../middleware/error.js';
import {
  albumInputSchema,
  createUserSchema,
  eventInputSchema,
  noticeInputSchema,
  pageUpdateSchema,
  programmeInputSchema,
  schoolUpdateSchema,
  settingsUpdateSchema,
  staffInputSchema,
  statsUpdateSchema,
  updateUserSchema,
} from '../schemas/validation.js';

export const adminRouter = Router();

const uploadMemory = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES },
});

function makeSlug(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  return `${base || 'item'}-${Date.now().toString(36)}`;
}

function escapeCsvCell(val: string | number | boolean | null | undefined): string {
  const str = val == null ? '' : String(val);
  // Prevent CSV formula injection
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

adminRouter.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

adminRouter.use(requireAuth, requireCsrf, requirePasswordChanged);

// 1. Dashboard & Internal Survey Notes
adminRouter.get('/dashboard', async (_req, res, next) => {
  try {
    const [
      school,
      stats,
      noticesTotal,
      noticesPublished,
      eventsTotal,
      albumsTotal,
      staffTotal,
      unreadEnquiries,
      totalEnquiries,
      unreadMessages,
      totalMessages,
      recentEnquiries,
      recentMessages,
      internalNotes,
    ] = await Promise.all([
      prisma.school.findUnique({ where: { id: 1 } }),
      prisma.stats.findFirst({ where: { isCurrent: true } }),
      prisma.notice.count(),
      prisma.notice.count({ where: { status: 'PUBLISHED' } }),
      prisma.event.count(),
      prisma.galleryAlbum.count(),
      prisma.staffMember.count(),
      prisma.enquiry.count({ where: { isRead: false } }),
      prisma.enquiry.count(),
      prisma.contactMessage.count({ where: { isRead: false } }),
      prisma.contactMessage.count(),
      prisma.enquiry.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
      prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
      prisma.internalNote.findMany({ orderBy: { createdAt: 'desc' } }),
    ]);

    const dataChecks =
      school && stats ? computeDataCheckWarnings(stats, school) : [];
    const derived = stats ? computeDerivedMetrics(stats, school) : null;

    res.json({
      counts: {
        noticesTotal,
        noticesPublished,
        eventsTotal,
        albumsTotal,
        staffTotal,
        unreadEnquiries,
        totalEnquiries,
        unreadMessages,
        totalMessages,
      },
      recentEnquiries,
      recentMessages,
      dataChecks,
      derived,
      internalNotes,
    });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/internal-notes/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const body = z
      .object({
        status: z.enum(['OPEN', 'RESOLVED']),
        resolutionNote: z.string().trim().max(1000).nullable().optional(),
      })
      .parse(req.body);

    const existing = await prisma.internalNote.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, 'NOT_FOUND', 'Internal note not found.');

    const updated = await prisma.internalNote.update({
      where: { id },
      data: {
        status: body.status,
        resolutionNote:
          body.resolutionNote != null ? sanitizePlainText(body.resolutionNote) : existing.resolutionNote,
        resolvedAt: body.status === 'RESOLVED' ? new Date() : null,
        resolvedByEmail: body.status === 'RESOLVED' ? req.user!.email : null,
      },
    });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: body.status === 'RESOLVED' ? 'RESOLVE_INTERNAL_NOTE' : 'REOPEN_INTERNAL_NOTE',
      entity: 'InternalNote',
      entityId: id,
      details: { status: body.status, resolutionNote: updated.resolutionNote },
      ipAddress: req.ip,
    });

    res.json({ note: updated });
  } catch (err) {
    next(err);
  }
});

// 2. School Profile & Stats
adminRouter.get('/school', async (_req, res, next) => {
  try {
    const school = await prisma.school.findUnique({ where: { id: 1 } });
    if (!school) throw new AppError(404, 'NOT_FOUND', 'School profile not found.');
    res.json({ school });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/school', async (req, res, next) => {
  try {
    const parsed = schoolUpdateSchema.parse(req.body);
    const updated = await prisma.school.update({
      where: { id: 1 },
      data: {
        nameEn: sanitizePlainText(parsed.nameEn),
        nameUr: sanitizePlainText(parsed.nameUr),
        nameKn: sanitizePlainText(parsed.nameKn),
        shortName: sanitizePlainText(parsed.shortName),
        headMaster: sanitizePlainText(parsed.headMaster),
        headMasterPhone: sanitizePlainText(parsed.headMasterPhone),
        landAreaAcres: parsed.landAreaAcres,
        taglineEn: parsed.taglineEn ? sanitizePlainText(parsed.taglineEn) : null,
        taglineUr: parsed.taglineUr ? sanitizePlainText(parsed.taglineUr) : null,
        taglineKn: parsed.taglineKn ? sanitizePlainText(parsed.taglineKn) : null,
        addressEn: parsed.addressEn ? sanitizePlainText(parsed.addressEn) : null,
        addressUr: parsed.addressUr ? sanitizePlainText(parsed.addressUr) : null,
        addressKn: parsed.addressKn ? sanitizePlainText(parsed.addressKn) : null,
        mapLat: parsed.mapLat ?? null,
        mapLng: parsed.mapLng ?? null,
        logoUrl: parsed.logoUrl ?? null,
      },
    });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'UPDATE_SCHOOL_PROFILE',
      entity: 'School',
      entityId: 1,
      details: { headMaster: updated.headMaster, landAreaAcres: updated.landAreaAcres },
      ipAddress: req.ip,
    });

    res.json({ school: updated });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/stats/history', async (_req, res, next) => {
  try {
    const history = await prisma.stats.findMany({
      orderBy: { version: 'desc' },
      take: 25,
    });
    res.json({ items: history });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/stats', async (req, res, next) => {
  try {
    const parsed = statsUpdateSchema.parse(req.body);
    const current = await prisma.stats.findFirst({ where: { isCurrent: true } });
    const nextVersion = (current?.version ?? 0) + 1;

    const created = await prisma.$transaction(async (tx) => {
      await tx.stats.updateMany({
        where: { isCurrent: true },
        data: { isCurrent: false },
      });
      return tx.stats.create({
        data: {
          ...parsed,
          pendingGrantScheme: parsed.pendingGrantScheme
            ? sanitizePlainText(parsed.pendingGrantScheme)
            : null,
          changeReason: parsed.changeReason
            ? sanitizePlainText(parsed.changeReason)
            : 'Updated via Admin Panel',
          updatedByEmail: req.user!.email,
          version: nextVersion,
          isCurrent: true,
        },
      });
    });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'UPDATE_STATS',
      entity: 'Stats',
      entityId: created.id,
      details: {
        version: nextVersion,
        total: created.total,
        teachers: created.teachers,
        changeReason: created.changeReason,
      },
      ipAddress: req.ip,
    });

    res.json({ stats: created });
  } catch (err) {
    next(err);
  }
});

// 3. Notices CRUD
adminRouter.get('/notices', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize || 20)));
    const [items, total] = await Promise.all([
      prisma.notice.findMany({
        orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.notice.count(),
    ]);
    res.json({ items, pagination: { page, pageSize, total } });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/notices', async (req, res, next) => {
  try {
    const parsed = noticeInputSchema.parse(req.body);
    const notice = await prisma.notice.create({
      data: {
        slug: makeSlug(parsed.titleEn),
        category: parsed.category,
        status: parsed.status,
        isPinned: parsed.isPinned,
        publishedAt: parsed.status === 'PUBLISHED' ? new Date() : null,
        titleEn: sanitizePlainText(parsed.titleEn),
        titleUr: parsed.titleUr ? sanitizePlainText(parsed.titleUr) : null,
        titleKn: parsed.titleKn ? sanitizePlainText(parsed.titleKn) : null,
        bodyEn: sanitizeRichText(parsed.bodyEn),
        bodyUr: parsed.bodyUr ? sanitizeRichText(parsed.bodyUr) : null,
        bodyKn: parsed.bodyKn ? sanitizeRichText(parsed.bodyKn) : null,
        attachmentUrl: parsed.attachmentUrl || null,
        attachmentName: parsed.attachmentName ? sanitizePlainText(parsed.attachmentName) : null,
        attachmentType: parsed.attachmentType || null,
      },
    });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'CREATE_NOTICE',
      entity: 'Notice',
      entityId: notice.id,
      details: { titleEn: notice.titleEn, status: notice.status },
      ipAddress: req.ip,
    });

    res.status(201).json({ notice });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/notices/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.notice.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, 'NOT_FOUND', 'Notice not found.');

    const parsed = noticeInputSchema.parse(req.body);
    const publishedAt =
      parsed.status === 'PUBLISHED' ? existing.publishedAt || new Date() : null;

    const notice = await prisma.notice.update({
      where: { id },
      data: {
        category: parsed.category,
        status: parsed.status,
        isPinned: parsed.isPinned,
        publishedAt,
        titleEn: sanitizePlainText(parsed.titleEn),
        titleUr: parsed.titleUr ? sanitizePlainText(parsed.titleUr) : null,
        titleKn: parsed.titleKn ? sanitizePlainText(parsed.titleKn) : null,
        bodyEn: sanitizeRichText(parsed.bodyEn),
        bodyUr: parsed.bodyUr ? sanitizeRichText(parsed.bodyUr) : null,
        bodyKn: parsed.bodyKn ? sanitizeRichText(parsed.bodyKn) : null,
        attachmentUrl: parsed.attachmentUrl ?? null,
        attachmentName: parsed.attachmentName ? sanitizePlainText(parsed.attachmentName) : null,
        attachmentType: parsed.attachmentType ?? null,
      },
    });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'UPDATE_NOTICE',
      entity: 'Notice',
      entityId: notice.id,
      details: { titleEn: notice.titleEn, status: notice.status },
      ipAddress: req.ip,
    });

    res.json({ notice });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/notices/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.notice.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, 'NOT_FOUND', 'Notice not found.');

    if (existing.attachmentUrl) {
      await uploadStorage.deleteFile(existing.attachmentUrl);
    }
    await prisma.notice.delete({ where: { id } });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'DELETE_NOTICE',
      entity: 'Notice',
      entityId: id,
      details: { titleEn: existing.titleEn },
      ipAddress: req.ip,
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// 4. Events CRUD
adminRouter.get('/events', async (_req, res, next) => {
  try {
    const items = await prisma.event.findMany({ orderBy: { startDate: 'desc' } });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/events', async (req, res, next) => {
  try {
    const parsed = eventInputSchema.parse(req.body);
    const event = await prisma.event.create({
      data: {
        slug: makeSlug(parsed.titleEn),
        status: parsed.status,
        titleEn: sanitizePlainText(parsed.titleEn),
        titleUr: parsed.titleUr ? sanitizePlainText(parsed.titleUr) : null,
        titleKn: parsed.titleKn ? sanitizePlainText(parsed.titleKn) : null,
        descriptionEn: sanitizePlainText(parsed.descriptionEn),
        descriptionUr: parsed.descriptionUr ? sanitizePlainText(parsed.descriptionUr) : null,
        descriptionKn: parsed.descriptionKn ? sanitizePlainText(parsed.descriptionKn) : null,
        locationEn: parsed.locationEn ? sanitizePlainText(parsed.locationEn) : null,
        locationUr: parsed.locationUr ? sanitizePlainText(parsed.locationUr) : null,
        locationKn: parsed.locationKn ? sanitizePlainText(parsed.locationKn) : null,
        startDate: new Date(parsed.startDate),
        endDate: parsed.endDate ? new Date(parsed.endDate) : null,
        allDay: parsed.allDay,
      },
    });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'CREATE_EVENT',
      entity: 'Event',
      entityId: event.id,
      details: { titleEn: event.titleEn, status: event.status },
      ipAddress: req.ip,
    });

    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/events/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, 'NOT_FOUND', 'Event not found.');

    const parsed = eventInputSchema.parse(req.body);
    const event = await prisma.event.update({
      where: { id },
      data: {
        status: parsed.status,
        titleEn: sanitizePlainText(parsed.titleEn),
        titleUr: parsed.titleUr ? sanitizePlainText(parsed.titleUr) : null,
        titleKn: parsed.titleKn ? sanitizePlainText(parsed.titleKn) : null,
        descriptionEn: sanitizePlainText(parsed.descriptionEn),
        descriptionUr: parsed.descriptionUr ? sanitizePlainText(parsed.descriptionUr) : null,
        descriptionKn: parsed.descriptionKn ? sanitizePlainText(parsed.descriptionKn) : null,
        locationEn: parsed.locationEn ? sanitizePlainText(parsed.locationEn) : null,
        locationUr: parsed.locationUr ? sanitizePlainText(parsed.locationUr) : null,
        locationKn: parsed.locationKn ? sanitizePlainText(parsed.locationKn) : null,
        startDate: new Date(parsed.startDate),
        endDate: parsed.endDate ? new Date(parsed.endDate) : null,
        allDay: parsed.allDay,
      },
    });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'UPDATE_EVENT',
      entity: 'Event',
      entityId: event.id,
      details: { titleEn: event.titleEn, status: event.status },
      ipAddress: req.ip,
    });

    res.json({ event });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/events/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, 'NOT_FOUND', 'Event not found.');
    await prisma.event.delete({ where: { id } });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'DELETE_EVENT',
      entity: 'Event',
      entityId: id,
      details: { titleEn: existing.titleEn },
      ipAddress: req.ip,
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// 5. Gallery Albums & Images (with mandatory consent check §9)
adminRouter.get('/gallery', async (_req, res, next) => {
  try {
    const items = await prisma.galleryAlbum.findMany({
      orderBy: { createdAt: 'desc' },
      include: { images: { orderBy: { sortOrder: 'asc' } } },
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/gallery', async (req, res, next) => {
  try {
    const parsed = albumInputSchema.parse(req.body);
    const album = await prisma.galleryAlbum.create({
      data: {
        slug: makeSlug(parsed.titleEn),
        status: parsed.status,
        titleEn: sanitizePlainText(parsed.titleEn),
        titleUr: parsed.titleUr ? sanitizePlainText(parsed.titleUr) : null,
        titleKn: parsed.titleKn ? sanitizePlainText(parsed.titleKn) : null,
        descriptionEn: parsed.descriptionEn ? sanitizePlainText(parsed.descriptionEn) : null,
        descriptionUr: parsed.descriptionUr ? sanitizePlainText(parsed.descriptionUr) : null,
        descriptionKn: parsed.descriptionKn ? sanitizePlainText(parsed.descriptionKn) : null,
        eventDate: parsed.eventDate ? new Date(parsed.eventDate) : null,
      },
      include: { images: true },
    });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'CREATE_ALBUM',
      entity: 'GalleryAlbum',
      entityId: album.id,
      details: { titleEn: album.titleEn },
      ipAddress: req.ip,
    });

    res.status(201).json({ album });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/gallery/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.galleryAlbum.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, 'NOT_FOUND', 'Album not found.');

    const parsed = albumInputSchema.parse(req.body);
    const album = await prisma.galleryAlbum.update({
      where: { id },
      data: {
        status: parsed.status,
        titleEn: sanitizePlainText(parsed.titleEn),
        titleUr: parsed.titleUr ? sanitizePlainText(parsed.titleUr) : null,
        titleKn: parsed.titleKn ? sanitizePlainText(parsed.titleKn) : null,
        descriptionEn: parsed.descriptionEn ? sanitizePlainText(parsed.descriptionEn) : null,
        descriptionUr: parsed.descriptionUr ? sanitizePlainText(parsed.descriptionUr) : null,
        descriptionKn: parsed.descriptionKn ? sanitizePlainText(parsed.descriptionKn) : null,
        eventDate: parsed.eventDate ? new Date(parsed.eventDate) : null,
      },
      include: { images: true },
    });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'UPDATE_ALBUM',
      entity: 'GalleryAlbum',
      entityId: album.id,
      ipAddress: req.ip,
    });

    res.json({ album });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/gallery/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.galleryAlbum.findUnique({
      where: { id },
      include: { images: true },
    });
    if (!existing) throw new AppError(404, 'NOT_FOUND', 'Album not found.');

    for (const img of existing.images) {
      await uploadStorage.deleteFile(img.url);
      if (img.thumbnailUrl) await uploadStorage.deleteFile(img.thumbnailUrl);
    }
    await prisma.galleryAlbum.delete({ where: { id } });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'DELETE_ALBUM',
      entity: 'GalleryAlbum',
      entityId: id,
      ipAddress: req.ip,
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.post(
  '/gallery/:id/images',
  uploadMemory.single('image'),
  async (req, res, next) => {
    try {
      const albumId = Number(req.params.id);
      const album = await prisma.galleryAlbum.findUnique({ where: { id: albumId } });
      if (!album) throw new AppError(404, 'NOT_FOUND', 'Album not found.');

      const consentConfirmed = req.body.consentConfirmed === 'true';
      if (!consentConfirmed) {
        throw new AppError(
          400,
          'CONSENT_REQUIRED',
          'You must confirm parental consent or that no identifiable children appear in the image.',
        );
      }

      if (!req.file || !ALLOWED_IMAGE_MIMES.has(req.file.mimetype)) {
        throw new AppError(400, 'INVALID_FILE', 'Please upload a valid jpg, png, or webp image.');
      }

      const altText = sanitizePlainText(String(req.body.altText || ''));
      if (altText.length < 3) {
        throw new AppError(400, 'ALT_TEXT_REQUIRED', 'Descriptive alt text (min 3 chars) is required.');
      }

      const stored = await uploadStorage.saveImage(
        req.file.buffer,
        req.file.originalname,
        'gallery',
        true,
      );

      const image = await prisma.galleryImage.create({
        data: {
          albumId,
          url: stored.url,
          thumbnailUrl: stored.thumbnailUrl || stored.url,
          altText,
          captionEn: req.body.captionEn ? sanitizePlainText(String(req.body.captionEn)) : null,
          captionUr: req.body.captionUr ? sanitizePlainText(String(req.body.captionUr)) : null,
          captionKn: req.body.captionKn ? sanitizePlainText(String(req.body.captionKn)) : null,
          consentConfirmed: true,
        },
      });

      await writeAuditLog({
        userId: req.user!.id,
        userEmail: req.user!.email,
        action: 'UPLOAD_GALLERY_IMAGE',
        entity: 'GalleryImage',
        entityId: image.id,
        details: { albumId, altText },
        ipAddress: req.ip,
      });

      res.status(201).json({ image });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.delete('/gallery/images/:imageId', async (req, res, next) => {
  try {
    const imageId = Number(req.params.imageId);
    const img = await prisma.galleryImage.findUnique({ where: { id: imageId } });
    if (!img) throw new AppError(404, 'NOT_FOUND', 'Image not found.');

    await uploadStorage.deleteFile(img.url);
    if (img.thumbnailUrl) await uploadStorage.deleteFile(img.thumbnailUrl);
    await prisma.galleryImage.delete({ where: { id: imageId } });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'DELETE_GALLERY_IMAGE',
      entity: 'GalleryImage',
      entityId: imageId,
      ipAddress: req.ip,
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// 6. Staff CRUD
adminRouter.get('/staff', async (_req, res, next) => {
  try {
    const items = await prisma.staffMember.findMany({
      orderBy: [{ isHeadMaster: 'desc' }, { sortOrder: 'asc' }, { id: 'asc' }],
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/staff', async (req, res, next) => {
  try {
    const parsed = staffInputSchema.parse(req.body);
    const member = await prisma.staffMember.create({
      data: {
        status: parsed.status,
        nameEn: sanitizePlainText(parsed.nameEn),
        nameUr: parsed.nameUr ? sanitizePlainText(parsed.nameUr) : null,
        nameKn: parsed.nameKn ? sanitizePlainText(parsed.nameKn) : null,
        roleEn: sanitizePlainText(parsed.roleEn),
        roleUr: parsed.roleUr ? sanitizePlainText(parsed.roleUr) : null,
        roleKn: parsed.roleKn ? sanitizePlainText(parsed.roleKn) : null,
        subjectEn: parsed.subjectEn ? sanitizePlainText(parsed.subjectEn) : null,
        subjectUr: parsed.subjectUr ? sanitizePlainText(parsed.subjectUr) : null,
        subjectKn: parsed.subjectKn ? sanitizePlainText(parsed.subjectKn) : null,
        qualificationEn: parsed.qualificationEn ? sanitizePlainText(parsed.qualificationEn) : null,
        qualificationUr: parsed.qualificationUr ? sanitizePlainText(parsed.qualificationUr) : null,
        qualificationKn: parsed.qualificationKn ? sanitizePlainText(parsed.qualificationKn) : null,
        photoUrl: parsed.photoUrl || null,
        isHeadMaster: parsed.isHeadMaster,
        sortOrder: parsed.sortOrder,
      },
    });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'CREATE_STAFF',
      entity: 'StaffMember',
      entityId: member.id,
      details: { nameEn: member.nameEn },
      ipAddress: req.ip,
    });

    res.status(201).json({ staff: member });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/staff/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.staffMember.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, 'NOT_FOUND', 'Staff member not found.');

    const parsed = staffInputSchema.parse(req.body);
    const member = await prisma.staffMember.update({
      where: { id },
      data: {
        status: parsed.status,
        nameEn: sanitizePlainText(parsed.nameEn),
        nameUr: parsed.nameUr ? sanitizePlainText(parsed.nameUr) : null,
        nameKn: parsed.nameKn ? sanitizePlainText(parsed.nameKn) : null,
        roleEn: sanitizePlainText(parsed.roleEn),
        roleUr: parsed.roleUr ? sanitizePlainText(parsed.roleUr) : null,
        roleKn: parsed.roleKn ? sanitizePlainText(parsed.roleKn) : null,
        subjectEn: parsed.subjectEn ? sanitizePlainText(parsed.subjectEn) : null,
        subjectUr: parsed.subjectUr ? sanitizePlainText(parsed.subjectUr) : null,
        subjectKn: parsed.subjectKn ? sanitizePlainText(parsed.subjectKn) : null,
        qualificationEn: parsed.qualificationEn ? sanitizePlainText(parsed.qualificationEn) : null,
        qualificationUr: parsed.qualificationUr ? sanitizePlainText(parsed.qualificationUr) : null,
        qualificationKn: parsed.qualificationKn ? sanitizePlainText(parsed.qualificationKn) : null,
        photoUrl: parsed.photoUrl ?? null,
        isHeadMaster: parsed.isHeadMaster,
        sortOrder: parsed.sortOrder,
      },
    });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'UPDATE_STAFF',
      entity: 'StaffMember',
      entityId: id,
      ipAddress: req.ip,
    });

    res.json({ staff: member });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/staff/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.staffMember.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, 'NOT_FOUND', 'Staff member not found.');
    if (existing.photoUrl) await uploadStorage.deleteFile(existing.photoUrl);
    await prisma.staffMember.delete({ where: { id } });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'DELETE_STAFF',
      entity: 'StaffMember',
      entityId: id,
      ipAddress: req.ip,
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// 7. Programmes CRUD
adminRouter.get('/programmes', async (_req, res, next) => {
  try {
    const items = await prisma.programme.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/programmes', async (req, res, next) => {
  try {
    const parsed = programmeInputSchema.parse(req.body);
    const programme = await prisma.programme.create({
      data: {
        slug: makeSlug(parsed.titleEn),
        status: parsed.status,
        titleEn: sanitizePlainText(parsed.titleEn),
        titleUr: parsed.titleUr ? sanitizePlainText(parsed.titleUr) : null,
        titleKn: parsed.titleKn ? sanitizePlainText(parsed.titleKn) : null,
        summaryEn: sanitizePlainText(parsed.summaryEn),
        summaryUr: parsed.summaryUr ? sanitizePlainText(parsed.summaryUr) : null,
        summaryKn: parsed.summaryKn ? sanitizePlainText(parsed.summaryKn) : null,
        detailsEn: sanitizeRichText(parsed.detailsEn),
        detailsUr: parsed.detailsUr ? sanitizeRichText(parsed.detailsUr) : null,
        detailsKn: parsed.detailsKn ? sanitizeRichText(parsed.detailsKn) : null,
        iconName: parsed.iconName,
        sortOrder: parsed.sortOrder,
      },
    });
    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'CREATE_PROGRAMME',
      entity: 'Programme',
      entityId: programme.id,
      ipAddress: req.ip,
    });
    res.status(201).json({ programme });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/programmes/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.programme.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, 'NOT_FOUND', 'Programme not found.');

    const parsed = programmeInputSchema.parse(req.body);
    const programme = await prisma.programme.update({
      where: { id },
      data: {
        status: parsed.status,
        titleEn: sanitizePlainText(parsed.titleEn),
        titleUr: parsed.titleUr ? sanitizePlainText(parsed.titleUr) : null,
        titleKn: parsed.titleKn ? sanitizePlainText(parsed.titleKn) : null,
        summaryEn: sanitizePlainText(parsed.summaryEn),
        summaryUr: parsed.summaryUr ? sanitizePlainText(parsed.summaryUr) : null,
        summaryKn: parsed.summaryKn ? sanitizePlainText(parsed.summaryKn) : null,
        detailsEn: sanitizeRichText(parsed.detailsEn),
        detailsUr: parsed.detailsUr ? sanitizeRichText(parsed.detailsUr) : null,
        detailsKn: parsed.detailsKn ? sanitizeRichText(parsed.detailsKn) : null,
        iconName: parsed.iconName,
        sortOrder: parsed.sortOrder,
      },
    });
    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'UPDATE_PROGRAMME',
      entity: 'Programme',
      entityId: id,
      ipAddress: req.ip,
    });
    res.json({ programme });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/programmes/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.programme.delete({ where: { id } });
    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'DELETE_PROGRAMME',
      entity: 'Programme',
      entityId: id,
      ipAddress: req.ip,
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// 8. Pages CRUD
adminRouter.get('/pages', async (_req, res, next) => {
  try {
    const items = await prisma.page.findMany({ orderBy: { slug: 'asc' } });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/pages/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;
    const parsed = pageUpdateSchema.parse(req.body);
    const page = await prisma.page.upsert({
      where: { slug },
      update: {
        status: parsed.status,
        titleEn: sanitizePlainText(parsed.titleEn),
        titleUr: parsed.titleUr ? sanitizePlainText(parsed.titleUr) : null,
        titleKn: parsed.titleKn ? sanitizePlainText(parsed.titleKn) : null,
        contentEn: sanitizeRichText(parsed.contentEn),
        contentUr: parsed.contentUr ? sanitizeRichText(parsed.contentUr) : null,
        contentKn: parsed.contentKn ? sanitizeRichText(parsed.contentKn) : null,
        isPlaceholder: parsed.isPlaceholder,
      },
      create: {
        slug,
        status: parsed.status,
        titleEn: sanitizePlainText(parsed.titleEn),
        titleUr: parsed.titleUr ? sanitizePlainText(parsed.titleUr) : null,
        titleKn: parsed.titleKn ? sanitizePlainText(parsed.titleKn) : null,
        contentEn: sanitizeRichText(parsed.contentEn),
        contentUr: parsed.contentUr ? sanitizeRichText(parsed.contentUr) : null,
        contentKn: parsed.contentKn ? sanitizeRichText(parsed.contentKn) : null,
        isPlaceholder: parsed.isPlaceholder,
      },
    });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'UPDATE_PAGE',
      entity: 'Page',
      entityId: slug,
      ipAddress: req.ip,
    });

    res.json({ page });
  } catch (err) {
    next(err);
  }
});

// 9. Enquiries & Contact Messages + CSV + Retention Purge
adminRouter.get('/enquiries', async (_req, res, next) => {
  try {
    const items = await prisma.enquiry.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/enquiries/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const parsed = z
      .object({
        isRead: z.boolean().optional(),
        status: z.enum(['NEW', 'CONTACTED', 'ARCHIVED']).optional(),
      })
      .parse(req.body);

    const enquiry = await prisma.enquiry.update({
      where: { id },
      data: parsed,
    });
    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'UPDATE_ENQUIRY',
      entity: 'Enquiry',
      entityId: id,
      details: parsed,
      ipAddress: req.ip,
    });
    res.json({ enquiry });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/enquiries/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.enquiry.delete({ where: { id } });
    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'DELETE_ENQUIRY',
      entity: 'Enquiry',
      entityId: id,
      ipAddress: req.ip,
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/enquiries.csv', async (_req, res, next) => {
  try {
    const items = await prisma.enquiry.findMany({ orderBy: { createdAt: 'desc' } });
    const header = ['ID', 'Parent Name', 'Phone', 'Child Name', 'Class Sought', 'Message', 'Status', 'Read', 'Submitted At'];
    const rows = items.map((e) =>
      [
        e.id,
        e.parentName,
        e.phone,
        e.childName,
        e.classSought,
        e.message || '',
        e.status,
        e.isRead ? 'Yes' : 'No',
        e.createdAt.toISOString(),
      ]
        .map(escapeCsvCell)
        .join(','),
    );
    const csv = [header.join(','), ...rows].join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="enquiries.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/enquiries/purge', async (req, res, next) => {
  try {
    const setting = await prisma.setting.findUnique({ where: { key: 'retention_months' } });
    const months = Number(req.body?.months || setting?.value || 12);
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - months);

    const [deletedEnquiries, deletedMessages] = await Promise.all([
      prisma.enquiry.deleteMany({ where: { createdAt: { lt: cutoff } } }),
      prisma.contactMessage.deleteMany({ where: { createdAt: { lt: cutoff } } }),
    ]);

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'PURGE_OLD_SUBMISSIONS',
      entity: 'Retention',
      details: {
        months,
        deletedEnquiries: deletedEnquiries.count,
        deletedMessages: deletedMessages.count,
      },
      ipAddress: req.ip,
    });

    res.json({
      deletedEnquiries: deletedEnquiries.count,
      deletedMessages: deletedMessages.count,
    });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/contact-messages', async (_req, res, next) => {
  try {
    const items = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/contact-messages/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const parsed = z.object({ isRead: z.boolean() }).parse(req.body);
    const msg = await prisma.contactMessage.update({ where: { id }, data: parsed });
    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'UPDATE_CONTACT_MESSAGE',
      entity: 'ContactMessage',
      entityId: id,
      ipAddress: req.ip,
    });
    res.json({ message: msg });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/contact-messages/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.contactMessage.delete({ where: { id } });
    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'DELETE_CONTACT_MESSAGE',
      entity: 'ContactMessage',
      entityId: id,
      ipAddress: req.ip,
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// 10. Settings & SMTP Test
adminRouter.get('/settings', async (_req, res, next) => {
  try {
    const rows = await prisma.setting.findMany();
    const settings: Record<string, string> = {};
    for (const r of rows) settings[r.key] = r.value;
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/settings', async (req, res, next) => {
  try {
    const parsed = settingsUpdateSchema.parse(req.body);
    for (const [key, value] of Object.entries(parsed)) {
      await prisma.setting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
    }
    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'UPDATE_SETTINGS',
      entity: 'Setting',
      details: parsed,
      ipAddress: req.ip,
    });
    res.json({ settings: parsed });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/settings/test-smtp', async (req, res, next) => {
  try {
    const recipient = z.object({ email: z.string().email().optional() }).parse(req.body || {});
    const result = await testSmtpConnection(recipient.email);
    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'TEST_SMTP',
      entity: 'Setting',
      details: result,
      ipAddress: req.ip,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// 11. File Uploads (image & notice attachment)
adminRouter.post('/upload/image', uploadMemory.single('file'), async (req, res, next) => {
  try {
    if (!req.file || !ALLOWED_IMAGE_MIMES.has(req.file.mimetype)) {
      throw new AppError(400, 'INVALID_FILE', 'Only jpg, png, or webp images (max 5 MB) are allowed.');
    }
    const folder = typeof req.body.folder === 'string' ? req.body.folder : 'misc';
    const stored = await uploadStorage.saveImage(
      req.file.buffer,
      req.file.originalname,
      folder,
      false,
    );
    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'UPLOAD_IMAGE',
      entity: 'Upload',
      details: { url: stored.url, folder },
      ipAddress: req.ip,
    });
    res.status(201).json(stored);
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/upload/attachment', uploadMemory.single('file'), async (req, res, next) => {
  try {
    if (!req.file || !ALLOWED_ATTACHMENT_MIMES.has(req.file.mimetype)) {
      throw new AppError(
        400,
        'INVALID_FILE',
        'Only PDF, jpg, png, or webp files (max 5 MB) are allowed.',
      );
    }
    const stored = await uploadStorage.saveAttachment(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype,
      'notices',
    );
    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'UPLOAD_ATTACHMENT',
      entity: 'Upload',
      details: { url: stored.url, mimeType: stored.mimeType },
      ipAddress: req.ip,
    });
    res.status(201).json(stored);
  } catch (err) {
    next(err);
  }
});

// 12. Audit Log
adminRouter.get('/audit-log', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize || 30)));
    const [items, total] = await Promise.all([
      prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.auditLog.count(),
    ]);
    res.json({ items, pagination: { page, pageSize, total } });
  } catch (err) {
    next(err);
  }
});

// 13. User Management (SUPER_ADMIN only)
adminRouter.get('/users', requireRole('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { id: 'asc' },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        mustChangePassword: true,
        isActive: true,
        failedAttempts: true,
        lockedUntil: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });
    res.json({ items: users });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/users', requireRole('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const parsed = createUserSchema.parse(req.body);
    const email = parsed.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError(409, 'EMAIL_EXISTS', 'A user with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(parsed.password, 12);
    const created = await prisma.user.create({
      data: {
        email,
        name: sanitizePlainText(parsed.name),
        passwordHash,
        role: parsed.role,
        mustChangePassword: true,
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        mustChangePassword: true,
        isActive: true,
        createdAt: true,
      },
    });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'CREATE_USER',
      entity: 'User',
      entityId: created.id,
      details: { email: created.email, role: created.role },
      ipAddress: req.ip,
    });

    res.status(201).json({ user: created });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/users/:id', requireRole('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, 'NOT_FOUND', 'User not found.');

    const parsed = updateUserSchema.parse(req.body);
    if (id === req.user!.id && parsed.isActive === false) {
      throw new AppError(400, 'SELF_DEACTIVATE', 'You cannot deactivate your own account.');
    }

    const data: Record<string, unknown> = {};
    if (parsed.name !== undefined) data.name = sanitizePlainText(parsed.name);
    if (parsed.role !== undefined) data.role = parsed.role;
    if (parsed.isActive !== undefined) data.isActive = parsed.isActive;
    if (parsed.resetPassword) {
      data.passwordHash = await bcrypt.hash(parsed.resetPassword, 12);
      data.mustChangePassword = true;
      data.failedAttempts = 0;
      data.lockedUntil = null;
    }

    const updated = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        mustChangePassword: true,
        isActive: true,
        lastLoginAt: true,
      },
    });

    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'UPDATE_USER',
      entity: 'User',
      entityId: id,
      details: { role: updated.role, isActive: updated.isActive, passwordReset: Boolean(parsed.resetPassword) },
      ipAddress: req.ip,
    });

    res.json({ user: updated });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/users/:id', requireRole('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (id === req.user!.id) {
      throw new AppError(400, 'SELF_DELETE', 'You cannot delete your own account.');
    }
    await prisma.user.delete({ where: { id } });
    await writeAuditLog({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: 'DELETE_USER',
      entity: 'User',
      entityId: id,
      ipAddress: req.ip,
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
