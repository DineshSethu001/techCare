import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { cloudinary, cloudinaryEnabled } from '../../config/cloudinary.js';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import { sniffImageType } from './multer.js';

export const LOCAL_UPLOAD_DIR = path.resolve('uploads');
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

function uploadToCloudinary(file) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: env.CLOUDINARY_FOLDER,
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        transformation: [{ width: 2000, height: 2000, crop: 'limit', quality: 'auto' }],
      },
      (err, result) =>
        err ? reject(err) : resolve({ url: result.secure_url, publicId: result.public_id }),
    );
    stream.end(file.buffer);
  });
}

/**
 * Development-only fallback so the app works before Cloudinary is configured.
 * Files are written to server/uploads and served at /uploads.
 */
async function uploadToLocal(file) {
  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  const name = `${crypto.randomUUID()}.${EXT[sniffImageType(file.buffer)]}`;
  await fs.writeFile(path.join(LOCAL_UPLOAD_DIR, name), file.buffer);
  return { url: `/uploads/${name}`, publicId: `local:${name}` };
}

export async function uploadImages(files = []) {
  if (files.length === 0) return [];
  if (!cloudinaryEnabled && env.isProd) {
    throw new AppError('Image uploads are not available right now', 503, 'UPLOADS_UNAVAILABLE');
  }
  const upload = cloudinaryEnabled ? uploadToCloudinary : uploadToLocal;
  const results = await Promise.allSettled(files.map(upload));
  const ok = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
  if (ok.length !== files.length) {
    await deleteImages(ok); // all-or-nothing
    const reason = results.find((r) => r.status === 'rejected')?.reason;
    console.error('Image upload failed:', reason?.message ?? reason);
    throw new AppError('We could not upload your images. Please try again.', 502, 'UPLOAD_FAILED');
  }
  return ok;
}

export async function deleteImages(images = []) {
  await Promise.allSettled(
    images.map((img) =>
      img.publicId.startsWith('local:')
        ? fs.unlink(path.join(LOCAL_UPLOAD_DIR, img.publicId.slice(6)))
        : cloudinary.uploader.destroy(img.publicId),
    ),
  );
}
