import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FileSpreadsheet,
  FileDown,
  Printer,
  Calendar,
  Plus,
  X,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react';
import { Student, AttendanceRecord, ScheduledReport } from '../types';
import { getScheduledReports, saveScheduledReports, COLLEGE_SUBJECTS } from '../lib/storage';
import { computeStudentMonthlySummary, generateStudentMonthlyPDF } from '../lib/pdfGenerator';
import { toast } from 'sonner';

interface ReportsProps {
  students: Student[];
  records: AttendanceRecord[];
}

export default function Reports({ students, records }: ReportsProps) {
  const [reportMode, setReportMode] = useState<'student-pdf' | 'bulk-export'>('student-pdf');

  // Individual Student Monthly PDF state
  const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || '');
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toISOString().slice(0, 7)
  );

  // Bulk export state
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [schedules, setSchedules] = useState<ScheduledReport[]>(() => getScheduledReports());
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCadence, setNewCadence] = useState('Every Monday at 9:00 AM');
  const [newFormat, setNewFormat] = useState<'CSV' | 'PDF'>('CSV');

  useEffect(() => {
    if (!selectedStudentId && students.length > 0) {
      setSelectedStudentId(students[0].id);
    }
  }, [students, selectedStudentId]);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || students[0] || null,
    [students, selectedStudentId]
  );

  const monthlySummary = useMemo(() => {
    if (!selectedStudent) return null;
    return computeStudentMonthlySummary(selectedStudent, records, selectedMonth);
  }, [selectedStudent, records, selectedMonth]);

  const departments = useMemo(
    () => ['All', ...Array.from(new Set(students.map((s) => s.department).filter(Boolean)))],
    [students]
  );

  const reportRows = useMemo(() => {
    const filteredStudents = students.filter(
      (s) => departmentFilter === 'All' || s.department === departmentFilter
    );

    return filteredStudents.map((student) => {
      const stuRecords = records.filter((r) => {
        if (r.studentId !== student.id) return false;
        const d = r.date.split('T')[0];
        if (startDate && d < startDate) return false;
        if (endDate && d > endDate) return false;
        return true;
      });
      const present = stuRecords.filter((r) => r.status === 'Present').length;
      const absent = stuRecords.filter((r) => r.status === 'Absent').length;
      const total = stuRecords.length;
      const rate = total > 0 ? Math.round((present / total) * 100) : 0;
      return { student, present, absent, total, rate };
    });
  }, [students, records, startDate, endDate, departmentFilter]);

  const handleDownloadStudentPDF = () => {
    if (!monthlySummary) {
      toast.error('Please select a student first');
      return;
    }
    try {
      generateStudentMonthlyPDF(monthlySummary);
      toast.success(`Downloaded monthly PDF for ${monthlySummary.student.name}`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate PDF');
    }
  };

  const handleExportCSV = () => {
    const headers = [
      'Roll No',
      'Student Name',
      'Department',
      'Year',
      'Present',
      'Absent',
      'Total Sessions',
      'Attendance %',
    ];
    const rows = reportRows.map((r) => [
      r.student.rollNo,
      `"${r.student.name}"`,
      `"${r.student.department}"`,
      r.student.year,
      r.present,
      r.absent,
      r.total,
      `${r.rate}%`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `attendance_report_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('CSV attendance report downloaded');
  };

  const toggleSchedule = (id: string) => {
    const next = schedules.map((s) => (s.id === id ? { ...s, active: !s.active } : s));
    setSchedules(next);
    saveScheduledReports(next);
  };

  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const next: ScheduledReport[] = [
      ...schedules,
      {
        id: crypto.randomUUID(),
        title: newTitle.trim(),
        cadence: newCadence.trim(),
        format: newFormat,
        active: true,
      },
    ];
    setSchedules(next);
    saveScheduledReports(next);
    setNewTitle('');
    setShowScheduleModal(false);
    toast.success('Scheduled report added');
  };

  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = monthlySummary
    ? ringCircumference - (monthlySummary.percentage / 100) * ringCircumference
    : ringCircumference;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6 pb-8"
    >
      {/* Header + Segmented Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Reports &amp; Monthly PDF Summaries
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Generate individual student monthly PDF statements or export bulk department CSVs
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 self-start">
          <button
            type="button"
            onClick={() => setReportMode('student-pdf')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              reportMode === 'student-pdf'
                ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Student Monthly PDF
          </button>
          <button
            type="button"
            onClick={() => setReportMode('bulk-export')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              reportMode === 'bulk-export'
                ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Department CSV &amp; Schedules
          </button>
        </div>
      </div>

      {reportMode === 'student-pdf' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Controls + Quick Student Picker */}
          <div className="lg:col-span-4 space-y-5 no-print">
            <div className="bg-white dark:bg-[#0F172A] p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Report Configuration
              </h3>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  Select Student
                </label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {students.length === 0 ? (
                    <option value="">No students enrolled</option>
                  ) : (
                    students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.rollNo})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  Reporting Month
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={handleDownloadStudentPDF}
                  disabled={!monthlySummary}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-40 text-white text-sm font-semibold shadow-sm transition-all"
                >
                  <FileDown className="w-4 h-4" />
                  <span>Download Monthly PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  disabled={!monthlySummary}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Sheet</span>
                </button>
              </div>
            </div>

            {/* Quick Student Switcher List */}
            <div className="bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  Students ({selectedMonth})
                </h4>
                <span className="text-[11px] text-slate-400">Click to preview</span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[340px] overflow-y-auto custom-scrollbar">
                {students.map((stu) => {
                  const stuSummary = computeStudentMonthlySummary(stu, records, selectedMonth);
                  const active = stu.id === selectedStudent?.id;
                  return (
                    <button
                      key={stu.id}
                      type="button"
                      onClick={() => setSelectedStudentId(stu.id)}
                      className={`w-full px-5 py-3 flex items-center justify-between gap-3 text-left transition-colors ${
                        active
                          ? 'bg-blue-50 dark:bg-blue-500/15'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-semibold truncate ${
                            active
                              ? 'text-blue-700 dark:text-blue-300'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {stu.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate">
                          {stu.rollNo} · {stuSummary.missedCount} missed
                        </p>
                      </div>
                      <span
                        className={`font-mono text-xs font-bold tabular-nums shrink-0 ${
                          stuSummary.totalSessions === 0
                            ? 'text-slate-400'
                            : stuSummary.percentage >= 75
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : stuSummary.percentage >= 60
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {stuSummary.percentage}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Live Printable / PDF Report Preview Sheet */}
          <div className="lg:col-span-8">
            {!monthlySummary ? (
              <div className="bg-white dark:bg-[#0F172A] p-12 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Add students to generate monthly attendance reports.
                </p>
              </div>
            ) : (
              <div className="bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
                {/* Official Document Header */}
                <div className="bg-gradient-to-r from-[#0F172A] to-[#1E3A8A] text-white px-6 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                      <GraduationCap className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-display text-lg font-bold tracking-tight">
                        Smart College · Monthly Attendance Summary
                      </p>
                      <p className="text-xs text-blue-200">
                        Office of Academic Records · Official Student Statement
                      </p>
                    </div>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-xs text-blue-200">Reporting Period</p>
                    <p className="font-display text-base font-bold">{monthlySummary.monthLabel}</p>
                  </div>
                </div>

                <div className="p-6 sm:p-8 space-y-7">
                  {/* Student Profile + Radial Percentage Gauge */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                        Student Profile
                      </p>
                      <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                        {monthlySummary.student.name}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        <span className="font-mono font-medium">
                          {monthlySummary.student.rollNo}
                        </span>{' '}
                        · {monthlySummary.student.department} · Year {monthlySummary.student.year}
                      </p>
                      {monthlySummary.student.email && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {monthlySummary.student.email}
                        </p>
                      )}
                    </div>

                    {/* Radial Progress Ring + Stats */}
                    <div className="flex items-center gap-5 bg-slate-50 dark:bg-slate-900/70 px-5 py-4 rounded-2xl border border-slate-200/80 dark:border-slate-800">
                      <div className="relative w-24 h-24 shrink-0">
                        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                          <circle
                            cx="50"
                            cy="50"
                            r={ringRadius}
                            stroke="currentColor"
                            strokeWidth="9"
                            fill="transparent"
                            className="text-slate-200 dark:text-slate-800"
                          />
                          <circle
                            cx="50"
                            cy="50"
                            r={ringRadius}
                            stroke="currentColor"
                            strokeWidth="9"
                            strokeLinecap="round"
                            fill="transparent"
                            strokeDasharray={ringCircumference}
                            strokeDashoffset={ringOffset}
                            className={
                              monthlySummary.standing === 'Eligible'
                                ? 'text-emerald-500'
                                : monthlySummary.standing === 'Warning'
                                  ? 'text-amber-500'
                                  : monthlySummary.standing === 'Critical'
                                    ? 'text-rose-500'
                                    : 'text-slate-400'
                            }
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                            {monthlySummary.percentage}%
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                          {monthlySummary.standing === 'Eligible' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          ) : monthlySummary.standing === 'No Sessions' ? (
                            <UserCheck className="w-4 h-4 text-slate-400" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-rose-500" />
                          )}
                          <span>Standing: {monthlySummary.standing}</span>
                        </p>
                        <p className="text-slate-600 dark:text-slate-300 tabular-nums">
                          Attended:{' '}
                          <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                            {monthlySummary.attendedCount}
                          </span>{' '}
                          / {monthlySummary.totalSessions}
                        </p>
                        <p className="text-slate-600 dark:text-slate-300 tabular-nums">
                          Missed:{' '}
                          <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                            {monthlySummary.missedCount}
                          </span>{' '}
                          sessions
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Course-Wise Monthly Breakdown */}
                  <div className="space-y-3">
                    <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Course-Wise Attendance Breakdown
                    </h4>
                    <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                            <th className="px-4 py-2.5">Course</th>
                            <th className="px-4 py-2.5 text-right">Held</th>
                            <th className="px-4 py-2.5 text-right">Attended</th>
                            <th className="px-4 py-2.5 text-right">Missed</th>
                            <th className="px-4 py-2.5 text-right">Rate</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                          {monthlySummary.courseBreakdown.length === 0 ? (
                            <tr>
                              <td
                                colSpan={5}
                                className="px-4 py-6 text-center text-xs text-slate-500 dark:text-slate-400"
                              >
                                No course sessions recorded for {monthlySummary.monthLabel}.
                              </td>
                            </tr>
                          ) : (
                            monthlySummary.courseBreakdown.map((c) => (
                              <tr key={c.course}>
                                <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">
                                  {c.course}
                                </td>
                                <td className="px-4 py-2.5 text-right font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                                  {c.total}
                                </td>
                                <td className="px-4 py-2.5 text-right font-mono text-xs text-emerald-600 dark:text-emerald-400 tabular-nums">
                                  {c.attended}
                                </td>
                                <td className="px-4 py-2.5 text-right font-mono text-xs text-rose-600 dark:text-rose-400 tabular-nums">
                                  {c.missed}
                                </td>
                                <td className="px-4 py-2.5 text-right font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
                                  {c.percentage}%
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Summary of Missed Sessions */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                        Summary of Missed Sessions ({monthlySummary.missedCount})
                      </h4>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Detailed absence log for {monthlySummary.monthLabel}
                      </span>
                    </div>

                    <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                      {monthlySummary.missedSessions.length === 0 ? (
                        <div className="px-5 py-6 text-center bg-emerald-50/50 dark:bg-emerald-500/5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                          {monthlySummary.totalSessions === 0
                            ? 'No sessions recorded for this month.'
                            : 'Zero missed sessions this month — 100% attendance maintained.'}
                        </div>
                      ) : (
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-rose-50/70 dark:bg-rose-500/10 border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-rose-800 dark:text-rose-300">
                              <th className="px-4 py-2.5">Date</th>
                              <th className="px-4 py-2.5">Session Time</th>
                              <th className="px-4 py-2.5">Course</th>
                              <th className="px-4 py-2.5 text-right">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                            {monthlySummary.missedSessions.map((rec) => {
                              const dt = new Date(rec.date);
                              return (
                                <tr key={rec.id}>
                                  <td className="px-4 py-2.5 font-mono text-xs text-slate-800 dark:text-slate-200 tabular-nums">
                                    {dt.toLocaleDateString('en-US', {
                                      weekday: 'short',
                                      month: 'short',
                                      day: '2-digit',
                                      year: 'numeric',
                                    })}
                                  </td>
                                  <td className="px-4 py-2.5 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                                    {dt.toLocaleTimeString([], {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </td>
                                  <td className="px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300">
                                    {rec.subject || COLLEGE_SUBJECTS[0]}
                                  </td>
                                  <td className="px-4 py-2.5 text-right text-xs font-semibold text-rose-600 dark:text-rose-400">
                                    Missed (Absent)
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Bulk Department Export & Schedules Mode */
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-end gap-2.5 no-print">
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium transition-colors whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Print Summary</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 no-print">
            <div className="lg:col-span-7 bg-white dark:bg-[#0F172A] p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-4">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Filter Department Export
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Department
                  </label>
                  <select
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {departments.map((d) => (
                      <option key={d} value={d}>
                        {d === 'All' ? 'All Departments' : d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  Scheduled Digests
                </h3>
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(true)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {schedules.map((sch) => (
                  <div key={sch.id} className="px-5 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {sch.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {sch.cadence} · {sch.format}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSchedule(sch.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                        sch.active
                          ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {sch.active ? 'Active' : 'Paused'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Department Summary Preview
              </h3>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {reportRows.length} students
              </span>
            </div>

            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="px-5 py-3.5">Roll No</th>
                    <th className="px-5 py-3.5">Student Name</th>
                    <th className="px-5 py-3.5">Department</th>
                    <th className="px-5 py-3.5 text-right">Present</th>
                    <th className="px-5 py-3.5 text-right">Absent</th>
                    <th className="px-5 py-3.5 text-right">Total</th>
                    <th className="px-5 py-3.5 text-right">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {reportRows.map(({ student, present, absent, total, rate }) => (
                    <tr key={student.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="px-5 py-3 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                        {student.rollNo}
                      </td>
                      <td className="px-5 py-3 text-sm font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                        {student.name}
                      </td>
                      <td className="px-5 py-3 text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {student.department}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-right text-emerald-600 dark:text-emerald-400 tabular-nums">
                        {present}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-right text-rose-600 dark:text-rose-400 tabular-nums">
                        {absent}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-right text-slate-600 dark:text-slate-300 tabular-nums">
                        {total}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-right font-semibold text-slate-900 dark:text-white tabular-nums">
                        {rate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Add Schedule Modal */}
      <AnimatePresence>
        {showScheduleModal && (
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl w-full max-w-md overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  New Scheduled Report
                </h3>
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleAddSchedule} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Report Name
                  </label>
                  <input
                    required
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Department Attendance Audit"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Cadence
                    </label>
                    <input
                      required
                      type="text"
                      value={newCadence}
                      onChange={(e) => setNewCadence(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Format
                    </label>
                    <select
                      value={newFormat}
                      onChange={(e) => setNewFormat(e.target.value as 'CSV' | 'PDF')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="CSV">CSV</option>
                      <option value="PDF">PDF</option>
                    </select>
                  </div>
                </div>
                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowScheduleModal(false)}
                    className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
                  >
                    Save Schedule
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
