import fs from 'fs/promises';
import path from 'path';
import { env } from '../config/env.js';
import { ApiError } from './ApiError.js';

export function absoluteAttachmentPath(chapterId, storedFileName) {
  const abs = path.resolve(path.join(env.uploadDir, 'chapters', String(chapterId), storedFileName));
  const root = path.resolve(env.uploadDir);
  if (!abs.startsWith(root)) {
    throw new ApiError(400, 'Invalid file path');
  }
  return abs;
}

/** Best-effort delete of all files for a chapter folder */
export async function unlinkChapterAttachments(chapterId, attachments = []) {
  await Promise.all(
    attachments.map((att) =>
      fs.unlink(absoluteAttachmentPath(chapterId, att.storedFileName)).catch(() => {})
    )
  );
}
