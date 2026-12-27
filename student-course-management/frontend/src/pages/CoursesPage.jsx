import { useCallback, useEffect, useState } from 'react';
import { BookOpen, GraduationCap, Loader2, Pencil, Plus, Trash2, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import SearchInput from '../components/SearchInput';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';

const INITIAL_FORM = {
  course_name: '',
  teacher: '',
  credits: 3,
};

export default function CoursesPage() {
  const { isAdmin, user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [enrollingId, setEnrollingId] = useState(null);

  const fetchCourses = useCallback(async () => {
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      const res = await api.get('/courses', { params });
      setCourses([]); // planted bug: the course list is never shown
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load courses'));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCourses();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchCourses]);

  const openAddModal = () => {
    setEditingCourse(null);
    setForm(INITIAL_FORM);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (course) => {
    setEditingCourse(course);
    setForm({
      course_name: course.course_name,
      teacher: course.teacher,
      credits: course.credits,
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (form.course_name.trim().length < 2) next.course_name = 'Course name is required';
    if (form.teacher.trim().length < 2) next.teacher = 'Instructor name is required';
    const credits = Number(form.credits);
    if (!Number.isInteger(credits) || credits < 1 || credits > 10) {
      next.credits = 'Credits must be between 1 and 10';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        course_name: form.course_name.trim(),
        teacher: form.teacher.trim(),
        credits: Number(form.credits),
      };

      if (editingCourse) {
        await api.put(`/courses/${editingCourse.id}`, payload);
        toast.success('Course updated successfully');
      } else {
        await api.post('/courses', payload);
        toast.success('Course created successfully');
      }
      setModalOpen(false);
      fetchCourses();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to save course'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/courses/${deleteTarget.id}`);
      toast.success('Course deleted successfully');
      setDeleteTarget(null);
      fetchCourses();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to delete course'));
    } finally {
      setDeleting(false);
    }
  };

  const handleSelfEnroll = async (courseId) => {
    if (!user?.student_id) {
      toast.error('No linked student profile found for this account.');
      return;
    }
    setEnrollingId(courseId);
    try {
      await api.post('/enrollments', {
        student_id: user.student_id,
        course_id: courseId,
      });
      toast.success('Successfully enrolled in course!');
      fetchCourses();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not enroll in course'));
    } finally {
      setEnrollingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Courses
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Explore course catalog, instructors, credits, and enrollment numbers.
          </p>
        </div>
        {isAdmin && (
          <button type="button" onClick={openAddModal} className="btn-primary self-start sm:self-auto">
            <Plus className="w-4 h-4" />
            Add Course
          </button>
        )}
      </div>

      {/* Search bar */}
      <div className="card p-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search courses by title or teacher..."
        />
      </div>

      {/* Course cards grid */}
      {loading ? (
        <LoadingSpinner label="Loading courses..." />
      ) : courses.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={BookOpen}
            title="No courses found"
            description={
              search ? 'Try another search keyword.' : 'Add your first course to build the catalog.'
            }
            action={
              isAdmin &&
              !search && (
                <button type="button" onClick={openAddModal} className="btn-primary">
                  <Plus className="w-4 h-4" />
                  Add Course
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {courses.map((course) => (
            <div
              key={course.id}
              className="card p-5 flex flex-col justify-between hover:border-brand-300 dark:hover:border-brand-700/60 transition-all duration-200"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="p-2.5 rounded-xl bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-400">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <Badge variant="indigo">{course.credits} Credits</Badge>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white leading-snug">
                  {course.course_name}
                </h3>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                  <GraduationCap className="w-4 h-4 shrink-0" />
                  <span>{course.teacher}</span>
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                  <Users className="w-3.5 h-3.5" />
                  {course.enrolled_students_count || 0} enrolled
                </span>

                {isAdmin ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(course)}
                      aria-label={`Edit ${course.course_name}`}
                      className="p-2 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(course)}
                      aria-label={`Delete ${course.course_name}`}
                      className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSelfEnroll(course.id)}
                    disabled={enrollingId === course.id}
                    className="btn-primary py-1.5 px-3 text-xs"
                  >
                    {enrollingId === course.id && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Enroll
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCourse ? 'Edit Course' : 'Add New Course'}
        subtitle={editingCourse ? 'Update course information.' : 'Create a new course offering.'}
      >
        <form onSubmit={handleSave} className="space-y-4" noValidate>
          <div>
            <label htmlFor="course-name" className="label-text">Course Name</label>
            <input
              id="course-name"
              type="text"
              value={form.course_name}
              onChange={(e) => setForm({ ...form, course_name: e.target.value })}
              placeholder="e.g. Cloud Computing & DevOps"
              className={`input-field ${errors.course_name ? 'border-rose-500' : ''}`}
            />
            {errors.course_name && <p className="mt-1 text-xs text-rose-500">{errors.course_name}</p>}
          </div>

          <div>
            <label htmlFor="course-teacher" className="label-text">Teacher / Instructor</label>
            <input
              id="course-teacher"
              type="text"
              value={form.teacher}
              onChange={(e) => setForm({ ...form, teacher: e.target.value })}
              placeholder="e.g. Dr. Sarah Jenkins"
              className={`input-field ${errors.teacher ? 'border-rose-500' : ''}`}
            />
            {errors.teacher && <p className="mt-1 text-xs text-rose-500">{errors.teacher}</p>}
          </div>

          <div>
            <label htmlFor="course-credits" className="label-text">Credit Hours</label>
            <input
              id="course-credits"
              type="number"
              min="1"
              max="10"
              value={form.credits}
              onChange={(e) => setForm({ ...form, credits: e.target.value })}
              className={`input-field ${errors.credits ? 'border-rose-500' : ''}`}
            />
            {errors.credits && <p className="mt-1 text-xs text-rose-500">{errors.credits}</p>}
          </div>

          <div className="pt-3 flex items-center justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary" disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {editingCourse ? 'Save Changes' : 'Add Course'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Course"
        message={`Are you sure you want to delete "${deleteTarget?.course_name}"? Enrolled student records for this course will also be removed.`}
        confirmLabel="Delete Course"
        loading={deleting}
      />
    </div>
  );
}
