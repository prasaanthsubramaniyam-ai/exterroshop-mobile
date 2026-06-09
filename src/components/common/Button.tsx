import React from 'react';
import {TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle} from 'react-native';
import {Colors, Typography, Spacing, BorderRadius, Shadow} from '../../theme';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  textStyle,
}) => {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      style={[
        styles.base,
        styles[variant],
        styles[`size_${size}`],
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}>
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost' ? Colors.primary : Colors.textInverse}
        />
      ) : (
        <Text style={[styles.text, styles[`text_${variant}`], styles[`textSize_${size}`], textStyle]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.xl,
    flexDirection: 'row',
  },
  fullWidth: {width: '100%'},
  disabled: {opacity: 0.5},

  primary: {backgroundColor: Colors.primary, ...Shadow.sm},
  secondary: {backgroundColor: Colors.backgroundSecondary},
  outline: {backgroundColor: Colors.transparent, borderWidth: 1.5, borderColor: Colors.primary},
  ghost: {backgroundColor: Colors.transparent},
  danger: {backgroundColor: Colors.error},

  size_sm: {paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs + 2, minHeight: 36},
  size_md: {paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, minHeight: 48},
  size_lg: {paddingHorizontal: Spacing.xxl, paddingVertical: Spacing.base, minHeight: 56},

  text: {...Typography.button},
  text_primary: {color: Colors.textInverse},
  text_secondary: {color: Colors.textPrimary},
  text_outline: {color: Colors.primary},
  text_ghost: {color: Colors.primary},
  text_danger: {color: Colors.textInverse},

  textSize_sm: {fontSize: 13},
  textSize_md: {fontSize: 15},
  textSize_lg: {fontSize: 16},
});

export default Button;
