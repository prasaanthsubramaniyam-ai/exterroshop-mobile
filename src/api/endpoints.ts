export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
  },
  USERS: {
    PROFILE: '/users/profile',
    UPDATE_PROFILE: '/users/profile',
    UPLOAD_AVATAR: '/users/avatar',
  },
  PRODUCTS: {
    LIST: '/products',
    DETAILS: (id: number) => `/products/${id}`,
    CREATE: '/products',
    UPDATE: (id: number) => `/products/${id}`,
    DELETE: (id: number) => `/products/${id}`,
    MY_PRODUCTS: '/products/mine',
    PURCHASED:   '/products/purchased',
    SEARCH: '/products/search',
    FEATURED: '/products/featured',
    BY_CATEGORY: (category: string) => `/products/category/${category}`,
  },
  IMAGES: {
    UPLOAD: '/images/upload',
    DELETE: (id: number) => `/images/${id}`,
  },
  FAVORITES: {
    LIST: '/favorites',
    ADD: (productId: number) => `/favorites/${productId}`,
    REMOVE: (productId: number) => `/favorites/${productId}`,
  },
  REQUESTS: {
    LIST: '/requests',
    CREATE: (productId: number) => `/requests/${productId}`,
    UPDATE: (id: number) => `/requests/${id}`,
  },
  ATTENDANCE: {
    CHECK_IN:   '/attendance/checkin',
    CHECK_OUT:  '/attendance/checkout',
    TODAY:      '/attendance/today',
    HISTORY:    '/attendance/history',
    SUMMARY:    '/attendance/summary',
  },
  LEAVE: {
    BALANCES:   '/leave/balances',
    REQUESTS:   '/leave/requests',
    APPLY:      '/leave/apply',
    CANCEL:     (id: number) => `/leave/requests/${id}/cancel`,
  },
  DIRECTORY: {
    LIST:       '/directory',
    DETAIL:     (id: number) => `/directory/${id}`,
  },
};
