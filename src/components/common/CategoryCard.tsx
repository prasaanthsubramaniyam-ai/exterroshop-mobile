import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Image} from 'react-native';
import {Colors, Spacing, BorderRadius, Shadow, Typography} from '../../theme';

interface CategoryCardProps {
  label: string;
  image: number;
  onPress: () => void;
  isSelected?: boolean;
}

const CategoryCard: React.FC<CategoryCardProps> = ({label, image, onPress, isSelected = false}) => (
  <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
    <View style={[styles.imageWrapper, isSelected && styles.imageSelected]}>
      <Image source={image} style={styles.image} resizeMode="cover" />
    </View>
    <Text style={[styles.label, isSelected && styles.labelSelected]} numberOfLines={1}>
      {label}
    </Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    width: 76,
    marginRight: Spacing.md,
  },
  imageWrapper: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.xs,
    backgroundColor: Colors.skeleton,
    ...Shadow.sm,
  },
  imageSelected: {
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  label: {
    ...Typography.caption,
    color: Colors.textSecondary,
    textAlign: 'center',
    fontSize: 11,
  },
  labelSelected: {
    color: Colors.primary,
    fontFamily: 'DMSans-Medium',
  },
});

export default CategoryCard;
