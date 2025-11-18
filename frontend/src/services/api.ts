import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// レスポンスインターセプター
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// 職員API
export const staffApi = {
  getAll: (activeOnly = true) =>
    api.get(`/staff`, { params: { activeOnly } }),
  getById: (id: string) => api.get(`/staff/${id}`),
  create: (data: any) => api.post(`/staff`, data),
  update: (id: string, data: any) => api.put(`/staff/${id}`, data),
  delete: (id: string) => api.delete(`/staff/${id}`),
  getAnalytics: (id: string, dateFrom?: Date, dateTo?: Date) =>
    api.get(`/staff/${id}/analytics`, {
      params: { dateFrom, dateTo },
    }),
};

// 利用者API
export const clientApi = {
  getAll: (activeOnly = true) =>
    api.get(`/clients`, { params: { activeOnly } }),
  getById: (id: string) => api.get(`/clients/${id}`),
  create: (data: any) => api.post(`/clients`, data),
  update: (id: string, data: any) => api.put(`/clients/${id}`, data),
  delete: (id: string) => api.delete(`/clients/${id}`),
  getStatsByCareLevel: () => api.get(`/clients/stats/care-level`),
};

// スケジュールAPI
export const scheduleApi = {
  getAll: (params?: {
    dateFrom?: Date;
    dateTo?: Date;
    staffId?: string;
    clientId?: string;
    status?: string;
  }) => api.get(`/schedules`, { params }),
  getById: (id: string) => api.get(`/schedules/${id}`),
  create: (data: any) => api.post(`/schedules`, data),
  update: (id: string, data: any) => api.put(`/schedules/${id}`, data),
  delete: (id: string) => api.delete(`/schedules/${id}`),
  optimize: (data: any) => api.post(`/schedules/optimize`, data),
  reassign: (data: any) => api.post(`/schedules/reassign`, data),
  getDailySummary: (date: Date) =>
    api.get(`/schedules/summary/daily`, { params: { date } }),
};
