import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { fetchStudents, getErrorMessage } from './api';
import { DashboardLayout, LoadingSpinner, AlertBanner } from './components';
import {
  DashboardPage,
  ExploreStudentsPage,
  SmartMatchesPage,
  MyProfilePage,
  ExchangeRequestsPage,
  AboutPage,
} from './pages';

const ACTIVE_USER_STORAGE_KEY = 'skillbridge_active_student_id';

export default function App() {
  const [students, setStudents] = useState([]);
  const [activeStudentId, setActiveStudentId] = useState(() => {
    return localStorage.getItem(ACTIVE_USER_STORAGE_KEY) || '';
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStudents = useCallback(async (preferredId) => {
    try {
      setLoading(true);
      const data = await fetchStudents();
      setStudents(data);
      setError('');

      if (data.length > 0) {
        const storedId = preferredId || localStorage.getItem(ACTIVE_USER_STORAGE_KEY);
        const exists = data.some((s) => s._id === storedId);
        const nextId = exists ? storedId : data[0]._id;
        setActiveStudentId(nextId);
        localStorage.setItem(ACTIVE_USER_STORAGE_KEY, nextId);
      } else {
        setActiveStudentId('');
        localStorage.removeItem(ACTIVE_USER_STORAGE_KEY);
      }
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'Could not connect to the SkillBridge backend API. Make sure the backend server is running on port 5000.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const handleSelectStudent = (studentId) => {
    setActiveStudentId(studentId);
    if (studentId) {
      localStorage.setItem(ACTIVE_USER_STORAGE_KEY, studentId);
    }
  };

  const activeStudent = useMemo(() => {
    return students.find((s) => s._id === activeStudentId) || null;
  }, [students, activeStudentId]);

  return (
    <BrowserRouter>
      <DashboardLayout
        students={students}
        activeStudent={activeStudent}
        onSelectStudent={handleSelectStudent}
      >
        {error && (
          <div className="mb-6">
            <AlertBanner type="error" message={error} onClose={() => setError('')} />
          </div>
        )}

        {loading && students.length === 0 ? (
          <LoadingSpinner text="Connecting to SkillBridge server..." />
        ) : (
          <Routes>
            <Route
              path="/"
              element={<DashboardPage students={students} activeStudent={activeStudent} />}
            />
            <Route
              path="/explore"
              element={<ExploreStudentsPage students={students} activeStudent={activeStudent} />}
            />
            <Route
              path="/matches"
              element={<SmartMatchesPage students={students} activeStudent={activeStudent} />}
            />
            <Route
              path="/profile"
              element={
                <MyProfilePage
                  activeStudent={activeStudent}
                  onProfileSaved={(id) => loadStudents(id)}
                />
              }
            />
            <Route
              path="/requests"
              element={<ExchangeRequestsPage activeStudent={activeStudent} />}
            />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </DashboardLayout>
    </BrowserRouter>
  );
}
