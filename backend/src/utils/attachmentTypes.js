import path from 'path';

export const ATTACHMENT_KIND = {
  PDF: 'PDF',
  DOC: 'DOC',
  VIDEO: 'VIDEO',
  SCORM: 'SCORM',
};

/** Extension (lowercase, with dot) allowed per logical kind */
export const EXT_BY_KIND = {
  [ATTACHMENT_KIND.PDF]: ['.pdf'],
  [ATTACHMENT_KIND.DOC]: ['.doc', '.docx'],
  [ATTACHMENT_KIND.VIDEO]: ['.mp4', '.webm', '.mov', '.mkv'],
  [ATTACHMENT_KIND.SCORM]: ['.zip'],
};

const MIME_HINTS = {
  [ATTACHMENT_KIND.PDF]: ['application/pdf'],
  [ATTACHMENT_KIND.DOC]: [
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
  [ATTACHMENT_KIND.VIDEO]: ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-matroska'],
  [ATTACHMENT_KIND.SCORM]: ['application/zip', 'application/x-zip-compressed'],
};

export function getKindFromQuery(kind) {
  return Object.values(ATTACHMENT_KIND).includes(kind) ? kind : null;
}

export function extMatchesKind(kind, filename) {
  const ext = path.extname(filename || '').toLowerCase();
  return (EXT_BY_KIND[kind] || []).includes(ext);
}

export function mimeMatchesKind(kind, mime = '') {
  const m = (mime || '').toLowerCase();
  const hints = MIME_HINTS[kind] || [];
  if (hints.some((h) => m === h)) return true;
  if (kind === ATTACHMENT_KIND.SCORM && (m.includes('zip') || m === 'application/octet-stream'))
    return true;
  return false;
}
