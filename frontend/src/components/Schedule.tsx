import { useEffect, useMemo, useState } from 'react';
import { Plus, Calendar, Clock, MapPin, Trash2, Activity, Building2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Schedule, Course } from '../lib/supabase';
import Modal from './Modal';
import { PageHeader, SkeletonBlock } from './Motion';
import { motionDelay } from '../lib/motion';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const HOURS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const FACILITIES = [
  { name: 'APJ Abdul Kalam AI Lab', detail: 'GPU workstations, ML practice slots', status: 'Open', color: '#7C3AED' },
  { name: 'Ramanujan Computing Centre', detail: 'DBMS lab, coding lab, project reviews', status: 'Open', color: '#2563EB' },
  { name: 'Visvesvaraya Labs', detail: 'ECE circuits, signals and embedded kits', status: 'Busy', color: '#F97316' },
  { name: 'Innovation Lab', detail: 'Mini projects, hackathon prep and demos', status: 'Open', color: '#16A34A' },
  { name: 'Central Digital Library', detail: 'Journals, e-books, semester reference material', status: 'Open', color: '#0F766E' },
  { name: 'Smart Classrooms', detail: 'Projectors, attendance support and lecture capture', status: 'Open', color: '#0891B2' },
  { name: 'Mathematical Data Science Lab', detail: 'Python, R, MATLAB, statistics and optimization practice', status: 'Open', color: '#9333EA' },
  { name: 'High Performance Computing Lab', detail: 'GPU servers, data mining workloads and research batches', status: 'Busy', color: '#1D4ED8' },
  { name: 'Placement Training Cell', detail: 'Aptitude labs, mock interviews and resume reviews', status: 'Open', color: '#DB2777' },
  { name: 'Student Wellness Centre', detail: 'Counselling, first aid and student support desk', status: 'Open', color: '#65A30D' },
  { name: 'Makerspace and Robotics Bay', detail: 'IoT kits, 3D printers, drones and prototype tools', status: 'Open', color: '#EA580C' },
  { name: 'Sports Complex', detail: 'Indoor courts, gym, grounds and evening practice slots', status: 'Open', color: '#15803D' },
  { name: 'Campus Cafeteria', detail: 'Breakfast, lunch, snacks and late lab refreshments', status: 'Open', color: '#CA8A04' },
  { name: 'Examination Cell', detail: 'Hall tickets, internal marks support and records desk', status: 'Busy', color: '#334155' },
  { name: 'Banking and ATM Kiosk', detail: 'Fee payments, ATM access and student account support', status: 'Open', color: '#0E7490' },
  { name: 'Hostel and Transport Desk', detail: 'Route help, hostel support and day-scholar assistance', status: 'Busy', color: '#475569' },
];

const timeToMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

const formatClock = (date: Date) =>
  date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const dayIndex = (day: string) => DAYS.indexOf(day);

export default function Schedule() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [liveNow, setLiveNow] = useState(() => new Date());
  const [form, setForm] = useState({
    course_id: '', day_of_week: 'Monday', start_time: '09:00', end_time: '10:30', room: '', building: '',
  });

  const currentDay = DAYS[(liveNow.getDay() + 6) % 7];
  const currentMinutes = liveNow.getHours() * 60 + liveNow.getMinutes();

  const fetchSchedules = async () => {
    const { data } = await supabase
      .from('schedules')
      .select('*, courses(code, title, credits, departments(name, color, code))')
      .order('day_of_week');
    setSchedules(data as Schedule[] || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchSchedules();
    supabase.from('courses').select('*, departments(color, code)').order('code').then(({ data }) => setCourses(data as Course[] || []));
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setLiveNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const sortedSchedules = useMemo(
    () => [...schedules].sort((a, b) => dayIndex(a.day_of_week) - dayIndex(b.day_of_week) || a.start_time.localeCompare(b.start_time)),
    [schedules],
  );

  const todaySlots = useMemo(
    () => sortedSchedules.filter(slot => slot.day_of_week === currentDay),
    [currentDay, sortedSchedules],
  );

  const liveSlot = todaySlots.find(slot =>
    currentMinutes >= timeToMinutes(slot.start_time) && currentMinutes < timeToMinutes(slot.end_time)
  );

  const nextSlot = useMemo(() => {
    const currentDayIndex = dayIndex(currentDay);

    return sortedSchedules.find(slot =>
      dayIndex(slot.day_of_week) === currentDayIndex && timeToMinutes(slot.start_time) > currentMinutes
    ) || sortedSchedules.find(slot => dayIndex(slot.day_of_week) > currentDayIndex) || sortedSchedules[0];
  }, [currentDay, currentMinutes, sortedSchedules]);

  const handleSave = async () => {
    setSaving(true);
    await supabase.from('schedules').insert({ ...form });
    await fetchSchedules();
    setShowModal(false);
    setSaving(false);
    setForm({ course_id: '', day_of_week: 'Monday', start_time: '09:00', end_time: '10:30', room: '', building: '' });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this schedule slot?')) return;
    await supabase.from('schedules').delete().eq('id', id);
    await fetchSchedules();
  };

  const getScheduleForDayHour = (day: string, hour: string) => {
    return schedules.filter(slot => {
      if (slot.day_of_week !== day) return false;
      const [slotHour] = slot.start_time.split(':').map(Number);
      const [gridHour] = hour.split(':').map(Number);
      return slotHour === gridHour;
    });
  };

  const duration = (start: string, end: string) => {
    const diff = timeToMinutes(end) - timeToMinutes(start);
    const h = Math.floor(diff / 60);
    const m = diff % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  const slotStatus = (slot: Schedule) => {
    if (slot.id === liveSlot?.id) return { label: 'Live now', className: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
    if (slot.id === nextSlot?.id) return { label: 'Next', className: 'bg-sky-100 text-sky-700 border-sky-200' };
    if (slot.day_of_week === currentDay && timeToMinutes(slot.end_time) < currentMinutes) {
      return { label: 'Done', className: 'bg-slate-100 text-slate-500 border-slate-200' };
    }
    return { label: 'Scheduled', className: 'bg-amber-100 text-amber-700 border-amber-200' };
  };

  const compactSlot = (slot: Schedule) => {
    const course = slot.courses;
    const dept = course?.departments;
    const state = slotStatus(slot);

    return (
      <div
        key={slot.id}
        className="schedule-chip rounded-lg p-1.5 mb-1 group relative text-white text-xs transition-all duration-200 hover:scale-105 cursor-default"
        style={{ backgroundColor: dept?.color || '#3B82F6' }}
      >
        <p className="font-bold truncate">{course?.code || '?'}</p>
        <p className="opacity-80 text-xs truncate">{course?.title || ''}</p>
        <p className="opacity-75 text-xs">{slot.start_time} - {slot.end_time}</p>
        <p className="opacity-70 text-xs truncate">{slot.room}</p>
        {state.label === 'Live now' && (
          <span className="absolute left-1.5 bottom-1.5 h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
        )}
        <button
          onClick={() => handleDelete(slot.id)}
          className="absolute top-1 right-1 w-4 h-4 rounded flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Trash2 size={9} />
        </button>
      </div>
    );
  };

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Live Timetable"
        title="Real-Time B.Tech Schedule"
        subtitle={`${schedules.length} slots across CSE, AIML, DS, ECE, EEE, MECH and CIVIL`}
        actions={(
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 shadow-sm">
            <Activity size={14} className={liveSlot ? 'text-emerald-500' : 'text-sky-500'} />
            <span className="font-semibold">{currentDay}</span>
            <span className="text-slate-300">|</span>
            <span className="font-mono">{formatClock(liveNow)}</span>
          </div>
          <div className="segmented-control flex rounded-xl border border-slate-200 overflow-hidden bg-white">
            <button
              onClick={() => setViewMode('grid')}
              className={`magnetic-target px-3 py-2 text-xs font-medium transition-colors ${viewMode === 'grid' ? 'is-active bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              Grid
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`magnetic-target px-3 py-2 text-xs font-medium transition-colors ${viewMode === 'list' ? 'is-active bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              List
            </button>
          </div>
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Add Slot
          </button>
        </div>
        )}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card premium-card bg-white rounded-2xl border border-slate-100 shadow-sm p-5 lg:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Live Class</p>
              <h3 className="text-lg font-bold text-slate-800 mt-1">
                {liveSlot?.courses?.title || 'No class is live right now'}
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                {liveSlot
                  ? `${liveSlot.courses?.code || ''} in ${liveSlot.room}, ${liveSlot.building}`
                  : nextSlot
                    ? `Next class: ${nextSlot.courses?.code || ''} on ${nextSlot.day_of_week} at ${nextSlot.start_time}`
                    : 'Timetable is ready for new schedule slots.'}
              </p>
            </div>
            <div className={`px-3 py-1.5 rounded-full border text-xs font-semibold ${liveSlot ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-sky-100 text-sky-700 border-sky-200'}`}>
              {liveSlot ? 'Live now' : 'Standby'}
            </div>
          </div>
        </div>

        <div className="card premium-card bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Today</p>
          <div className="mt-3 space-y-2 max-h-32 overflow-auto pr-1">
            {todaySlots.length === 0 ? (
              <p className="text-sm text-slate-500">No classes scheduled today.</p>
            ) : todaySlots.map(slot => (
              <div key={slot.id} className="flex items-center gap-2 text-xs">
                <span className="w-16 font-mono text-slate-500">{slot.start_time}</span>
                <span className="flex-1 truncate text-slate-700">{slot.courses?.code} - {slot.courses?.title}</span>
                <span className={`px-2 py-0.5 rounded-full border font-medium ${slotStatus(slot).className}`}>{slotStatus(slot).label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {FACILITIES.map((facility, i) => (
          <div key={facility.name} className="facility-card card premium-card bg-white rounded-2xl border border-slate-100 shadow-sm p-4" style={motionDelay(i, 35)}>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white flex-shrink-0" style={{ backgroundColor: facility.color }}>
                <Building2 size={17} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-800 truncate">{facility.name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${facility.status === 'Open' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {facility.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{facility.detail}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {loading ? (
        <SkeletonBlock className="h-96 rounded-2xl" />
      ) : viewMode === 'grid' ? (
        <div className="table-shell card premium-card bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="w-20 text-left text-xs font-semibold text-slate-400 px-4 py-3">TIME</th>
                  {DAYS.map((day, i) => (
                    <th
                      key={day}
                      className={`text-center text-xs font-semibold px-2 py-3 min-w-[128px] ${day === currentDay ? 'text-sky-700 bg-sky-50' : 'text-slate-600'}`}
                    >
                      <span className="hidden md:inline">{day}</span>
                      <span className="md:hidden">{DAY_SHORT[i]}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {HOURS.map(hour => (
                  <tr key={hour} className="border-b border-slate-50 hover:bg-slate-50/30 transition-colors">
                    <td className="px-4 py-2 text-xs text-slate-400 font-mono">{hour}</td>
                    {DAYS.map(day => (
                      <td key={day} className={`px-1 py-1 align-top ${day === currentDay ? 'bg-sky-50/40' : ''}`}>
                        {getScheduleForDayHour(day, hour).map(compactSlot)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {DAYS.map(day => {
            const daySlots = sortedSchedules.filter(slot => slot.day_of_week === day);
            if (daySlots.length === 0) return null;
            return (
              <div key={day} className="card premium-card bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className={`px-5 py-3 border-b border-slate-100 flex items-center gap-2 ${day === currentDay ? 'bg-sky-50' : 'bg-slate-50'}`}>
                  <Calendar size={14} className={day === currentDay ? 'text-sky-600' : 'text-slate-400'} />
                  <h3 className="font-semibold text-slate-700 text-sm">{day}</h3>
                  <span className="ml-auto text-xs text-slate-400">{daySlots.length} class{daySlots.length > 1 ? 'es' : ''}</span>
                </div>
                <div className="divide-y divide-slate-50">
                  {daySlots.map((slot, i) => {
                    const course = slot.courses;
                    const dept = course?.departments;
                    const state = slotStatus(slot);
                    return (
                      <div key={slot.id} className="flex flex-wrap items-center gap-4 px-5 py-3 hover:bg-slate-50/50 transition-colors group animate-row-in" style={motionDelay(i, 40)}>
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ backgroundColor: dept?.color || '#64748b' }}>
                          {dept?.code || '?'}
                        </div>
                        <div className="flex-1 min-w-52">
                          <p className="text-sm font-semibold text-slate-800">{course?.title || '-'}</p>
                          <p className="text-xs text-slate-400">{course?.code || ''}</p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full border font-medium ${state.className}`}>{state.label}</span>
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <Clock size={12} />
                          {slot.start_time.slice(0, 5)} - {slot.end_time.slice(0, 5)}
                          <span className="text-slate-300 mx-1">|</span>
                          {duration(slot.start_time, slot.end_time)}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-500 min-w-48">
                          <MapPin size={12} />
                          <span className="truncate">{slot.room ? `${slot.room}, ` : ''}{slot.building}</span>
                        </div>
                        <button onClick={() => handleDelete(slot.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-400 opacity-0 group-hover:opacity-100 transition-all">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal title="Add Schedule Slot" onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="form-label">Course</label>
              <select value={form.course_id} onChange={e => setForm(f => ({ ...f, course_id: e.target.value }))} className="input-field w-full">
                <option value="">Select course</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.code} - {c.title}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Day</label>
              <select value={form.day_of_week} onChange={e => setForm(f => ({ ...f, day_of_week: e.target.value }))} className="input-field w-full">
                {DAYS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="form-label">Start Time</label>
                <input type="time" value={form.start_time} onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))} className="input-field w-full" />
              </div>
              <div>
                <label className="form-label">End Time</label>
                <input type="time" value={form.end_time} onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))} className="input-field w-full" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="form-label">Room</label>
                <input value={form.room} onChange={e => setForm(f => ({ ...f, room: e.target.value }))} className="input-field w-full" placeholder="CSE-101" />
              </div>
              <div>
                <label className="form-label">Building</label>
                <input value={form.building} onChange={e => setForm(f => ({ ...f, building: e.target.value }))} className="input-field w-full" placeholder="Academic Block" />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} disabled={saving || !form.course_id} className="btn-primary disabled:opacity-50">
              {saving ? 'Saving...' : 'Add Slot'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
