import apiClient from '../api/client';
import {ENDPOINTS} from '../api/endpoints';
import {AuthResponse, LoginPayload, ApiResponse, User} from '../types';
import {saveTokens, clearTokens, saveUser, clearUser} from '../utils/storage';

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>(
      ENDPOINTS.AUTH.LOGIN,
      payload,
    );
    const authData = response.data.data;
    await saveTokens(authData.token, authData.refreshToken);
    await saveUser(authData.user);
    return authData;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post(ENDPOINTS.AUTH.LOGOUT);
    } finally {
      await clearTokens();
      await clearUser();
    }
  },

  async getProfile(): Promise<User> {
    const response = await apiClient.get<ApiResponse<User>>(ENDPOINTS.AUTH.ME);
    return response.data.data;
  },

  async uploadAvatar(formData: FormData): Promise<string> {
    const response = await apiClient.post<ApiResponse<{avatarUrl: string}>>(
      ENDPOINTS.USERS.UPLOAD_AVATAR,
      formData,
      {headers: {'Content-Type': 'multipart/form-data'}},
    );
    return response.data.data.avatarUrl;
  },
};
