import React, {useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {productService} from '../../services/product.service';
import {SellStackParamList} from '../../navigation/types';
import {OFFICE_LOCATIONS, ADD_PRODUCT_STEPS} from '../../constants';
import {OfficeLocation} from '../../types';
import {Colors, Spacing, Typography, BorderRadius, Shadow} from '../../theme';
import ScreenHeader from '../../components/common/ScreenHeader';
import Button from '../../components/common/Button';
import StepIndicator from '../../components/common/StepIndicator';

type NavProp = NativeStackNavigationProp<SellStackParamList, 'LocationSelection'>;
type RoutePropType = RouteProp<SellStackParamList, 'LocationSelection'>;

const LOCATION_ICONS: Record<OfficeLocation, string> = {
  Chennai: 'city-variant-outline',
  Coimbatore: 'office-building-outline',
  Bangalore: 'city-outline',
};

const LocationSelectionScreen = () => {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RoutePropType>();
  const {productId} = route.params;
  const [selected, setSelected] = useState<OfficeLocation | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleContinue = async () => {
    if (!selected) return;
    setIsSubmitting(true);
    try {
      await productService.updateProduct(productId, {location: selected});
      navigation.navigate('ReviewProduct', {productId});
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title="Select Location" />
      <View style={styles.stepBar}>
        <StepIndicator steps={ADD_PRODUCT_STEPS} currentStep={2} />
      </View>
      <View style={styles.container}>
        <Text style={styles.title}>Where are you located?</Text>
        <Text style={styles.subtitle}>Select your office location to help buyers find you</Text>

        <View style={styles.locationList}>
          {OFFICE_LOCATIONS.map(loc => (
            <TouchableOpacity
              key={loc}
              style={[styles.locationCard, selected === loc && styles.locationCardSelected]}
              onPress={() => setSelected(loc)}
              activeOpacity={0.8}>
              <View style={[styles.iconWrap, selected === loc && styles.iconWrapSelected]}>
                <Icon
                  name={LOCATION_ICONS[loc]}
                  size={28}
                  color={selected === loc ? Colors.textInverse : Colors.primary}
                />
              </View>
              <View style={styles.locInfo}>
                <Text style={[styles.locName, selected === loc && styles.locNameSelected]}>{loc}</Text>
                <Text style={styles.locSub}>Exterro Office</Text>
              </View>
              {selected === loc && (
                <Icon name="check-circle" size={22} color={Colors.primary} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        <Button
          title="Continue to Review"
          onPress={handleContinue}
          disabled={!selected}
          loading={isSubmitting}
          fullWidth
          size="lg"
          style={styles.cta}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.background},
  stepBar: {paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border},
  container: {flex: 1, padding: Spacing.base},
  title: {...Typography.h3, marginTop: Spacing.xl, marginBottom: Spacing.sm},
  subtitle: {...Typography.body, color: Colors.textSecondary, marginBottom: Spacing.xxl},
  locationList: {gap: Spacing.md},
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.base,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: BorderRadius.xl,
    borderWidth: 2,
    borderColor: Colors.transparent,
    ...Shadow.sm,
  },
  locationCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}08`,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.lg,
    backgroundColor: `${Colors.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapSelected: {backgroundColor: Colors.primary},
  locInfo: {flex: 1},
  locName: {...Typography.h5},
  locNameSelected: {color: Colors.primary},
  locSub: {...Typography.caption, color: Colors.textSecondary, marginTop: 2},
  cta: {marginTop: 'auto', marginBottom: Spacing.lg, borderRadius: BorderRadius.xl},
});

export default LocationSelectionScreen;
