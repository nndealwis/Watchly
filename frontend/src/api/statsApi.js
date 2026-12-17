import { apiClient } from './client.js';

export const statsApi = {
  getDashboard: async () => {
    const res = await apiClient.get('/stats/dashboard');
    return res.data;
  },

  getViewing: async () => {
    const res = await apiClient.get('/stats/viewing');
    return res.data;
  },
};
