import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  BookOpen,
  ArrowLeftRight,
  CheckCircle2,
  Sparkles,
  Search,
  Filter,
  Send,
  Plus,
  X,
  Save,
  UserPlus,
  Check,
  XCircle,
  Award,
  Trash2,
  GraduationCap,
  Code2,
  Database,
  ShieldAlert,
} from 'lucide-react';
import {
  fetchDashboardStats,
  fetchSentRequests,
  fetchReceivedRequests,
  updateRequestStatus,
  deleteExchangeRequest,
  updateStudent,
  createStudent,
  getErrorMessage,
} from './api';
import { getSmartMatches } from './matching';
import {
  StatCard,
  SkillBadge,
  StatusBadge,
  StudentCard,
  StudentDetailModal,
  ExchangeRequestModal,
  Avatar,
  AlertBanner,
  LoadingSpinner,
  EmptyState,
} from './components';


export function DashboardPage({ students, activeStudent }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [requestTarget, setRequestTarget] = useState(null);
  const [defaultOffered, setDefaultOffered] = useState('');
  const [defaultRequested, setDefaultRequested] = useState('');

  useEffect(() => {
    let mounted = true;
    async function loadStats() {
      try {
        setLoading(true);
        const data = await fetchDashboardStats();
        if (mounted) {
          setStats(data);
          setError('');
        }
      } catch (err) {
        if (mounted) setError(getErrorMessage(err, 'Failed to load dashboard statistics.'));
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadStats();
    return () => {
      mounted = false;
    };
  }, [students]);

  const topMatches = useMemo(() => {
    return getSmartMatches(activeStudent, students).slice(0, 3);
  }, [activeStudent, students]);

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            Learn One. Teach One. Grow Together.
          </span>
          <h1 className="text-2xl font-bold text-slate-900 mt-2">
            Welcome back, {activeStudent ? activeStudent.name : 'Student'}!
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Discover peers with complementary skills, send exchange requests, and track your learning progress.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/matches"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            View Smart Matches
          </Link>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
          >
            <Users className="w-4 h-4" />
            Explore Students
          </Link>
        </div>
      </div>

      {error && <AlertBanner type="error" message={error} onClose={() => setError('')} />}
      {feedback && <AlertBanner type="success" message={feedback} onClose={() => setFeedback('')} />}

      {/* Live Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Registered Students"
          value={stats?.totalStudents ?? 0}
          icon={Users}
          accent="indigo"
        />
        <StatCard
          title="Available Skills"
          value={stats?.totalAvailableSkills ?? 0}
          icon={BookOpen}
          accent="blue"
        />
        <StatCard
          title="Exchange Requests"
          value={stats?.totalExchangeRequests ?? 0}
          icon={ArrowLeftRight}
          accent="amber"
        />
        <StatCard
          title="Completed Exchanges"
          value={stats?.completedExchanges ?? 0}
          icon={CheckCircle2}
          accent="emerald"
        />
      </div>

      {/* Middle Section: Recent Students + Popular Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recently Registered Students */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Recently Registered Students</h2>
            <Link to="/explore" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              View all
            </Link>
          </div>
          {stats?.recentStudents?.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {stats.recentStudents.map((student) => (
                <div key={student._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={student.name} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{student.name}</p>
                      <p className="text-xs text-slate-500 truncate">{student.department || 'General'}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 justify-end">
                    {(student.skillsToTeach || []).slice(0, 2).map((s, idx) => (
                      <SkillBadge key={idx} label={s} variant="teach" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-4">No students registered yet.</p>
          )}
        </div>

        {/* Popular Skills */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-4">Popular Teaching Skills</h2>
          {stats?.popularSkills?.length > 0 ? (
            <div className="space-y-3">
              {stats.popularSkills.map((item, idx) => {
                const maxCount = stats.popularSkills[0].count || 1;
                const widthPct = Math.max(15, Math.round((item.count / maxCount) * 100));
                return (
                  <div key={idx}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="font-medium text-slate-700">{item.skill}</span>
                      <span className="text-xs text-slate-500">
                        {item.count} {item.count === 1 ? 'student' : 'students'}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-4">No teaching skills listed yet.</p>
          )}
        </div>
      </div>

      {/* Smart Skill Recommendations Preview */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Smart Skill Recommendations</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Top compatible learning partners for {activeStudent?.name || 'you'} based on rule-based skill matching
            </p>
          </div>
          <Link to="/matches" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
            See all matches
          </Link>
        </div>

        {topMatches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topMatches.map((match) => (
              <div
                key={match.student._id}
                className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={match.student.name} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {match.student.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{match.student.department}</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700 shrink-0">
                      {match.score}% Match
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-3">{match.explanation}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setDefaultOffered(match.theyWantFromYou[0] || '');
                    setDefaultRequested(match.theyCanTeachYou[0] || '');
                    setRequestTarget(match.student);
                  }}
                  className="mt-4 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send Exchange Request
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 py-4">
            No compatible matches found yet. Update your teaching and learning skills in My Profile!
          </p>
        )}
      </div>

      <ExchangeRequestModal
        isOpen={Boolean(requestTarget)}
        onClose={() => setRequestTarget(null)}
        activeStudent={activeStudent}
        targetStudent={requestTarget}
        defaultSkillOffered={defaultOffered}
        defaultSkillRequested={defaultRequested}
        onSuccess={(msg) => setFeedback(msg)}
      />
    </div>
  );
}


export function ExploreStudentsPage({ students, activeStudent }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedSkill, setSelectedSkill] = useState('All');
  const [viewStudent, setViewStudent] = useState(null);
  const [requestTarget, setRequestTarget] = useState(null);
  const [feedback, setFeedback] = useState('');

  // Exclude currently selected demo user
  const otherStudents = useMemo(() => {
    return students.filter((s) => s._id !== activeStudent?._id);
  }, [students, activeStudent]);

  // Build unique department & teaching skill filter options
  const departments = useMemo(() => {
    const set = new Set();
    otherStudents.forEach((s) => {
      if (s.department) set.add(s.department);
    });
    return ['All', ...Array.from(set).sort()];
  }, [otherStudents]);

  const teachingSkills = useMemo(() => {
    const map = new Map();
    otherStudents.forEach((s) => {
      (s.skillsToTeach || []).forEach((skill) => {
        const key = skill.trim().toLowerCase();
        if (key && !map.has(key)) map.set(key, skill.trim());
      });
    });
    return ['All', ...Array.from(map.values()).sort()];
  }, [otherStudents]);

  const filteredStudents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return otherStudents.filter((s) => {
      if (selectedDept !== 'All' && s.department !== selectedDept) return false;
      if (
        selectedSkill !== 'All' &&
        !(s.skillsToTeach || []).some(
          (sk) => sk.trim().toLowerCase() === selectedSkill.toLowerCase()
        )
      ) {
        return false;
      }
      if (q) {
        const inName = s.name.toLowerCase().includes(q);
        const inDept = (s.department || '').toLowerCase().includes(q);
        const inTeach = (s.skillsToTeach || []).some((sk) => sk.toLowerCase().includes(q));
        const inLearn = (s.skillsToLearn || []).some((sk) => sk.toLowerCase().includes(q));
        return inName || inDept || inTeach || inLearn;
      }
      return true;
    });
  }, [otherStudents, searchTerm, selectedDept, selectedSkill]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedDept('All');
    setSelectedSkill('All');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Explore Students</h1>
        <p className="text-sm text-slate-500 mt-1">
          Browse fellow students, inspect their skills, and send a peer exchange request.
        </p>
      </div>

      {feedback && <AlertBanner type="success" message={feedback} onClose={() => setFeedback('')} />}

      {/* Search & Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by student name or skill..."
            className="w-full pl-10 pr-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="relative">
          <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full pl-10 pr-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept === 'All' ? 'All Departments' : dept}
              </option>
            ))}
          </select>
        </div>

        <div className="relative">
          <BookOpen className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <select
            value={selectedSkill}
            onChange={(e) => setSelectedSkill(e.target.value)}
            className="w-full pl-10 pr-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {teachingSkills.map((sk) => (
              <option key={sk} value={sk}>
                {sk === 'All' ? 'All Teaching Skills' : `Teaches: ${sk}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Grid */}
      {filteredStudents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredStudents.map((student) => (
            <StudentCard
              key={student._id}
              student={student}
              onViewProfile={setViewStudent}
              onSendRequest={setRequestTarget}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title="No matching students found"
          description="Try adjusting your search query or clearing the department and skill filters."
          action={
            <button
              type="button"
              onClick={clearFilters}
              className="px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg"
            >
              Clear Filters
            </button>
          }
        />
      )}

      <StudentDetailModal
        student={viewStudent}
        onClose={() => setViewStudent(null)}
        onSendRequest={setRequestTarget}
      />

      <ExchangeRequestModal
        isOpen={Boolean(requestTarget)}
        onClose={() => setRequestTarget(null)}
        activeStudent={activeStudent}
        targetStudent={requestTarget}
        onSuccess={(msg) => setFeedback(msg)}
      />
    </div>
  );
}

// ============================================================================
// 3. SMART MATCHES PAGE
// ============================================================================
export function SmartMatchesPage({ students, activeStudent }) {
  const [requestTarget, setRequestTarget] = useState(null);
  const [defaultOffered, setDefaultOffered] = useState('');
  const [defaultRequested, setDefaultRequested] = useState('');
  const [feedback, setFeedback] = useState('');

  const matches = useMemo(() => {
    return getSmartMatches(activeStudent, students);
  }, [activeStudent, students]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Smart Skill Matches</h1>
          <p className="text-sm text-slate-500 mt-1">
            Rule-based compatibility recommendations for{' '}
            <span className="font-semibold text-slate-700">{activeStudent?.name}</span>, sorted highest first.
          </p>
        </div>
        <Link
          to="/profile"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          Update my skills
        </Link>
      </div>

      {feedback && <AlertBanner type="success" message={feedback} onClose={() => setFeedback('')} />}

      {matches.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {matches.map((match) => (
            <div
              key={match.student._id}
              className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <Avatar name={match.student.name} size="md" />
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{match.student.name}</h3>
                      <p className="text-xs font-medium text-indigo-600">{match.student.department}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                      <Sparkles className="w-3.5 h-3.5" />
                      {match.score}% Match
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4 w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full transition-all"
                    style={{ width: `${match.score}%` }}
                  />
                </div>

                <p className="text-sm text-slate-600 mt-3 bg-slate-50 border border-slate-100 rounded-lg p-3">
                  {match.explanation}
                </p>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                      They Can Teach You
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {match.theyCanTeachYou.length > 0 ? (
                        match.theyCanTeachYou.map((s, idx) => (
                          <SkillBadge key={idx} label={s} variant="teach" />
                        ))
                      ) : (
                        <span className="text-xs text-slate-400">No direct match</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                      They Want From You
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {match.theyWantFromYou.length > 0 ? (
                        match.theyWantFromYou.map((s, idx) => (
                          <SkillBadge key={idx} label={s} variant="learn" />
                        ))
                      ) : (
                        <span className="text-xs text-slate-400">No direct match</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setDefaultOffered(match.theyWantFromYou[0] || '');
                    setDefaultRequested(match.theyCanTeachYou[0] || '');
                    setRequestTarget(match.student);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                >
                  <Send className="w-4 h-4" />
                  Send Exchange Request
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Sparkles}
          title="No smart matches found yet"
          description="Add skills you can teach and skills you want to learn in My Profile to discover compatible learning partners."
          action={
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
            >
              Edit My Profile
            </Link>
          }
        />
      )}

      <ExchangeRequestModal
        isOpen={Boolean(requestTarget)}
        onClose={() => setRequestTarget(null)}
        activeStudent={activeStudent}
        targetStudent={requestTarget}
        defaultSkillOffered={defaultOffered}
        defaultSkillRequested={defaultRequested}
        onSuccess={(msg) => setFeedback(msg)}
      />
    </div>
  );
}

// ============================================================================
// 4. MY PROFILE PAGE (EDIT ACTIVE USER OR CREATE NEW STUDENT)
// ============================================================================
export function MyProfilePage({ activeStudent, onProfileSaved }) {
  const [mode, setMode] = useState('edit'); // 'edit' | 'create'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [bio, setBio] = useState('');
  const [skillsToTeach, setSkillsToTeach] = useState([]);
  const [skillsToLearn, setSkillsToLearn] = useState([]);
  const [teachInput, setTeachInput] = useState('');
  const [learnInput, setLearnInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (mode === 'edit' && activeStudent) {
      setName(activeStudent.name || '');
      setEmail(activeStudent.email || '');
      setDepartment(activeStudent.department || '');
      setBio(activeStudent.bio || '');
      setSkillsToTeach(activeStudent.skillsToTeach || []);
      setSkillsToLearn(activeStudent.skillsToLearn || []);
    } else if (mode === 'create') {
      setName('');
      setEmail('');
      setDepartment('');
      setBio('');
      setSkillsToTeach([]);
      setSkillsToLearn([]);
    }
    setTeachInput('');
    setLearnInput('');
    setError('');
  }, [mode, activeStudent]);

  const addSkill = (rawValue, currentList, setList, clearInput) => {
    const cleaned = rawValue.trim();
    if (!cleaned) return;

    const exists = currentList.some((s) => s.toLowerCase() === cleaned.toLowerCase());
    if (exists) {
      setError(`"${cleaned}" is already in that list.`);
      return;
    }

    setError('');
    setList([...currentList, cleaned]);
    clearInput('');
  };

  const removeSkill = (index, currentList, setList) => {
    setList(currentList.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim() || !email.trim()) {
      setError('Full name and email address are required.');
      return;
    }

    const payload = {
      name: name.trim(),
      email: email.trim(),
      department: department.trim() || 'General',
      bio: bio.trim(),
      skillsToTeach,
      skillsToLearn,
    };

    try {
      setSaving(true);
      if (mode === 'create') {
        const created = await createStudent(payload);
        setSuccess(`Created new student profile for ${created.name}!`);
        setMode('edit');
        await onProfileSaved(created._id);
      } else if (activeStudent) {
        const updated = await updateStudent(activeStudent._id, payload);
        setSuccess(`Profile updated for ${updated.name}!`);
        await onProfileSaved(updated._id);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save student profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {mode === 'edit' ? 'My Profile' : 'Create New Student Profile'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {mode === 'edit'
              ? 'Manage your academic details and the skills you want to teach or learn.'
              : 'Register a new demo student profile in MongoDB.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSuccess('');
            setMode(mode === 'edit' ? 'create' : 'edit');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          {mode === 'edit' ? 'Create New Student' : 'Back to My Profile'}
        </button>
      </div>

      {error && <AlertBanner type="error" message={error} onClose={() => setError('')} />}
      {success && <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />}

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Rahul Sharma"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g., rahul@skillbridge.edu"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
          <input
            type="text"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="e.g., Computer Science"
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Short Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell other students about your interests and what you'd like to collaborate on..."
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Skills I Can Teach */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Skills I Can Teach</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={teachInput}
              onChange={(e) => setTeachInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill(teachInput, skillsToTeach, setSkillsToTeach, setTeachInput);
                }
              }}
              placeholder="Type a skill and press Add (e.g., Python)"
              className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="button"
              onClick={() => addSkill(teachInput, skillsToTeach, setSkillsToTeach, setTeachInput)}
              className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2.5">
            {skillsToTeach.map((skill, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(idx, skillsToTeach, setSkillsToTeach)}
                  className="hover:text-indigo-950"
                  aria-label={`Remove ${skill}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Skills I Want to Learn */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Skills I Want to Learn</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={learnInput}
              onChange={(e) => setLearnInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill(learnInput, skillsToLearn, setSkillsToLearn, setLearnInput);
                }
              }}
              placeholder="Type a skill and press Add (e.g., Graphic Design)"
              className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="button"
              onClick={() => addSkill(learnInput, skillsToLearn, setSkillsToLearn, setLearnInput)}
              className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2.5">
            {skillsToLearn.map((skill, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(idx, skillsToLearn, setSkillsToLearn)}
                  className="hover:text-emerald-950"
                  aria-label={`Remove ${skill}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 rounded-xl transition-colors"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : mode === 'create' ? 'Create Student Profile' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}

// ============================================================================
// 5. EXCHANGE REQUESTS PAGE
// ============================================================================
export function ExchangeRequestsPage({ activeStudent }) {
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [busyId, setBusyId] = useState('');

  const loadRequests = async () => {
    if (!activeStudent?._id) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const [receivedData, sentData] = await Promise.all([
        fetchReceivedRequests(activeStudent._id),
        fetchSentRequests(activeStudent._id),
      ]);
      setReceived(receivedData);
      setSent(sentData);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load exchange requests.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [activeStudent?._id]);

  const handleStatusChange = async (requestId, newStatus) => {
    try {
      setBusyId(requestId);
      setError('');
      await updateRequestStatus(requestId, newStatus);
      setFeedback(`Request marked as ${newStatus}.`);
      await loadRequests();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update request status.'));
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (requestId) => {
    try {
      setBusyId(requestId);
      setError('');
      await deleteExchangeRequest(requestId);
      setFeedback('Exchange request deleted.');
      await loadRequests();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete exchange request.'));
    } finally {
      setBusyId('');
    }
  };

  if (loading) return <LoadingSpinner text="Loading exchange requests..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Exchange Requests</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage incoming skill exchange invitations and track requests you have sent.
        </p>
      </div>

      {error && <AlertBanner type="error" message={error} onClose={() => setError('')} />}
      {feedback && <AlertBanner type="success" message={feedback} onClose={() => setFeedback('')} />}

      {/* Received Requests */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          Received Requests ({received.length})
        </h2>

        {received.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {received.map((req) => (
              <div
                key={req._id}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Avatar name={req.sender?.name || 'Student'} size="sm" />
                    <span className="font-semibold text-slate-900">
                      {req.sender?.name || 'Unknown Student'}
                    </span>
                    <span className="text-xs text-slate-400">
                      • {new Date(req.createdAt).toLocaleDateString()}
                    </span>
                    <StatusBadge status={req.status} />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-slate-500">Offers to teach:</span>
                    <SkillBadge label={req.skillOffered} variant="teach" />
                    <span className="text-slate-400">↔</span>
                    <span className="text-slate-500">Wants to learn:</span>
                    <SkillBadge label={req.skillRequested} variant="learn" />
                  </div>

                  {req.message && (
                    <p className="text-sm text-slate-600 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2">
                      "{req.message}"
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {req.status === 'Pending' && (
                    <>
                      <button
                        type="button"
                        disabled={busyId === req._id}
                        onClick={() => handleStatusChange(req._id, 'Accepted')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 rounded-lg"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Accept
                      </button>
                      <button
                        type="button"
                        disabled={busyId === req._id}
                        onClick={() => handleStatusChange(req._id, 'Rejected')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 disabled:opacity-60 rounded-lg"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </>
                  )}

                  {req.status === 'Accepted' && (
                    <button
                      type="button"
                      disabled={busyId === req._id}
                      onClick={() => handleStatusChange(req._id, 'Completed')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-lg"
                    >
                      <Award className="w-3.5 h-3.5" />
                      Mark as Completed
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={ArrowLeftRight}
            title="No received requests yet"
            description="When other students send you skill exchange requests, they will appear here."
          />
        )}
      </section>

      {/* Sent Requests */}
      <section className="space-y-3 pt-2">
        <h2 className="text-lg font-bold text-slate-900">
          Sent Requests ({sent.length})
        </h2>

        {sent.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {sent.map((req) => (
              <div
                key={req._id}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Avatar name={req.receiver?.name || 'Student'} size="sm" />
                    <span className="font-semibold text-slate-900">
                      To: {req.receiver?.name || 'Unknown Student'}
                    </span>
                    <span className="text-xs text-slate-400">
                      • {new Date(req.createdAt).toLocaleDateString()}
                    </span>
                    <StatusBadge status={req.status} />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-slate-500">You offered:</span>
                    <SkillBadge label={req.skillOffered} variant="teach" />
                    <span className="text-slate-400">↔</span>
                    <span className="text-slate-500">Requested:</span>
                    <SkillBadge label={req.skillRequested} variant="learn" />
                  </div>

                  {req.message && (
                    <p className="text-sm text-slate-600 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2">
                      "{req.message}"
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {req.status === 'Accepted' && (
                    <button
                      type="button"
                      disabled={busyId === req._id}
                      onClick={() => handleStatusChange(req._id, 'Completed')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-lg"
                    >
                      <Award className="w-3.5 h-3.5" />
                      Mark as Completed
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === req._id}
                    onClick={() => handleDelete(req._id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 rounded-lg"
                    title="Delete request"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Send}
            title="No sent requests yet"
            description="Visit Explore Students or Smart Matches to send your first skill exchange request."
          />
        )}
      </section>
    </div>
  );
}

// ============================================================================
// 6. ABOUT SKILLBRIDGE PAGE
// ============================================================================
export function AboutPage() {
  return (
    <div className="max-w-4xl space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">About SkillBridge</h1>
            <p className="text-sm font-medium text-indigo-600">Learn One. Teach One. Grow Together.</p>
          </div>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          SkillBridge is a peer-to-peer student skill exchange platform built with the MERN stack
          (MongoDB, Express.js, React, and Node.js). It helps college students connect with peers
          who have complementary skills—so someone skilled in Python can trade knowledge with a
          peer skilled in Graphic Design without needing paid courses.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <Code2 className="w-6 h-6 text-indigo-600 mb-2.5" />
          <h3 className="text-base font-bold text-slate-900">Rule-Based Smart Matching</h3>
          <p className="text-sm text-slate-600 mt-1.5">
            Uses a deterministic JavaScript algorithm (not AI/ML) to compare teaching and learning
            skills in both directions and compute a compatibility percentage.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <Database className="w-6 h-6 text-indigo-600 mb-2.5" />
          <h3 className="text-base font-bold text-slate-900">Simple 2-Collection Schema</h3>
          <p className="text-sm text-slate-600 mt-1.5">
            Backed by MongoDB Atlas and Mongoose with clean <code>Student</code> and{' '}
            <code>ExchangeRequest</code> models and full REST API validation.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <ShieldAlert className="w-6 h-6 text-amber-600 mb-2.5" />
          <h3 className="text-base font-bold text-slate-900">Demo Identity System</h3>
          <p className="text-sm text-slate-600 mt-1.5">
            Uses a demo-user selector persisted in <code>localStorage</code> for easy evaluation and
            demonstration—not a production authentication system.
          </p>
        </div>
      </div>
    </div>
  );
}
