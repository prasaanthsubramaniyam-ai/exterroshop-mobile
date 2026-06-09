import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {EmsStackParamList} from './types';
import EmsDashboardScreen from '../screens/ems/EmsDashboardScreen';
import AttendanceScreen from '../screens/ems/AttendanceScreen';
import LeaveScreen from '../screens/ems/LeaveScreen';
import DirectoryScreen from '../screens/ems/DirectoryScreen';
import EmployeeDetailScreen from '../screens/ems/EmployeeDetailScreen';

const Stack = createNativeStackNavigator<EmsStackParamList>();

const EmsNavigator = () => (
  <Stack.Navigator screenOptions={{headerShown: false}}>
    <Stack.Screen name="EmsDashboard"   component={EmsDashboardScreen} />
    <Stack.Screen name="Attendance"     component={AttendanceScreen} />
    <Stack.Screen name="Leave"          component={LeaveScreen} />
    <Stack.Screen name="Directory"      component={DirectoryScreen} />
    <Stack.Screen name="EmployeeDetail" component={EmployeeDetailScreen} />
  </Stack.Navigator>
);

export default EmsNavigator;
