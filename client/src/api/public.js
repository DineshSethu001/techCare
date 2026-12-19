import { api } from './client';

export const publicApi = {
  createRequest: (formData, onUploadProgress) =>
    api.post('/requests', formData, { onUploadProgress, timeout: 120000 }).then((r) => r.data),
  track: (requestId, contact) =>
    api.post('/requests/track', { requestId, contact }).then((r) => r.data.request),
  reviews: () => api.get('/reviews').then((r) => r.data.reviews),
  googleReviews: () => api.get('/reviews/google').then((r) => r.data),
  createReview: (body) => api.post('/reviews', body).then((r) => r.data),
  createEnquiry: (body) => api.post('/enquiries', body).then((r) => r.data),
};
