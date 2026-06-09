import {NavigatorScreenParams} from '@react-navigation/native';
import {ProductCategory} from '../types';

export type RootStackParamList = {
  Splash: undefined;
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
};

export type AuthStackParamList = {
  Login: undefined;
};

export type MainTabParamList = {
  HomeTab:     NavigatorScreenParams<HomeStackParamList>;
  SellTab:     undefined;
  EmsTab:      NavigatorScreenParams<EmsStackParamList>;
  WellnessTab: NavigatorScreenParams<WellnessStackParamList>;
  ProfileTab:  NavigatorScreenParams<ProfileStackParamList>;
};

export type HomeStackParamList = {
  Home: undefined;
  ProductList: {category?: ProductCategory; title?: string};
  ProductDetails: {productId: number};
  ChatConversation: {
    conversationId?: number;
    productId: number;
    productTitle: string;
    otherUserId?: number;
    otherUserName?: string;
  };
};

export type SellStackParamList = {
  AddProduct: undefined;
  UploadImages: {productId: number};
  LocationSelection: {productId: number};
  ReviewProduct: {productId: number};
  Success: undefined;
};

export type ProfileStackParamList = {
  Profile: undefined;
  MyProducts: undefined;
  Favorites: undefined;
  Settings: undefined;
  CallRequests: undefined;
  ChatList: undefined;
  ChatConversation: {
    conversationId?: number;
    productId: number;
    productTitle: string;
    otherUserId?: number;
    otherUserName?: string;
  };
};

export type WellnessStackParamList = {
  WellnessHome: undefined;
  MyBookings: undefined;
  BookingDetail: {bookingId: number};
  BookAppointment: undefined;
  StaffAppointments: undefined;
};

export type EmsStackParamList = {
  EmsDashboard:  undefined;
  Attendance:    undefined;
  Leave:         undefined;
  Directory:     undefined;
  EmployeeDetail: {employeeId: number};
};
