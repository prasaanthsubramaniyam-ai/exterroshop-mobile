import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {Favorite} from '../../types';
import {favoritesService} from '../../services/favorites.service';
import {updateProductFavorite} from './productSlice';

interface FavoritesState {
  favorites: Favorite[];
  favoriteIds: number[];
  isLoading: boolean;
  error: string | null;
}

const initialState: FavoritesState = {
  favorites: [],
  favoriteIds: [],
  isLoading: false,
  error: null,
};

export const fetchFavoritesThunk = createAsyncThunk(
  'favorites/fetchAll',
  async () => favoritesService.getFavorites(),
);

export const toggleFavoriteThunk = createAsyncThunk(
  'favorites/toggle',
  async (productId: number, {dispatch, getState}) => {
    const state = getState() as {favorites: FavoritesState};
    const isFavorite = state.favorites.favoriteIds.includes(productId);

    if (isFavorite) {
      await favoritesService.removeFavorite(productId);
      dispatch(updateProductFavorite({id: productId, isFavorite: false}));
      return {productId, action: 'removed'};
    } else {
      await favoritesService.addFavorite(productId);
      dispatch(updateProductFavorite({id: productId, isFavorite: true}));
      return {productId, action: 'added'};
    }
  },
);

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchFavoritesThunk.pending, state => {
        state.isLoading = true;
      })
      .addCase(fetchFavoritesThunk.fulfilled, (state, action: PayloadAction<Favorite[]>) => {
        state.isLoading = false;
        state.favorites = action.payload;
        state.favoriteIds = action.payload.map(f => f.productId);
      })
      .addCase(toggleFavoriteThunk.fulfilled, (state, action) => {
        const {productId, action: favAction} = action.payload;
        if (favAction === 'removed') {
          state.favorites = state.favorites.filter(f => f.productId !== productId);
          state.favoriteIds = state.favoriteIds.filter(id => id !== productId);
        } else {
          state.favoriteIds.push(productId);
        }
      });
  },
});

export default favoritesSlice.reducer;
