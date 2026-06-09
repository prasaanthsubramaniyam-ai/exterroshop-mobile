import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {directoryService} from '../../services/directory.service';
import {DirectoryEmployee} from '../../types';
import {EmsStackParamList} from '../../navigation/types';
import {Colors, Typography, Spacing, BorderRadius, Shadow} from '../../theme';

type RouteType = RouteProp<EmsStackParamList, 'EmployeeDetail'>;

const ROLE_COLOUR: Record<string, string> = {
  SUPER_ADMIN:   '#7C3AED',
  IT_ADMIN:      '#4F46E5',
  FINANCE:       '#D97706',
  HR:            '#0D9488',
  MANAGER:       '#2563EB',
  STAFF:         '#0284C7',
  EMPLOYEE_USER: '#6B7280',
};

const INFO_ROW = ({icon, label, value}: {icon: string; label: string; value?: string}) => {
  if (!value) return null;
  return (
    <View style={styles.infoRow}>
      <Icon name={icon} size={16} color={Colors.textTertiary} style={{width: 20}} />
      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
};

const EmployeeDetailScreen = () => {
  const navigation = useNavigation();
  const route      = useRoute<RouteType>();
  const {employeeId} = route.params;

  const [emp, setEmp]     = useState<DirectoryEmployee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    directoryService.getById(employeeId)
      .then(setEmp)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [employeeId]);

  const roleColor = (role?: string) => ROLE_COLOUR[role ?? ''] ?? Colors.textTertiary;
  const initials  = (name: string) => name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ActivityIndicator color={Colors.primary} style={{flex: 1}} />
      </SafeAreaView>
    );
  }

  if (!emp) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.empty}>Employee not found.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={{width: 38}} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.hero}>
          <View style={[styles.heroAvatar, {backgroundColor: roleColor(emp.role) + '25'}]}>
            <Text style={[styles.heroInitials, {color: roleColor(emp.role)}]}>
              {initials(emp.name)}
            </Text>
          </View>
          <Text style={styles.heroName}>{emp.name}</Text>
          <Text style={styles.heroTitle}>
            {emp.designationTitle ?? emp.jobTitle ?? 'Employee'}
          </Text>
          {emp.role && (
            <View style={[styles.roleBadge, {backgroundColor: roleColor(emp.role) + '18'}]}>
              <Text style={[styles.roleText, {color: roleColor(emp.role)}]}>
                {emp.role.replace('_', ' ')}
              </Text>
            </View>
          )}
          {emp.userStatus && (
            <View style={[
              styles.statusBadge,
              {backgroundColor: emp.userStatus === 'ACTIVE' ? '#DCFCE7' : '#FEE2E2'},
            ]}>
              <View style={[
                styles.statusDot,
                {backgroundColor: emp.userStatus === 'ACTIVE' ? Colors.success : Colors.error},
              ]} />
              <Text style={[
                styles.statusText,
                {color: emp.userStatus === 'ACTIVE' ? Colors.success : Colors.error},
              ]}>
                {emp.userStatus}
              </Text>
            </View>
          )}
        </View>

        {/* Contact */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact</Text>
          <View style={styles.card}>
            <INFO_ROW icon="email-outline"   label="Email"  value={emp.email} />
            <INFO_ROW icon="phone-outline"   label="Phone"  value={emp.phone} />
          </View>
          {/* Quick actions */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => Linking.openURL(`mailto:${emp.email}`)}>
              <Icon name="email-outline" size={18} color={Colors.primary} />
              <Text style={styles.actionText}>Email</Text>
            </TouchableOpacity>
            {emp.phone && (
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => Linking.openURL(`tel:${emp.phone}`)}>
                <Icon name="phone-outline" size={18} color={Colors.success} />
                <Text style={styles.actionText}>Call</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Organisation */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Organisation</Text>
          <View style={styles.card}>
            <INFO_ROW icon="office-building-outline" label="Department"   value={emp.departmentName ?? emp.department} />
            <INFO_ROW icon="briefcase-outline"       label="Designation"  value={emp.designationTitle} />
            <INFO_ROW icon="badge-account-outline"   label="Employee ID"  value={emp.employeeCode} />
            <INFO_ROW icon="map-marker-outline"      label="Work Location" value={emp.workLocation} />
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe:  {flex: 1, backgroundColor: Colors.background},
  header:{
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
  },
  headerTitle:{...Typography.h4, color: Colors.textPrimary},
  backBtn:    {width: 38, height: 38, alignItems: 'center', justifyContent: 'center'},

  hero: {alignItems: 'center', paddingTop: Spacing.xl, paddingBottom: Spacing.base},
  heroAvatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    ...Shadow.md,
  },
  heroInitials: {...Typography.h2, fontWeight: '700'},
  heroName:     {...Typography.h3, color: Colors.textPrimary, marginBottom: 4},
  heroTitle:    {...Typography.body, color: Colors.textSecondary, marginBottom: 10},
  roleBadge: {
    borderRadius: BorderRadius.full,
    paddingHorizontal: 14,
    paddingVertical: 4,
    marginBottom: 8,
  },
  roleText: {...Typography.caption, fontWeight: '700'},
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  statusDot:  {width: 6, height: 6, borderRadius: 3},
  statusText: {...Typography.caption, fontWeight: '600'},

  section: {paddingHorizontal: Spacing.base, marginBottom: Spacing.base},
  sectionTitle: {...Typography.h5, color: Colors.textPrimary, marginBottom: Spacing.sm},

  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    ...Shadow.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  infoText:  {flex: 1, marginLeft: 8},
  infoLabel: {...Typography.caption, color: Colors.textTertiary},
  infoValue: {...Typography.bodySmall, color: Colors.textPrimary, fontWeight: '500', marginTop: 1},

  actions: {flexDirection: 'row', gap: 10, marginTop: Spacing.md},
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    paddingVertical: 10,
    backgroundColor: Colors.cardBackground,
  },
  actionText: {...Typography.bodySmall, color: Colors.textPrimary, fontWeight: '600'},

  empty: {...Typography.body, color: Colors.textTertiary, textAlign: 'center', marginTop: Spacing.xl},
  bottomSpacer: {height: Spacing.xxxl},
});

export default EmployeeDetailScreen;
