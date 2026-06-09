import {useDispatch, useSelector} from 'react-redux';
import {RootState, AppDispatch} from '../redux/store';
import {loginThunk, logoutThunk, clearError} from '../redux/slices/authSlice';
import {LoginPayload} from '../types';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {user, isAuthenticated, isLoading, error} = useSelector(
    (state: RootState) => state.auth,
  );

  const login = (payload: LoginPayload) => dispatch(loginThunk(payload));
  const logout = () => dispatch(logoutThunk());
  const dismissError = () => dispatch(clearError());

  return {user, isAuthenticated, isLoading, error, login, logout, dismissError};
};
