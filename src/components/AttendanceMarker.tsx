import React, { useMemo, useState } from 'react';
import { Student, AttendanceRecord } from '../types';
import { CheckCircle2, XCircle, Calendar as CalendarIcon, Search, CheckCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { COLLEGE_SUBJECTS } from '../lib/storage';

interface AttendanceMarkerProps {
  students: Student[];
  records: AttendanceRecord[];
  setRecords: (records: AttendanceRecord[]) => void;
}

export default function AttendanceMarker({
  students,
  records,
  setRecords,
}: AttendanceMarkerProps) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSubject, setSelectedSubject] = useState(COLLEGE_SUBJECTS[0]);
  const [deptFilter, setDeptFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const departments = useMemo(
    () => ['All', ...Array.from(new Set(students.map((s) => s.department).filter(Boolean)))],
    [students]
  );

  const filteredStudents = useMemo(
    () =>
      students.filter((s) => {
        const matchesDept = deptFilter === 'All' || s.department === deptFilter;
        const matchesSearch =
          s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.rollNo.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesDept && matchesSearch;
      }),
    [students, deptFilter, searchTerm]
  );

  const handleMarkAttendance = (studentId: string, status: 'Present' | 'Absent') => {
    const existingRecordIndex = records.findIndex(
      (r) =>
        r.studentId === studentId &&
        r.date.startsWith(selectedDate) &&
        (r.subject || COLLEGE_SUBJECTS[0]) === selectedSubject
    );

    const timestamp = new Date(`${selectedDate}T${new Date().toTimeString().slice(0, 8)}`).toISOString();

    const newRecord: AttendanceRecord = {
      id: existingRecordIndex >= 0 ? records[existingRecordIndex].id : crypto.randomUUID(),
      studentId,
      date: timestamp,
      status,
      subject: selectedSubject,
      method: 'Manual',
    };

    if (existingRecordIndex >= 0) {
      const updated = [...records];
      updated[existingRecordIndex] = newRecord;
      setRecords(updated);
    } else {
      setRecords([...records, newRecord]);
    }

    toast.success(`Marked ${status}`);
  };

  const handleBulkMark = (status: 'Present' | 'Absent') => {
    if (filteredStudents.length === 0) return;
    let updated = [...records];
    const timestamp = new Date(`${selectedDate}T${new Date().toTimeString().slice(0, 8)}`).toISOString();

    filteredStudents.forEach((student) => {
      const idx = updated.findIndex(
        (r) =>
          r.studentId === student.id &&
          r.date.startsWith(selectedDate) &&
          (r.subject || COLLEGE_SUBJECTS[0]) === selectedSubject
      );
      const entry: AttendanceRecord = {
        id: idx >= 0 ? updated[idx].id : crypto.randomUUID(),
        studentId: student.id,
        date: timestamp,
        status,
        subject: selectedSubject,
        method: 'Manual',
      };
      if (idx >= 0) {
        updated[idx] = entry;
      } else {
        updated.push(entry);
      }
    });

    setRecords(updated);
    toast.success(`Marked ${filteredStudents.length} students ${status} for ${selectedSubject}`);
  };

  const getStudentStatus = (studentId: string) => {
    const record = records.find(
      (r) =>
        r.studentId === studentId &&
        r.date.startsWith(selectedDate) &&
        (r.subject || COLLEGE_SUBJECTS[0]) === selectedSubject
    );
    return record?.status;
  };

  const summary = useMemo(() => {
    let present = 0;
    let absent = 0;
    filteredStudents.forEach((s) => {
      const st = getStudentStatus(s.id);
      if (st === 'Present') present++;
      else if (st === 'Absent') absent++;
    });
    return {
      present,
      absent,
      unmarked: filteredStudents.length - present - absent,
    };
  }, [filteredStudents, records, selectedDate, selectedSubject]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6 pb-8"
    >
      {/* Header & Summary */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Mark Attendance
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {selectedSubject} · Present {summary.present} · Absent {summary.absent} · Unmarked{' '}
            {summary.unmarked}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleBulkMark('Present')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-medium hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors whitespace-nowrap"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Mark All Present</span>
          </button>
          <button
            type="button"
            onClick={() => handleBulkMark('Absent')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <span>Mark All Absent</span>
          </button>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Session Controls */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search student or roll no..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {COLLEGE_SUBJECTS.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {departments.map((d) => (
              <option key={d} value={d}>
                {d === 'All' ? 'All Departments' : d}
              </option>
            ))}
          </select>

          <div className="relative">
            <CalendarIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full pl-10 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Roll No</th>
                <th className="px-5 py-3.5">Department</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Mark</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-14 text-center text-sm text-slate-500 dark:text-slate-400">
                    No students match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  const status = getStudentStatus(student.id);
                  return (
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
                      <td className="px-5 py-3.5 text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {student.department}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        {status === 'Present' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Present</span>
                          </span>
                        ) : status === 'Absent' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Absent</span>
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-slate-500">
                            Unmarked
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                          <button
                            type="button"
                            onClick={() => handleMarkAttendance(student.id, 'Present')}
                            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                              status === 'Present'
                                ? 'bg-emerald-600 text-white'
                                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            Present
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMarkAttendance(student.id, 'Absent')}
                            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                              status === 'Absent'
                                ? 'bg-rose-600 text-white'
                                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            Absent
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
