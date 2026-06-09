import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  FlatList,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useDispatch, useSelector} from 'react-redux';
import {AppDispatch, RootState} from '../../redux/store';
import {fetchProductByIdThunk} from '../../redux/slices/productSlice';
import {toggleFavoriteThunk} from '../../redux/slices/favoritesSlice';
import {requestsApi} from '../../api/requests';
import {productService} from '../../services/product.service';
import {HomeStackParamList} from '../../navigation/types';
import {Colors, Spacing, Typography, BorderRadius, Shadow} from '../../theme';
import {formatPriceFull, formatTimeAgo, formatKmDriven} from '../../utils/formatters';
import Avatar from '../../components/common/Avatar';
import Button from '../../components/common/Button';

const {width: SCREEN_WIDTH} = Dimensions.get('window');
type RoutePropType = RouteProp<HomeStackParamList, 'ProductDetails'>;
type NavProp = NativeStackNavigationProp<HomeStackParamList, 'ProductDetails'>;

const ProductDetailsScreen = () => {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RoutePropType>();
  const {productId} = route.params;
  const dispatch = useDispatch<AppDispatch>();
  const {user} = useSelector((state: RootState) => state.auth);
  const {selectedProduct} = useSelector((state: RootState) => state.products);
  const {favoriteIds} = useSelector((state: RootState) => state.favorites);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [requestSent, setRequestSent] = useState(false);
  const isFav = favoriteIds.includes(productId);

  useEffect(() => {
    dispatch(fetchProductByIdThunk(productId));
  }, [dispatch, productId]);

  if (!selectedProduct) {
    return (
      <View style={styles.loadingContainer}>
        <Icon name="loading" size={40} color={Colors.primary} />
      </View>
    );
  }

  const product = selectedProduct;
  const isOwnProduct = user?.id === product.seller?.id;

  const handleCallRequest = () => {
    Alert.alert(
      'Request Call',
      `Send a call request to ${product.seller.name}? If accepted, their phone number will be revealed.`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Send Request',
          onPress: async () => {
            try {
              await requestsApi.create(productId);
              setRequestSent(true);
              Alert.alert(
                'Request Sent!',
                `Your call request has been sent to ${product.seller.name}. You'll be notified when they respond.`,
              );
            } catch {
              Alert.alert('Error', 'Could not send call request. Please try again.');
            }
          },
        },
      ],
    );
  };

  const handleChat = () => {
    navigation.navigate('ChatConversation', {
      productId,
      productTitle: product.title,
      otherUserId: product.seller.id,
      otherUserName: product.seller.name,
    });
  };

  const handleRemoveListing = () => {
    Alert.alert(
      'Remove Listing',
      'This will remove your product from the marketplace. Are you sure?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await productService.deleteProduct(productId);
              Alert.alert('Removed', 'Your listing has been removed.', [
                {text: 'OK', onPress: () => navigation.goBack()},
              ]);
            } catch {
              Alert.alert('Error', 'Could not remove listing. Please try again.');
            }
          },
        },
      ],
    );
  };

  const specRows: {label: string; value: string}[] = [
    product.brand ? {label: 'Brand', value: product.brand} : null,
    product.model ? {label: 'Model', value: product.model} : null,
    product.year ? {label: 'Year', value: product.year.toString()} : null,
    product.fuelType && product.fuelType !== 'N/A' ? {label: 'Fuel', value: product.fuelType} : null,
    product.kmDriven != null ? {label: 'KM Driven', value: formatKmDriven(product.kmDriven)} : null,
    {label: 'Condition', value: product.condition},
  ].filter(Boolean) as {label: string; value: string}[];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Floating back & fav buttons */}
      <View style={styles.floatingHeader}>
        <TouchableOpacity style={styles.floatBtn} onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.floatBtn}
          onPress={() => dispatch(toggleFavoriteThunk(productId))}>
          <Icon
            name={isFav ? 'heart' : 'heart-outline'}
            size={22}
            color={isFav ? Colors.primary : Colors.textPrimary}
          />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image Carousel */}
        <View style={styles.carousel}>
          <FlatList
            data={product.images}
            keyExtractor={img => img.id.toString()}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={e => setActiveImageIndex(Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH))}
            renderItem={({item}) => (
              <Image source={{uri: item.url}} style={styles.carouselImage} resizeMode="cover" />
            )}
          />
          <View style={styles.dots}>
            {product.images.map((_, i) => (
              <View key={i} style={[styles.dot, i === activeImageIndex && styles.activeDot]} />
            ))}
          </View>
          <View style={styles.imageCount}>
            <Text style={styles.imageCountText}>{activeImageIndex + 1}/{product.images.length}</Text>
          </View>
        </View>

        <View style={styles.body}>
          {/* Title & Price */}
          <View style={styles.titleRow}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{product.category}</Text>
            </View>
            <Text style={styles.timeText}>{formatTimeAgo(product.createdAt)}</Text>
          </View>
          <Text style={styles.title}>{product.title}</Text>
          <Text style={styles.price}>{formatPriceFull(product.price)}</Text>

          {/* Location */}
          <View style={styles.locationRow}>
            <Icon name="map-marker-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.locationText}>{product.location}</Text>
          </View>

          {/* Specs */}
          {specRows.length > 0 && (
            <View style={styles.specsCard}>
              <Text style={styles.sectionTitle}>Specifications</Text>
              <View style={styles.specsGrid}>
                {specRows.map(spec => (
                  <View key={spec.label} style={styles.specItem}>
                    <Text style={styles.specLabel}>{spec.label}</Text>
                    <Text style={styles.specValue}>{spec.value}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Description */}
          <View style={styles.descCard}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>

          {/* Seller / Owner */}
          <View style={styles.sellerCard}>
            <View style={styles.sellerTitleRow}>
              <Text style={styles.sectionTitle}>{isOwnProduct ? 'Your Listing' : 'Seller'}</Text>
              {isOwnProduct && (
                <View style={styles.ownerBadge}>
                  <Icon name="check-decagram" size={12} color={Colors.primary} />
                  <Text style={styles.ownerBadgeText}>Posted by you</Text>
                </View>
              )}
            </View>
            <View style={styles.sellerRow}>
              <Avatar name={product.seller.name} uri={product.seller.avatarUrl} size="md" />
              <View style={styles.sellerInfo}>
                <Text style={styles.sellerName}>{product.seller.name}</Text>
                <Text style={styles.sellerMeta}>{product.seller.department} · {product.seller.location}</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom CTA — owner vs buyer */}
      {isOwnProduct ? (
        <View style={styles.bottomBar}>
          <Button
            title="Edit Listing"
            onPress={() => {/* TODO: navigate to edit screen */}}
            variant="outline"
            style={styles.ctaBtn}
          />
          <Button
            title="Remove Listing"
            onPress={handleRemoveListing}
            variant="danger"
            style={styles.ctaBtn}
          />
        </View>
      ) : (
        <View style={styles.bottomBar}>
          <Button
            title={requestSent ? 'Request Sent' : 'Call Request'}
            onPress={handleCallRequest}
            variant="outline"
            style={styles.ctaBtn}
            disabled={requestSent}
          />
          <Button
            title="Chat Now"
            onPress={handleChat}
            style={styles.ctaBtn}
          />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.background},
  loadingContainer: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  floatingHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: Spacing.base,
    zIndex: 10,
  },
  floatBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  carousel: {position: 'relative'},
  carouselImage: {width: SCREEN_WIDTH, height: 300, backgroundColor: Colors.skeleton},
  dots: {flexDirection: 'row', justifyContent: 'center', position: 'absolute', bottom: Spacing.md, left: 0, right: 0},
  dot: {width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.5)', marginHorizontal: 3},
  activeDot: {backgroundColor: Colors.textInverse, width: 16},
  imageCount: {
    position: 'absolute',
    bottom: Spacing.md,
    right: Spacing.base,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  imageCountText: {...Typography.caption, color: Colors.textInverse},
  body: {padding: Spacing.base},
  titleRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm},
  categoryBadge: {
    backgroundColor: `${Colors.primary}15`,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  categoryText: {...Typography.caption, color: Colors.primary, fontFamily: 'DMSans-Medium'},
  timeText: {...Typography.caption, color: Colors.textSecondary},
  title: {...Typography.h3, marginBottom: Spacing.xs},
  price: {...Typography.priceLarge, marginBottom: Spacing.sm},
  locationRow: {flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: Spacing.xl},
  locationText: {...Typography.bodySmall, color: Colors.textSecondary},
  specsCard: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.base,
  },
  sectionTitle: {...Typography.h5, marginBottom: Spacing.md},
  specsGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm},
  specItem: {
    width: '46%',
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  specLabel: {...Typography.caption, color: Colors.textSecondary, marginBottom: 2},
  specValue: {...Typography.label, fontSize: 13},
  descCard: {marginBottom: Spacing.base},
  description: {...Typography.body, color: Colors.textSecondary, lineHeight: 24},
  sellerCard: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.xxxl,
  },
  sellerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  ownerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: `${Colors.primary}15`,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  ownerBadgeText: {...Typography.caption, color: Colors.primary, fontFamily: 'DMSans-SemiBold'},
  sellerRow: {flexDirection: 'row', alignItems: 'center', gap: Spacing.md},
  sellerInfo: {flex: 1},
  sellerName: {...Typography.label},
  sellerMeta: {...Typography.caption, color: Colors.textSecondary},
  bottomBar: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.base,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.background,
  },
  ctaBtn: {flex: 1, borderRadius: BorderRadius.xl},
});

export default ProductDetailsScreen;
