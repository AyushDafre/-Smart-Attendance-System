export interface Student {
  id: string;
  name: string;
  rollNo: string;
  department: string;
  year: number;
  email?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: 'Present' | 'Absent';
  subject?: string;
  method?: 'Manual' | 'QR Scan';
}

export interface LeaveRequest {
  id: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  department: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  submittedAt: string;
}

export interface NotificationItem {
  id: string;
  audience: string;
  subject: string;
  message: string;
  recipientCount: number;
  sentAt: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  date: string;
  category: 'Academic' | 'Exam' | 'Workshop' | 'Cultural';
}

export interface ScheduledReport {
  id: string;
  title: string;
  cadence: string;
  format: 'CSV' | 'PDF';
  active: boolean;
}
