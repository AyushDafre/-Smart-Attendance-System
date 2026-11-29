/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Toaster } from 'sonner';
import { Menu, QrCode } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import StudentManager from './components/StudentManager';
import AttendanceMarker from './components/AttendanceMarker';
import AttendanceHistory from './components/AttendanceHistory';
import QRScanner from './components/QRScanner';
import Login from './components/Login';
import AIAssistant from './components/AIAssistant';
import SubjectAttendance from './components/SubjectAttendance';
import Notifications from './components/Notifications';
import LiveMonitor from './components/LiveMonitor';
import LeaveRequests from './components/LeaveRequests';
import Reports from './components/Reports';
import { Student, AttendanceRecord, LeaveRequest } from './types';
import {
  getStudents,
  saveStudents,
  getAttendanceRecords,
  saveAttendanceRecords,
  getLeaveRequests,
  saveLeaveRequests,
} from './lib/storage';

const TAB_TITLES: Record<string, string> = {
  dashboard: 'Dashboard',
  'live-monitor': 'Live Monitor',
  'qr-scanner': 'QR Scanner',
  'mark-attendance': 'Mark Attendance',
  'subject-attendance': 'Subject Tracking',
  history: 'Attendance History',
  students: 'Student Directory',
  'leave-requests': 'Leave Requests',
  notifications: 'Notifications',
  reports: 'Reports & Monthly PDF',
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('smart_attendance_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  useEffect(() => {
    setStudents(getStudents());
    setRecords(getAttendanceRecords());
    setLeaveRequests(getLeaveRequests());
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('smart_attendance_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('smart_attendance_theme', 'light');
    }
  }, [isDarkMode]);

  const handleSetStudents = (newStudents: Student[]) => {
    setStudents(newStudents);
    saveStudents(newStudents);
  };

  const handleSetRecords = (newRecords: AttendanceRecord[]) => {
    setRecords(newRecords);
    saveAttendanceRecords(newRecords);
  };

  const handleSetLeaveRequests = (newLeaves: LeaveRequest[]) => {
    setLeaveRequests(newLeaves);
    saveLeaveRequests(newLeaves);
  };

  if (!isAuthenticated) {
    return (
      <>
        <Toaster position="top-right" richColors theme={isDarkMode ? 'dark' : 'light'} />
        <Login
          onLogin={() => setIsAuthenticated(true)}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
        />
      </>
    );
  }

  const pendingLeavesCount = leaveRequests.filter((l) => l.status === 'Pending').length;

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            students={students}
            records={records}
            leaveRequests={leaveRequests}
            onNavigate={setActiveTab}
          />
        );
      case 'students':
        return <StudentManager students={students} setStudents={handleSetStudents} />;
      case 'subject-attendance':
        return <SubjectAttendance students={students} records={records} onNavigate={setActiveTab} />;
      case 'leave-requests':
        return (
          <LeaveRequests
            students={students}
            requests={leaveRequests}
            setRequests={handleSetLeaveRequests}
          />
        );
      case 'reports':
        return <Reports students={students} records={records} />;
      case 'notifications':
        return <Notifications students={students} records={records} />;
      case 'live-monitor':
        return <LiveMonitor students={students} records={records} onNavigate={setActiveTab} />;
      case 'mark-attendance':
        return (
          <AttendanceMarker
            students={students}
            records={records}
            setRecords={handleSetRecords}
          />
        );
      case 'qr-scanner':
        return (
          <QRScanner
            students={students}
            records={records}
            setRecords={handleSetRecords}
          />
        );
      case 'history':
        return <AttendanceHistory students={students} records={records} />;
      default:
        return (
          <Dashboard
            students={students}
            records={records}
            leaveRequests={leaveRequests}
            onNavigate={setActiveTab}
          />
        );
    }
  };

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="flex min-h-screen bg-[#F1F5F9] dark:bg-[#060913] text-slate-900 dark:text-slate-100 transition-colors duration-200 relative">
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top_right,_rgba(37,99,235,0.06),transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top_right,_rgba(59,130,246,0.12),transparent_55%)]" />
      <Toaster position="top-right" richColors theme={isDarkMode ? 'dark' : 'light'} />

      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setMobileMenuOpen(false);
        }}
        onLogout={() => setIsAuthenticated(false)}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        pendingLeavesCount={pendingLeavesCount}
      />

      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-8 bg-white/85 dark:bg-[#0B1120]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="text-slate-500 dark:text-slate-400 font-medium hidden sm:inline">
                Smart College
              </span>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-display font-bold text-slate-900 dark:text-white truncate">
                {TAB_TITLES[activeTab] || 'Dashboard'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden md:inline text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
              {todayFormatted}
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('qr-scanner')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-medium shadow-sm transition-all whitespace-nowrap shrink-0"
            >
              <QrCode className="w-4 h-4" />
              <span>Scan QR</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto custom-scrollbar">
          <div className="max-w-[1280px] mx-auto">{renderContent()}</div>
        </main>
      </div>

      <AIAssistant students={students} records={records} />
    </div>
  );
}
