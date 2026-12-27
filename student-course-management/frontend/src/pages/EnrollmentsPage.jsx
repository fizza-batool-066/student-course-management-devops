import { useCallback, useEffect, useState } from 'react';
import { ClipboardList, Loader2, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import SearchInput from '../components/SearchInput';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';

export default function EnrollmentsPage() {
  const { isAdmin, user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchEnrollments = useCallback(async () => {
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      const res = await api.get('/enrollments', { params });
      setEnrollments(res.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load enrollments'));
    } finally {
      setLoading(false);
    }
  }, [search]);

  const fetchOptions = useCallback(async () => {
    try {
      const [studentsRes, coursesRes] = await Promise.all([
        api.get('/students'),
        api.get('/courses'),
      ]);
      setStudents(studentsRes.data.data || []);
      setCourses(coursesRes.data.data || []);
    } catch {
      // Errors handled when opening modal
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEnrollments();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchEnrollments]);

  useEffect(() => {
    fetchOptions();
  }, [fetchOptions]);

  const openEnrollModal = () => {
    setSelectedStudentId(isAdmin ? '' : String(user?.student_id || ''));
    setSelectedCourseId('');
    setModalOpen(true);
  };

  const handleEnroll = async (e) => {
    e.preventDefault();
    const studentId = isAdmin ? Number(selectedStudentId) : Number(user?.student_id);
    const courseId = Number(selectedCourseId);

    if (!studentId || !courseId) {
      toast.error('Please select both a student and a course.');
      return;
    }

    setSaving(true);
    try {
      await api.post('/enrollments', {
        student_id: studentId,
        course_id: courseId,
      });
      toast.success('Student enrolled successfully');
      setModalOpen(false);
      fetchEnrollments();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to enroll student'));
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/enrollments/${deleteTarget.id}`);
      toast.success('Enrollment removed successfully');
      setDeleteTarget(null);
      fetchEnrollments();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to remove enrollment'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Enrollments
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isAdmin
              ? 'Assign students to courses and manage active enrollments.'
              : 'View your enrolled courses and register for new ones.'}
          </p>
        </div>
        <button type="button" onClick={openEnrollModal} className="btn-primary self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          {isAdmin ? 'Enroll Student' : 'Enroll in Course'}
        </button>
      </div>

      <div className="card p-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search enrollments by student, course, or teacher..."
        />
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Loading enrollments..." />
        ) : enrollments.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No enrollments found"
            description="Enroll a student in a course to see records here."
            action={
              <button type="button" onClick={openEnrollModal} className="btn-primary">
                <Plus className="w-4 h-4" />
                {isAdmin ? 'Enroll Student' : 'Enroll in Course'}
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="px-6 py-3.5">Student</th>
                  <th className="px-6 py-3.5">Course</th>
                  <th className="px-6 py-3.5">Teacher</th>
                  <th className="px-6 py-3.5">Credits</th>
                  <th className="px-6 py-3.5">Enrolled On</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800 text-sm">
                {enrollments.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {item.student_name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.department} · Sem {item.semester}
                      </p>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-200">
                      {item.course_name}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                      {item.teacher}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="indigo">{item.credits} cr</Badge>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {item.created_at ? new Date(item.created_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Remove ${item.student_name} from ${item.course_name}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Enroll Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={isAdmin ? 'Enroll Student in Course' : 'Enroll in a Course'}
        subtitle="Select the course registration details."
      >
        <form onSubmit={handleEnroll} className="space-y-4">
          {isAdmin && (
            <div>
              <label htmlFor="enroll-student" className="label-text">Student</label>
              <select
                id="enroll-student"
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="input-field"
                required
              >
                <option value="">Select a student...</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {s.department} (Sem {s.semester})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="enroll-course" className="label-text">Course</label>
            <select
              id="enroll-course"
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="input-field"
              required
            >
              <option value="">Select a course...</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.course_name} ({c.teacher} · {c.credits} cr)
                </option>
              ))}
            </select>
          </div>

          <div className="pt-3 flex items-center justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary" disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Confirm Enrollment
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleRemove}
        title="Remove Enrollment"
        message={`Remove ${deleteTarget?.student_name} from "${deleteTarget?.course_name}"?`}
        confirmLabel="Remove"
        loading={deleting}
      />
    </div>
  );
}
