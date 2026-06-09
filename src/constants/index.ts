import {ProductCategory, OfficeLocation, ProductCondition, FuelType} from '../types';

export const APP_NAME = 'ExterroShop';
export const COMPANY_EMAIL_DOMAIN = '@gmail.com';

export const OFFICE_LOCATIONS: OfficeLocation[] = [
  'Chennai',
  'Coimbatore',
  'Bangalore',
];

export const PRODUCT_CATEGORIES: {label: string; value: ProductCategory; icon: string; image: number}[] = [
  {label: 'Cars', value: 'Cars', icon: 'car', image: require('../assets/images/categories/cars.png')},
  {label: 'Bikes', value: 'Bikes', icon: 'motorbike', image: require('../assets/images/categories/bikes.png')},
  {label: 'Mobiles', value: 'Mobiles', icon: 'cellphone', image: require('../assets/images/categories/mobiles.png')},
  {label: 'Laptops', value: 'Laptops', icon: 'laptop', image: require('../assets/images/categories/laptops.png')},
  {label: 'Furniture', value: 'Furniture', icon: 'sofa', image: require('../assets/images/categories/furniture.png')},
  {label: 'Properties', value: 'Properties', icon: 'home-city', image: require('../assets/images/categories/properties.png')},
  {label: 'Electronics', value: 'Electronics', icon: 'television-play', image: require('../assets/images/categories/electronics.png')},
  {label: 'Sports', value: 'Sports', icon: 'basketball', image: require('../assets/images/categories/sports.png')},
];

export const PRODUCT_CONDITIONS: ProductCondition[] = [
  'New',
  'Like New',
  'Good',
  'Fair',
  'Poor',
];

export const FUEL_TYPES: FuelType[] = [
  'Petrol',
  'Diesel',
  'Electric',
  'Hybrid',
  'CNG',
  'N/A',
];

export const MAX_IMAGES = 10;
export const MAX_IMAGE_SIZE_MB = 5;
export const IMAGE_COMPRESSION_QUALITY = 0.8;

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user',
  RECENT_SEARCHES: 'recent_searches',
};

export const PAGINATION = {
  DEFAULT_PAGE: 0,
  DEFAULT_SIZE: 20,
};

export const ADD_PRODUCT_STEPS = [
  'Product Details',
  'Upload Images',
  'Location',
  'Review',
];
