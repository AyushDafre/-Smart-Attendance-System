import React from 'react';
import {
  Users,
  CalendarCheck,
  History,
  LayoutDashboard,
  GraduationCap,
  QrCode,
  LogOut,
  BookOpen,
  Bell,
  Radio,
  Moon,
  Sun,
  CalendarClock,
  FileText,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  isDarkMode: boolean;
  setIsDarkMode: (dark: boolean) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  pendingLeavesCount: number;
}

interface NavGroup {
  label: string;
  items: {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[];
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  onLogout,
  isDarkMode,
  setIsDarkMode,
  mobileOpen,
  onCloseMobile,
  pendingLeavesCount,
}: SidebarProps) {
  const navGroups: NavGroup[] = [
    {
      label: 'Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'live-monitor', label: 'Live Monitor', icon: Radio },
      ],
    },
    {
      label: 'Attendance',
      items: [
        { id: 'qr-scanner', label: 'Scan QR Code', icon: QrCode },
        { id: 'mark-attendance', label: 'Mark Attendance', icon: CalendarCheck },
        { id: 'subject-attendance', label: 'Subject Tracking', icon: BookOpen },
        { id: 'history', label: 'History', icon: History },
      ],
    },
    {
      label: 'Administration',
      items: [
        { id: 'students', label: 'Students', icon: Users },
        {
          id: 'leave-requests',
          label: 'Leave Requests',
          icon: CalendarClock,
          count: pendingLeavesCount > 0 ? pendingLeavesCount : undefined,
        },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'reports', label: 'Reports & PDF', icon: FileText },
      ],
    },
  ];

  const sidebarContent = (
    <aside className="w-[264px] h-full bg-[#0F172A] text-slate-300 border-r border-slate-800/80 flex flex-col select-none">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-600/25 shrink-0">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="font-display font-bold text-sm text-white truncate">
              Smart College
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              Campus Operations
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Categorized Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6 custom-scrollbar">
        {navGroups.map((group) => (
          <div key={group.label} className="space-y-1">
            <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-slate-500">
              {group.label}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeSidebarItem"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-600/25"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-white' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span
                      className={`relative z-10 text-xs font-mono tabular-nums font-semibold ${
                        isActive ? 'text-blue-100' : 'text-amber-400'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Profile & Theme Controls */}
      <div className="p-4 border-t border-slate-800/80 space-y-3 shrink-0 bg-slate-950/40">
        <div className="flex items-center gap-3 px-2 py-1.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 border border-slate-700 text-white flex items-center justify-center font-display font-bold text-xs shrink-0">
            CA
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">
              College Admin
            </p>
            <p className="text-xs text-slate-400 truncate">
              Academic Office
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-medium transition-colors whitespace-nowrap"
          >
            {isDarkMode ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-blue-400" />
                <span>Dark</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-800 bg-slate-900 hover:bg-rose-500/15 hover:border-rose-500/30 text-slate-300 hover:text-rose-400 text-xs font-medium transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block sticky top-0 h-screen shrink-0 z-30">
        {sidebarContent}
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
