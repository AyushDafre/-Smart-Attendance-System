import { jsPDF } from 'jspdf';
import { AttendanceRecord, Student } from '../types';
import { COLLEGE_SUBJECTS } from './storage';

export interface MonthlyCourseSummary {
  course: string;
  total: number;
  attended: number;
  missed: number;
  percentage: number;
}

export interface StudentMonthlySummaryData {
  student: Student;
  monthKey: string; // YYYY-MM
  monthLabel: string;
  totalSessions: number;
  attendedCount: number;
  missedCount: number;
  percentage: number;
  standing: 'Eligible' | 'Warning' | 'Critical' | 'No Sessions';
  courseBreakdown: MonthlyCourseSummary[];
  missedSessions: AttendanceRecord[];
}

export function computeStudentMonthlySummary(
  student: Student,
  records: AttendanceRecord[],
  monthKey: string
): StudentMonthlySummaryData {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = Number(yearStr);
  const monthIdx = Number(monthStr) - 1;
  const monthLabel = new Date(year, monthIdx, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const monthRecords = records
    .filter((r) => r.studentId === student.id && r.date.startsWith(monthKey))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const totalSessions = monthRecords.length;
  const attendedCount = monthRecords.filter((r) => r.status === 'Present').length;
  const missedSessions = monthRecords.filter((r) => r.status === 'Absent');
  const missedCount = missedSessions.length;
  const percentage =
    totalSessions > 0 ? Math.round((attendedCount / totalSessions) * 100) : 0;

  let standing: StudentMonthlySummaryData['standing'] = 'No Sessions';
  if (totalSessions > 0) {
    standing = percentage >= 75 ? 'Eligible' : percentage >= 60 ? 'Warning' : 'Critical';
  }

  const courseMap = new Map<string, { total: number; attended: number }>();
  monthRecords.forEach((rec) => {
    const course = rec.subject || COLLEGE_SUBJECTS[0];
    const current = courseMap.get(course) || { total: 0, attended: 0 };
    current.total += 1;
    if (rec.status === 'Present') current.attended += 1;
    courseMap.set(course, current);
  });

  const courseBreakdown: MonthlyCourseSummary[] = Array.from(courseMap.entries()).map(
    ([course, stats]) => ({
      course,
      total: stats.total,
      attended: stats.attended,
      missed: stats.total - stats.attended,
      percentage: Math.round((stats.attended / stats.total) * 100),
    })
  );

  return {
    student,
    monthKey,
    monthLabel,
    totalSessions,
    attendedCount,
    missedCount,
    percentage,
    standing,
    courseBreakdown,
    missedSessions,
  };
}

export function generateStudentMonthlyPDF(summary: StudentMonthlySummaryData) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  // Top Header Banner
  doc.setFillColor(15, 23, 42); // #0F172A
  doc.rect(0, 0, pageWidth, 96, 'F');

  doc.setFillColor(37, 99, 235); // #2563EB accent stripe
  doc.rect(0, 96, pageWidth, 4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('SMART COLLEGE', margin, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.text('Office of Academic Records · Monthly Student Attendance Summary', margin, 62);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text(summary.monthLabel.toUpperCase(), pageWidth - margin, 48, { align: 'right' });

  y = 128;

  // Student Information Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 86, 6, 6, 'FD');

  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('STUDENT PROFILE', margin + 16, y + 20);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(summary.student.name, margin + 16, y + 40);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Roll No: ${summary.student.rollNo}   |   Department: ${summary.student.department}   |   Year ${summary.student.year}`,
    margin + 16,
    y + 58
  );
  if (summary.student.email) {
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(`Email: ${summary.student.email}`, margin + 16, y + 74);
  }

  y += 108;

  // 4-Column Metric Summary Strip
  const boxGap = 10;
  const boxW = (contentWidth - boxGap * 3) / 4;
  const metrics = [
    {
      label: 'ATTENDANCE RATE',
      value: `${summary.percentage}%`,
      sub: summary.standing,
      accent:
        summary.standing === 'Eligible'
          ? [5, 150, 105]
          : summary.standing === 'Warning'
            ? [217, 119, 6]
            : summary.standing === 'Critical'
              ? [220, 38, 38]
              : [100, 116, 139],
    },
    {
      label: 'TOTAL SESSIONS',
      value: String(summary.totalSessions),
      sub: 'Logged classes',
      accent: [37, 99, 235],
    },
    {
      label: 'ATTENDED',
      value: String(summary.attendedCount),
      sub: 'Present marks',
      accent: [5, 150, 105],
    },
    {
      label: 'MISSED SESSIONS',
      value: String(summary.missedCount),
      sub: 'Absent marks',
      accent: [220, 38, 38],
    },
  ];

  metrics.forEach((m, idx) => {
    const bx = margin + idx * (boxW + boxGap);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(bx, y, boxW, 68, 5, 5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(m.label, bx + 12, y + 18);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(m.accent[0], m.accent[1], m.accent[2]);
    doc.text(m.value, bx + 12, y + 42);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(m.sub, bx + 12, y + 57);
  });

  y += 92;

  // Course-Wise Breakdown Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Course-Wise Attendance Breakdown', margin, y);
  y += 12;

  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 24, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('COURSE', margin + 10, y + 15);
  doc.text('HELD', margin + 270, y + 15, { align: 'right' });
  doc.text('ATTENDED', margin + 345, y + 15, { align: 'right' });
  doc.text('MISSED', margin + 415, y + 15, { align: 'right' });
  doc.text('RATE', margin + contentWidth - 10, y + 15, { align: 'right' });
  y += 24;

  if (summary.courseBreakdown.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text('No course sessions recorded for this month.', margin + 10, y + 20);
    y += 34;
  } else {
    summary.courseBreakdown.forEach((row) => {
      doc.setDrawColor(241, 245, 249);
      doc.line(margin, y + 24, margin + contentWidth, y + 24);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(row.course, margin + 10, y + 16);
      doc.text(String(row.total), margin + 270, y + 16, { align: 'right' });
      doc.text(String(row.attended), margin + 345, y + 16, { align: 'right' });
      doc.text(String(row.missed), margin + 415, y + 16, { align: 'right' });
      doc.setFont('helvetica', 'bold');
      doc.text(`${row.percentage}%`, margin + contentWidth - 10, y + 16, { align: 'right' });
      y += 24;
    });
  }

  y += 24;

  // Missed Sessions Detail Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(`Summary of Missed Sessions (${summary.missedCount})`, margin, y);
  y += 12;

  doc.setFillColor(254, 242, 242);
  doc.rect(margin, y, contentWidth, 24, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(153, 27, 27);
  doc.text('DATE', margin + 10, y + 15);
  doc.text('TIME', margin + 130, y + 15);
  doc.text('COURSE / SUBJECT', margin + 215, y + 15);
  doc.text('REMARK', margin + contentWidth - 10, y + 15, { align: 'right' });
  y += 24;

  if (summary.missedSessions.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(5, 150, 105);
    doc.text(
      'Perfect monthly attendance — 0 missed sessions recorded during this period.',
      margin + 10,
      y + 20
    );
    y += 34;
  } else {
    summary.missedSessions.forEach((rec) => {
      if (y > pageHeight - 72) {
        doc.addPage();
        y = 48;
      }
      const dt = new Date(rec.date);
      const dateStr = dt.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      });
      const timeStr = dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      doc.setDrawColor(241, 245, 249);
      doc.line(margin, y + 24, margin + contentWidth, y + 24);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text(dateStr, margin + 10, y + 16);
      doc.setTextColor(100, 116, 139);
      doc.text(timeStr, margin + 130, y + 16);
      doc.setTextColor(15, 23, 42);
      doc.text(rec.subject || COLLEGE_SUBJECTS[0], margin + 215, y + 16);
      doc.setTextColor(185, 28, 28);
      doc.text('Absent', margin + contentWidth - 10, y + 16, { align: 'right' });
      y += 24;
    });
  }

  // Footer
  const footerY = pageHeight - 36;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, footerY - 14, margin + contentWidth, footerY - 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Generated on ${new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    })} · Smart College Attendance System`,
    margin,
    footerY
  );
  doc.text('Minimum Required Threshold: 75%', margin + contentWidth, footerY, {
    align: 'right',
  });

  const safeName = summary.student.name.replace(/\s+/g, '_');
  doc.save(`${safeName}_${summary.monthKey}_Attendance_Summary.pdf`);
}
