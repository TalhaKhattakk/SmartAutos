import api from './apiClient';

/** Every backend call the app makes, grouped by feature. */
export const authApi = {
  register: (body) => api.post('/auth/register', body),
  verifyEmail: (body) => api.post('/auth/verify-email', body),
  resendVerification: (email) => api.post('/auth/resend-verification', { email }),
  login: (body) => api.post('/auth/login', body),
  logout: () => api.post('/auth/logout'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (body) => api.post('/auth/reset-password', body),
  changePassword: (body) => api.post('/auth/change-password', body),
};

export const accountApi = {
  bootstrap: () => api.get('/bootstrap'),
  updateProfile: (body) => api.patch('/users/me', body),
  enableSeller: (body) => api.post('/users/me/seller', body),
  switchRole: (role) => api.patch('/users/me/role', { role }),
  addVehicle: (body) => api.post('/garage/vehicles', body),
  updateVehicle: (id, body) => api.patch(`/garage/vehicles/${id}`, body),
  deleteVehicle: (id) => api.delete(`/garage/vehicles/${id}`),
  requestVehicle: (body) => api.post('/garage/vehicle-requests', body),
  markNotificationRead: (id) => api.post(`/notifications/${id}/read`),
  markAllNotificationsRead: () => api.post('/notifications/read-all'),
};

export const listingApi = {
  create: (body) => api.post('/listings', body),
  update: (id, body) => api.patch(`/listings/${id}`, body),
  lifecycle: (id, action) => api.post(`/listings/${id}/${action}`),
  remove: (id) => api.delete(`/listings/${id}`),
  uploadImages: (files) => {
    const form = new FormData();
    files.forEach((file) => form.append('images', file));
    return api.post('/listings/images', form, { timeout: 60000 });
  },
};

export const commerceApi = {
  saveCart: (items) => api.put('/cart', { items }),
  createPayment: (amount) => api.post('/payments/sessions', { amount }),
  confirmPayment: (id, outcome) => api.post(`/payments/${id}/confirm`, { outcome }),
  placeOrder: (body) => api.post('/orders', body),
  updateOrderStatus: (id, body) => api.patch(`/orders/${id}/status`, body),
  createReview: (body) => api.post('/reviews', body),
  updateReview: (id, body) => api.patch(`/reviews/${id}`, body),
};

export const assistanceApi = {
  toggleWishlist: (listingId) => api.post('/wishlist/toggle', { listingId }),
  updateWishlist: (id, body) => api.patch(`/wishlist/${id}`, body),
  createRequest: (body) => api.post('/requests', body),
  submitOffer: (requestId, body) => api.post(`/requests/${requestId}/offers`, body),
  closeRequest: (id) => api.post(`/requests/${id}/close`),
};

export const aiApi = {
  checkCompatibility: (body) => api.post('/compatibility/check', body),
  validateFitment: (body) => api.post('/compatibility/validate', body),
};

export const adminApi = {
  aiHealth: () => api.get('/admin/ai-health'),
  updateUserStatus: (id, body) => api.patch(`/admin/users/${id}/status`, body),
  updateUserRoles: (id, body) => api.patch(`/admin/users/${id}/roles`, body),
  moderateListing: (id, body) => api.post(`/admin/listings/${id}/moderate`, body),
  /** type: vehicle-models | categories | brands | fitments */
  createEntry: (type, body) => api.post(`/admin/${type}`, body),
  updateEntry: (type, id, body) => api.put(`/admin/${type}/${id}`, body),
  deleteEntry: (type, id) => api.delete(`/admin/${type}/${id}`),
  resolveVehicleRequest: (id, approve) => api.post(`/admin/vehicle-requests/${id}/resolve`, { approve }),
};
