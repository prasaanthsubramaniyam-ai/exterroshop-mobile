import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {User, LoginPayload} from '../../types';
import {authService} from '../../services/auth.service';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

export const loginThunk = createAsyncThunk('auth/login', async (payload: LoginPayload, {rejectWithValue}) => {
  try {
    const response = await authService.login(payload);
    return response.user;
  } catch (error: unknown) {
    const err = error as {response?: {data?: {message?: string}}};
    return rejectWithValue(err.response?.data?.message ?? 'Login failed');
  }
});

export const logoutThunk = createAsyncThunk('auth/logout', async () => {
  await authService.logout();
});

export const fetchProfileThunk = createAsyncThunk('auth/fetchProfile', async (_, {rejectWithValue}) => {
  try {
    return await authService.getProfile();
  } catch (error: unknown) {
    const err = error as {response?: {data?: {message?: string}}};
    return rejectWithValue(err.response?.data?.message ?? 'Failed to fetch profile');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<User>) {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    clearAuth(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(loginThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(logoutThunk.fulfilled, state => {
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(fetchProfileThunk.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
      });
  },
});

export const {setUser, clearAuth, clearError} = authSlice.actions;
export default authSlice.reducer;
