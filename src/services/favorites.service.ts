import apiClient from '../api/client';
import {ENDPOINTS} from '../api/endpoints';
import {Favorite, ApiResponse} from '../types';

export const favoritesService = {
  async getFavorites(): Promise<Favorite[]> {
    const response = await apiClient.get<ApiResponse<Favorite[]>>(ENDPOINTS.FAVORITES.LIST);
    return response.data.data;
  },

  async addFavorite(productId: number): Promise<Favorite> {
    const response = await apiClient.post<ApiResponse<Favorite>>(
      ENDPOINTS.FAVORITES.ADD(productId),
    );
    return response.data.data;
  },

  async removeFavorite(productId: number): Promise<void> {
    await apiClient.delete(ENDPOINTS.FAVORITES.REMOVE(productId));
  },
};
