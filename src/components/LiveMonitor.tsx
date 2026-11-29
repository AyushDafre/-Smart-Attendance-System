import React, { useMemo, useState } from 'react';
import { Student, AttendanceRecord } from '../types';
import { motion } from 'motion/react';
import { Radio, Users, CheckCircle2, XCircle, QrCode } from 'lucide-react';
import { COLLEGE_SUBJECTS } from '../lib/storage';

interface LiveMonitorProps {
  students: Student[];
  records: AttendanceRecord[];
  onNavigate: (tab: string) => void;
}

export default function LiveMonitor({ students, records, onNavigate }: LiveMonitorProps) {
  const [activeCourse, setActiveCourse] = useState(COLLEGE_SUBJECTS[0]);
  const [hallRoom, setHallRoom] = useState('Lecture Hall B-204');
  const [instructor, setInstructor] = useState('Dr. A. Deshpande');

  const todayISO = new Date().toISOString().split('T')[0];

  const todayEvents = useMemo(() => {
    return records
      .filter((r) => r.date.startsWith(todayISO))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .map((rec) => ({
        ...rec,
        student: students.find((s) => s.id === rec.studentId),
      }))
      .filter((item) => item.student !== undefined);
  }, [records, students, todayISO]);

  const presentCount = useMemo(
    () => todayEvents.filter((e) => e.status === 'Present').length,
    [todayEvents]
  );

  const turnoutPct =
    students.length > 0 ? Math.round((presentCount / students.length) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6 pb-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Live Check-In Monitor
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time stream of today&apos;s QR scans and manual roster check-ins
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('qr-scanner')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors whitespace-nowrap self-start"
        >
          <QrCode className="w-4 h-4" />
          <span>Launch QR Scanner</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Live Feed */}
        <div className="lg:col-span-8 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col min-h-[480px]">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Radio className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Today&apos;s Activity Stream
              </h3>
            </div>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {todayEvents.length} events today
            </span>
          </div>

          <div className="flex-1 divide-y divide-slate-100 dark:divide-slate-800 overflow-y-auto max-h-[540px] custom-scrollbar">
            {todayEvents.length === 0 ? (
              <div className="h-80 flex flex-col items-center justify-center text-center px-6">
                <Radio className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-3" />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  No check-ins recorded today yet
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Open the QR Scanner or Mark Attendance tab to begin logging today&apos;s session.
                </p>
              </div>
            ) : (
              todayEvents.map((event) => (
                <div
                  key={event.id}
                  className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {event.status === 'Present' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {event.student?.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        <span className="font-mono">{event.student?.rollNo}</span> ·{' '}
                        {event.student?.department} · {event.subject || COLLEGE_SUBJECTS[0]}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`text-xs font-semibold ${
                        event.status === 'Present'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {event.status} · {event.method || 'Manual'}
                    </p>
                    <p className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                      {new Date(event.date).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Session Details & Turnout Card */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-[#111827] p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Active Lecture Session
            </h3>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Course
              </label>
              <select
                value={activeCourse}
                onChange={(e) => setActiveCourse(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {COLLEGE_SUBJECTS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Lecture Hall
              </label>
              <input
                type="text"
                value={hallRoom}
                onChange={(e) => setHallRoom(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Faculty Instructor
              </label>
              <input
                type="text"
                value={instructor}
                onChange={(e) => setInstructor(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="bg-[#0F172A] dark:bg-[#111827] text-white p-6 rounded-xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Daily Turnout Progress</span>
              <Users className="w-4 h-4 text-blue-400" />
            </div>
            <div className="flex items-baseline justify-between">
              <p className="font-display text-3xl font-bold tabular-nums">{presentCount}</p>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                of {students.length} expected ({turnoutPct}%)
              </span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{ width: `${turnoutPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
