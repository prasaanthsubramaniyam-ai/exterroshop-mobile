import apiClient from '../api/client';
import {ENDPOINTS} from '../api/endpoints';
import {ProductImage, ApiResponse} from '../types';

export interface UploadImagePayload {
  uri: string;
  type: string;
  fileName: string;
}

export const imageService = {
  async uploadImage(payload: UploadImagePayload, productId: number): Promise<ProductImage> {
    const formData = new FormData();
    formData.append('file', {
      uri: payload.uri,
      type: payload.type,
      name: payload.fileName,
    } as unknown as Blob);
    formData.append('productId', productId.toString());

    const response = await apiClient.post<ApiResponse<ProductImage>>(
      ENDPOINTS.IMAGES.UPLOAD,
      formData,
      {headers: {'Content-Type': 'multipart/form-data'}},
    );
    return response.data.data;
  },

  async deleteImage(id: number): Promise<void> {
    await apiClient.delete(ENDPOINTS.IMAGES.DELETE(id));
  },
};
