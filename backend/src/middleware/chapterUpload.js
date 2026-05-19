import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { randomUUID } from 'crypto';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { extMatchesKind, getKindFromQuery, mimeMatchesKind } from '../utils/attachmentTypes.js';

function ensureChapterUploadDir(chapterId) {
  const dir = path.join(env.uploadDir, 'chapters', chapterId);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

const storage = multer.diskStorage({
  destination(req, file, cb) {
    try {
      const chapterId = req.params.chapterId;
      if (!chapterId) {
        cb(new ApiError(400, 'Missing chapter id'));
        return;
      }
      const dir = ensureChapterUploadDir(chapterId);
      cb(null, dir);
    } catch (e) {
      cb(e);
    }
  },
  filename(req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    cb(null, `${randomUUID()}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  const kind = getKindFromQuery(req.query?.kind);
  if (!kind) {
    cb(new ApiError(400, 'Query parameter "kind" must be one of PDF, DOC, VIDEO, SCORM'));
    return;
  }
  if (!extMatchesKind(kind, file.originalname)) {
    cb(new ApiError(400, `File extension does not match kind ${kind}`));
    return;
  }

  const mime = (file.mimetype || '').toLowerCase();
  if (mime && !mimeMatchesKind(kind, mime)) {
    const extOk = extMatchesKind(kind, file.originalname);
    const octet =
      mime === 'application/octet-stream' ||
      mime === 'binary/octet-stream' ||
      mime === ''; // some clients omit
    if (!(extOk && octet)) {
      cb(new ApiError(400, `MIME type does not match kind ${kind}`));
      return;
    }
  }

  cb(null, true);
}

export const chapterFileUpload = multer({
  storage,
  limits: { fileSize: env.maxUploadBytes },
  fileFilter,
});
