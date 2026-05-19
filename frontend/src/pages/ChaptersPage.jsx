import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { LIMITS } from '../constants/validation.js';
import api, { getErrorMessage } from '../services/api.js';
import { downloadChapterFile } from '../services/downloads.js';

const KIND_OPTIONS = ['PDF', 'DOC', 'VIDEO', 'SCORM'];

function acceptForKind(kind) {
  switch (kind) {
    case 'PDF':
      return '.pdf';
    case 'DOC':
      return '.doc,.docx';
    case 'VIDEO':
      return '.mp4,.webm,.mov,.mkv';
    default:
      return '.zip';
  }
}

const emptyChapter = { title: '', content: '' };

export default function ChaptersPage({ backPath }) {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [form, setForm] = useState(emptyChapter);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [uploadKind, setUploadKind] = useState({});
  const fileInputs = useRef({});

  const load = async () => {
    setError('');
    try {
      const [cRes, chRes] = await Promise.all([
        api.get(`/courses/${courseId}`),
        api.get(`/courses/${courseId}/chapters`),
      ]);
      setCourse(cRes.data.data);
      setChapters(chRes.data.data);
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  useEffect(() => {
    load();
  }, [courseId]);

  const createChapter = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const title = form.title.trim();
    const content = form.content ?? '';
    if (title.length < LIMITS.chapterTitleMin || title.length > LIMITS.chapterTitleMax) {
      setError(`Title must be ${LIMITS.chapterTitleMin}–${LIMITS.chapterTitleMax} characters.`);
      setBusy(false);
      return;
    }
    if (content.length > LIMITS.chapterContentMax) {
      setError(`Description must be at most ${LIMITS.chapterContentMax} characters.`);
      setBusy(false);
      return;
    }
    try {
      await api.post(`/courses/${courseId}/chapters`, { title, content });
      setForm(emptyChapter);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const updateChapter = async (chapter) => {
    const title = prompt('Chapter title', chapter.title);
    if (title === null) return;
    const content = prompt('Description / notes', chapter.content || '');
    if (content === null) return;
    const t = title.trim();
    const c = content;
    if (t.length < LIMITS.chapterTitleMin || t.length > LIMITS.chapterTitleMax) {
      setError(`Title must be ${LIMITS.chapterTitleMin}–${LIMITS.chapterTitleMax} characters.`);
      return;
    }
    if (c.length > LIMITS.chapterContentMax) {
      setError(`Description must be at most ${LIMITS.chapterContentMax} characters.`);
      return;
    }
    setError('');
    try {
      await api.patch(`/chapters/${chapter._id}`, { title: t, content: c });
      await load();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  const removeChapter = async (chapter) => {
    if (!confirm('Delete this chapter and all uploaded files?')) return;
    setError('');
    try {
      await api.delete(`/chapters/${chapter._id}`);
      await load();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  const uploadFile = async (chapterId, file) => {
    if (!file) return;
    const kind = uploadKind[chapterId] || 'PDF';
    setBusy(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      await api.post(`/chapters/${chapterId}/files?kind=${encodeURIComponent(kind)}`, fd);
      await load();
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setBusy(false);
      if (fileInputs.current[chapterId]) fileInputs.current[chapterId].value = '';
    }
  };

  const removeFile = async (chapterId, fileId) => {
    if (!confirm('Remove this file from the chapter?')) return;
    setError('');
    try {
      await api.delete(`/chapters/${chapterId}/files/${fileId}`);
      await load();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  const pickKind = (chapterId, kind) => {
    setUploadKind((prev) => ({ ...prev, [chapterId]: kind }));
  };

  return (
    <div className="stack">
      <button type="button" className="btn ghost" onClick={() => navigate(backPath)}>
        ← Back
      </button>
      <h1>{course?.title || 'Course'} — chapters</h1>
      <p className="muted small">
        Supported materials: PDF, Word (.doc/.docx), video (mp4, webm, mov, mkv), and SCORM (.zip).
      </p>
      {error && <div className="alert error">{error}</div>}

      <div className="card">
        <h2>Add chapter</h2>
        <form className="form-grid" onSubmit={createChapter}>
          <label>
            Title
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              minLength={LIMITS.chapterTitleMin}
              maxLength={LIMITS.chapterTitleMax}
            />
          </label>
          <label className="span-2">
            Description
            <textarea
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              maxLength={LIMITS.chapterContentMax}
              placeholder="Overview, instructions, or context for this chapter."
            />
          </label>
          <button className="btn primary" type="submit" disabled={busy}>
            Save chapter
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Outline &amp; materials</h2>
        <ol className="chapter-list">
          {chapters.map((ch) => {
            const selectedKind = uploadKind[ch._id] || 'PDF';
            return (
            <li key={ch._id}>
              <div className="chapter-block">
                <div className="chapter-row">
                  <div>
                    <strong>{ch.title}</strong>
                    <p className="muted small">{ch.content}</p>
                  </div>
                  <div className="actions">
                    <button type="button" className="btn ghost" onClick={() => updateChapter(ch)}>
                      Edit
                    </button>
                    <button type="button" className="btn danger ghost" onClick={() => removeChapter(ch)}>
                      Delete
                    </button>
                  </div>
                </div>

                <div className="attachment-panel">
                  <div className="row-wrap">
                    <label className="inline-label">
                      Type
                      <select
                        value={selectedKind}
                        onChange={(e) => pickKind(ch._id, e.target.value)}
                      >
                        {KIND_OPTIONS.map((k) => (
                          <option key={k} value={k}>
                            {k}
                          </option>
                        ))}
                      </select>
                    </label>
                    <input
                      ref={(el) => {
                        fileInputs.current[ch._id] = el;
                      }}
                      type="file"
                      className="file-input"
                      accept={acceptForKind(selectedKind)}
                      onChange={(e) => uploadFile(ch._id, e.target.files?.[0])}
                    />
                  </div>

                  <ul className="attach-list">
                    {(ch.attachments || []).map((f) => (
                      <li key={f._id} className="attach-row">
                        <span className="badge">{f.kind}</span>
                        <span className="attach-name">{f.originalName}</span>
                        <span className="muted small">
                          {f.size >= 1048576
                            ? `${(f.size / 1048576).toFixed(2)} MB`
                            : `${(f.size / 1024).toFixed(1)} KB`}
                        </span>
                        <button
                          type="button"
                          className="btn ghost"
                          onClick={() =>
                            downloadChapterFile(ch._id, f._id, f.originalName)
                          }
                        >
                          Download
                        </button>
                        <button
                          type="button"
                          className="btn danger ghost"
                          onClick={() => removeFile(ch._id, f._id)}
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                  {(ch.attachments || []).length === 0 && (
                    <p className="muted small">No files yet — choose type and file above.</p>
                  )}
                </div>
              </div>
            </li>
          );
          })}
        </ol>
        {chapters.length === 0 && <p className="muted">No chapters yet.</p>}
      </div>
    </div>
  );
}
