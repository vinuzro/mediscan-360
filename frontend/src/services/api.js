import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8080';
const CS_BASE = process.env.REACT_APP_CS_URL || 'http://localhost:8081';

const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const authAPI = {
  login: (username, password) => api.post('/api/auth/login', { username, password }),
  me: () => api.get('/api/auth/me'),
  register: (data) => api.post('/api/auth/register', data),
};

// Rooms
export const roomsAPI = {
  getAll: () => api.get('/api/rooms'),
  getById: (id) => api.get(`/api/rooms/${id}`),
  create: (data) => api.post('/api/rooms', data),
  update: (id, data) => api.put(`/api/rooms/${id}`, data),
  delete: (id) => api.delete(`/api/rooms/${id}`),
};

// Hotspots
export const hotspotsAPI = {
  getByRoom: (roomId) => api.get(`/api/hotspots/room/${roomId}`),
  getCritical: () => api.get('/api/hotspots/critical'),
  getStats: () => api.get('/api/hotspots/stats'),
  create: (data) => api.post('/api/hotspots', data),
  update: (id, data) => api.put(`/api/hotspots/${id}`, data),
  delete: (id) => api.delete(`/api/hotspots/${id}`),
};

// Annotations
export const annotationsAPI = {
  getByHotspot: (hotspotId) => api.get(`/api/annotations/hotspot/${hotspotId}`),
  getUnresolved: () => api.get('/api/annotations/unresolved'),
  getStats: () => api.get('/api/annotations/stats'),
  create: (data) => api.post('/api/annotations', data),
  resolve: (id) => api.put(`/api/annotations/${id}/resolve`),
};

// Visits
export const visitsAPI = {
  log: (data) => api.post('/api/visits/log', data),
  myStats: () => api.get('/api/visits/stats/me'),
};

// C# Processor
const csApi = axios.create({ baseURL: CS_BASE });

export const processorAPI = {
  analyze: (data) => csApi.post('/api/hotspotprocessor/analyze', data),
  metadata: (data) => csApi.post('/api/hotspotprocessor/metadata', data),
  health: () => csApi.get('/api/hotspotprocessor/health'),
};

export default api;
