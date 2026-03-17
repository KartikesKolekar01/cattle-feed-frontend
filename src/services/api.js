import axios from 'axios';

const API_URL = 'http://localhost:8081';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Cattle APIs - MAKE SURE THIS IS CORRECTLY EXPORTED
export const cattleAPI = {
  getAll: () => api.get('/cattle'),
  getById: (id) => api.get(`/cattle/${id}`),
  create: (data) => api.post('/cattle', data),
  update: (id, data) => api.put(`/cattle/${id}`, data),
  delete: (id) => api.delete(`/cattle/${id}`),
  getPaginated: (page, size) => api.get(`/cattle/page?page=${page}&size=${size}`),
  getTotal: () => api.get('/cattle/dashboard/total'),
  getHealthy: () => api.get('/cattle/dashboard/healthy'),
};

// Feed APIs
export const feedAPI = {
  getAll: () => api.get('/api/feed'),
  getById: (id) => api.get(`/api/feed/${id}`),
  create: (data) => api.post('/api/feed', data),
  update: (id, data) => api.put(`/api/feed/${id}`, data),
  delete: (id) => api.delete(`/api/feed/${id}`),
  getTotalQuantity: () => api.get('/api/feed/dashboard/total-quantity'),
  getLowStockCount: () => api.get('/api/feed/dashboard/low-stock-count'),
  getLowStockList: () => api.get('/api/feed/dashboard/low-stock-list'),
};

// Purchase APIs
export const purchaseAPI = {
  getAll: () => api.get('/api/purchase'),
  getById: (id) => api.get(`/api/purchase/${id}`),
  create: (data) => api.post('/api/purchase', data),
  update: (id, data) => api.put(`/api/purchase/${id}`, data),
  delete: (id) => api.delete(`/api/purchase/${id}`),
};

// User APIs
export const userAPI = {
  login: (email, password) => api.post('/api/user/login', { email, password }),
  register: (userData) => api.post('/api/user/register', userData),
  changePassword: (email, oldPassword, newPassword) => 
    api.put('/api/user/change-password', { email, oldPassword, newPassword }),
  getAll: () => api.get('/api/user'),
};

export default api;