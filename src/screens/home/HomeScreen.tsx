import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
  Image,
  TextInput,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useSelector} from 'react-redux';
import {RootState} from '../../redux/store';
import {useProducts} from '../../hooks/useProducts';
import {HomeStackParamList} from '../../navigation/types';
import {PRODUCT_CATEGORIES} from '../../constants';
import {Colors, Spacing, Typography, BorderRadius, Shadow} from '../../theme';
import ProductCard from '../../components/common/ProductCard';

type NavProp = NativeStackNavigationProp<HomeStackParamList, 'Home'>;

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const H_PAD = Spacing.base;
const CAT_GAP = 10;
const CAT_SIZE = (SCREEN_WIDTH - H_PAD * 2 - CAT_GAP * 3) / 4;
const PROD_GAP = 12;
const PROD_WIDTH = (SCREEN_WIDTH - H_PAD * 2 - PROD_GAP) / 2;

const ROW1 = PRODUCT_CATEGORIES.slice(0, 4);
const ROW2 = PRODUCT_CATEGORIES.slice(4, 8);

const HomeScreen = () => {
  const navigation = useNavigation<NavProp>();
  const {user} = useSelector((state: RootState) => state.auth);
  const {products, isLoading, fetchProducts, toggleFavorite, isFavorite} = useProducts();
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchProducts();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchProducts();
    setRefreshing(false);
  }, [fetchProducts]);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigation.navigate('ProductList', {title: `"${searchQuery}"`});
    }
  };

  const renderCategoryItem = (item: typeof PRODUCT_CATEGORIES[0]) => (
    <TouchableOpacity
      key={item.value}
      style={styles.catCard}
      onPress={() => navigation.navigate('ProductList', {category: item.value, title: item.label})}
      activeOpacity={0.8}>
      <View style={styles.catImageBox}>
        <Image source={item.image} style={styles.catImage} resizeMode="contain" />
      </View>
      <Text style={styles.catLabel} numberOfLines={1}>{item.label}</Text>
    </TouchableOpacity>
  );

  const productPairs = products.slice(0, 20).reduce<(typeof products)[]>((acc, item, i) => {
    if (i % 2 === 0) acc.push([item]);
    else acc[acc.length - 1].push(item);
    return acc;
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.hiText}>Hi, {user?.name ?? 'User'}</Text>
            <Text style={styles.subText}>Welcome to exterroshop</Text>
          </View>
          <TouchableOpacity style={styles.bellBtn}>
            <Icon name="bell-outline" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search"
            placeholderTextColor={Colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          <TouchableOpacity onPress={handleSearch} hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
            <Icon name="magnify" size={22} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Categories */}
        <View style={styles.catGrid}>
          <View style={styles.catRow}>{ROW1.map(renderCategoryItem)}</View>
          <View style={styles.catRow}>{ROW2.map(renderCategoryItem)}</View>
        </View>

        {/* Recent Products */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Products</Text>
          <TouchableOpacity
            style={styles.arrowBtn}
            onPress={() => navigation.navigate('ProductList', {})}
            activeOpacity={0.85}>
            <Icon name="arrow-right" size={18} color={Colors.textInverse} />
          </TouchableOpacity>
        </View>

        <View style={styles.prodGrid}>
          {isLoading && products.length === 0 ? null : productPairs.map((pair, idx) => (
            <View key={idx} style={styles.prodRow}>
              <ProductCard
                product={pair[0]}
                onPress={() => navigation.navigate('ProductDetails', {productId: pair[0].id})}
                onFavoritePress={() => toggleFavorite(pair[0].id)}
                isFavorite={isFavorite(pair[0].id)}
                cardWidth={PROD_WIDTH}
              />
              {pair[1] ? (
                <ProductCard
                  product={pair[1]}
                  onPress={() => navigation.navigate('ProductDetails', {productId: pair[1].id})}
                  onFavoritePress={() => toggleFavorite(pair[1].id)}
                  isFavorite={isFavorite(pair[1].id)}
                  cardWidth={PROD_WIDTH}
                />
              ) : (
                <View style={{width: PROD_WIDTH}} />
              )}
            </View>
          ))}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.background},
  scroll: {flex: 1},

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: H_PAD,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  hiText: {
    ...Typography.h4,
    fontSize: 22,
    color: Colors.textPrimary,
  },
  subText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: H_PAD,
    marginBottom: Spacing.xl,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.md,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
    color: Colors.textPrimary,
    paddingVertical: 0,
  },

  catGrid: {
    paddingHorizontal: H_PAD,
    marginBottom: Spacing.xl,
    gap: CAT_GAP,
  },
  catRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  catCard: {
    width: CAT_SIZE,
    alignItems: 'center',
  },
  catImageBox: {
    width: CAT_SIZE,
    height: CAT_SIZE,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginBottom: 6,
    ...Shadow.sm,
  },
  catImage: {
    width: '100%',
    height: '100%',
  },
  catLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontSize: 11,
    textAlign: 'center',
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: H_PAD,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h5,
    color: Colors.textPrimary,
  },
  arrowBtn: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  prodGrid: {
    paddingHorizontal: H_PAD,
    gap: PROD_GAP,
  },
  prodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  bottomSpacer: {height: Spacing.xxxl},
});

export default HomeScreen;
