import React, {useEffect, useState} from 'react';
import {View, Text, Image, ScrollView, StyleSheet, ActivityIndicator} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {productService} from '../../services/product.service';
import {Product} from '../../types';
import {SellStackParamList} from '../../navigation/types';
import {ADD_PRODUCT_STEPS} from '../../constants';
import {Colors, Spacing, Typography, BorderRadius} from '../../theme';
import {formatPriceFull} from '../../utils/formatters';
import ScreenHeader from '../../components/common/ScreenHeader';
import Button from '../../components/common/Button';
import StepIndicator from '../../components/common/StepIndicator';

type NavProp = NativeStackNavigationProp<SellStackParamList, 'ReviewProduct'>;
type RoutePropType = RouteProp<SellStackParamList, 'ReviewProduct'>;

const ReviewProductScreen = () => {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RoutePropType>();
  const {productId} = route.params;
  const [product, setProduct] = useState<Product | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    productService.getProductById(productId).then(setProduct);
  }, [productId]);

  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      await productService.updateProduct(productId, {});
      navigation.navigate('Success');
    } finally {
      setIsPublishing(false);
    }
  };

  if (!product) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const primaryImage = product.images.find(i => i.isPrimary) ?? product.images[0];

  const rows: {label: string; value: string; icon: string}[] = [
    {label: 'Category', value: product.category, icon: 'tag-outline'},
    {label: 'Condition', value: product.condition, icon: 'star-outline'},
    {label: 'Location', value: product.location, icon: 'map-marker-outline'},
    ...(product.brand ? [{label: 'Brand', value: product.brand, icon: 'tag-text-outline'}] : []),
    ...(product.model ? [{label: 'Model', value: product.model, icon: 'information-outline'}] : []),
    ...(product.year ? [{label: 'Year', value: product.year.toString(), icon: 'calendar-outline'}] : []),
    ...(product.images.length > 0 ? [{label: 'Photos', value: `${product.images.length} uploaded`, icon: 'image-multiple-outline'}] : []),
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title="Review & Publish" />
      <View style={styles.stepBar}>
        <StepIndicator steps={ADD_PRODUCT_STEPS} currentStep={3} />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {primaryImage && (
          <Image source={{uri: primaryImage.url}} style={styles.coverImage} resizeMode="cover" />
        )}
        <View style={styles.body}>
          <View style={styles.priceRow}>
            <Text style={styles.title}>{product.title}</Text>
            <Text style={styles.price}>{formatPriceFull(product.price)}</Text>
          </View>
          <Text style={styles.desc} numberOfLines={3}>{product.description}</Text>

          <View style={styles.detailsCard}>
            {rows.map(row => (
              <View key={row.label} style={styles.detailRow}>
                <View style={styles.detailLeft}>
                  <Icon name={row.icon} size={16} color={Colors.textSecondary} />
                  <Text style={styles.detailLabel}>{row.label}</Text>
                </View>
                <Text style={styles.detailValue}>{row.value}</Text>
              </View>
            ))}
          </View>

          <View style={styles.noticeBanner}>
            <Icon name="information-outline" size={18} color={Colors.primary} />
            <Text style={styles.noticeText}>
              Once published, your listing will be visible to all Exterro employees.
            </Text>
          </View>

          <Button
            title="Publish Listing"
            onPress={handlePublish}
            loading={isPublishing}
            fullWidth
            size="lg"
            style={styles.publishBtn}
          />
          <Button
            title="Edit Details"
            onPress={() => navigation.goBack()}
            variant="outline"
            fullWidth
            style={styles.editBtn}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.background},
  loading: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  stepBar: {paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border},
  content: {paddingBottom: Spacing.xxxl},
  coverImage: {width: '100%', height: 220, backgroundColor: Colors.skeleton},
  body: {padding: Spacing.base},
  priceRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm},
  title: {...Typography.h4, flex: 1, marginRight: Spacing.md},
  price: {...Typography.price},
  desc: {...Typography.body, color: Colors.textSecondary, marginBottom: Spacing.xl},
  detailsCard: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    marginBottom: Spacing.base,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  detailLeft: {flexDirection: 'row', alignItems: 'center', gap: Spacing.sm},
  detailLabel: {...Typography.bodySmall, color: Colors.textSecondary},
  detailValue: {...Typography.label, fontSize: 13},
  noticeBanner: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: `${Colors.primary}10`,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
    alignItems: 'flex-start',
  },
  noticeText: {...Typography.bodySmall, color: Colors.textSecondary, flex: 1},
  publishBtn: {borderRadius: BorderRadius.xl, marginBottom: Spacing.sm},
  editBtn: {borderRadius: BorderRadius.xl},
});

export default ReviewProductScreen;
