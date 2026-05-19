import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../../services/api.js';
import { downloadChapterFile } from '../../services/downloads.js';

const STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETE'];

export default function CourseStudyPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [enrollment, setEnrollment] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = async () => {
    setError('');
    try {
      const [cRes, chRes, eRes] = await Promise.all([
        api.get(`/courses/${courseId}`),
        api.get(`/courses/${courseId}/chapters`),
        api.get('/enrollments', { params: { courseId, limit: 5 } }),
      ]);
      setCourse(cRes.data.data);
      setChapters(chRes.data.data || []);
      const list = eRes.data.data || [];
      setEnrollment(list[0] || null);
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  useEffect(() => {
    load();
  }, [courseId]);

  const progressByChapter = useMemo(() => {
    const map = {};
    (enrollment?.progress || []).forEach((p) => {
      map[p.chapterId] = p.status;
    });
    return map;
  }, [enrollment]);

  const setStatus = async (chapterId, status) => {
    if (!enrollment) return;
    setBusyId(chapterId);
    setError('');
    try {
      await api.patch(`/enrollments/${enrollment._id}/progress`, { chapterId, status });
      await load();
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="stack">
      <button type="button" className="btn ghost" onClick={() => navigate('/learner/courses')}>
        ← My courses
      </button>
      <h1>{course?.title}</h1>
      <p className="muted">{course?.description}</p>
      {error && <div className="alert error">{error}</div>}

      {!enrollment && !error && (
        <div className="alert error">No enrollment found for this course.</div>
      )}

      <div className="card">
        <h2>Chapters</h2>
        <ul className="study-list">
          {chapters.map((ch) => {
            const st = progressByChapter[ch._id] || 'PENDING';
            return (
              <li key={ch._id} className="study-row">
                <div className="study-main">
                  <strong>{ch.title}</strong>
                  <p className="muted small">{ch.content}</p>
                  {(ch.attachments || []).length > 0 && (
                    <ul className="attach-list compact">
                      {ch.attachments.map((f) => (
                        <li key={f._id} className="attach-row">
                          <span className="badge">{f.kind}</span>
                          <span className="attach-name">{f.originalName}</span>
                          <button
                            type="button"
                            className="btn ghost"
                            onClick={() => downloadChapterFile(ch._id, f._id, f.originalName)}
                          >
                            Download
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="row-wrap">
                  <span className="badge">{st}</span>
                  <select
                    value={st}
                    disabled={busyId === ch._id || !enrollment}
                    onChange={(e) => setStatus(ch._id, e.target.value)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </li>
            );
          })}
        </ul>
        {chapters.length === 0 && <p className="muted">No chapters published yet.</p>}
      </div>
    </div>
  );
}
