import apiClient from '../api/client';
import {ENDPOINTS} from '../api/endpoints';
import {ApiResponse, AttendanceRecord, AttendanceSummary, WorkMode} from '../types';

export const attendanceService = {
  async checkIn(workMode: WorkMode = 'OFFICE'): Promise<AttendanceRecord> {
    const res = await apiClient.post<ApiResponse<AttendanceRecord>>(
      ENDPOINTS.ATTENDANCE.CHECK_IN,
      {workMode},
    );
    return res.data.data;
  },

  async checkOut(): Promise<AttendanceRecord> {
    const res = await apiClient.post<ApiResponse<AttendanceRecord>>(
      ENDPOINTS.ATTENDANCE.CHECK_OUT,
    );
    return res.data.data;
  },

  async getToday(): Promise<AttendanceRecord | null> {
    const res = await apiClient.get<ApiResponse<AttendanceRecord | null>>(
      ENDPOINTS.ATTENDANCE.TODAY,
    );
    return res.data.data;
  },

  async getHistory(year?: number, month?: number): Promise<AttendanceRecord[]> {
    const params: Record<string, number> = {};
    if (year)  params.year  = year;
    if (month) params.month = month;
    const res = await apiClient.get<ApiResponse<AttendanceRecord[]>>(
      ENDPOINTS.ATTENDANCE.HISTORY,
      {params},
    );
    return res.data.data;
  },

  async getSummary(year?: number, month?: number): Promise<AttendanceSummary> {
    const params: Record<string, number> = {};
    if (year)  params.year  = year;
    if (month) params.month = month;
    const res = await apiClient.get<ApiResponse<AttendanceSummary>>(
      ENDPOINTS.ATTENDANCE.SUMMARY,
      {params},
    );
    return res.data.data;
  },
};
