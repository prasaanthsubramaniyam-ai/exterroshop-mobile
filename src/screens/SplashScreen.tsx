import React, {useEffect, useRef} from 'react';
import {View, Text, StyleSheet, Animated} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {Colors, Typography, Spacing} from '../theme';

const SplashScreen = () => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {toValue: 1, duration: 800, useNativeDriver: true}),
      Animated.spring(scaleAnim, {toValue: 1, friction: 5, tension: 80, useNativeDriver: true}),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.logoWrapper, {opacity: fadeAnim, transform: [{scale: scaleAnim}]}]}>
        <View style={styles.iconBg}>
          <Icon name="store" size={52} color={Colors.textInverse} />
        </View>
        <Text style={styles.appName}>ExterroShop</Text>
        <Text style={styles.tagline}>Company Marketplace</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrapper: {alignItems: 'center'},
  iconBg: {
    width: 96,
    height: 96,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.base,
    shadowColor: Colors.primary,
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 12,
  },
  appName: {...Typography.h2, color: Colors.textPrimary, letterSpacing: -0.5},
  tagline: {...Typography.bodySmall, color: Colors.textSecondary, marginTop: Spacing.xs},
});

export default SplashScreen;
