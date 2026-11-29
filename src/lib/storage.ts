import {
  Student,
  AttendanceRecord,
  LeaveRequest,
  NotificationItem,
  CampusEvent,
  ScheduledReport,
} from '../types';

const INIT_KEY = 'smart_attendance_initialized_v2';
const STUDENTS_KEY = 'smart_attendance_students';
const ATTENDANCE_KEY = 'smart_attendance_records';
const LEAVES_KEY = 'smart_attendance_leaves';
const NOTIFICATIONS_KEY = 'smart_attendance_notifications';
const EVENTS_KEY = 'smart_attendance_events';
const SCHEDULES_KEY = 'smart_attendance_schedules';

export const COLLEGE_SUBJECTS = [
  'Data Structures',
  'Operating Systems',
  'Database Systems',
  'Computer Networks',
  'Discrete Mathematics',
];

const getDaysAgoISO = (daysAgo: number, hour = 9, minute = 15): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

const SEED_STUDENTS: Student[] = [
  { id: 'stu-101', name: 'Aarav Sharma', rollNo: 'CS-2025-001', department: 'Computer Science', year: 2, email: 'aarav.s@college.edu' },
  { id: 'stu-102', name: 'Priya Nair', rollNo: 'CS-2025-002', department: 'Computer Science', year: 2, email: 'priya.n@college.edu' },
  { id: 'stu-103', name: 'Rohan Kulkarni', rollNo: 'DS-2025-014', department: 'Data Science', year: 3, email: 'rohan.k@college.edu' },
  { id: 'stu-104', name: 'Meera Iyer', rollNo: 'EC-2025-008', department: 'Electronics', year: 2, email: 'meera.i@college.edu' },
  { id: 'stu-105', name: 'Kabir Verma', rollNo: 'CS-2025-019', department: 'Computer Science', year: 3, email: 'kabir.v@college.edu' },
  { id: 'stu-106', name: 'Ananya Deshmukh', rollNo: 'DS-2025-021', department: 'Data Science', year: 1, email: 'ananya.d@college.edu' },
  { id: 'stu-107', name: 'Vikram Patel', rollNo: 'ME-2025-011', department: 'Mechanical', year: 4, email: 'vikram.p@college.edu' },
  { id: 'stu-108', name: 'Sneha Reddy', rollNo: 'EC-2025-015', department: 'Electronics', year: 1, email: 'sneha.r@college.edu' },
];

const buildSeedRecords = (): AttendanceRecord[] => {
  const records: AttendanceRecord[] = [];
  const patterns: Record<string, ('Present' | 'Absent')[]> = {
    'stu-101': ['Present', 'Present', 'Present', 'Present', 'Present', 'Present'],
    'stu-102': ['Present', 'Present', 'Present', 'Absent', 'Present', 'Present'],
    'stu-103': ['Present', 'Absent', 'Present', 'Present', 'Present', 'Present'],
    'stu-104': ['Present', 'Present', 'Absent', 'Present', 'Present', 'Absent'],
    'stu-105': ['Absent', 'Present', 'Absent', 'Absent', 'Present', 'Absent'],
    'stu-106': ['Present', 'Present', 'Present', 'Present', 'Absent', 'Present'],
    'stu-107': ['Present', 'Absent', 'Present', 'Absent', 'Present', 'Present'],
    'stu-108': ['Present', 'Present', 'Present', 'Present', 'Present', 'Absent'],
  };

  SEED_STUDENTS.forEach((student, sIdx) => {
    const seq = patterns[student.id] || ['Present', 'Present', 'Present', 'Present', 'Present', 'Present'];
    seq.forEach((status, dayOffset) => {
      const subject = COLLEGE_SUBJECTS[(dayOffset + sIdx) % COLLEGE_SUBJECTS.length];
      records.push({
        id: `rec-${student.id}-${dayOffset}`,
        studentId: student.id,
        date: getDaysAgoISO(dayOffset + 1, 9 + (sIdx % 3), 10 + sIdx * 3),
        status,
        subject,
        method: dayOffset % 2 === 0 ? 'QR Scan' : 'Manual',
      });
    });
  });

  // Add a few check-ins for today
  records.push(
    {
      id: 'rec-today-1',
      studentId: 'stu-101',
      date: getDaysAgoISO(0, 9, 4),
      status: 'Present',
      subject: 'Data Structures',
      method: 'QR Scan',
    },
    {
      id: 'rec-today-2',
      studentId: 'stu-102',
      date: getDaysAgoISO(0, 9, 7),
      status: 'Present',
      subject: 'Data Structures',
      method: 'QR Scan',
    },
    {
      id: 'rec-today-3',
      studentId: 'stu-103',
      date: getDaysAgoISO(0, 9, 12),
      status: 'Present',
      subject: 'Data Structures',
      method: 'Manual',
    }
  );

  return records;
};

const SEED_LEAVES: LeaveRequest[] = [
  {
    id: 'leave-1',
    studentId: 'stu-105',
    studentName: 'Kabir Verma',
    rollNo: 'CS-2025-019',
    department: 'Computer Science',
    fromDate: new Date().toISOString().split('T')[0],
    toDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    reason: 'Representing college at Inter-University Robotics Hackathon.',
    status: 'Pending',
    submittedAt: getDaysAgoISO(1, 14, 30),
  },
  {
    id: 'leave-2',
    studentId: 'stu-104',
    studentName: 'Meera Iyer',
    rollNo: 'EC-2025-008',
    department: 'Electronics',
    fromDate: new Date().toISOString().split('T')[0],
    toDate: new Date().toISOString().split('T')[0],
    reason: 'Medical appointment and recovery.',
    status: 'Pending',
    submittedAt: getDaysAgoISO(0, 8, 20),
  },
  {
    id: 'leave-3',
    studentId: 'stu-107',
    studentName: 'Vikram Patel',
    rollNo: 'ME-2025-011',
    department: 'Mechanical',
    fromDate: getDaysAgoISO(3).split('T')[0],
    toDate: getDaysAgoISO(2).split('T')[0],
    reason: 'Industrial plant visit with senior faculty.',
    status: 'Approved',
    submittedAt: getDaysAgoISO(4, 11, 0),
  },
];

const SEED_EVENTS: CampusEvent[] = [
  { id: 'ev-1', title: 'Mid-Semester Practical Evaluations', date: 'Dec 04, 2026', category: 'Exam' },
  { id: 'ev-2', title: 'AI & Systems Research Colloquium', date: 'Dec 11, 2026', category: 'Workshop' },
  { id: 'ev-3', title: 'Semester Attendance Audit Cutoff', date: 'Dec 18, 2026', category: 'Academic' },
];

const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    audience: 'Low Attendance (<75%)',
    subject: 'Attendance Advisory Notice',
    message: 'Students below 75% attendance are advised to attend all upcoming lab and lecture sessions before the semester audit.',
    recipientCount: 2,
    sentAt: getDaysAgoISO(1, 16, 45),
  },
];

const SEED_SCHEDULES: ScheduledReport[] = [
  { id: 'sch-1', title: 'Weekly Attendance Summary', cadence: 'Every Friday at 5:00 PM', format: 'CSV', active: true },
  { id: 'sch-2', title: 'Monthly Low-Attendance List', cadence: '1st of every month', format: 'PDF', active: true },
];

export const ensureSeedData = () => {
  if (!localStorage.getItem(INIT_KEY)) {
    if (!localStorage.getItem(STUDENTS_KEY)) {
      localStorage.setItem(STUDENTS_KEY, JSON.stringify(SEED_STUDENTS));
    }
    if (!localStorage.getItem(ATTENDANCE_KEY)) {
      localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(buildSeedRecords()));
    }
    if (!localStorage.getItem(LEAVES_KEY)) {
      localStorage.setItem(LEAVES_KEY, JSON.stringify(SEED_LEAVES));
    }
    if (!localStorage.getItem(EVENTS_KEY)) {
      localStorage.setItem(EVENTS_KEY, JSON.stringify(SEED_EVENTS));
    }
    if (!localStorage.getItem(NOTIFICATIONS_KEY)) {
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(SEED_NOTIFICATIONS));
    }
    if (!localStorage.getItem(SCHEDULES_KEY)) {
      localStorage.setItem(SCHEDULES_KEY, JSON.stringify(SEED_SCHEDULES));
    }
    localStorage.setItem(INIT_KEY, 'true');
  }
};

export const getStudents = (): Student[] => {
  ensureSeedData();
  const data = localStorage.getItem(STUDENTS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveStudents = (students: Student[]) => {
  localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
};

export const getAttendanceRecords = (): AttendanceRecord[] => {
  ensureSeedData();
  const data = localStorage.getItem(ATTENDANCE_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveAttendanceRecords = (records: AttendanceRecord[]) => {
  localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(records));
};

export const getLeaveRequests = (): LeaveRequest[] => {
  ensureSeedData();
  const data = localStorage.getItem(LEAVES_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveLeaveRequests = (leaves: LeaveRequest[]) => {
  localStorage.setItem(LEAVES_KEY, JSON.stringify(leaves));
};

export const getNotifications = (): NotificationItem[] => {
  ensureSeedData();
  const data = localStorage.getItem(NOTIFICATIONS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveNotifications = (items: NotificationItem[]) => {
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(items));
};

export const getCampusEvents = (): CampusEvent[] => {
  ensureSeedData();
  const data = localStorage.getItem(EVENTS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveCampusEvents = (events: CampusEvent[]) => {
  localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
};

export const getScheduledReports = (): ScheduledReport[] => {
  ensureSeedData();
  const data = localStorage.getItem(SCHEDULES_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveScheduledReports = (schedules: ScheduledReport[]) => {
  localStorage.setItem(SCHEDULES_KEY, JSON.stringify(schedules));
};
