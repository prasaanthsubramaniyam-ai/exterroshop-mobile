import apiClient from './client';

export type RequestStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED';

export interface CallRequest {
  id: number;
  requesterId: number;
  requesterName: string;
  requesterPhone?: string;
  ownerId: number;
  ownerName: string;
  ownerPhone?: string;
  productId: number;
  productTitle: string;
  status: RequestStatus;
  createdAt: string;
}

const unwrap = <T>(r: {data: {data: T}}): T => r.data.data;

export const requestsApi = {
  create: (productId: number) =>
    apiClient
      .post<{data: CallRequest}>(`/requests/${productId}`)
      .then(unwrap),

  getMyRequests: () =>
    apiClient
      .get<{data: CallRequest[]}>('/requests')
      .then(unwrap)
      .catch(() => [] as CallRequest[]),

  updateStatus: (id: number, status: RequestStatus) =>
    apiClient
      .patch<{data: CallRequest}>(`/requests/${id}`, {status})
      .then(unwrap),
};
