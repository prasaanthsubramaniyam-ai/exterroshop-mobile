import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {launchImageLibrary} from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {imageService} from '../../services/image.service';
import {SellStackParamList} from '../../navigation/types';
import {MAX_IMAGES} from '../../constants';
import {Colors, Spacing, Typography, BorderRadius, Shadow} from '../../theme';
import ScreenHeader from '../../components/common/ScreenHeader';
import Button from '../../components/common/Button';
import StepIndicator from '../../components/common/StepIndicator';
import {ADD_PRODUCT_STEPS} from '../../constants';

type NavProp = NativeStackNavigationProp<SellStackParamList, 'UploadImages'>;
type RoutePropType = RouteProp<SellStackParamList, 'UploadImages'>;

interface LocalImage {
  id: string;
  uri: string;
  type: string;
  fileName: string;
  uploaded: boolean;
  uploading: boolean;
}

const UploadImagesScreen = () => {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RoutePropType>();
  const {productId} = route.params;
  const [images, setImages] = useState<LocalImage[]>([]);

  const pickImages = async () => {
    if (images.length >= MAX_IMAGES) {
      Alert.alert('Limit Reached', `You can upload up to ${MAX_IMAGES} images.`);
      return;
    }
    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: MAX_IMAGES - images.length,
      quality: 0.8,
    });
    if (!result.didCancel && result.assets) {
      const newImgs: LocalImage[] = result.assets.map(asset => ({
        id: asset.uri ?? Math.random().toString(),
        uri: asset.uri ?? '',
        type: asset.type ?? 'image/jpeg',
        fileName: asset.fileName ?? 'image.jpg',
        uploaded: false,
        uploading: false,
      }));
      setImages(prev => [...prev, ...newImgs]);
      uploadImages(newImgs);
    }
  };

  const uploadImages = async (imgs: LocalImage[]) => {
    for (const img of imgs) {
      setImages(prev => prev.map(i => i.id === img.id ? {...i, uploading: true} : i));
      try {
        await imageService.uploadImage({uri: img.uri, type: img.type, fileName: img.fileName}, productId);
        setImages(prev => prev.map(i => i.id === img.id ? {...i, uploading: false, uploaded: true} : i));
      } catch {
        setImages(prev => prev.map(i => i.id === img.id ? {...i, uploading: false} : i));
      }
    }
  };

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(i => i.id !== id));
  };

  const allUploaded = images.length > 0 && images.every(i => i.uploaded);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title="Upload Images" />
      <View style={styles.stepBar}>
        <StepIndicator steps={ADD_PRODUCT_STEPS} currentStep={1} />
      </View>
      <View style={styles.container}>
        <Text style={styles.hint}>Add up to {MAX_IMAGES} photos. First image is the cover.</Text>

        <FlatList
          data={[{isAdd: true}, ...images.map(i => ({...i, isAdd: false}))]}
          keyExtractor={(item, index) => ('id' in item ? item.id : 'add') + index}
          numColumns={3}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.row}
          renderItem={({item}) => {
            if ('isAdd' in item && item.isAdd) {
              return (
                <TouchableOpacity style={styles.addCell} onPress={pickImages} activeOpacity={0.8}>
                  <Icon name="camera-plus-outline" size={28} color={Colors.textSecondary} />
                  <Text style={styles.addText}>{images.length}/{MAX_IMAGES}</Text>
                </TouchableOpacity>
              );
            }
            const img = item as LocalImage;
            return (
              <View style={styles.imageCell}>
                <Image source={{uri: img.uri}} style={styles.thumb} resizeMode="cover" />
                {img.uploading && (
                  <View style={styles.overlay}>
                    <ActivityIndicator size="small" color={Colors.textInverse} />
                  </View>
                )}
                {img.uploaded && (
                  <View style={styles.uploadedBadge}>
                    <Icon name="check" size={12} color={Colors.textInverse} />
                  </View>
                )}
                <TouchableOpacity style={styles.removeBtn} onPress={() => removeImage(img.id)}>
                  <Icon name="close" size={14} color={Colors.textInverse} />
                </TouchableOpacity>
              </View>
            );
          }}
        />

        <Button
          title="Continue to Location"
          onPress={() => navigation.navigate('LocationSelection', {productId})}
          disabled={!allUploaded}
          fullWidth
          size="lg"
          style={styles.cta}
        />
        {images.length === 0 && (
          <Button
            title="Skip for now"
            onPress={() => navigation.navigate('LocationSelection', {productId})}
            variant="ghost"
            fullWidth
            style={styles.skip}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const CELL_SIZE = (Spacing.base * 2 + 3 * 4) / 3;

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.background},
  stepBar: {paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border},
  container: {flex: 1, padding: Spacing.base},
  hint: {...Typography.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.base},
  grid: {paddingBottom: Spacing.xxxl},
  row: {gap: Spacing.sm, marginBottom: Spacing.sm},
  addCell: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: {...Typography.caption, color: Colors.textSecondary, marginTop: 4},
  imageCell: {flex: 1, aspectRatio: 1, position: 'relative'},
  thumb: {width: '100%', height: '100%', borderRadius: BorderRadius.md, backgroundColor: Colors.skeleton},
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadedBadge: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cta: {marginTop: Spacing.xl, borderRadius: BorderRadius.xl},
  skip: {marginTop: Spacing.sm},
});

export default UploadImagesScreen;
