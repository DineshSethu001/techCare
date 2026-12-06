import multer from 'multer';
import { AppError } from '../../utils/AppError.js';

export const MAX_FILES = 5;
export const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

/** Files stay in memory (max 25 MB per request) and go straight to storage. */
export const requestImages = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: MAX_FILES, fields: 30, fieldSize: 10 * 1024 },
  fileFilter(_req, file, cb) {
    if (!ALLOWED.includes(file.mimetype)) {
      return cb(new AppError('Only JPG, PNG or WebP images are allowed', 400, 'INVALID_FILE_TYPE'));
    }
    cb(null, true);
  },
}).array('images', MAX_FILES);

/**
 * The browser-supplied MIME type can be spoofed, so check the file's magic bytes too.
 * Returns the detected type or null.
 */
export function sniffImageType(buf) {
  if (!buf || buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return 'image/png';
  }
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    return 'image/webp';
  }
  return null;
}

export function assertRealImages(files = []) {
  for (const f of files) {
    if (!sniffImageType(f.buffer)) {
      throw new AppError(
        `"${f.originalname}" is not a valid JPG, PNG or WebP image`,
        400,
        'INVALID_FILE_TYPE',
      );
    }
  }
}
