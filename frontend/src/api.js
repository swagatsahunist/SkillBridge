import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Extract a readable error message from Axios error responses
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
}

// Student APIs
export const fetchStudents = async (params = {}) => {
  const response = await api.get('/students', { params });
  return response.data;
};

export const fetchStudentById = async (id) => {
  const response = await api.get(`/students/${id}`);
  return response.data;
};

export const createStudent = async (studentData) => {
  const response = await api.post('/students', studentData);
  return response.data;
};

export const updateStudent = async (id, studentData) => {
  const response = await api.put(`/students/${id}`, studentData);
  return response.data;
};

export const deleteStudent = async (id) => {
  const response = await api.delete(`/students/${id}`);
  return response.data;
};

// Exchange Request APIs
export const fetchAllRequests = async () => {
  const response = await api.get('/requests');
  return response.data;
};

export const fetchSentRequests = async (studentId) => {
  const response = await api.get(`/requests/sent/${studentId}`);
  return response.data;
};

export const fetchReceivedRequests = async (studentId) => {
  const response = await api.get(`/requests/received/${studentId}`);
  return response.data;
};

export const sendExchangeRequest = async (requestData) => {
  const response = await api.post('/requests', requestData);
  return response.data;
};

export const updateRequestStatus = async (requestId, status) => {
  const response = await api.patch(`/requests/${requestId}/status`, { status });
  return response.data;
};

export const deleteExchangeRequest = async (requestId) => {
  const response = await api.delete(`/requests/${requestId}`);
  return response.data;
};

// Dashboard API
export const fetchDashboardStats = async () => {
  const response = await api.get('/dashboard/stats');
  return response.data;
};

export default api;
