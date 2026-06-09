import React, {useState} from 'react';
import {View, Text, ScrollView, StyleSheet, Switch, TouchableOpacity} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {Colors, Spacing, Typography, BorderRadius, Shadow} from '../../theme';
import ScreenHeader from '../../components/common/ScreenHeader';

const SettingsSection = ({title, children}: {title: string; children: React.ReactNode}) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <View style={styles.card}>{children}</View>
  </View>
);

const ToggleItem = ({icon, label, value, onChange}: {
  icon: string;
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) => (
  <View style={styles.item}>
    <View style={styles.itemLeft}>
      <View style={styles.iconWrap}>
        <Icon name={icon} size={18} color={Colors.primary} />
      </View>
      <Text style={styles.itemLabel}>{label}</Text>
    </View>
    <Switch
      value={value}
      onValueChange={onChange}
      trackColor={{false: Colors.border, true: `${Colors.primary}60`}}
      thumbColor={value ? Colors.primary : Colors.textTertiary}
    />
  </View>
);

const LinkItem = ({icon, label, onPress}: {icon: string; label: string; onPress: () => void}) => (
  <TouchableOpacity style={styles.item} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.itemLeft}>
      <View style={styles.iconWrap}>
        <Icon name={icon} size={18} color={Colors.primary} />
      </View>
      <Text style={styles.itemLabel}>{label}</Text>
    </View>
    <Icon name="chevron-right" size={18} color={Colors.textTertiary} />
  </TouchableOpacity>
);

const SettingsScreen = () => {
  const [notifications, setNotifications] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(false);
  const [callRequests, setCallRequests] = useState(true);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title="Settings" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <SettingsSection title="Notifications">
          <ToggleItem icon="bell-outline" label="Push Notifications" value={notifications} onChange={setNotifications} />
          <ToggleItem icon="email-outline" label="Email Alerts" value={emailAlerts} onChange={setEmailAlerts} />
          <ToggleItem icon="phone-outline" label="Call Requests" value={callRequests} onChange={setCallRequests} />
        </SettingsSection>

        <SettingsSection title="Account">
          <LinkItem icon="account-edit-outline" label="Edit Profile" onPress={() => {}} />
          <LinkItem icon="lock-reset" label="Change Password" onPress={() => {}} />
          <LinkItem icon="map-marker-outline" label="Default Location" onPress={() => {}} />
        </SettingsSection>

        <SettingsSection title="App">
          <LinkItem icon="information-outline" label="App Version" onPress={() => {}} />
          <LinkItem icon="shield-check-outline" label="Privacy Policy" onPress={() => {}} />
          <LinkItem icon="file-document-outline" label="Terms of Service" onPress={() => {}} />
        </SettingsSection>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.backgroundSecondary},
  content: {paddingBottom: Spacing.xxxl},
  section: {paddingHorizontal: Spacing.base, marginBottom: Spacing.md, marginTop: Spacing.md},
  sectionTitle: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {backgroundColor: Colors.background, borderRadius: BorderRadius.xl, overflow: 'hidden', ...Shadow.sm},
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  itemLeft: {flexDirection: 'row', alignItems: 'center', gap: Spacing.md},
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: BorderRadius.sm,
    backgroundColor: `${Colors.primary}12`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemLabel: {...Typography.body},
});

export default SettingsScreen;
