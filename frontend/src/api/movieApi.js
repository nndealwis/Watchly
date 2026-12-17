import { apiClient } from './client.js';

const cleanParams = (params = {}) => {
  const cleaned = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value;
    }
  });
  return cleaned;
};

export const movieApi = {
  getAll: async (params = {}) => {
    const res = await apiClient.get('/movies', { params: cleanParams(params) });
    return res.data;
  },

  getById: async (id) => {
    const res = await apiClient.get(`/movies/${id}`);
    return res.data;
  },

  create: async (payload) => {
    const res = await apiClient.post('/movies', payload);
    return res.data;
  },

  update: async (id, payload) => {
    const res = await apiClient.put(`/movies/${id}`, payload);
    return res.data;
  },

  remove: async (id) => {
    const res = await apiClient.delete(`/movies/${id}`);
    return res.data;
  },

  updateStatus: async (id, status, watchedDate) => {
    const res = await apiClient.patch(`/movies/${id}/status`, { status, watchedDate });
    return res.data;
  },

  updateReview: async (id, { rating, review }) => {
    const res = await apiClient.patch(`/movies/${id}/review`, { rating, review });
    return res.data;
  },

  deleteReview: async (id) => {
    const res = await apiClient.delete(`/movies/${id}/review`);
    return res.data;
  },

  toggleFavorite: async (id, isFavorite) => {
    const body = typeof isFavorite === 'boolean' ? { isFavorite } : {};
    const res = await apiClient.patch(`/movies/${id}/favorite`, body);
    return res.data;
  },

  getWatchlist: async (params = {}) => {
    const res = await apiClient.get('/watchlist', { params: cleanParams(params) });
    return res.data;
  },

  getFavorites: async (params = {}) => {
    const res = await apiClient.get('/favorites', { params: cleanParams(params) });
    return res.data;
  },

  getHistory: async (params = {}) => {
    const res = await apiClient.get('/history', { params: cleanParams(params) });
    return res.data;
  },
};
