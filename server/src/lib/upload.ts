import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { v2 as cloudinary } from 'cloudinary';
import sharp from 'sharp';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_ROOT = path.resolve(__dirname, '..', '..', 'uploads');

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
export const ALLOWED_ATTACHMENT_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

export interface StoredFileResult {
  url: string;
  thumbnailUrl?: string;
  mimeType: string;
  originalName: string;
}

export interface UploadStorage {
  saveImage(
    buffer: Buffer,
    originalName: string,
    folder: string,
    generateThumbnail?: boolean,
  ): Promise<StoredFileResult>;
  saveAttachment(
    buffer: Buffer,
    originalName: string,
    mimeType: string,
    folder: string,
  ): Promise<StoredFileResult>;
  deleteFile(url: string): Promise<void>;
}

function sanitizeBaseName(name: string): string {
  const base = path.basename(name, path.extname(name));
  return base.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40) || 'file';
}

function uniqueId(): string {
  return `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
}

async function processImageWithSharp(buffer: Buffer, maxWidth = 1600): Promise<Buffer> {
  const image = sharp(buffer, { failOn: 'error' });
  const metadata = await image.metadata();
  if (!metadata.format || !['jpeg', 'png', 'webp'].includes(metadata.format)) {
    throw new Error('Unsupported or corrupted image format. Only jpg, png, webp allowed.');
  }
  return image
    .rotate()
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
}

export class LocalDiskUploadStorage implements UploadStorage {
  async saveImage(
    buffer: Buffer,
    originalName: string,
    folder: string,
    generateThumbnail = false,
  ): Promise<StoredFileResult> {
    const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '');
    const targetDir = path.join(UPLOADS_ROOT, safeFolder);
    await fs.mkdir(targetDir, { recursive: true });

    const id = uniqueId();
    const safeName = sanitizeBaseName(originalName);
    const filename = `${safeName}-${id}.webp`;

    const optimized = await processImageWithSharp(buffer, 1600);
    await fs.writeFile(path.join(targetDir, filename), optimized);

    let thumbnailUrl: string | undefined;
    if (generateThumbnail) {
      const thumbFilename = `${safeName}-${id}-thumb.webp`;
      const thumbBuf = await processImageWithSharp(buffer, 480);
      await fs.writeFile(path.join(targetDir, thumbFilename), thumbBuf);
      thumbnailUrl = `/uploads/${safeFolder}/${thumbFilename}`;
    }

    return {
      url: `/uploads/${safeFolder}/${filename}`,
      thumbnailUrl,
      mimeType: 'image/webp',
      originalName,
    };
  }

  async saveAttachment(
    buffer: Buffer,
    originalName: string,
    mimeType: string,
    folder: string,
  ): Promise<StoredFileResult> {
    if (ALLOWED_IMAGE_MIMES.has(mimeType)) {
      return this.saveImage(buffer, originalName, folder, false);
    }

    if (mimeType !== 'application/pdf') {
      throw new Error('Unsupported attachment type.');
    }

    // Verify PDF magic header %PDF-
    if (buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
      throw new Error('Invalid PDF file signature.');
    }

    const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '');
    const targetDir = path.join(UPLOADS_ROOT, safeFolder);
    await fs.mkdir(targetDir, { recursive: true });

    const id = uniqueId();
    const safeName = sanitizeBaseName(originalName);
    const filename = `${safeName}-${id}.pdf`;
    await fs.writeFile(path.join(targetDir, filename), buffer);

    return {
      url: `/uploads/${safeFolder}/${filename}`,
      mimeType: 'application/pdf',
      originalName,
    };
  }

  async deleteFile(fileUrl: string): Promise<void> {
    if (!fileUrl.startsWith('/uploads/')) return;
    const relative = fileUrl.replace(/^\/uploads\//, '');
    const resolved = path.resolve(UPLOADS_ROOT, relative);
    if (!resolved.startsWith(UPLOADS_ROOT)) return;
    await fs.unlink(resolved).catch(() => undefined);
  }
}

export class CloudinaryUploadStorage implements UploadStorage {
  constructor() {
    cloudinary.config({
      cloud_name: env.cloudinary.cloudName,
      api_key: env.cloudinary.apiKey,
      api_secret: env.cloudinary.apiSecret,
    });
  }

  private uploadBuffer(
    buffer: Buffer,
    folder: string,
    resourceType: 'image' | 'raw',
  ): Promise<{ secure_url: string }> {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: `glps-azad-nagara/${folder}`, resource_type: resourceType },
        (error, result) => {
          if (error || !result) reject(error || new Error('Cloudinary upload failed'));
          else resolve(result);
        },
      );
      stream.end(buffer);
    });
  }

  async saveImage(
    buffer: Buffer,
    originalName: string,
    folder: string,
    generateThumbnail = false,
  ): Promise<StoredFileResult> {
    const optimized = await processImageWithSharp(buffer, 1600);
    const uploaded = await this.uploadBuffer(optimized, folder, 'image');

    let thumbnailUrl: string | undefined;
    if (generateThumbnail) {
      const thumbBuf = await processImageWithSharp(buffer, 480);
      const thumbUploaded = await this.uploadBuffer(thumbBuf, `${folder}/thumbs`, 'image');
      thumbnailUrl = thumbUploaded.secure_url;
    }

    return {
      url: uploaded.secure_url,
      thumbnailUrl,
      mimeType: 'image/webp',
      originalName,
    };
  }

  async saveAttachment(
    buffer: Buffer,
    originalName: string,
    mimeType: string,
    folder: string,
  ): Promise<StoredFileResult> {
    if (ALLOWED_IMAGE_MIMES.has(mimeType)) {
      return this.saveImage(buffer, originalName, folder, false);
    }
    if (mimeType !== 'application/pdf' || buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
      throw new Error('Invalid PDF attachment.');
    }
    const uploaded = await this.uploadBuffer(buffer, folder, 'raw');
    return {
      url: uploaded.secure_url,
      mimeType: 'application/pdf',
      originalName,
    };
  }

  async deleteFile(_url: string): Promise<void> {
    // Cloudinary cleanup optional by public_id if needed
  }
}

export function createUploadStorage(): UploadStorage {
  if (
    env.cloudinary.cloudName &&
    env.cloudinary.apiKey &&
    env.cloudinary.apiSecret
  ) {
    return new CloudinaryUploadStorage();
  }
  return new LocalDiskUploadStorage();
}

export const uploadStorage = createUploadStorage();
