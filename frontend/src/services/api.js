import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  maxHeaderLength: 8192,
});

api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('token') || localStorage.getItem('token');
    if (token) {
      if (token.length > 4000) {
        console.warn('Token is very large:', token.length, 'characters');
        sessionStorage.removeItem('token');
        localStorage.removeItem('token');
        return config;
      }
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    const headersSize = JSON.stringify(config.headers).length;
    if (headersSize > 8000) {
      console.warn('Request headers are large:', headersSize, 'characters');
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.log('API Error:', error.response?.status, error.response?.data);
    if (error.response?.status === 401) {
      sessionStorage.removeItem('token');
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  createFirstAdmin: (adminData) => api.post('/auth/create-first-admin', adminData),
  me: () => api.get('/auth/me'),
  refresh: (token) => api.post('/auth/refresh', { token }),
};

export const databaseAPI = {
  list: () => api.get('/admin/databases'),
  create: (data) => api.post('/admin/databases', data),
  delete: (name) => api.delete(`/admin/databases/${name}`),
  get: (name) => api.get(`/admin/databases/${name}`),
  getTables: (name) => api.get(`/admin/databases/${name}/tables`),
  execute: (name, query) => api.post(`/admin/databases/${name}/execute`, { query }),
};

export const tableAPI = {
  getData: (table, params = {}) => api.get(`/tables/${table}`, { params }),
  getById: (table, id, params = {}) => api.get(`/tables/${table}/${id}`, { params }),
  create: (table, data) => api.post(`/tables/${table}`, data),
  update: (table, id, data) => api.put(`/tables/${table}/${id}`, data),
  patch: (table, id, data) => api.patch(`/tables/${table}/${id}`, data),
  delete: (table, id, params = {}) => api.delete(`/tables/${table}/${id}`, { params }),
  count: (table, params = {}) => api.get(`/tables/${table}/count`, { params }),
  query: (table, data) => api.post(`/tables/${table}/query`, data),
};

export const userAPI = {
  list: () => api.get('/admin/users'),
  create: (data) => api.post('/admin/users', data),
  delete: (username, host) => api.delete(`/admin/users/${username}/${host}`),
  changeRole: (userId, role) => api.patch(`/admin/users/${userId}/role`, { role }),
  getRoles: () => api.get('/admin/roles'),
};

export const monitoringAPI = {
  getServer: () => api.get('/admin/monitoring/server'),
  getDatabase: (name) => api.get(`/admin/monitoring/databases/${name}`),
  getSlowQueries: (params = {}) => api.get('/admin/monitoring/slow-queries', { params }),
  getConnections: () => api.get('/admin/monitoring/connections'),
};

export const backupAPI = {
  list: () => api.get('/admin/backups'),
  create: (data) => api.post('/admin/backups', data),
  restore: (data) => api.post('/admin/backups/restore', data),
};

export const serverAPI = {
  getInfo: () => api.get('/admin/server/info'),
  getConfig: () => api.get('/admin/server/config'),
  flushLogs: () => api.post('/admin/server/flush-logs'),
  optimizeTable: (database, table) => api.post(`/admin/tables/${database}/${table}/optimize`),
};

export const rpcAPI = {
  execute: (functionName, data) => api.post(`/rpc/${functionName}`, data),
};

export default api;
