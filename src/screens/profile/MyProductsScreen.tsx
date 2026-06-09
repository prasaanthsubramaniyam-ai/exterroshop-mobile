import React, {useEffect, useState} from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Text,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useProducts} from '../../hooks/useProducts';
import {productService} from '../../services/product.service';
import {PurchasedProduct} from '../../types';
import {HomeStackParamList} from '../../navigation/types';
import {Colors, Spacing, Typography, BorderRadius, Shadow} from '../../theme';
import ScreenHeader from '../../components/common/ScreenHeader';
import ProductCard from '../../components/common/ProductCard';
import EmptyState from '../../components/common/EmptyState';

type NavProp = NativeStackNavigationProp<HomeStackParamList, 'Home'>;

type Tab = 'listings' | 'purchases';

// ── Status badge ─────────────────────────────────────────────────────────────
const STATUS_META: Record<string, {label: string; bg: string; color: string; icon: string}> = {
  PENDING:  {label: 'Pending',  bg: '#FEF3C7', color: '#D97706', icon: 'clock-outline'},
  ACCEPTED: {label: 'Accepted', bg: '#DCFCE7', color: '#16A34A', icon: 'check-circle-outline'},
  REJECTED: {label: 'Rejected', bg: '#FEE2E2', color: '#DC2626', icon: 'close-circle-outline'},
};

const StatusBadge = ({status}: {status: string}) => {
  const meta = STATUS_META[status] ?? STATUS_META.PENDING;
  return (
    <View style={[styles.statusBadge, {backgroundColor: meta.bg}]}>
      <Icon name={meta.icon} size={12} color={meta.color} />
      <Text style={[styles.statusText, {color: meta.color}]}>{meta.label}</Text>
    </View>
  );
};

// ── Main screen ───────────────────────────────────────────────────────────────
const MyProductsScreen = () => {
  const navigation = useNavigation<NavProp>();
  const {myProducts, purchasedProducts, isLoading, fetchMyProducts, fetchPurchasedProducts} =
    useProducts();

  const [activeTab, setActiveTab] = useState<Tab>('listings');

  useEffect(() => {
    fetchMyProducts();
    fetchPurchasedProducts();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDelete = (id: number) => {
    Alert.alert('Delete Listing', 'Remove this product from your listings?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await productService.deleteProduct(id);
          fetchMyProducts();
        },
      },
    ]);
  };

  // ── Listings tab ────────────────────────────────────────────────────────────
  const renderListing = ({item}: {item: (typeof myProducts)[0]}) => (
    <View style={styles.itemWrapper}>
      <ProductCard
        product={item}
        onPress={() => navigation.navigate('ProductDetails', {productId: item.id})}
        onFavoritePress={() => {}}
        horizontal
      />
      <View style={styles.itemActions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => {}}>
          <Icon name="pencil-outline" size={15} color={Colors.primary} />
          <Text style={styles.actionText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, styles.deleteBtn]}
          onPress={() => handleDelete(item.id)}>
          <Icon name="trash-can-outline" size={15} color={Colors.error} />
          <Text style={[styles.actionText, styles.deleteText]}>Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // ── Purchases tab ───────────────────────────────────────────────────────────
  const renderPurchase = ({item}: {item: PurchasedProduct}) => (
    <View style={styles.itemWrapper}>
      <ProductCard
        product={item.product}
        onPress={() => navigation.navigate('ProductDetails', {productId: item.product.id})}
        onFavoritePress={() => {}}
        horizontal
      />
      <View style={styles.purchaseFooter}>
        <StatusBadge status={item.callRequestStatus} />
        <TouchableOpacity
          style={styles.viewBtn}
          onPress={() => navigation.navigate('ProductDetails', {productId: item.product.id})}>
          <Text style={styles.viewBtnText}>View listing</Text>
          <Icon name="arrow-right" size={13} color={Colors.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title="My Marketplace" />

      {/* Tab switcher */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'listings' && styles.tabActive]}
          onPress={() => setActiveTab('listings')}>
          <Icon
            name="package-variant-closed"
            size={16}
            color={activeTab === 'listings' ? Colors.primary : Colors.textTertiary}
          />
          <Text style={[styles.tabLabel, activeTab === 'listings' && styles.tabLabelActive]}>
            My Listings
          </Text>
          {myProducts.length > 0 && (
            <View style={[styles.tabBadge, activeTab === 'listings' && styles.tabBadgeActive]}>
              <Text style={[styles.tabBadgeText, activeTab === 'listings' && styles.tabBadgeTextActive]}>
                {myProducts.length}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'purchases' && styles.tabActive]}
          onPress={() => setActiveTab('purchases')}>
          <Icon
            name="shopping-outline"
            size={16}
            color={activeTab === 'purchases' ? Colors.primary : Colors.textTertiary}
          />
          <Text style={[styles.tabLabel, activeTab === 'purchases' && styles.tabLabelActive]}>
            Purchases
          </Text>
          {purchasedProducts.length > 0 && (
            <View style={[styles.tabBadge, activeTab === 'purchases' && styles.tabBadgeActive]}>
              <Text style={[styles.tabBadgeText, activeTab === 'purchases' && styles.tabBadgeTextActive]}>
                {purchasedProducts.length}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {isLoading && myProducts.length === 0 && purchasedProducts.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : activeTab === 'listings' ? (
        <FlatList
          data={myProducts}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon="package-variant-closed"
              title="No listings yet"
              subtitle="Start selling by tapping the Sell button below"
            />
          }
          renderItem={renderListing}
        />
      ) : (
        <FlatList
          data={purchasedProducts}
          keyExtractor={item => item.product.id.toString()}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon="shopping-outline"
              title="No purchases yet"
              subtitle="When you request to buy a product, it appears here"
            />
          }
          renderItem={renderPurchase}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.background},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},

  // Tabs
  tabs: {
    flexDirection: 'row',
    marginHorizontal: Spacing.base,
    marginTop: Spacing.sm,
    marginBottom: Spacing.base,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: BorderRadius.xl,
    padding: 4,
    ...Shadow.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: BorderRadius.lg,
  },
  tabActive: {
    backgroundColor: Colors.background,
    ...Shadow.sm,
  },
  tabLabel: {...Typography.bodySmall, color: Colors.textTertiary, fontFamily: 'DMSans-Medium'},
  tabLabelActive: {color: Colors.primary, fontFamily: 'DMSans-SemiBold'},
  tabBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  tabBadgeActive: {backgroundColor: `${Colors.primary}20`},
  tabBadgeText: {...Typography.caption, color: Colors.textTertiary, fontSize: 10},
  tabBadgeTextActive: {color: Colors.primary},

  // List
  list: {padding: Spacing.base, paddingBottom: Spacing.xxxl},
  itemWrapper: {marginBottom: Spacing.sm},

  // Listing actions
  itemActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  deleteBtn: {borderColor: `${Colors.error}40`},
  actionText: {...Typography.caption, color: Colors.primary},
  deleteText: {color: Colors.error},

  // Purchase footer
  purchaseFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.sm,
    paddingHorizontal: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  statusText: {...Typography.caption, fontFamily: 'DMSans-SemiBold'},
  viewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  viewBtnText: {...Typography.caption, color: Colors.primary, fontFamily: 'DMSans-SemiBold'},
});

export default MyProductsScreen;
