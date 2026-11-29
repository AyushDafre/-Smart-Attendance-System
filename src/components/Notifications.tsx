import React, { useMemo, useState } from 'react';
import { Student, AttendanceRecord, NotificationItem } from '../types';
import { motion } from 'motion/react';
import { Send, Bell, Users, AlertTriangle, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { getNotifications, saveNotifications } from '../lib/storage';

interface NotificationsProps {
  students: Student[];
  records: AttendanceRecord[];
}

export default function Notifications({ students, records }: NotificationsProps) {
  const [selectedAudience, setSelectedAudience] = useState<'all' | 'low' | 'parents'>('all');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState<NotificationItem[]>(() => getNotifications());

  const lowAttendanceCount = useMemo(() => {
    return students.filter((s) => {
      const recs = records.filter((r) => r.studentId === s.id);
      if (recs.length === 0) return false;
      const present = recs.filter((r) => r.status === 'Present').length;
      return (present / recs.length) * 100 < 75;
    }).length;
  }, [students, records]);

  const audienceMeta = {
    all: {
      label: 'All Enrolled Students',
      count: students.length,
      icon: Users,
    },
    low: {
      label: 'Low Attendance (<75%)',
      count: lowAttendanceCount,
      icon: AlertTriangle,
    },
    parents: {
      label: 'Parents & Guardians',
      count: students.length,
      icon: Mail,
    },
  };

  const applyTemplate = (tplSubject: string, tplBody: string) => {
    setSubject(tplSubject);
    setMessage(tplBody);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      toast.error('Please enter both a subject and message');
      return;
    }

    const meta = audienceMeta[selectedAudience];
    const newItem: NotificationItem = {
      id: crypto.randomUUID(),
      audience: meta.label,
      subject: subject.trim(),
      message: message.trim(),
      recipientCount: meta.count,
      sentAt: new Date().toISOString(),
    };

    const next = [newItem, ...history];
    setHistory(next);
    saveNotifications(next);
    toast.success(`Dispatched notice to ${meta.count} recipients`);
    setSubject('');
    setMessage('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6 pb-8"
    >
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          Campus Notifications
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Send attendance advisories, exam notices, and announcements
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Composer */}
        <form
          onSubmit={handleSend}
          className="lg:col-span-7 bg-white dark:bg-[#111827] p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-5"
        >
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Target Audience
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['all', 'low', 'parents'] as const).map((key) => {
                const item = audienceMeta[key];
                const Icon = item.icon;
                const active = selectedAudience === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedAudience(key)}
                    className={`p-3.5 rounded-lg border text-left transition-colors ${
                      active
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-2" />
                    <p className="text-xs font-semibold">{item.label}</p>
                    <p className="text-xs opacity-75 font-mono tabular-nums mt-0.5">
                      {item.count} recipients
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Subject
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    applyTemplate(
                      'Attendance Threshold Advisory',
                      'Dear Student, your attendance is currently below the 75% minimum threshold. Please ensure regular attendance in upcoming lectures.'
                    )
                  }
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Use Low-Attendance Template
                </button>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <button
                  type="button"
                  onClick={() =>
                    applyTemplate(
                      'Mid-Semester Exam Schedule',
                      'Mid-semester practical evaluations begin next Monday. Carry your downloaded QR ID pass to every lab session.'
                    )
                  }
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Exam Notice
                </button>
              </div>
            </div>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Notice subject line..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Message Body
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              placeholder="Write your announcement or attendance alert..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>Send Notification</span>
            </button>
          </div>
        </form>

        {/* Sent Log */}
        <div className="lg:col-span-5 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Sent Log
            </h3>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {history.length} sent
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 flex-1 overflow-y-auto max-h-[480px] custom-scrollbar">
            {history.length === 0 ? (
              <div className="p-10 text-center">
                <Bell className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No notifications sent yet.
                </p>
              </div>
            ) : (
              history.map((item) => (
                <div key={item.id} className="p-5 space-y-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {item.subject}
                    </p>
                    <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                      {new Date(item.sentAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.audience} · <span className="tabular-nums">{item.recipientCount}</span>{' '}
                    recipients
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.message}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
