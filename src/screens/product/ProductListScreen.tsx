import React, {useEffect, useState, useCallback} from 'react';
import {View, FlatList, StyleSheet, Text, ActivityIndicator} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useProducts} from '../../hooks/useProducts';
import {HomeStackParamList} from '../../navigation/types';
import {Colors, Spacing, Typography} from '../../theme';
import ScreenHeader from '../../components/common/ScreenHeader';
import SearchBar from '../../components/common/SearchBar';
import ProductCard from '../../components/common/ProductCard';
import EmptyState from '../../components/common/EmptyState';

type NavProp = NativeStackNavigationProp<HomeStackParamList, 'ProductList'>;
type RoutePropType = RouteProp<HomeStackParamList, 'ProductList'>;

const ProductListScreen = () => {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RoutePropType>();
  const {category, title} = route.params ?? {};
  const {products, isLoading, fetchProducts, toggleFavorite, isFavorite, pagination} = useProducts();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchProducts({category, search: searchQuery || undefined});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, searchQuery]);

  const loadMore = useCallback(() => {
    if (pagination.page < pagination.totalPages - 1 && !isLoading) {
      fetchProducts({category, page: pagination.page + 1});
    }
  }, [pagination, isLoading, fetchProducts, category]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title={title ?? 'All Products'} />
      <View style={styles.searchBar}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={`Search in ${title ?? 'products'}...`}
        />
      </View>
      {isLoading && products.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={item => item.id.toString()}
          numColumns={2}
          contentContainerStyle={styles.list}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={
            <EmptyState
              icon="magnify"
              title="No products found"
              subtitle="Try a different search or category"
            />
          }
          ListFooterComponent={
            isLoading && products.length > 0 ? (
              <ActivityIndicator color={Colors.primary} style={styles.footer} />
            ) : null
          }
          renderItem={({item}) => (
            <View style={styles.cardWrapper}>
              <ProductCard
                product={item}
                onPress={() => navigation.navigate('ProductDetails', {productId: item.id})}
                onFavoritePress={() => toggleFavorite(item.id)}
                isFavorite={isFavorite(item.id)}
              />
            </View>
          )}
        />
      )}
      <View style={styles.resultCount}>
        <Text style={styles.resultText}>{pagination.total} results</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.background},
  searchBar: {padding: Spacing.base, paddingBottom: Spacing.sm},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  list: {padding: Spacing.base, paddingBottom: Spacing.xxxl},
  row: {justifyContent: 'space-between'},
  cardWrapper: {flex: 0.48},
  footer: {paddingVertical: Spacing.xl},
  resultCount: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
  },
  resultText: {...Typography.caption, color: Colors.textSecondary, textAlign: 'center'},
});

export default ProductListScreen;
