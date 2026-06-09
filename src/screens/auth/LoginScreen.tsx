import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {useForm, Controller} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {Colors, Typography, Spacing, BorderRadius} from '../../theme';
import {loginSchema, LoginFormData} from '../../utils/validation';
import {useAuth} from '../../hooks/useAuth';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const LoginScreen = () => {
  const {login, isLoading} = useAuth();

  const {control, handleSubmit, formState: {errors}} = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {email: '', password: ''},
  });

  const onSubmit = async (data: LoginFormData) => {
    const result = await login(data);
    if (login.rejected?.match(result)) {
      Alert.alert('Login Failed', (result.payload as string) ?? 'Invalid credentials');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>

        <View style={styles.header}>
          <View style={styles.logoMark}>
            <Icon name="store" size={36} color={Colors.textInverse} />
          </View>
          <Text style={styles.welcome}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in with your company credentials</Text>
        </View>

        <View style={styles.form}>
          <Controller
            control={control}
            name="email"
            render={({field: {onChange, onBlur, value}}) => (
              <Input
                label="Company Email"
                placeholder="you@exterro.com"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
                leftIcon="email-outline"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({field: {onChange, onBlur, value}}) => (
              <Input
                label="Password"
                placeholder="Enter your password"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
                leftIcon="lock-outline"
                isPassword
              />
            )}
          />

          <TouchableOpacity style={styles.forgotBtn}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          <Button
            title="Sign In"
            onPress={handleSubmit(onSubmit)}
            loading={isLoading}
            fullWidth
            size="lg"
            style={styles.loginBtn}
          />
        </View>

        <View style={styles.footer}>
          <Icon name="shield-check-outline" size={14} color={Colors.textTertiary} />
          <Text style={styles.footerText}>  Secured — Exterro employees only</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {flex: 1, backgroundColor: Colors.background},
  container: {flex: 1},
  content: {padding: Spacing.xl, paddingTop: Spacing.huge, flexGrow: 1, justifyContent: 'center'},
  header: {alignItems: 'center', marginBottom: Spacing.xxxl},
  logoMark: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.base,
    shadowColor: Colors.primary,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  welcome: {...Typography.h2, marginBottom: Spacing.xs},
  subtitle: {...Typography.body, color: Colors.textSecondary, textAlign: 'center'},
  form: {marginBottom: Spacing.xl},
  forgotBtn: {alignSelf: 'flex-end', marginBottom: Spacing.base, marginTop: -Spacing.sm},
  forgotText: {...Typography.bodySmall, color: Colors.primary},
  loginBtn: {borderRadius: BorderRadius.xl},
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: Spacing.xl,
  },
  footerText: {...Typography.caption, color: Colors.textTertiary},
});

export default LoginScreen;
