import { api } from './api';
import type { HistoryResponse } from '../types';

export const historyService = {
  getHistory: async (page = 1, limit = 10): Promise<HistoryResponse> => {
    return api.get<HistoryResponse>('/api/v1/history', { page, limit });
  },

  getHistoryDetail: async (id: string) => {
    return api.get(`/api/v1/history/${id}`);
  },

  deleteHistory: async (id: string) => {
    return api.delete(`/api/v1/history/${id}`);
  },
};
