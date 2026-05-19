import api from './api.js';

/** Authenticated blob download (sets filename from Content-Disposition when possible). */
export async function downloadChapterFile(chapterId, fileId, fallbackName = 'download') {
  const res = await api.get(`/chapters/${chapterId}/files/${fileId}/download`, {
    responseType: 'blob',
  });

  let name = fallbackName;
  const cd = res.headers['content-disposition'];
  if (cd) {
    const utf8 = cd.match(/filename\*=UTF-8''([^;]+)/i);
    if (utf8) {
      try {
        name = decodeURIComponent(utf8[1]);
      } catch {
        /* ignore */
      }
    } else {
      const m = cd.match(/filename="([^"]+)"/);
      if (m) name = m[1];
    }
  }

  const blob = res.data instanceof Blob ? res.data : new Blob([res.data]);
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}
