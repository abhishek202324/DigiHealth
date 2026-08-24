// DigiHealth API Client

const API_BASE = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api';

function getAuthHeaders() {
  const token = localStorage.getItem('medivault_token');
  return {
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
}

export async function request(endpoint, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...getAuthHeaders(),
    ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `HTTP error! status: ${response.status}`);
  }

  return data;
}

// API Service Methods
export const api = {
  // Auth
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/auth/me'),
  updateProfile: (data) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }),

  // Dashboard & Search
  getDashboardStats: () => request('/dashboard/stats'),
  search: (q) => request(`/search?q=${encodeURIComponent(q)}`),

  // Visits
  getVisits: () => request('/visits'),
  getVisitById: (id) => request(`/visits/${id}`),
  createVisit: (data) => request('/visits', { method: 'POST', body: data instanceof FormData ? data : JSON.stringify(data) }),
  updateVisit: (id, data) => request(`/visits/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteVisit: (id) => request(`/visits/${id}`, { method: 'DELETE' }),

  // Directories
  getDoctors: () => request('/doctors'),
  getHospitals: () => request('/hospitals'),

  // Prescriptions
  getPrescriptions: (visitId) => request(`/prescriptions${visitId ? `?visitId=${visitId}` : ''}`),
  uploadPrescription: (formData) => request('/prescriptions', { method: 'POST', body: formData }),
  deletePrescription: (id) => request(`/prescriptions/${id}`, { method: 'DELETE' }),

  // Reports
  getReports: (type, visitId) => {
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (visitId) params.append('visitId', visitId);
    return request(`/reports?${params.toString()}`);
  },
  uploadReport: (formData) => request('/reports', { method: 'POST', body: formData }),
  deleteReport: (id) => request(`/reports/${id}`, { method: 'DELETE' }),

  // Vitals
  getVitals: (type) => request(`/vitals${type ? `?type=${type}` : ''}`),
  getVitalsHistory: (type) => request(`/vitals/history/${type}`),
  createVital: (data) => request('/vitals', { method: 'POST', body: JSON.stringify(data) }),
  deleteVital: (id) => request(`/vitals/${id}`, { method: 'DELETE' }),

  // Timeline
  getTimeline: (category, year) => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (year) params.append('year', year);
    return request(`/timeline?${params.toString()}`);
  },

  // Share
  getSharedLinks: () => request('/share'),
  createShareLink: (data) => request('/share', { method: 'POST', body: JSON.stringify(data) }),
  revokeShareLink: (id) => request(`/share/${id}/revoke`, { method: 'PATCH' }),
  deleteShareLink: (id) => request(`/share/${id}`, { method: 'DELETE' }),

  // Doctor Access Public Endpoint
  getSharedDoctorView: (token, pin) => request(`/share/view/${token}${pin ? `?pin=${pin}` : ''}`)
};
