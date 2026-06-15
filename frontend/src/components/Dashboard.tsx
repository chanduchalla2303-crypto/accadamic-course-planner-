import { useEffect, useState } from 'react';
import { BookOpen, Users, GraduationCap, TrendingUp, Award, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Course, Student, Department } from '../lib/supabase';
import { PageHeader, SkeletonBlock } from './Motion';
import { motionDelay } from '../lib/motion';

type AuthRole = 'user' | 'admin';

interface Stats {
  totalCourses: number;
  activeCourses: number;
  totalStudents: number;
  activeStudents: number;
  totalEnrollments: number;
  totalDepartments: number;
}

interface DashboardProps {
  role: AuthRole;
}

export default function Dashboard({ role }: DashboardProps) {
  const isAdmin = role === 'admin';
  const [stats, setStats] = useState<Stats>({
    totalCourses: 0, activeCourses: 0, totalStudents: 0,
    activeStudents: 0, totalEnrollments: 0, totalDepartments: 0,
  });
  const [recentCourses, setRecentCourses] = useState<Course[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [topStudents, setTopStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAll() {
      const [coursesRes, studentsRes, enrollRes, deptRes] = await Promise.all([
        supabase.from('courses').select('*, departments(name, color, code)'),
        supabase.from('students').select('*, departments(name, code)').order('gpa', { ascending: false }).limit(5),
        supabase.from('enrollments').select('id', { count: 'exact' }),
        supabase.from('departments').select('*'),
      ]);

      const courses = coursesRes.data || [];
      const students = studentsRes.data || [];
      const allStudents = await supabase.from('students').select('id, status', { count: 'exact' });

      setStats({
        totalCourses: courses.length,
        activeCourses: courses.filter(c => c.status === 'active').length,
        totalStudents: allStudents.count || 0,
        activeStudents: (allStudents.data || []).filter(s => s.status === 'active').length,
        totalEnrollments: enrollRes.count || 0,
        totalDepartments: (deptRes.data || []).length,
      });
      setRecentCourses(courses.slice(0, 5) as Course[]);
      setDepartments(deptRes.data || []);
      setTopStudents(students as Student[]);
      setLoading(false);
    }
    fetchAll();
  }, []);

  const statCards = [
    { label: 'Total Courses', value: stats.totalCourses, sub: `${stats.activeCourses} active`, icon: BookOpen, gradient: 'from-sky-500 to-blue-600', glow: 'shadow-sky-500/30', bg: 'bg-sky-50' },
    { label: 'Students', value: stats.totalStudents, sub: `${stats.activeStudents} active`, icon: GraduationCap, gradient: 'from-emerald-500 to-teal-600', glow: 'shadow-emerald-500/30', bg: 'bg-emerald-50' },
    { label: 'Enrollments', value: stats.totalEnrollments, sub: 'this semester', icon: Users, gradient: 'from-amber-500 to-orange-600', glow: 'shadow-amber-500/30', bg: 'bg-amber-50' },
    { label: 'Departments', value: stats.totalDepartments, sub: 'academic units', icon: TrendingUp, gradient: 'from-rose-500 to-pink-600', glow: 'shadow-rose-500/30', bg: 'bg-rose-50' },
  ];

  const statusIcon = (s: string) => {
    if (s === 'active') return <CheckCircle size={13} className="text-emerald-500" />;
    if (s === 'upcoming') return <Clock size={13} className="text-amber-500" />;
    return <AlertCircle size={13} className="text-slate-400" />;
  };

  const statusBadge = (s: string) => {
    if (s === 'active') return 'bg-emerald-100 text-emerald-700';
    if (s === 'upcoming') return 'bg-amber-100 text-amber-700';
    return 'bg-slate-100 text-slate-500';
  };

  const gpaColor = (gpa: number) => {
    if (gpa >= 3.7) return 'text-emerald-600';
    if (gpa >= 3.0) return 'text-sky-600';
    if (gpa >= 2.5) return 'text-amber-600';
    return 'text-rose-600';
  };

  if (loading) return <LoadingSkeleton />;

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Command Center"
        title="Academic Overview"
        subtitle={isAdmin ? 'Welcome to the B.Tech course planning system - Fall 2026' : 'Your student workspace for courses and enrollments - Fall 2026'}
      />

      {!isAdmin && (
        <div className="card premium-card rounded-2xl border border-sky-100 bg-sky-50/70 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">Student view</p>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            You can review your course catalog, monitor active enrollments, and use the dashboard summary without the administrative panels.
          </p>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="stat-card card premium-card p-5 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-lg transition-all duration-300"
              style={motionDelay(i, 80)}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">{card.label}</p>
                  <p className="text-3xl font-bold text-slate-800 mt-1">{card.value}</p>
                  <p className="text-slate-400 text-xs mt-0.5">{card.sub}</p>
                </div>
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center shadow-lg ${card.glow}`}>
                  <Icon size={20} className="text-white" />
                </div>
              </div>
              <div className="mt-3 h-1 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${card.gradient} rounded-full transition-all duration-1000`}
                  style={{ width: `${Math.min(100, (card.value / 20) * 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className={`grid grid-cols-1 gap-6 ${isAdmin ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}`}>
        {/* Recent Courses */}
        <div className={`${isAdmin ? 'lg:col-span-2' : ''} card premium-card bg-white rounded-2xl border border-slate-100 shadow-sm p-5`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              <BookOpen size={16} className="text-sky-500" />
              Recent Courses
            </h3>
            <span className="text-xs text-slate-400 bg-slate-50 px-2 py-1 rounded-lg">{stats.totalCourses} total</span>
          </div>
          <div className="space-y-2">
            {recentCourses.map((course, i) => (
              <div
                key={course.id}
                className="soft-row stagger-child flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors duration-200"
                style={motionDelay(i, 60)}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  style={{ backgroundColor: course.departments?.color || '#3B82F6' }}
                >
                  {course.departments?.code || 'N/A'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">{course.title}</p>
                  <p className="text-xs text-slate-400">{course.code} | {course.credits} credits</p>
                </div>
                <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusBadge(course.status)}`}>
                  {statusIcon(course.status)}
                  {course.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        {isAdmin ? (
          <div className="card premium-card bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                <Award size={16} className="text-amber-500" />
                Top Students
              </h3>
            </div>
            <div className="space-y-3">
              {topStudents.map((student, i) => (
                <div key={student.id} className="soft-row stagger-child flex items-center gap-3" style={motionDelay(i, 55)}>
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-xs font-bold text-slate-600 flex-shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{student.full_name}</p>
                    <p className="text-xs text-slate-400">{student.student_id}</p>
                  </div>
                  <span className={`text-sm font-bold ${gpaColor(student.gpa)}`}>{student.gpa.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="card premium-card bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              <Award size={16} className="text-sky-500" />
              Student checklist
            </h3>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <p>• Review the active courses listed on the left.</p>
              <p>• Check your enrollments before the semester changes.</p>
              <p>• Use the sidebar for the pages available to students.</p>
            </div>
          </div>
        )}
      </div>

      {isAdmin && (
        <div className="card premium-card bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-emerald-500" />
            Departments
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {departments.map((dept, i) => (
              <div
                key={dept.id}
                className="dept-card p-3 rounded-xl border-2 text-center transition-all duration-300 hover:scale-105 cursor-default"
                style={{
                  ...motionDelay(i, 80),
                  borderColor: dept.color + '40',
                  backgroundColor: dept.color + '08',
                }}
              >
                <div
                  className="w-10 h-10 rounded-lg mx-auto mb-2 flex items-center justify-center text-white text-sm font-bold shadow"
                  style={{ backgroundColor: dept.color }}
                >
                  {dept.code}
                </div>
                <p className="text-xs font-semibold text-slate-700 leading-tight">{dept.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="page-stack">
      <SkeletonBlock className="h-8 w-56 rounded-xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[...Array(4)].map((_, i) => <SkeletonBlock key={i} className="h-28 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SkeletonBlock className="lg:col-span-2 h-64 rounded-2xl" />
        <SkeletonBlock className="h-64 rounded-2xl" />
      </div>
    </div>
  );
}
