import apiClient from '../api/client';
import {ENDPOINTS} from '../api/endpoints';
import {ApiResponse, DirectoryEmployee} from '../types';

interface DirectoryParams {
  search?: string;
  department?: string;
  location?: string;
  page?: number;
  size?: number;
}

interface DirectoryPage {
  employees: DirectoryEmployee[];
  totalElements: number;
  totalPages: number;
  page: number;
}

export const directoryService = {
  async getAll(params: DirectoryParams = {}): Promise<DirectoryPage> {
    const res = await apiClient.get<ApiResponse<DirectoryEmployee[]>>(
      ENDPOINTS.DIRECTORY.LIST,
      {params: {...params, size: params.size ?? 50}},
    );
    const employees = res.data.data ?? [];
    return {
      employees,
      totalElements: employees.length,
      totalPages: 1,
      page: 0,
    };
  },

  async getById(id: number): Promise<DirectoryEmployee> {
    const res = await apiClient.get<ApiResponse<DirectoryEmployee>>(
      ENDPOINTS.DIRECTORY.DETAIL(id),
    );
    return res.data.data;
  },
};
