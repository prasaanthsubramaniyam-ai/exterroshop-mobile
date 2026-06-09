import * as Keychain from 'react-native-keychain';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {STORAGE_KEYS} from '../constants';

const KEYCHAIN_SERVICE = 'ExterroShop';

export const saveAuthToken = async (token: string): Promise<void> => {
  const existing = await getRefreshToken();
  await Keychain.setGenericPassword(token, existing ?? '', {service: KEYCHAIN_SERVICE});
};

export const saveRefreshToken = async (refreshToken: string): Promise<void> => {
  const existing = await getAuthToken();
  await Keychain.setGenericPassword(existing ?? '', refreshToken, {service: KEYCHAIN_SERVICE});
};

export const saveTokens = async (token: string, refreshToken: string): Promise<void> => {
  await Keychain.setGenericPassword(token, refreshToken, {service: KEYCHAIN_SERVICE});
};

export const getAuthToken = async (): Promise<string | null> => {
  const credentials = await Keychain.getGenericPassword({service: KEYCHAIN_SERVICE});
  return credentials ? credentials.username : null;
};

export const getRefreshToken = async (): Promise<string | null> => {
  const credentials = await Keychain.getGenericPassword({service: KEYCHAIN_SERVICE});
  return credentials ? credentials.password : null;
};

export const clearTokens = async (): Promise<void> => {
  await Keychain.resetGenericPassword({service: KEYCHAIN_SERVICE});
};

export const saveUser = async (user: object): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
};

export const getUser = async <T>(): Promise<T | null> => {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.USER);
  return data ? (JSON.parse(data) as T) : null;
};

export const clearUser = async (): Promise<void> => {
  await AsyncStorage.removeItem(STORAGE_KEYS.USER);
};

export const saveRecentSearches = async (searches: string[]): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEYS.RECENT_SEARCHES, JSON.stringify(searches));
};

export const getRecentSearches = async (): Promise<string[]> => {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.RECENT_SEARCHES);
  return data ? (JSON.parse(data) as string[]) : [];
};
