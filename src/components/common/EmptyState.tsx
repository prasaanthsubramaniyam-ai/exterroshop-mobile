import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {Colors, Spacing, Typography} from '../../theme';
import Button from './Button';

interface EmptyStateProps {
  icon?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({icon = 'package-variant-closed', title, subtitle, actionLabel, onAction}) => (
  <View style={styles.container}>
    <Icon name={icon} size={72} color={Colors.border} />
    <Text style={styles.title}>{title}</Text>
    {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    {actionLabel && onAction && (
      <Button title={actionLabel} onPress={onAction} style={styles.btn} />
    )}
  </View>
);

const styles = StyleSheet.create({
  container: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xxxl},
  title: {...Typography.h4, textAlign: 'center', marginTop: Spacing.base},
  subtitle: {...Typography.body, color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.sm},
  btn: {marginTop: Spacing.xl},
});

export default EmptyState;
