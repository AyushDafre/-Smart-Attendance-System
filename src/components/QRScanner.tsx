import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Student, AttendanceRecord } from '../types';
import { toast } from 'sonner';
import {
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  UserCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { COLLEGE_SUBJECTS } from '../lib/storage';

interface QRScannerProps {
  students: Student[];
  records: AttendanceRecord[];
  setRecords: (records: AttendanceRecord[]) => void;
}

export default function QRScanner({ students, records, setRecords }: QRScannerProps) {
  const [verificationState, setVerificationState] = useState<
    'idle' | 'verifying' | 'success' | 'proxy_alert'
  >('idle');
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);
  const [selectedSubject, setSelectedSubject] = useState(COLLEGE_SUBJECTS[0]);
  const [manualStudentId, setManualStudentId] = useState('');

  const verificationStateRef = useRef<'idle' | 'verifying' | 'success' | 'proxy_alert'>('idle');
  const studentsRef = useRef(students);
  const recordsRef = useRef(records);
  const subjectRef = useRef(selectedSubject);

  useEffect(() => {
    studentsRef.current = students;
    recordsRef.current = records;
  }, [students, records]);

  useEffect(() => {
    subjectRef.current = selectedSubject;
  }, [selectedSubject]);

  const updateVerificationState = (
    state: 'idle' | 'verifying' | 'success' | 'proxy_alert'
  ) => {
    verificationStateRef.current = state;
    setVerificationState(state);
  };

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      'reader',
      { fps: 10, qrbox: { width: 240, height: 240 } },
      false
    );

    scanner.render(
      (decodedText) => {
        handleScan(decodedText);
      },
      () => {
        // Ignore continuous frame decoding errors
      }
    );

    return () => {
      scanner.clear().catch(console.error);
    };
  }, []);

  const handleScan = (studentId: string) => {
    if (verificationStateRef.current !== 'idle') return;

    const student = studentsRef.current.find((s) => s.id === studentId);
    if (!student) {
      toast.error('Unrecognized QR code. Student not found.');
      return;
    }

    setCurrentStudent(student);
    updateVerificationState('verifying');

    setTimeout(() => {
      const today = new Date().toISOString().split('T')[0];
      const existingRecord = recordsRef.current.find(
        (r) => r.studentId === studentId && r.date.startsWith(today)
      );

      if (existingRecord && existingRecord.status === 'Present') {
        updateVerificationState('proxy_alert');
        toast.error(`Anti-Proxy Alert: Duplicate scan blocked for ${student.name}`);
        setTimeout(() => {
          updateVerificationState('idle');
          setCurrentStudent(null);
        }, 3500);
        return;
      }

      const newRecord: AttendanceRecord = {
        id: existingRecord ? existingRecord.id : crypto.randomUUID(),
        studentId,
        date: new Date().toISOString(),
        status: 'Present',
        subject: subjectRef.current,
        method: 'QR Scan',
      };

      if (existingRecord) {
        const updated = recordsRef.current.map((r) =>
          r.id === existingRecord.id ? newRecord : r
        );
        setRecords(updated);
      } else {
        setRecords([...recordsRef.current, newRecord]);
      }

      updateVerificationState('success');
      toast.success(`Verified & marked present: ${student.name}`);

      setTimeout(() => {
        updateVerificationState('idle');
        setCurrentStudent(null);
      }, 2800);
    }, 900);
  };

  const handleManualVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualStudentId) return;
    handleScan(manualStudentId);
    setManualStudentId('');
  };

  const todayISO = new Date().toISOString().split('T')[0];
  const todayScans = useMemo(() => {
    return records
      .filter((r) => r.date.startsWith(todayISO) && r.status === 'Present')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 6);
  }, [records, todayISO]);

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
            QR Check-In &amp; Anti-Proxy Scanner
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            One-time daily verification blocks duplicate check-ins and proxy attempts
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <label className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
            Active Course
          </label>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {COLLEGE_SUBJECTS.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-[#0F172A] p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-sm">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Optical QR Reader
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hold a student QR pass steady inside the camera frame
              </p>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-950/5 dark:bg-slate-950 p-3">
            <div
              id="reader"
              className="w-full [&>div]:border-none [&_video]:rounded-xl [&_button]:px-3.5 [&_button]:py-2 [&_button]:rounded-lg [&_button]:bg-blue-600 [&_button]:text-white [&_button]:text-xs [&_button]:font-medium [&_select]:rounded-lg [&_select]:border [&_select]:border-slate-300 [&_select]:px-2.5 [&_select]:py-1.5 [&_select]:text-xs"
            />
          </div>

          <form
            onSubmit={handleManualVerify}
            className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
          >
            <select
              value={manualStudentId}
              onChange={(e) => setManualStudentId(e.target.value)}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="">Simulate QR scan by selecting a student...</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.rollNo} — {s.name} ({s.department})
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={!manualStudentId || verificationState !== 'idle'}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 disabled:opacity-40 text-white text-sm font-medium transition-colors whitespace-nowrap"
            >
              <UserCheck className="w-4 h-4" />
              <span>Test Scan</span>
            </button>
          </form>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-gradient-to-br from-[#0F172A] to-[#1E293B] text-white p-6 rounded-2xl border border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold">
                  Anti-Proxy Guard
                </h3>
                <p className="text-xs text-slate-400">
                  Strict one-scan-per-day verification active
                </p>
              </div>
            </div>

            {verificationState === 'idle' && (
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300 leading-relaxed">
                Ready for next student QR code. Duplicate scans for the same student within the same
                day trigger an immediate proxy alert.
              </div>
            )}

            {verificationState === 'verifying' && currentStudent && (
              <div className="p-4 rounded-xl bg-blue-500/15 border border-blue-400/30 flex items-center gap-3">
                <Loader2 className="w-5 h-5 animate-spin text-blue-300 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Verifying {currentStudent.name}
                  </p>
                  <p className="text-xs text-blue-200">
                    Checking daily attendance log for {currentStudent.rollNo}...
                  </p>
                </div>
              </div>
            )}

            {verificationState === 'success' && currentStudent && (
              <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Check-in Verified
                  </p>
                  <p className="text-xs text-emerald-200">
                    {currentStudent.name} ({currentStudent.rollNo}) marked Present in{' '}
                    {selectedSubject}.
                  </p>
                </div>
              </div>
            )}

            {verificationState === 'proxy_alert' && currentStudent && (
              <div className="p-4 rounded-xl bg-rose-500/20 border border-rose-400/40 flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-300 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Anti-Proxy Alert: Duplicate Blocked
                  </p>
                  <p className="text-xs text-rose-200">
                    {currentStudent.name} has already been marked Present today.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Today&apos;s Verified Check-Ins
              </h3>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {todayScans.length} logged
              </span>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {todayScans.length === 0 ? (
                <p className="p-6 text-xs text-slate-500 dark:text-slate-400 text-center">
                  No verified scans recorded today yet.
                </p>
              ) : (
                todayScans.map((rec) => {
                  const stu = students.find((s) => s.id === rec.studentId);
                  if (!stu) return null;
                  return (
                    <div key={rec.id} className="px-5 py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                          {stu.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          <span className="font-mono">{stu.rollNo}</span> ·{' '}
                          {rec.subject || COLLEGE_SUBJECTS[0]}
                        </p>
                      </div>
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                        {new Date(rec.date).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
