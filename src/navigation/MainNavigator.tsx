import React from 'react';
import {View, Image, TouchableOpacity, StyleSheet} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {MainTabParamList} from './types';
import {Colors, Shadow, BorderRadius} from '../theme';
import HomeNavigator from './HomeNavigator';
import SellNavigator from './SellNavigator';
import ProfileNavigator from './ProfileNavigator';
import WellnessNavigator from './WellnessNavigator';
import EmsNavigator from './EmsNavigator';

const Tab = createBottomTabNavigator<MainTabParamList>();

interface TabButtonProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onPress?: (...args: any[]) => void;
  children: React.ReactNode;
}

const SellTabButton = ({onPress, children}: TabButtonProps) => (
  <TouchableOpacity style={styles.sellButton} onPress={onPress} activeOpacity={0.85}>
    <View style={styles.sellButtonInner}>{children}</View>
  </TouchableOpacity>
);

const MainNavigator = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarStyle: styles.tabBar,
      tabBarActiveTintColor: Colors.tabBarActive,
      tabBarInactiveTintColor: Colors.tabBarInactive,
      tabBarShowLabel: true,
      tabBarLabelStyle: styles.tabLabel,
    }}>
    <Tab.Screen
      name="HomeTab"
      component={HomeNavigator}
      options={{
        tabBarLabel: 'Home',
        tabBarIcon: ({focused, size}) => (
          <Image
            source={require('../assets/images/icons/home_active.png')}
            style={{
              width: size,
              height: size,
              tintColor: focused ? undefined : Colors.tabBarInactive,
            }}
            resizeMode="contain"
          />
        ),
      }}
    />
    <Tab.Screen
      name="SellTab"
      component={SellNavigator}
      options={{
        tabBarLabel: 'Sell',
        tabBarIcon: () => (
          <Image
            source={require('../assets/images/icons/sell.png')}
            style={{width: 28, height: 28, tintColor: '#fff'}}
            resizeMode="contain"
          />
        ),
        tabBarButton: props => <SellTabButton {...props} />,
      }}
    />
    <Tab.Screen
      name="EmsTab"
      component={EmsNavigator}
      options={{
        tabBarLabel: 'EMS',
        tabBarIcon: ({focused, size}) => (
          <Icon
            name={focused ? 'briefcase' : 'briefcase-outline'}
            size={size}
            color={focused ? Colors.tabBarActive : Colors.tabBarInactive}
          />
        ),
      }}
    />
    <Tab.Screen
      name="WellnessTab"
      component={WellnessNavigator}
      options={{
        tabBarLabel: 'Wellness',
        tabBarIcon: ({focused, size}) => (
          <Image
            source={
              focused
                ? require('../assets/images/icons/wellness_active.png')
                : require('../assets/images/icons/wellness_inactive.png')
            }
            style={{
              width: size,
              height: size,
              tintColor: focused ? Colors.primary : Colors.tabBarInactive,
            }}
            resizeMode="contain"
          />
        ),
      }}
    />
    <Tab.Screen
      name="ProfileTab"
      component={ProfileNavigator}
      options={{
        tabBarLabel: 'Profile',
        tabBarIcon: ({focused, size}) => (
          <Image
            source={
              focused
                ? require('../assets/images/icons/profile_active.png')
                : require('../assets/images/icons/profile_inactive.png')
            }
            style={{width: size, height: size}}
            resizeMode="contain"
          />
        ),
      }}
    />
  </Tab.Navigator>
);

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.tabBarBackground,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    height: 64,
    paddingBottom: 8,
    paddingTop: 4,
    ...Shadow.sm,
  },
  tabLabel: {
    fontSize: 11,
    fontFamily: 'DMSans-Medium',
    marginTop: 2,
  },
  sellButton: {
    top: -20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sellButtonInner: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadow.lg,
  },
});

export default MainNavigator;
