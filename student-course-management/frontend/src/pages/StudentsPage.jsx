import { useCallback, useEffect, useState } from 'react';
import { Eye, Loader2, Pencil, Plus, Trash2, Users } from 'lucide-react';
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
  name: '',
  email: '',
  department: '',
  semester: 1,
};

const DEPARTMENTS = [
  'Computer Science',
  'Software Engineering',
  'Data Science',
  'Cyber Security',
  'Information Technology',
  'Artificial Intelligence',
];

export default function StudentsPage() {
  const { isAdmin } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [viewingStudent, setViewingStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchStudents = useCallback(async () => {
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (departmentFilter) params.department = departmentFilter;
      const res = await api.get('/students', { params });
      setStudents(res.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load students'));
    } finally {
      setLoading(false);
    }
  }, [search, departmentFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStudents();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchStudents]);

  const openAddModal = () => {
    setEditingStudent(null);
    setForm(INITIAL_FORM);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setForm({
      name: student.name,
      email: student.email,
      department: student.department,
      semester: student.semester,
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Name must be at least 2 characters';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address';
    }
    if (form.department.trim().length < 2) next.department = 'Department is required';
    const sem = Number(form.semester);
    if (!Number.isInteger(sem) || sem < 1 || sem > 12) {
      next.semester = 'Semester must be between 1 and 12';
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
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        department: form.department.trim(),
        semester: Number(form.semester),
      };

      if (editingStudent) {
        await api.put(`/students/${editingStudent.id}`, payload);
        toast.success('Student updated successfully');
      } else {
        await api.post('/students', payload);
        toast.success('Student added successfully');
      }
      setModalOpen(false);
      fetchStudents();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to save student'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/students/${deleteTarget.id}`);
      toast.success('Student deleted successfully');
      setDeleteTarget(null);
      fetchStudents();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to delete student'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Students
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Browse, search, and manage student records across departments.
          </p>
        </div>
        {isAdmin && (
          <button type="button" onClick={openAddModal} className="btn-primary self-start sm:self-auto">
            <Plus className="w-4 h-4" />
            Add Student
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search students by name, email, or department..."
          className="flex-1"
        />
        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className="input-field sm:w-56"
          aria-label="Filter by department"
        >
          <option value="">All Departments</option>
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Loading students..." />
        ) : students.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No students found"
            description={
              search || departmentFilter
                ? 'Try adjusting your search or department filter.'
                : 'Get started by adding your first student.'
            }
            action={
              isAdmin &&
              !search &&
              !departmentFilter && (
                <button type="button" onClick={openAddModal} className="btn-primary">
                  <Plus className="w-4 h-4" />
                  Add Student
                </button>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="px-6 py-3.5">Student</th>
                  <th className="px-6 py-3.5">Department</th>
                  <th className="px-6 py-3.5">Semester</th>
                  <th className="px-6 py-3.5">Enrolled Courses</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800 text-sm">
                {students.map((student) => (
                  <tr
                    key={student.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-brand-100 dark:bg-brand-500/20 text-brand-700 dark:text-brand-300 font-semibold text-xs flex items-center justify-center shrink-0 uppercase">
                          {student.name?.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-white truncate">
                            {student.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {student.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                      {student.department}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="slate">Semester {student.semester}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={student.enrolled_courses_count > 0 ? 'emerald' : 'slate'}>
                        {student.enrolled_courses_count || 0} courses
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setViewingStudent(student)}
                          aria-label={`View ${student.name}`}
                          className="p-2 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-500/10 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {isAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(student)}
                              aria-label={`Edit ${student.name}`}
                              className="p-2 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(student)}
                              aria-label={`Delete ${student.name}`}
                              className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStudent ? 'Edit Student' : 'Add New Student'}
        subtitle={editingStudent ? 'Update student profile details.' : 'Enter details to register a student.'}
      >
        <form onSubmit={handleSave} className="space-y-4" noValidate>
          <div>
            <label htmlFor="student-name" className="label-text">Full Name</label>
            <input
              id="student-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Bilal Ahmed"
              className={`input-field ${errors.name ? 'border-rose-500' : ''}`}
            />
            {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="student-email" className="label-text">Email Address</label>
            <input
              id="student-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="bilal@scms.edu"
              className={`input-field ${errors.email ? 'border-rose-500' : ''}`}
            />
            {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email}</p>}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="student-department" className="label-text">Department</label>
              <input
                id="student-department"
                type="text"
                list="department-options"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                placeholder="Computer Science"
                className={`input-field ${errors.department ? 'border-rose-500' : ''}`}
              />
              <datalist id="department-options">
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
              {errors.department && <p className="mt-1 text-xs text-rose-500">{errors.department}</p>}
            </div>

            <div>
              <label htmlFor="student-semester" className="label-text">Semester</label>
              <input
                id="student-semester"
                type="number"
                min="1"
                max="12"
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
                className={`input-field ${errors.semester ? 'border-rose-500' : ''}`}
              />
              {errors.semester && <p className="mt-1 text-xs text-rose-500">{errors.semester}</p>}
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary" disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {editingStudent ? 'Save Changes' : 'Add Student'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={Boolean(viewingStudent)}
        onClose={() => setViewingStudent(null)}
        title="Student Details"
        size="sm"
      >
        {viewingStudent && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white font-bold text-lg flex items-center justify-center uppercase">
                {viewingStudent.name?.charAt(0)}
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">{viewingStudent.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{viewingStudent.email}</p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Student ID</dt>
                <dd className="mt-1 font-medium text-slate-900 dark:text-white">#{viewingStudent.id}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Semester</dt>
                <dd className="mt-1 font-medium text-slate-900 dark:text-white">Semester {viewingStudent.semester}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Department</dt>
                <dd className="mt-1 font-medium text-slate-900 dark:text-white">{viewingStudent.department}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Enrolled Courses</dt>
                <dd className="mt-1 font-medium text-slate-900 dark:text-white">
                  {viewingStudent.enrolled_courses_count || 0} active course(s)
                </dd>
              </div>
            </dl>
            <div className="pt-2 flex justify-end">
              <button type="button" onClick={() => setViewingStudent(null)} className="btn-secondary">
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Student"
        message={`Are you sure you want to delete ${deleteTarget?.name}? All associated enrollments will also be removed.`}
        confirmLabel="Delete Student"
        loading={deleting}
      />
    </div>
  );
}
