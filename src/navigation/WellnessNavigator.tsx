import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {WellnessStackParamList} from './types';
import WellnessHomeScreen from '../screens/wellness/WellnessHomeScreen';
import MyBookingsScreen from '../screens/wellness/MyBookingsScreen';
import BookingDetailScreen from '../screens/wellness/BookingDetailScreen';
import BookAppointmentScreen from '../screens/wellness/BookAppointmentScreen';
import StaffAppointmentsScreen from '../screens/wellness/staff/StaffAppointmentsScreen';

const Stack = createNativeStackNavigator<WellnessStackParamList>();

const WellnessNavigator = () => (
  <Stack.Navigator screenOptions={{headerShown: false}}>
    <Stack.Screen name="WellnessHome" component={WellnessHomeScreen} />
    <Stack.Screen name="MyBookings" component={MyBookingsScreen} />
    <Stack.Screen name="BookingDetail" component={BookingDetailScreen} />
    <Stack.Screen name="BookAppointment" component={BookAppointmentScreen} />
    <Stack.Screen name="StaffAppointments" component={StaffAppointmentsScreen} />
  </Stack.Navigator>
);

export default WellnessNavigator;
