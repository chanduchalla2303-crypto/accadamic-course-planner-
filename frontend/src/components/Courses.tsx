import { useEffect, useState, useRef } from 'react';
import { Plus, Search, Star, Edit2, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Course } from '../lib/supabase';
import Modal from './Modal';
import { PageHeader, SkeletonBlock } from './Motion';
import { motionDelay } from '../lib/motion';

type AuthRole = 'user' | 'admin';

export default function Courses({ role }: { role: AuthRole }) {
  const isAdmin = role === 'admin';
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    code: '', title: '', description: '', credits: 3, level: '', category: '',
  });

  const fetchCourses = async () => {
    const GATEWAY = import.meta.env.VITE_GATEWAY_URL || 'http://localhost:8005';
    try {
      const q = search ? `?q=${encodeURIComponent(search)}` : '';
      const res = await fetch(`${GATEWAY}/courses/search${q}`);
      if (!res.ok) throw new Error(`gateway ${res.status}`);
      const payload = await res.json();
      const results = Array.isArray(payload) ? payload : payload.results || payload;
      setCourses(results || []);
      setLoading(false);
      return;
    } catch {
      // Fallback to mock if gateway fails
    }
    const { data } = await supabase.from('courses').select('*').order('created_at', { ascending: false });
    setCourses((data || []) as Course[]);
    setLoading(false);
  };

  // Debounce search and refetch when search changes
  const searchDebounce = useRef<number | null>(null);
  useEffect(() => {
    fetchCourses();
    return () => {
      if (searchDebounce.current) window.clearTimeout(searchDebounce.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (searchDebounce.current) window.clearTimeout(searchDebounce.current);
    searchDebounce.current = window.setTimeout(() => {
      setLoading(true);
      fetchCourses();
    }, 300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const filtered = courses.filter(c => {
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase());
    return matchSearch;
  });

  const openAdd = () => {
    setEditing(null);
    setForm({ code: '', title: '', description: '', credits: 3, level: '', category: '' });
    setShowModal(true);
  };

  const openEdit = (course: Course) => {
    setEditing(course);
    setForm({
      code: course.code, title: course.title, description: course.description,
      credits: course.credits, level: course.level || '', category: course.category || '',
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    const GATEWAY = import.meta.env.VITE_GATEWAY_URL || 'http://localhost:8005';
    try {
      if (editing) {
        const id = String(editing.id);
        await fetch(`${GATEWAY}/courses/${encodeURIComponent(id)}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      } else {
        await fetch(`${GATEWAY}/courses`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      }
    } catch {
      // fallback to mock
      if (editing) {
        await supabase.from('courses').update(form).eq('id', editing.id);
      } else {
        await supabase.from('courses').insert(form);
      }
    }
    await fetchCourses();
    setShowModal(false);
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this course? All enrollments will also be removed.')) return;
    const GATEWAY = import.meta.env.VITE_GATEWAY_URL || 'http://localhost:8005';
    try {
      await fetch(`${GATEWAY}/courses/${encodeURIComponent(String(id))}`, { method: 'DELETE' });
    } catch {
      await supabase.from('courses').delete().eq('id', id);
    }
    await fetchCourses();
  };

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Curriculum Studio"
        title="Courses"
        subtitle={`${filtered.length} courses found`}
        actions={isAdmin ? (
          <button onClick={openAdd} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Add Course
          </button>
        ) : undefined}
      />

      {/* Filters */}
      <div className="filter-bar flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search courses..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-9 w-full"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <SkeletonBlock key={i} className="h-52 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((course, i) => (
            <div
              key={course.id}
              className="course-card card premium-card bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group"
              style={motionDelay(i, 50)}
            >
              <div className="h-1.5 w-full bg-gradient-to-r from-blue-400 to-blue-600" />
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <span className="text-xs font-mono font-bold text-slate-400">{course.code}</span>
                    <h3 className="text-sm font-bold text-slate-800 mt-0.5 leading-tight">{course.title}</h3>
                  </div>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mb-4 line-clamp-2">{course.description}</p>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="bg-slate-50 rounded-lg px-2.5 py-1.5">
                    <p className="text-xs text-slate-400">Credits</p>
                    <p className="text-sm font-bold text-slate-700">{course.credits}</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg px-2.5 py-1.5">
                    <p className="text-xs text-slate-400">Level</p>
                    <p className="text-sm font-bold text-slate-700">{course.level || '—'}</p>
                  </div>
                </div>
                <div className="bg-slate-50 rounded-lg px-2.5 py-1.5 mb-4">
                  <p className="text-xs text-slate-400">Category</p>
                  <p className="text-sm font-bold text-slate-700">{course.category || '—'}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center">
                      <Star size={9} className="text-slate-500" />
                    </div>
                  </div>
                  {isAdmin && <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(course)} className="p-1.5 rounded-lg hover:bg-sky-50 text-sky-500 transition-colors">
                      <Edit2 size={13} />
                    </button>
                    <button onClick={() => handleDelete(course.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500 transition-colors">
                      <Trash2 size={13} />
                    </button>
                  </div>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <Modal title={editing ? 'Edit Course' : 'Add Course'} onClose={() => setShowModal(false)} size="lg">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Course Code</label>
              <input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} className="input-field w-full" placeholder="e.g. CS101" />
            </div>
            <div>
              <label className="form-label">Credits</label>
              <input type="number" value={form.credits} onChange={e => setForm(f => ({ ...f, credits: +e.target.value }))} className="input-field w-full" min={1} max={6} />
            </div>
            <div className="sm:col-span-2">
              <label className="form-label">Title</label>
              <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="input-field w-full" placeholder="Course title" />
            </div>
            <div className="sm:col-span-2">
              <label className="form-label">Description</label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input-field w-full" rows={2} placeholder="Short description..." />
            </div>
            <div>
              <label className="form-label">Level</label>
              <input value={form.level} onChange={e => setForm(f => ({ ...f, level: e.target.value }))} className="input-field w-full" placeholder="e.g. Beginner, Intermediate" />
            </div>
            <div>
              <label className="form-label">Category</label>
              <input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="input-field w-full" placeholder="e.g. Programming, Database" />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editing ? 'Update' : 'Create'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
