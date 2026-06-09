import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {ProfileStackParamList} from './types';
import ProfileScreen from '../screens/profile/ProfileScreen';
import MyProductsScreen from '../screens/profile/MyProductsScreen';
import FavoritesScreen from '../screens/profile/FavoritesScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';
import CallRequestsScreen from '../screens/callrequests/CallRequestsScreen';
import ChatListScreen from '../screens/chat/ChatListScreen';
import ChatConversationScreen from '../screens/chat/ChatConversationScreen';

const Stack = createNativeStackNavigator<ProfileStackParamList>();

const ProfileNavigator = () => (
  <Stack.Navigator screenOptions={{headerShown: false}}>
    <Stack.Screen name="Profile" component={ProfileScreen} />
    <Stack.Screen name="MyProducts" component={MyProductsScreen} />
    <Stack.Screen name="Favorites" component={FavoritesScreen} />
    <Stack.Screen name="Settings" component={SettingsScreen} />
    <Stack.Screen name="CallRequests" component={CallRequestsScreen} />
    <Stack.Screen name="ChatList" component={ChatListScreen} />
    <Stack.Screen name="ChatConversation" component={ChatConversationScreen} />
  </Stack.Navigator>
);

export default ProfileNavigator;
