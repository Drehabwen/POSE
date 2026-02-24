import axios, { AxiosInstance } from 'axios';
import { API_BASE_URL, API_TIMEOUT } from '../constants/config';

let apiClient: AxiosInstance | null = null;

export function getApiClient(): AxiosInstance {
  if (!apiClient) {
    apiClient = axios.create({
      baseURL: API_BASE_URL,
      timeout: API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    apiClient.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('API Error:', error.message);
        return Promise.reject(error);
      }
    );
  }
  return apiClient;
}

export const api = {
  get: async <T>(url: string, params?: object) => {
    const client = getApiClient();
    const response = await client.get<T>(url, { params });
    return response.data;
  },

  post: async <T>(url: string, data?: object) => {
    const client = getApiClient();
    const response = await client.post<T>(url, data);
    return response.data;
  },

  put: async <T>(url: string, data?: object) => {
    const client = getApiClient();
    const response = await client.put<T>(url, data);
    return response.data;
  },

  delete: async <T>(url: string) => {
    const client = getApiClient();
    const response = await client.delete<T>(url);
    return response.data;
  },
};
