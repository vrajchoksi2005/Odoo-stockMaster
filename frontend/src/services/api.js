// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// Helper function to get auth token
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Helper function to handle API errors
const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error
    return error.response.data.error || { message: 'An error occurred' };
  } else if (error.request) {
    // Request made but no response
    return { message: 'Network error. Please check your connection.' };
  } else {
    return { message: error.message || 'An unexpected error occurred' };
  }
};

// API request helper
const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  // Remove Content-Type for FormData
  if (options.body instanceof FormData) {
    delete headers['Content-Type'];
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      body: options.body instanceof FormData ? options.body : JSON.stringify(options.body),
    });

    const data = await response.json();

    if (!response.ok) {
      throw { response: { data } };
    }

    return data;
  } catch (error) {
    throw handleApiError(error);
  }
};

// Auth API
export const authAPI = {
  login: (credentials) => apiRequest('/auth/login', {
    method: 'POST',
    body: credentials,
  }),

  register: (userData) => apiRequest('/auth/register', {
    method: 'POST',
    body: userData,
  }),

  forgotPassword: (email) => apiRequest('/auth/forgot-password', {
    method: 'POST',
    body: { email },
  }),

  verifyOTP: (data) => apiRequest('/auth/verify-otp', {
    method: 'POST',
    body: data,
  }),

  resetPassword: (data) => apiRequest('/auth/reset-password', {
    method: 'POST',
    body: data,
  }),

  getMe: () => apiRequest('/auth/me'),
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => apiRequest('/dashboard/stats'),
  getTrends: (params) => apiRequest(`/dashboard/trends?${new URLSearchParams(params)}`),
  getTopProducts: (params) => apiRequest(`/dashboard/top-products?${new URLSearchParams(params)}`),
};

// Products API
export const productsAPI = {
  getAll: (params) => apiRequest(`/products?${new URLSearchParams(params)}`),
  getOne: (id) => apiRequest(`/products/${id}`),
  create: (formData) => apiRequest('/products', {
    method: 'POST',
    body: formData,
  }),
  update: (id, formData) => apiRequest(`/products/${id}`, {
    method: 'PUT',
    body: formData,
  }),
  delete: (id) => apiRequest(`/products/${id}`, {
    method: 'DELETE',
  }),
  getStockHistory: (id, params) => apiRequest(`/products/${id}/stock-history?${new URLSearchParams(params)}`),
};

// Categories API
export const categoriesAPI = {
  getAll: (params) => apiRequest(`/categories?${new URLSearchParams(params || {})}`),
  getOne: (id) => apiRequest(`/categories/${id}`),
  create: (data) => apiRequest('/categories', {
    method: 'POST',
    body: data,
  }),
  update: (id, data) => apiRequest(`/categories/${id}`, {
    method: 'PUT',
    body: data,
  }),
  delete: (id) => apiRequest(`/categories/${id}`, {
    method: 'DELETE',
  }),
};

// Warehouses API
export const warehousesAPI = {
  getAll: (params) => apiRequest(`/warehouses?${new URLSearchParams(params || {})}`),
  getOne: (id) => apiRequest(`/warehouses/${id}`),
  create: (data) => apiRequest('/warehouses', {
    method: 'POST',
    body: data,
  }),
  update: (id, data) => apiRequest(`/warehouses/${id}`, {
    method: 'PUT',
    body: data,
  }),
  delete: (id) => apiRequest(`/warehouses/${id}`, {
    method: 'DELETE',
  }),
};

// Receipts API
export const receiptsAPI = {
  getAll: (params) => apiRequest(`/receipts?${new URLSearchParams(params || {})}`),
  getOne: (id) => apiRequest(`/receipts/${id}`),
  create: (data) => apiRequest('/receipts', {
    method: 'POST',
    body: data,
  }),
  update: (id, data) => apiRequest(`/receipts/${id}`, {
    method: 'PUT',
    body: data,
  }),
  confirm: (id) => apiRequest(`/receipts/${id}/confirm`, {
    method: 'POST',
  }),
  delete: (id) => apiRequest(`/receipts/${id}`, {
    method: 'DELETE',
  }),
};

// Deliveries API
export const deliveriesAPI = {
  getAll: (params) => apiRequest(`/deliveries?${new URLSearchParams(params || {})}`),
  getOne: (id) => apiRequest(`/deliveries/${id}`),
  create: (data) => apiRequest('/deliveries', {
    method: 'POST',
    body: data,
  }),
  update: (id, data) => apiRequest(`/deliveries/${id}`, {
    method: 'PUT',
    body: data,
  }),
  confirm: (id) => apiRequest(`/deliveries/${id}/confirm`, {
    method: 'POST',
  }),
  delete: (id) => apiRequest(`/deliveries/${id}`, {
    method: 'DELETE',
  }),
};

// Transfers API
export const transfersAPI = {
  getAll: (params) => apiRequest(`/transfers?${new URLSearchParams(params || {})}`),
  getOne: (id) => apiRequest(`/transfers/${id}`),
  create: (data) => apiRequest('/transfers', {
    method: 'POST',
    body: data,
  }),
  update: (id, data) => apiRequest(`/transfers/${id}`, {
    method: 'PUT',
    body: data,
  }),
  confirm: (id) => apiRequest(`/transfers/${id}/confirm`, {
    method: 'POST',
  }),
  delete: (id) => apiRequest(`/transfers/${id}`, {
    method: 'DELETE',
  }),
};

// Adjustments API
export const adjustmentsAPI = {
  getAll: (params) => apiRequest(`/adjustments?${new URLSearchParams(params || {})}`),
  getOne: (id) => apiRequest(`/adjustments/${id}`),
  create: (data) => apiRequest('/adjustments', {
    method: 'POST',
    body: data,
  }),
  update: (id, data) => apiRequest(`/adjustments/${id}`, {
    method: 'PUT',
    body: data,
  }),
  approve: (id) => apiRequest(`/adjustments/${id}/approve`, {
    method: 'POST',
  }),
  reject: (id, reason) => apiRequest(`/adjustments/${id}/reject`, {
    method: 'POST',
    body: { rejectionReason: reason },
  }),
  delete: (id) => apiRequest(`/adjustments/${id}`, {
    method: 'DELETE',
  }),
};

// Stock Ledger API
export const stockLedgerAPI = {
  getAll: (params) => apiRequest(`/stock-ledger?${new URLSearchParams(params || {})}`),
  getOne: (id) => apiRequest(`/stock-ledger/${id}`),
  getStats: (params) => apiRequest(`/stock-ledger/stats?${new URLSearchParams(params || {})}`),
};

// Users API
export const usersAPI = {
  getAll: (params) => apiRequest(`/users?${new URLSearchParams(params || {})}`),
  getOne: (id) => apiRequest(`/users/${id}`),
  create: (data) => apiRequest('/users', {
    method: 'POST',
    body: data,
  }),
  update: (id, data) => apiRequest(`/users/${id}`, {
    method: 'PUT',
    body: data,
  }),
  delete: (id) => apiRequest(`/users/${id}`, {
    method: 'DELETE',
  }),
  updateProfile: (data) => apiRequest('/users/profile', {
    method: 'PUT',
    body: data,
  }),
  changePassword: (data) => apiRequest('/users/change-password', {
    method: 'PUT',
    body: data,
  }),
};

// Notifications API
export const notificationsAPI = {
  getAll: (params) => apiRequest(`/notifications?${new URLSearchParams(params || {})}`),
  getUnreadCount: () => apiRequest('/notifications/unread-count'),
  markAsRead: (id) => apiRequest(`/notifications/${id}/read`, {
    method: 'PUT',
  }),
  markAllAsRead: () => apiRequest('/notifications/mark-all-read', {
    method: 'PUT',
  }),
  delete: (id) => apiRequest(`/notifications/${id}`, {
    method: 'DELETE',
  }),
  clearRead: () => apiRequest('/notifications/clear-read', {
    method: 'DELETE',
  }),
};

export default {
  auth: authAPI,
  dashboard: dashboardAPI,
  products: productsAPI,
  categories: categoriesAPI,
  warehouses: warehousesAPI,
  receipts: receiptsAPI,
  deliveries: deliveriesAPI,
  transfers: transfersAPI,
  adjustments: adjustmentsAPI,
  stockLedger: stockLedgerAPI,
  users: usersAPI,
  notifications: notificationsAPI,
};
