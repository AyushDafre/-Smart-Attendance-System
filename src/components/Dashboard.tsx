import React, { useMemo, useState } from 'react';
import { Student, AttendanceRecord, LeaveRequest, CampusEvent } from '../types';
import {
  Users,
  CalendarCheck,
  Building2,
  CalendarClock,
  ArrowUpRight,
  Plus,
  X,
  QrCode,
  FileText,
  TrendingUp,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { COLLEGE_SUBJECTS, getCampusEvents, saveCampusEvents } from '../lib/storage';
import { toast } from 'sonner';

interface DashboardProps {
  students: Student[];
  records: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  onNavigate: (tab: string) => void;
}

const AVATAR_TONES = [
  'bg-blue-600 text-white',
  'bg-indigo-600 text-white',
  'bg-emerald-600 text-white',
  'bg-amber-600 text-white',
  'bg-rose-600 text-white',
];

export default function Dashboard({
  students,
  records,
  leaveRequests,
  onNavigate,
}: DashboardProps) {
  const [events, setEvents] = useState<CampusEvent[]>(() => getCampusEvents());
  const [showEventModal, setShowEventModal] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventCategory, setEventCategory] = useState<CampusEvent['category']>('Academic');

  const todayISO = new Date().toISOString().split('T')[0];

  const stats = useMemo(() => {
    const departments = new Set(students.map((s) => s.department).filter(Boolean));
    const todayRecords = records.filter((r) => r.date.startsWith(todayISO));
    const todayPresent = todayRecords.filter((r) => r.status === 'Present').length;
    const todayRate =
      students.length > 0 ? Math.round((todayPresent / students.length) * 100) : 0;

    const totalPresent = records.filter((r) => r.status === 'Present').length;
    const overallRate =
      records.length > 0 ? Math.round((totalPresent / records.length) * 100) : 0;

    const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending').length;

    return {
      totalStudents: students.length,
      departmentsCount: departments.size,
      todayPresent,
      todayRate,
      overallRate,
      pendingLeaves,
    };
  }, [students, records, leaveRequests, todayISO]);

  // 7-day trend
  const trendData = useMemo(() => {
    const days: { day: string; present: number; absent: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().split('T')[0];
      const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
      const dayRecords = records.filter((r) => r.date.startsWith(iso));
      days.push({
        day: dayLabel,
        present: dayRecords.filter((r) => r.status === 'Present').length,
        absent: dayRecords.filter((r) => r.status === 'Absent').length,
      });
    }
    return days;
  }, [records]);

  // Eligibility breakdown donut
  const standingDistribution = useMemo(() => {
    let eligible = 0;
    let warning = 0;
    let critical = 0;

    students.forEach((s) => {
      const stuRecs = records.filter((r) => r.studentId === s.id);
      if (stuRecs.length === 0) return;
      const present = stuRecs.filter((r) => r.status === 'Present').length;
      const pct = (present / stuRecs.length) * 100;
      if (pct >= 75) eligible++;
      else if (pct >= 60) warning++;
      else critical++;
    });

    return [
      { name: 'Eligible (75%+)', value: eligible, color: '#10B981' },
      { name: 'Warning (60–74%)', value: warning, color: '#F59E0B' },
      { name: 'Critical (<60%)', value: critical, color: '#EF4444' },
    ];
  }, [students, records]);

  // Course attendance comparison
  const coursePerformance = useMemo(() => {
    return COLLEGE_SUBJECTS.map((subject) => {
      const subRecs = records.filter((r) => (r.subject || COLLEGE_SUBJECTS[0]) === subject);
      const present = subRecs.filter((r) => r.status === 'Present').length;
      const rate = subRecs.length > 0 ? Math.round((present / subRecs.length) * 100) : 0;
      const shortName = subject
        .split(' ')
        .map((w) => w.slice(0, 4))
        .join(' ');
      return { name: shortName, fullName: subject, rate };
    });
  }, [records]);

  // Leaderboard
  const topStudents = useMemo(() => {
    return students
      .map((s) => {
        const stuRecs = records.filter((r) => r.studentId === s.id);
        const present = stuRecs.filter((r) => r.status === 'Present').length;
        const pct = stuRecs.length > 0 ? Math.round((present / stuRecs.length) * 100) : 0;
        return { ...s, present, total: stuRecs.length, percentage: pct };
      })
      .sort((a, b) => b.percentage - a.percentage || b.present - a.present)
      .slice(0, 5);
  }, [students, records]);

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim() || !eventDate) return;
    const formattedDate = new Date(eventDate).toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
    const next: CampusEvent[] = [
      {
        id: crypto.randomUUID(),
        title: eventTitle.trim(),
        date: formattedDate,
        category: eventCategory,
      },
      ...events,
    ];
    setEvents(next);
    saveCampusEvents(next);
    setEventTitle('');
    setEventDate('');
    setShowEventModal(false);
    toast.success('Campus event added');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6 pb-8"
    >
      {/* Hero Banner Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F172A] via-[#172554] to-[#1E3A8A] text-white p-6 sm:p-8 shadow-lg">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(191,219,254,0.35) 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-blue-300">
              Academic Session 2026–2027 · Campus Turnout Command
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              {stats.overallRate}% cumulative attendance across{' '}
              <span className="tabular-nums">{records.length}</span> logged sessions
            </h2>
            <p className="text-sm text-blue-100/80">
              Monitor live QR check-ins, track 75% course eligibility thresholds, and generate
              monthly individual student PDF reports.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 text-white text-sm font-medium transition-colors whitespace-nowrap"
            >
              <FileText className="w-4 h-4" />
              <span>Monthly Student PDF</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('qr-scanner')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-blue-50 text-sm font-semibold transition-colors shadow-sm whitespace-nowrap"
            >
              <QrCode className="w-4 h-4 text-blue-600" />
              <span>Start QR Check-In</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#0F172A] p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Enrolled Students
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {stats.totalStudents}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            Active across {stats.departmentsCount} departments
          </p>
        </div>

        <div className="bg-white dark:bg-[#0F172A] p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Today&apos;s Turnout
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {stats.todayRate}%
          </p>
          <div className="mt-2 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all"
              style={{ width: `${stats.todayRate}%` }}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F172A] p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Departments
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {stats.departmentsCount}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('students')}
            className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline mt-1.5 inline-flex items-center gap-1"
          >
            <span>Open directory</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>

        <div className="bg-white dark:bg-[#0F172A] p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Pending Leaves
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <CalendarClock className="w-4 h-4" />
            </div>
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {stats.pendingLeaves}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('leave-requests')}
            className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline mt-1.5 inline-flex items-center gap-1"
          >
            <span>Review queue</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-[#0F172A] p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>7-Day Attendance Velocity</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Daily verified check-ins vs. absences
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 inline-block" />
                Present
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-rose-500 inline-block" />
                Absent
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="presentFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="absentFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94A3B8" opacity={0.15} />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #334155',
                    backgroundColor: '#0F172A',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="present"
                  name="Present"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  fill="url(#presentFill)"
                />
                <Area
                  type="monotone"
                  dataKey="absent"
                  name="Absent"
                  stroke="#EF4444"
                  strokeWidth={2}
                  fill="url(#absentFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Standing Distribution Donut */}
        <div className="lg:col-span-5 bg-white dark:bg-[#0F172A] p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Eligibility Standing Mix
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Student distribution against the 75% exam eligibility rule
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4 my-2">
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={standingDistribution}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={54}
                    outerRadius={78}
                    paddingAngle={4}
                  >
                    {standingDistribution.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #334155',
                      backgroundColor: '#0F172A',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3">
              {standingDistribution.map((item) => (
                <div key={item.name} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs text-slate-600 dark:text-slate-300 truncate">
                      {item.name}
                    </span>
                  </div>
                  <span className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Course Comparison + Leaderboard + Academic Events */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Course Attendance Bar Chart */}
        <div className="lg:col-span-5 bg-white dark:bg-[#0F172A] p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Course Attendance Rates
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Average turnout percentage per subject
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('subject-attendance')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              Details
            </button>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={coursePerformance} margin={{ top: 8, right: 8, left: -20, bottom: 0 }} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94A3B8" opacity={0.15} />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                />
                <YAxis
                  domain={[0, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value: number) => [`${value}%`, 'Attendance']}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #334155',
                    backgroundColor: '#0F172A',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="rate" radius={[6, 6, 0, 0]}>
                  {coursePerformance.map((entry, i) => (
                    <Cell
                      key={entry.fullName}
                      fill={entry.rate >= 75 ? '#2563EB' : entry.rate >= 60 ? '#F59E0B' : '#EF4444'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Attendance Standing */}
        <div className="lg:col-span-4 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Top Attendance
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('students')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              View roster
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {topStudents.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">No students yet.</p>
            ) : (
              topStudents.map((student, idx) => (
                <div
                  key={student.id}
                  className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg ${
                        AVATAR_TONES[idx % AVATAR_TONES.length]
                      } flex items-center justify-center font-display font-bold text-xs shrink-0`}
                    >
                      {student.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {student.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        <span className="font-mono">{student.rollNo}</span> · {student.department}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                      {student.percentage}%
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {student.present}/{student.total}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Academic Events */}
        <div className="lg:col-span-3 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Campus Events
            </h3>
            <button
              type="button"
              onClick={() => setShowEventModal(true)}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 flex-1">
            {events.length === 0 ? (
              <p className="p-6 text-sm text-slate-500 text-center">No events scheduled.</p>
            ) : (
              events.slice(0, 4).map((ev) => (
                <div key={ev.id} className="px-5 py-3.5">
                  <p className="text-sm font-medium text-slate-900 dark:text-white leading-snug">
                    {ev.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {ev.category} · <span className="font-mono tabular-nums">{ev.date}</span>
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add Event Modal */}
      <AnimatePresence>
        {showEventModal && (
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl w-full max-w-md overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Schedule Academic Event
                </h3>
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleAddEvent} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Event Title
                  </label>
                  <input
                    required
                    type="text"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    placeholder="e.g. End-Semester Viva Exam"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Date
                    </label>
                    <input
                      required
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Category
                    </label>
                    <select
                      value={eventCategory}
                      onChange={(e) =>
                        setEventCategory(e.target.value as CampusEvent['category'])
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="Academic">Academic</option>
                      <option value="Exam">Exam</option>
                      <option value="Workshop">Workshop</option>
                      <option value="Cultural">Cultural</option>
                    </select>
                  </div>
                </div>
                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowEventModal(false)}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
                  >
                    Save Event
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
