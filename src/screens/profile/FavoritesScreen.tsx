import React, {useEffect} from 'react';
import {View, FlatList, StyleSheet, ActivityIndicator} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useDispatch, useSelector} from 'react-redux';
import {AppDispatch, RootState} from '../../redux/store';
import {fetchFavoritesThunk, toggleFavoriteThunk} from '../../redux/slices/favoritesSlice';
import {HomeStackParamList} from '../../navigation/types';
import {Colors, Spacing} from '../../theme';
import ScreenHeader from '../../components/common/ScreenHeader';
import ProductCard from '../../components/common/ProductCard';
import EmptyState from '../../components/common/EmptyState';

type NavProp = NativeStackNavigationProp<HomeStackParamList, 'Home'>;

const FavoritesScreen = () => {
  const navigation = useNavigation<NavProp>();
  const dispatch = useDispatch<AppDispatch>();
  const {favorites, favoriteIds, isLoading} = useSelector((state: RootState) => state.favorites);

  useEffect(() => {
    dispatch(fetchFavoritesThunk());
  }, [dispatch]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title="Favorites" />
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon="heart-outline"
              title="No favorites yet"
              subtitle="Tap the heart on any product to save it here"
            />
          }
          renderItem={({item}) => (
            <ProductCard
              product={item.product}
              onPress={() => navigation.navigate('ProductDetails', {productId: item.productId})}
              onFavoritePress={() => dispatch(toggleFavoriteThunk(item.productId))}
              isFavorite={favoriteIds.includes(item.productId)}
              horizontal
            />
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.background},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  list: {padding: Spacing.base, paddingBottom: Spacing.xxxl},
});

export default FavoritesScreen;
