import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {Product, PurchasedProduct, ProductFilters, PaginatedResponse} from '../../types';
import {productService} from '../../services/product.service';
import {MOCK_PRODUCTS} from '../../mock/data';

interface ProductState {
  products: Product[];
  featuredProducts: Product[];
  myProducts: Product[];
  purchasedProducts: PurchasedProduct[];
  selectedProduct: Product | null;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  pagination: {
    page: number;
    totalPages: number;
    total: number;
  };
  filters: ProductFilters;
}

// Browse + featured keep mock seeds so Home looks populated before API responds.
// My Listings and Purchases MUST start empty — mock products don't belong to the user.
const initialState: ProductState = {
  products: MOCK_PRODUCTS,
  featuredProducts: MOCK_PRODUCTS.slice(0, 4),
  myProducts: [],
  purchasedProducts: [],
  selectedProduct: null,
  isLoading: false,
  isLoadingMore: false,
  error: null,
  pagination: {page: 1, totalPages: 1, total: MOCK_PRODUCTS.length},
  filters: {},
};

export const fetchProductsThunk = createAsyncThunk(
  'products/fetchProducts',
  async (filters: ProductFilters | undefined, {rejectWithValue}) => {
    try {
      return await productService.getProducts(filters);
    } catch (error: unknown) {
      const err = error as {response?: {data?: {message?: string}}};
      return rejectWithValue(err.response?.data?.message ?? 'Failed to fetch products');
    }
  },
);

export const fetchProductByIdThunk = createAsyncThunk(
  'products/fetchById',
  async (id: number, {rejectWithValue}) => {
    try {
      return await productService.getProductById(id);
    } catch (error: unknown) {
      const err = error as {response?: {data?: {message?: string}}};
      return rejectWithValue(err.response?.data?.message ?? 'Failed to fetch product');
    }
  },
);

export const fetchFeaturedThunk = createAsyncThunk(
  'products/fetchFeatured',
  async () => productService.getFeaturedProducts(),
);

export const fetchMyProductsThunk = createAsyncThunk(
  'products/fetchMine',
  async () => productService.getMyProducts(),
);

export const fetchPurchasedProductsThunk = createAsyncThunk(
  'products/fetchPurchased',
  async () => productService.getPurchasedProducts(),
);

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setFilters(state, action: PayloadAction<ProductFilters>) {
      state.filters = action.payload;
    },
    clearSelectedProduct(state) {
      state.selectedProduct = null;
    },
    updateProductFavorite(state, action: PayloadAction<{id: number; isFavorite: boolean}>) {
      const {id, isFavorite} = action.payload;
      const product = state.products.find(p => p.id === id);
      if (product) {
        product.isFavorite = isFavorite;
        product.favoriteCount += isFavorite ? 1 : -1;
      }
      if (state.selectedProduct?.id === id) {
        state.selectedProduct.isFavorite = isFavorite;
        state.selectedProduct.favoriteCount += isFavorite ? 1 : -1;
      }
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchProductsThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProductsThunk.fulfilled, (state, action: PayloadAction<PaginatedResponse<Product>>) => {
        state.isLoading = false;
        state.products = action.payload.data;
        state.pagination = {
          page: action.payload.page,
          totalPages: action.payload.totalPages,
          total: action.payload.total,
        };
      })
      .addCase(fetchProductsThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchProductByIdThunk.fulfilled, (state, action) => {
        state.selectedProduct = action.payload;
      })
      .addCase(fetchFeaturedThunk.fulfilled, (state, action) => {
        state.featuredProducts = action.payload;
      })
      .addCase(fetchMyProductsThunk.fulfilled, (state, action) => {
        state.myProducts = action.payload;
      })
      .addCase(fetchPurchasedProductsThunk.fulfilled, (state, action) => {
        state.purchasedProducts = action.payload;
      });
  },
});

export const {setFilters, clearSelectedProduct, updateProductFavorite} = productSlice.actions;
export default productSlice.reducer;
