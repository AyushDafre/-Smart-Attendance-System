import React, { useMemo, useState } from 'react';
import { Student, AttendanceRecord } from '../types';
import { motion } from 'motion/react';
import { BookOpen, Search, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';
import { COLLEGE_SUBJECTS } from '../lib/storage';

interface SubjectAttendanceProps {
  students: Student[];
  records: AttendanceRecord[];
  onNavigate: (tab: string) => void;
}

export default function SubjectAttendance({
  students,
  records,
  onNavigate,
}: SubjectAttendanceProps) {
  const [selectedSubject, setSelectedSubject] = useState(COLLEGE_SUBJECTS[0]);
  const [searchTerm, setSearchTerm] = useState('');

  const subjectRecords = useMemo(
    () => records.filter((r) => (r.subject || COLLEGE_SUBJECTS[0]) === selectedSubject),
    [records, selectedSubject]
  );

  const studentRows = useMemo(() => {
    return students
      .filter(
        (s) =>
          s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.rollNo.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .map((student) => {
        const recs = subjectRecords.filter((r) => r.studentId === student.id);
        const attended = recs.filter((r) => r.status === 'Present').length;
        const total = recs.length;
        const percentage = total > 0 ? Math.round((attended / total) * 100) : 0;
        return { student, attended, total, percentage };
      });
  }, [students, subjectRecords, searchTerm]);

  const metrics = useMemo(() => {
    const uniqueDates = new Set(subjectRecords.map((r) => r.date.split('T')[0]));
    const withData = studentRows.filter((r) => r.total > 0);
    const avg =
      withData.length > 0
        ? Math.round(withData.reduce((acc, r) => acc + r.percentage, 0) / withData.length)
        : 0;
    const lowCount = withData.filter((r) => r.percentage < 75).length;

    return {
      totalClasses: uniqueDates.size,
      avgAttendance: avg,
      lowAttendanceCount: lowCount,
    };
  }, [subjectRecords, studentRows]);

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
            Subject-Wise Attendance
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Monitor course-level participation and 75% eligibility thresholds
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {COLLEGE_SUBJECTS.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onNavigate('mark-attendance')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors whitespace-nowrap"
          >
            <span>Log Session</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Course KPI Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#111827] p-5 rounded-xl border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Sessions Held
            </span>
            <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {metrics.totalClasses}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{selectedSubject}</p>
        </div>

        <div className="bg-white dark:bg-[#111827] p-5 rounded-xl border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Average Turnout
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {metrics.avgAttendance}%
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Target threshold: 75%
          </p>
        </div>

        <div className="bg-white dark:bg-[#111827] p-5 rounded-xl border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Below 75% Threshold
            </span>
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {metrics.lowAttendanceCount}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Students needing attendance warning
          </p>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Student Standing · {selectedSubject}
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Filter students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Roll No</th>
                <th className="px-5 py-3.5">Attended</th>
                <th className="px-5 py-3.5 w-56">Progress</th>
                <th className="px-5 py-3.5 text-right">Standing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {studentRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                    No students found.
                  </td>
                </tr>
              ) : (
                studentRows.map(({ student, attended, total, percentage }) => (
                  <tr
                    key={student.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-5 py-3.5 text-sm font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {student.name}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                      {student.rollNo}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                      {attended} / {total}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              total === 0
                                ? 'bg-slate-300 dark:bg-slate-700'
                                : percentage >= 75
                                  ? 'bg-emerald-600'
                                  : percentage >= 60
                                    ? 'bg-amber-500'
                                    : 'bg-rose-600'
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300 w-9 text-right tabular-nums">
                          {percentage}%
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      {total === 0 ? (
                        <span className="text-xs text-slate-400">No Sessions</span>
                      ) : percentage >= 75 ? (
                        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          Eligible
                        </span>
                      ) : percentage >= 60 ? (
                        <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                          Warning
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                          Critical
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
