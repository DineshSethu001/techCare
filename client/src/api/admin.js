import { api } from './client';

const data = (r) => r.data;

export const authApi = {
  login: (body) => api.post('/admin/auth/login', body).then((r) => r.data.admin),
  logout: () => api.post('/admin/auth/logout'),
  me: () => api.get('/admin/auth/me').then((r) => r.data.admin),
  changePassword: (body) => api.patch('/admin/me/password', body).then(data),
  forgotPassword: (email) => api.post('/admin/auth/forgot-password', { email }).then(data),
  resetPassword: (body) => api.post('/admin/auth/reset-password', body).then(data),
};

export const adminApi = {
  stats: () => api.get('/admin/stats').then(data),

  requests: (params) => api.get('/admin/requests', { params }).then(data),
  request: (id) => api.get(`/admin/requests/${id}`).then((r) => r.data.request),
  patchRequest: (id, body) => api.patch(`/admin/requests/${id}`, body).then((r) => r.data.request),
  addUpdate: (id, text) =>
    api.post(`/admin/requests/${id}/updates`, { text }).then((r) => r.data.request),
  addRemark: (id, text) =>
    api.post(`/admin/requests/${id}/remarks`, { text }).then((r) => r.data.request),
  complete: (id, body) =>
    api.post(`/admin/requests/${id}/complete`, body).then((r) => r.data.request),
  cancel: (id, reason) =>
    api.post(`/admin/requests/${id}/cancel`, { reason }).then((r) => r.data.request),
  retryNotification: (id) =>
    api.post(`/admin/notifications/${id}/retry`).then((r) => r.data.notification),
  appointments: () => api.get('/admin/appointments').then((r) => r.data.items),

  technicians: () => api.get('/admin/technicians').then((r) => r.data.items),
  createTechnician: (body) => api.post('/admin/technicians', body).then((r) => r.data.technician),
  updateTechnician: (id, body) =>
    api.patch(`/admin/technicians/${id}`, body).then((r) => r.data.technician),
  deleteTechnician: (id) => api.delete(`/admin/technicians/${id}`),

  invoices: (params) => api.get('/admin/invoices', { params }).then(data),
  eligibleInvoices: () => api.get('/admin/invoices/eligible').then((r) => r.data.items),
  createInvoice: (body) => api.post('/admin/invoices', body).then((r) => r.data.invoice),

  reviews: (params) => api.get('/admin/reviews', { params }).then(data),
  moderateReview: (id, approved) =>
    api.patch(`/admin/reviews/${id}`, { approved }).then((r) => r.data.review),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`),

  enquiries: (params) => api.get('/admin/enquiries', { params }).then(data),
  updateEnquiry: (id, status) =>
    api.patch(`/admin/enquiries/${id}`, { status }).then((r) => r.data.enquiry),
  deleteEnquiry: (id) => api.delete(`/admin/enquiries/${id}`),

  activity: (params) => api.get('/admin/activity', { params }).then(data),

  users: () => api.get('/admin/users').then((r) => r.data.items),
  createUser: (body) => api.post('/admin/users', body).then((r) => r.data.admin),
  updateUser: (id, body) => api.patch(`/admin/users/${id}`, body).then((r) => r.data.admin),
  setUserPassword: (id, password) =>
    api.post(`/admin/users/${id}/password`, { password }).then(data),
};
