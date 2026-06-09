import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {SellStackParamList} from './types';
import AddProductScreen from '../screens/product/AddProductScreen';
import UploadImagesScreen from '../screens/product/UploadImagesScreen';
import LocationSelectionScreen from '../screens/product/LocationSelectionScreen';
import ReviewProductScreen from '../screens/product/ReviewProductScreen';
import SuccessScreen from '../screens/product/SuccessScreen';

const Stack = createNativeStackNavigator<SellStackParamList>();

const SellNavigator = () => (
  <Stack.Navigator screenOptions={{headerShown: false}}>
    <Stack.Screen name="AddProduct" component={AddProductScreen} />
    <Stack.Screen name="UploadImages" component={UploadImagesScreen} />
    <Stack.Screen name="LocationSelection" component={LocationSelectionScreen} />
    <Stack.Screen name="ReviewProduct" component={ReviewProductScreen} />
    <Stack.Screen name="Success" component={SuccessScreen} />
  </Stack.Navigator>
);

export default SellNavigator;
