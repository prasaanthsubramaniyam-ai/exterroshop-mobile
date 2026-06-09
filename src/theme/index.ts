import {MD3LightTheme} from 'react-native-paper';
import {Colors} from './colors';
import {FontFamily} from './typography';

export {Colors} from './colors';
export {Typography, FontFamily, FontSize} from './typography';
export {Spacing, BorderRadius, Shadow} from './spacing';

export const paperTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: Colors.primary,
    background: Colors.background,
    surface: Colors.cardBackground,
    onPrimary: Colors.textInverse,
  },
  fonts: {
    ...MD3LightTheme.fonts,
    regular: {fontFamily: FontFamily.regular, fontWeight: '400' as const},
    medium: {fontFamily: FontFamily.medium, fontWeight: '500' as const},
    bold: {fontFamily: FontFamily.bold, fontWeight: '700' as const},
  },
};
