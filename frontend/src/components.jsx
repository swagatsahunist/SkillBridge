import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Sparkles,
  UserCircle,
  ArrowLeftRight,
  Info,
  Menu,
  X,
  GraduationCap,
  Send,
  Eye,
  CheckCircle2,
  AlertCircle,
  Loader2,
  BookOpen,
  Lightbulb,
} from 'lucide-react';
import { sendExchangeRequest, getErrorMessage } from './api';

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({ name, size = 'md' }) {
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
  };

  return (
    <div
      className={`${sizeClasses[size] || sizeClasses.md} rounded-full bg-indigo-100 text-indigo-700 font-semibold flex items-center justify-center shrink-0 border border-indigo-200`}
    >
      {getInitials(name)}
    </div>
  );
}

export function SkillBadge({ label, variant = 'teach' }) {
  const styles = {
    teach: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    learn: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        styles[variant] || styles.neutral
      }`}
    >
      {label}
    </span>
  );
}

// status for exchange requests
export function StatusBadge({ status }) {
  const styles = {
    Pending: 'bg-amber-50 text-amber-700 border-amber-200',
    Accepted: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
    Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        styles[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {status}
    </span>
  );
}

// alert for feedback messages
export function AlertBanner({ type = 'info', message, onClose }) {
  if (!message) return null;

  const isSuccess = type === 'success';
  const isError = type === 'error';

  const containerClass = isSuccess
    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
    : isError
    ? 'bg-rose-50 border-rose-200 text-rose-800'
    : 'bg-indigo-50 border-indigo-200 text-indigo-800';

  return (
    <div className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm ${containerClass}`}>
      <div className="flex items-center gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
        ) : (
          <AlertCircle className={`w-4 h-4 shrink-0 ${isError ? 'text-rose-600' : 'text-indigo-600'}`} />
        )}
        <span>{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-black/5 transition-colors"
          aria-label="Dismiss message"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-500">
      <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-3" />
      <p className="text-sm font-medium">{text}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon = Users, title, description, action }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-10 text-center shadow-sm">
      <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {description && <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}


export function StatCard({ title, value, icon: Icon, accent = 'indigo' }) {
  const accentMap = {
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    blue: 'bg-blue-50 text-blue-600',
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${accentMap[accent] || accentMap.indigo}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

// explore student part
export function StudentCard({ student, onViewProfile, onSendRequest }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
      <div>
        <div className="flex items-start gap-3.5">
          <Avatar name={student.name} size="md" />
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold text-slate-900 truncate">{student.name}</h3>
            <p className="text-xs font-medium text-indigo-600 mt-0.5">{student.department || 'General'}</p>
          </div>
        </div>

        <p className="text-sm text-slate-600 mt-3 line-clamp-2 min-h-[2.5rem]">
          {student.bio || 'No bio added yet.'}
        </p>

        <div className="mt-4 space-y-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" /> Can Teach
            </p>
            <div className="flex flex-wrap gap-1.5">
              {student.skillsToTeach?.length > 0 ? (
                student.skillsToTeach.map((skill, idx) => (
                  <SkillBadge key={idx} label={skill} variant="teach" />
                ))
              ) : (
                <span className="text-xs text-slate-400">None listed</span>
              )}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
              <Lightbulb className="w-3.5 h-3.5" /> Wants to Learn
            </p>
            <div className="flex flex-wrap gap-1.5">
              {student.skillsToLearn?.length > 0 ? (
                student.skillsToLearn.map((skill, idx) => (
                  <SkillBadge key={idx} label={skill} variant="learn" />
                ))
              ) : (
                <span className="text-xs text-slate-400">None listed</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => onViewProfile(student)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
        >
          <Eye className="w-4 h-4" />
          View Profile
        </button>
        <button
          type="button"
          onClick={() => onSendRequest(student)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
        >
          <Send className="w-4 h-4" />
          Send Request
        </button>
      </div>
    </div>
  );
}

// students full profile view
export function StudentDetailModal({ student, onClose, onSendRequest }) {
  if (!student) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Avatar name={student.name} size="lg" />
            <div>
              <h2 className="text-lg font-bold text-slate-900">{student.name}</h2>
              <p className="text-sm text-indigo-600 font-medium">{student.department || 'General'}</p>
              <p className="text-xs text-slate-400 mt-0.5">{student.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">About</h4>
            <p className="text-sm text-slate-700 mt-1">{student.bio || 'No bio provided yet.'}</p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Skills They Can Teach
            </h4>
            <div className="flex flex-wrap gap-2">
              {student.skillsToTeach?.length > 0 ? (
                student.skillsToTeach.map((s, i) => <SkillBadge key={i} label={s} variant="teach" />)
              ) : (
                <span className="text-sm text-slate-400">None listed</span>
              )}
            </div>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Skills They Want to Learn
            </h4>
            <div className="flex flex-wrap gap-2">
              {student.skillsToLearn?.length > 0 ? (
                student.skillsToLearn.map((s, i) => <SkillBadge key={i} label={s} variant="learn" />)
              ) : (
                <span className="text-sm text-slate-400">None listed</span>
              )}
            </div>
          </div>
        </div>
        <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg">
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onSendRequest(student);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
          >
            <Send className="w-4 h-4" />
            Send Exchange Request
          </button>
        </div>
      </div>
    </div>
  );
}

// to send a request
export function ExchangeRequestModal({
  isOpen,
  onClose,
  activeStudent,
  targetStudent,
  defaultSkillOffered = '',
  defaultSkillRequested = '',
  onSuccess,
}) {
  const [skillOffered, setSkillOffered] = useState('');
  const [skillRequested, setSkillRequested] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && targetStudent) {
      setSkillOffered(
        defaultSkillOffered || activeStudent?.skillsToTeach?.[0] || ''
      );
      setSkillRequested(
        defaultSkillRequested || targetStudent?.skillsToTeach?.[0] || ''
      );
      setMessage('');
      setError('');
    }
  }, [isOpen, targetStudent, activeStudent, defaultSkillOffered, defaultSkillRequested]);

  if (!isOpen || !targetStudent || !activeStudent) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!skillOffered.trim() || !skillRequested.trim()) {
      setError('Please specify both the skill you offer and the skill you want to learn.');
      return;
    }

    try {
      setSubmitting(true);
      await sendExchangeRequest({
        sender: activeStudent._id,
        receiver: targetStudent._id,
        skillOffered: skillOffered.trim(),
        skillRequested: skillRequested.trim(),
        message: message.trim(),
      });
      if (onSuccess) {
        onSuccess(`Exchange request sent to ${targetStudent.name}!`);
      }
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to send exchange request.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">Send Skill Exchange Request</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 mb-4">
          <Avatar name={targetStudent.name} size="sm" />
          <div>
            <p className="text-sm font-semibold text-slate-900">To: {targetStudent.name}</p>
            <p className="text-xs text-slate-500">{targetStudent.department}</p>
          </div>
        </div>

        {error && (
          <div className="mb-4">
            <AlertBanner type="error" message={error} onClose={() => setError('')} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Skill You Offer to Teach
            </label>
            <input
              type="text"
              value={skillOffered}
              onChange={(e) => setSkillOffered(e.target.value)}
              placeholder="e.g., Python"
              list="my-teach-skills"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
            <datalist id="my-teach-skills">
              {(activeStudent.skillsToTeach || []).map((s, idx) => (
                <option key={idx} value={s} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Skill You Want to Learn
            </label>
            <input
              type="text"
              value={skillRequested}
              onChange={(e) => setSkillRequested(e.target.value)}
              placeholder="e.g., Graphic Design"
              list="their-teach-skills"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
            <datalist id="their-teach-skills">
              {(targetStudent.skillsToTeach || []).map((s, idx) => (
                <option key={idx} value={s} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Optional Message
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Introduce yourself and suggest how you'd like to collaborate..."
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 rounded-lg"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {submitting ? 'Sending...' : 'Send Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// main dashboard section..........
export function DashboardLayout({
  students,
  activeStudent,
  onSelectStudent,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/explore', label: 'Explore Students', icon: Users },
    { to: '/matches', label: 'Smart Matches', icon: Sparkles },
    { to: '/profile', label: 'My Profile', icon: UserCircle },
    { to: '/requests', label: 'Exchange Requests', icon: ArrowLeftRight },
    { to: '/about', label: 'About SkillBridge', icon: Info },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* sidebar... */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-slate-900 text-base tracking-tight block leading-none">
                SkillBridge
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                Peer Skill Exchange
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 bg-slate-50/70">
          <p className="text-xs font-semibold text-indigo-700">Learn One. Teach One.</p>
          <p className="text-xs text-slate-500 mt-0.5">Grow Together.</p>
        </div>
      </aside>

      {/* main contents section */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* top bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs text-slate-400 font-medium">Student Skill Exchange Platform</p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            {/* user selector */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="demo-user-select"
                className="hidden md:inline text-xs font-medium text-slate-500"
              >
                Demo User:
              </label>
              <select
                id="demo-user-select"
                value={activeStudent?._id || ''}
                onChange={(e) => onSelectStudent(e.target.value)}
                className="text-sm bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 max-w-[180px] sm:max-w-[220px]"
              >
                {students.length === 0 ? (
                  <option value="">No students found</option>
                ) : (
                  students.map((student) => (
                    <option key={student._id} value={student._id}>
                      {student.name} ({student.department || 'General'})
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Active User Badge */}
            {activeStudent && (
              <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
                <Avatar name={activeStudent.name} size="sm" />
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-semibold text-slate-900 leading-tight">
                    {activeStudent.name}
                  </p>
                  <p className="text-xs text-slate-500 leading-tight">
                    {activeStudent.department || 'General'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
