import React, {useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useForm, Controller} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {productDetailsSchema, ProductDetailsFormData} from '../../utils/validation';
import {productService} from '../../services/product.service';
import {SellStackParamList} from '../../navigation/types';
import {PRODUCT_CATEGORIES, PRODUCT_CONDITIONS, FUEL_TYPES, ADD_PRODUCT_STEPS} from '../../constants';
import {Colors, Spacing, Typography, BorderRadius} from '../../theme';
import ScreenHeader from '../../components/common/ScreenHeader';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import StepIndicator from '../../components/common/StepIndicator';

type NavProp = NativeStackNavigationProp<SellStackParamList, 'AddProduct'>;

const Picker = ({label, options, value, onChange}: {
  label: string;
  options: {label: string; value: string}[];
  value: string;
  onChange: (v: string) => void;
}) => (
  <View style={pickerStyles.container}>
    <Text style={pickerStyles.label}>{label}</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={pickerStyles.list}>
      {options.map(opt => (
        <TouchableOpacity
          key={opt.value}
          style={[pickerStyles.chip, value === opt.value && pickerStyles.chipSelected]}
          onPress={() => onChange(opt.value)}
          activeOpacity={0.8}>
          <Text style={[pickerStyles.chipText, value === opt.value && pickerStyles.chipTextSelected]}>
            {opt.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  </View>
);

const pickerStyles = StyleSheet.create({
  container: {marginBottom: Spacing.base},
  label: {...Typography.label, marginBottom: Spacing.sm},
  list: {gap: Spacing.sm, paddingRight: Spacing.sm},
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  chipSelected: {borderColor: Colors.primary, backgroundColor: `${Colors.primary}12`},
  chipText: {...Typography.bodySmall, color: Colors.textSecondary},
  chipTextSelected: {color: Colors.primary, fontFamily: 'DMSans-Medium'},
});

const AddProductScreen = () => {
  const navigation = useNavigation<NavProp>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {control, handleSubmit, formState: {errors}, watch, setValue} = useForm<ProductDetailsFormData>({
    resolver: zodResolver(productDetailsSchema),
    defaultValues: {title: '', description: '', price: undefined, category: '', condition: ''},
  });

  const onSubmit = async (data: ProductDetailsFormData) => {
    setIsSubmitting(true);
    try {
      const product = await productService.createProduct({
        ...data,
        price: Number(data.price),
        location: 'Chennai',
      });
      navigation.navigate('UploadImages', {productId: product.id});
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title="Sell Product" />
      <View style={styles.stepBar}>
        <StepIndicator steps={ADD_PRODUCT_STEPS} currentStep={0} />
      </View>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>Product Details</Text>

          <Controller
            control={control}
            name="category"
            render={({field: {value, onChange}}) => (
              <Picker
                label="Category *"
                options={PRODUCT_CATEGORIES.map(c => ({label: c.label, value: c.value}))}
                value={value}
                onChange={onChange}
              />
            )}
          />

          <Controller
            control={control}
            name="title"
            render={({field: {onChange, onBlur, value}}) => (
              <Input
                label="Title *"
                placeholder="e.g. Honda City 2020, iPhone 14 Pro"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.title?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="brand"
            render={({field: {onChange, onBlur, value}}) => (
              <Input label="Brand" placeholder="e.g. Apple, Honda" value={value ?? ''} onChangeText={onChange} onBlur={onBlur} />
            )}
          />

          <Controller
            control={control}
            name="model"
            render={({field: {onChange, onBlur, value}}) => (
              <Input label="Model" placeholder="e.g. iPhone 14, City VX" value={value ?? ''} onChangeText={onChange} onBlur={onBlur} />
            )}
          />

          <View style={styles.row}>
            <View style={styles.half}>
              <Controller
                control={control}
                name="year"
                render={({field: {onChange, onBlur, value}}) => (
                  <Input
                    label="Year"
                    placeholder="2020"
                    value={value?.toString() ?? ''}
                    onChangeText={v => onChange(v ? Number(v) : undefined)}
                    onBlur={onBlur}
                    keyboardType="numeric"
                  />
                )}
              />
            </View>
            <View style={styles.half}>
              <Controller
                control={control}
                name="kmDriven"
                render={({field: {onChange, onBlur, value}}) => (
                  <Input
                    label="KM Driven"
                    placeholder="15000"
                    value={value?.toString() ?? ''}
                    onChangeText={v => onChange(v ? Number(v) : undefined)}
                    onBlur={onBlur}
                    keyboardType="numeric"
                  />
                )}
              />
            </View>
          </View>

          <Controller
            control={control}
            name="fuelType"
            render={({field: {value, onChange}}) => (
              <Picker
                label="Fuel Type"
                options={FUEL_TYPES.map(f => ({label: f, value: f}))}
                value={value ?? ''}
                onChange={onChange}
              />
            )}
          />

          <Controller
            control={control}
            name="condition"
            render={({field: {value, onChange}}) => (
              <Picker
                label="Condition *"
                options={PRODUCT_CONDITIONS.map(c => ({label: c, value: c}))}
                value={value}
                onChange={onChange}
              />
            )}
          />

          <Controller
            control={control}
            name="price"
            render={({field: {onChange, onBlur, value}}) => (
              <Input
                label="Price (₹) *"
                placeholder="50000"
                value={value?.toString() ?? ''}
                onChangeText={v => onChange(v ? Number(v) : undefined)}
                onBlur={onBlur}
                error={errors.price?.message}
                keyboardType="numeric"
                leftIcon="currency-inr"
              />
            )}
          />

          <Controller
            control={control}
            name="description"
            render={({field: {onChange, onBlur, value}}) => (
              <Input
                label="Description *"
                placeholder="Describe your product in detail..."
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.description?.message}
                multiline
                numberOfLines={5}
                style={{height: 120, textAlignVertical: 'top'}}
              />
            )}
          />

          <Button
            title="Continue to Upload Images"
            onPress={handleSubmit(onSubmit)}
            loading={isSubmitting}
            fullWidth
            size="lg"
            style={styles.cta}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.background},
  flex: {flex: 1},
  stepBar: {paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border},
  content: {padding: Spacing.base, paddingBottom: Spacing.xxxl},
  sectionTitle: {...Typography.h4, marginBottom: Spacing.xl},
  row: {flexDirection: 'row', gap: Spacing.sm},
  half: {flex: 1},
  cta: {marginTop: Spacing.md, borderRadius: BorderRadius.xl},
});

export default AddProductScreen;
