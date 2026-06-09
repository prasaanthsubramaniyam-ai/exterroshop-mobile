import {useDispatch, useSelector} from 'react-redux';
import {RootState, AppDispatch} from '../redux/store';
import {
  fetchProductsThunk,
  fetchProductByIdThunk,
  fetchFeaturedThunk,
  fetchMyProductsThunk,
  fetchPurchasedProductsThunk,
} from '../redux/slices/productSlice';
import {toggleFavoriteThunk} from '../redux/slices/favoritesSlice';
import {ProductFilters} from '../types';

export const useProducts = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {products, featuredProducts, myProducts, purchasedProducts, isLoading, error, pagination, filters} =
    useSelector((state: RootState) => state.products);
  const {favoriteIds} = useSelector((state: RootState) => state.favorites);

  const fetchProducts = (productFilters?: ProductFilters) =>
    dispatch(fetchProductsThunk(productFilters));

  const fetchProductById = (id: number) => dispatch(fetchProductByIdThunk(id));

  const fetchFeatured = () => dispatch(fetchFeaturedThunk());

  const fetchMyProducts = () => dispatch(fetchMyProductsThunk());

  const fetchPurchasedProducts = () => dispatch(fetchPurchasedProductsThunk());

  const toggleFavorite = (productId: number) => dispatch(toggleFavoriteThunk(productId));

  const isFavorite = (productId: number) => favoriteIds.includes(productId);

  return {
    products,
    featuredProducts,
    myProducts,
    purchasedProducts,
    isLoading,
    error,
    pagination,
    filters,
    fetchProducts,
    fetchProductById,
    fetchFeatured,
    fetchMyProducts,
    fetchPurchasedProducts,
    toggleFavorite,
    isFavorite,
  };
};
