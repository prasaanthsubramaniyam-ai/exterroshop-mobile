import React from 'react';
import {View, Text, Image, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {Product} from '../../types';
import {Colors, Typography, Spacing, BorderRadius, Shadow} from '../../theme';
import {formatPrice, formatTimeAgo, truncateText} from '../../utils/formatters';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  onFavoritePress: () => void;
  isFavorite?: boolean;
  horizontal?: boolean;
  cardWidth?: number;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  onFavoritePress,
  isFavorite = false,
  horizontal = false,
  cardWidth,
}) => {
  const primaryImage = product.images.find(img => img.isPrimary) ?? product.images[0];

  if (horizontal) {
    return (
      <TouchableOpacity style={styles.horizontal} onPress={onPress} activeOpacity={0.9}>
        <Image
          source={primaryImage ? {uri: primaryImage.thumbnailUrl} : {uri: 'https://placehold.co/300x300/EAEAEA/7A7A7A?text=No+Image'}}
          style={styles.horizontalImage}
          resizeMode="cover"
        />
        <View style={styles.horizontalContent}>
          <Text style={styles.title} numberOfLines={2}>{truncateText(product.title, 45)}</Text>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          <View style={styles.meta}>
            <Icon name="map-marker-outline" size={12} color={Colors.textSecondary} />
            <Text style={styles.metaText}>{product.location}</Text>
            <Text style={styles.dot}>·</Text>
            <Text style={styles.metaText}>{formatTimeAgo(product.createdAt)}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.favBtn} onPress={onFavoritePress} hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          <Icon
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={20}
            color={isFavorite ? Colors.favoriteActive : Colors.favoriteInactive}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={[styles.card, cardWidth ? {width: cardWidth} : undefined]} onPress={onPress} activeOpacity={0.9}>
      <View style={styles.imageContainer}>
        <Image
          source={primaryImage ? {uri: primaryImage.thumbnailUrl} : {uri: 'https://placehold.co/300x300/EAEAEA/7A7A7A?text=No+Image'}}
          style={styles.cardImage}
          resizeMode="cover"
        />
        <TouchableOpacity
          style={styles.favOverlay}
          onPress={onFavoritePress}
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          <Icon
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={22}
            color={isFavorite ? Colors.favoriteActive : Colors.textInverse}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.title} numberOfLines={2}>{truncateText(product.title, 40)}</Text>
        <Text style={styles.price}>{formatPrice(product.price)}</Text>
        <View style={styles.meta}>
          <Icon name="map-marker-outline" size={11} color={Colors.textSecondary} />
          <Text style={styles.metaText}>{product.location}</Text>
          <Text style={styles.dot}>·</Text>
          <Text style={styles.metaText}>{formatTimeAgo(product.createdAt)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadow.card,
    width: 172,
    marginRight: Spacing.md,
  },
  imageContainer: {position: 'relative'},
  cardImage: {width: '100%', height: 140, backgroundColor: Colors.skeleton},
  favOverlay: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {padding: Spacing.md},
  title: {...Typography.label, fontSize: 13, marginBottom: 4},
  price: {...Typography.price, fontSize: 15},
  meta: {flexDirection: 'row', alignItems: 'center', marginTop: 4, flexWrap: 'wrap'},
  metaText: {...Typography.caption, color: Colors.textSecondary, fontSize: 11},
  dot: {color: Colors.textTertiary, marginHorizontal: 3, fontSize: 11},

  horizontal: {
    flexDirection: 'row',
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadow.sm,
    marginBottom: Spacing.md,
    padding: Spacing.sm,
    alignItems: 'center',
  },
  horizontalImage: {
    width: 90,
    height: 80,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.skeleton,
  },
  horizontalContent: {flex: 1, paddingHorizontal: Spacing.md},
  favBtn: {padding: Spacing.sm},
});

export default ProductCard;
