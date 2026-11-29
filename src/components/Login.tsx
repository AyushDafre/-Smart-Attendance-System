import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  GraduationCap,
  Lock,
  Mail,
  ArrowRight,
  QrCode,
  BarChart3,
  ShieldCheck,
  Sun,
  Moon,
} from 'lucide-react';
import { toast } from 'sonner';

interface LoginProps {
  onLogin: () => void;
  isDarkMode: boolean;
  setIsDarkMode: (dark: boolean) => void;
}

export default function Login({ onLogin, isDarkMode, setIsDarkMode }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email === 'admin@admin.com' && password === 'admin') {
      toast.success('Signed in to Smart College Portal');
      onLogin();
    } else {
      toast.error('Invalid credentials. Use admin@admin.com / admin');
    }
  };

  const fillDemo = () => {
    setEmail('admin@admin.com');
    setPassword('admin');
    toast.info('Demo credentials filled. Click Sign In to continue.');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Left Panel - Architectural Academic Overview */}
      <div className="hidden lg:flex lg:w-[48%] bg-[#0F172A] text-white p-12 flex-col justify-between relative overflow-hidden border-r border-slate-800">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(148,163,184,0.28) 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight">
              Smart College
            </span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="max-w-lg"
          >
            <p className="text-sm font-medium text-blue-400 mb-3">
              Academic Attendance Platform
            </p>
            <h2 className="font-display text-4xl font-bold leading-tight mb-5 text-balance">
              Streamlined campus attendance and anti-proxy verification
            </h2>
            <p className="text-base text-slate-300 leading-relaxed mb-10">
              Manage student rosters, run QR-based lecture check-ins, monitor live
              classroom turnout, and export department reports from one workspace.
            </p>

            <div className="space-y-5 border-t border-slate-800 pt-8">
              <div className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-lg bg-slate-800/90 border border-slate-700 flex items-center justify-center shrink-0">
                  <QrCode className="w-4 h-4 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Instant QR Check-In & ID Cards
                  </p>
                  <p className="text-sm text-slate-400">
                    Generate downloadable PNG student passes and scan via webcam.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-lg bg-slate-800/90 border border-slate-700 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    One-Time Anti-Proxy Enforcement
                  </p>
                  <p className="text-sm text-slate-400">
                    Automatically blocks duplicate daily check-ins and flags proxy attempts.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-lg bg-slate-800/90 border border-slate-700 flex items-center justify-center shrink-0">
                  <BarChart3 className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Subject Analytics & CSV Export
                  </p>
                  <p className="text-sm text-slate-400">
                    Track attendance thresholds across courses and export audit files.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="relative z-10 text-xs text-slate-500">
          Academic Session 2026–2027 · Faculty & Administration Portal
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-[52%] flex flex-col justify-between p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <div className="flex lg:hidden items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-slate-900 dark:text-white">
              Smart College
            </span>
          </div>
          <div className="ml-auto">
            <button
              type="button"
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {isDarkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Light mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>Dark mode</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="w-full max-w-md mx-auto my-auto py-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-white dark:bg-[#111827] p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm"
          >
            <div className="mb-7">
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-1.5">
                Sign in to portal
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Enter your administrator credentials to manage attendance.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@admin.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white dark:focus:bg-slate-950 transition-colors"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      toast.info('Demo account password is "admin" for admin@admin.com')
                    }
                    className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Need credentials?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white dark:focus:bg-slate-950 transition-colors"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 group"
              >
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono">admin@admin.com</span> ·{' '}
                <span className="font-mono">admin</span>
              </div>
              <button
                type="button"
                onClick={fillDemo}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 whitespace-nowrap"
              >
                Fill demo
              </button>
            </div>
          </motion.div>
        </div>

        <div className="text-center text-xs text-slate-400 dark:text-slate-600">
          Smart College Attendance Management
        </div>
      </div>
    </div>
  );
}
