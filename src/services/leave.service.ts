import apiClient from '../api/client';
import {ENDPOINTS} from '../api/endpoints';
import {ApiResponse, ApplyLeavePayload, LeaveBalance, LeaveRequest} from '../types';

export const leaveService = {
  async getBalances(): Promise<LeaveBalance[]> {
    const res = await apiClient.get<ApiResponse<LeaveBalance[]>>(
      ENDPOINTS.LEAVE.BALANCES,
    );
    return res.data.data;
  },

  async getRequests(): Promise<LeaveRequest[]> {
    const res = await apiClient.get<ApiResponse<LeaveRequest[]>>(
      ENDPOINTS.LEAVE.REQUESTS,
    );
    return res.data.data;
  },

  async apply(payload: ApplyLeavePayload): Promise<LeaveRequest> {
    const res = await apiClient.post<ApiResponse<LeaveRequest>>(
      ENDPOINTS.LEAVE.APPLY,
      payload,
    );
    return res.data.data;
  },

  async cancel(id: number): Promise<LeaveRequest> {
    const res = await apiClient.patch<ApiResponse<LeaveRequest>>(
      ENDPOINTS.LEAVE.CANCEL(id),
    );
    return res.data.data;
  },
};
