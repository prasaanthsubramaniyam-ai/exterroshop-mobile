import apiClient from '../api/client';
import {ENDPOINTS} from '../api/endpoints';
import {
  Product,
  PurchasedProduct,
  CreateProductPayload,
  PaginatedResponse,
  ProductFilters,
  ApiResponse,
} from '../types';

export const productService = {
  async getProducts(filters?: ProductFilters): Promise<PaginatedResponse<Product>> {
    const response = await apiClient.get<PaginatedResponse<Product>>(ENDPOINTS.PRODUCTS.LIST, {
      params: filters,
    });
    return response.data;
  },

  async getProductById(id: number): Promise<Product> {
    const response = await apiClient.get<ApiResponse<Product>>(ENDPOINTS.PRODUCTS.DETAILS(id));
    return response.data.data;
  },

  async createProduct(payload: CreateProductPayload): Promise<Product> {
    const response = await apiClient.post<ApiResponse<Product>>(
      ENDPOINTS.PRODUCTS.CREATE,
      payload,
    );
    return response.data.data;
  },

  async updateProduct(id: number, payload: Partial<CreateProductPayload>): Promise<Product> {
    const response = await apiClient.put<ApiResponse<Product>>(
      ENDPOINTS.PRODUCTS.UPDATE(id),
      payload,
    );
    return response.data.data;
  },

  async deleteProduct(id: number): Promise<void> {
    await apiClient.delete(ENDPOINTS.PRODUCTS.DELETE(id));
  },

  async getMyProducts(): Promise<Product[]> {
    const response = await apiClient.get<ApiResponse<Product[]>>(ENDPOINTS.PRODUCTS.MY_PRODUCTS);
    return response.data.data;
  },

  async getPurchasedProducts(): Promise<PurchasedProduct[]> {
    const response = await apiClient.get<ApiResponse<PurchasedProduct[]>>(ENDPOINTS.PRODUCTS.PURCHASED);
    return response.data.data;
  },

  async searchProducts(query: string, filters?: ProductFilters): Promise<PaginatedResponse<Product>> {
    const response = await apiClient.get<PaginatedResponse<Product>>(ENDPOINTS.PRODUCTS.SEARCH, {
      params: {search: query, ...filters},
    });
    return response.data;
  },

  async getFeaturedProducts(): Promise<Product[]> {
    const response = await apiClient.get<ApiResponse<Product[]>>(ENDPOINTS.PRODUCTS.FEATURED);
    return response.data.data;
  },

  async getProductsByCategory(category: string, page = 0, size = 20): Promise<PaginatedResponse<Product>> {
    const response = await apiClient.get<PaginatedResponse<Product>>(
      ENDPOINTS.PRODUCTS.BY_CATEGORY(category),
      {params: {page, size}},
    );
    return response.data;
  },
};
