import { api } from './api';
import type { AnalyzeRequest, AnalyzeResponse } from '../types';

export const poseService = {
  analyze: async (request: AnalyzeRequest): Promise<AnalyzeResponse> => {
    return api.post<AnalyzeResponse>('/api/v1/analyze', request);
  },
};
