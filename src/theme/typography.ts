import {StyleSheet} from 'react-native';
import {Colors} from './colors';

export const FontFamily = {
  regular: 'DMSans-Regular',
  medium: 'DMSans-Medium',
  semiBold: 'DMSans-SemiBold',
  bold: 'DMSans-Bold',
};

export const FontSize = {
  xs: 10,
  sm: 12,
  base: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 28,
  display: 32,
};

export const Typography = StyleSheet.create({
  displayBold: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.display,
    color: Colors.textPrimary,
    lineHeight: 40,
  },
  h1: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xxxl,
    color: Colors.textPrimary,
    lineHeight: 36,
  },
  h2: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xxl,
    color: Colors.textPrimary,
    lineHeight: 32,
  },
  h3: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.textPrimary,
    lineHeight: 28,
  },
  h4: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    lineHeight: 24,
  },
  h5: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  bodyLarge: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    lineHeight: 24,
  },
  body: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  bodySmall: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  caption: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  button: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.textInverse,
    lineHeight: 20,
  },
  buttonSmall: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.textInverse,
    lineHeight: 18,
  },
  price: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.primary,
    lineHeight: 24,
  },
  priceLarge: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xxl,
    color: Colors.primary,
    lineHeight: 32,
  },
  link: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.primary,
    lineHeight: 20,
  },
});
