import React, {useEffect, useRef} from 'react';
import {View, Text, StyleSheet, Animated} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {Colors, Spacing, Typography, BorderRadius, Shadow} from '../../theme';
import Button from '../../components/common/Button';

const SuccessScreen = () => {
  const navigation = useNavigation();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, {toValue: 1, friction: 4, tension: 100, useNativeDriver: true}),
      Animated.timing(fadeAnim, {toValue: 1, duration: 400, useNativeDriver: true}),
    ]).start();
  }, [scaleAnim, fadeAnim]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <Animated.View style={[styles.iconCircle, {transform: [{scale: scaleAnim}]}]}>
          <Icon name="check-bold" size={52} color={Colors.textInverse} />
        </Animated.View>

        <Animated.View style={{opacity: fadeAnim, alignItems: 'center'}}>
          <Text style={styles.heading}>Listed Successfully!</Text>
          <Text style={styles.subtitle}>
            Your product is now live and visible to all Exterro employees.
          </Text>
        </Animated.View>

        <Animated.View style={[styles.actions, {opacity: fadeAnim}]}>
          <Button
            title="View My Listing"
            onPress={() => navigation.navigate('Profile' as never)}
            fullWidth
            size="lg"
            style={styles.btn}
          />
          <Button
            title="Back to Home"
            onPress={() => navigation.navigate('Home' as never)}
            variant="outline"
            fullWidth
            style={styles.btn}
          />
        </Animated.View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.background},
  container: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: Spacing.xl},
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.lg,
  },
  heading: {...Typography.h2, textAlign: 'center'},
  subtitle: {...Typography.body, color: Colors.textSecondary, textAlign: 'center'},
  actions: {width: '100%', gap: Spacing.sm},
  btn: {borderRadius: BorderRadius.xl},
});

export default SuccessScreen;
