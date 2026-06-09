import {formatDistanceToNow, parseISO} from 'date-fns';

export const formatPrice = (price: number): string => {
  if (price >= 100000) {
    return `₹${(price / 100000).toFixed(1)}L`;
  }
  if (price >= 1000) {
    return `₹${(price / 1000).toFixed(1)}K`;
  }
  return `₹${price.toLocaleString('en-IN')}`;
};

export const formatPriceFull = (price: number): string => {
  return `₹${price.toLocaleString('en-IN')}`;
};

export const formatTimeAgo = (dateString: string): string => {
  try {
    return formatDistanceToNow(parseISO(dateString), {addSuffix: true});
  } catch {
    return 'Recently';
  }
};

export const formatKmDriven = (km: number): string => {
  if (km >= 1000) {
    return `${(km / 1000).toFixed(0)}K km`;
  }
  return `${km} km`;
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
};
