import React, {useEffect, useState, useCallback, useRef} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  FlatList,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {directoryService} from '../../services/directory.service';
import {DirectoryEmployee} from '../../types';
import {EmsStackParamList} from '../../navigation/types';
import {Colors, Typography, Spacing, BorderRadius, Shadow} from '../../theme';

type NavProp = NativeStackNavigationProp<EmsStackParamList, 'Directory'>;

const ROLE_COLOUR: Record<string, string> = {
  SUPER_ADMIN:   '#7C3AED',
  IT_ADMIN:      '#4F46E5',
  FINANCE:       '#D97706',
  HR:            '#0D9488',
  MANAGER:       '#2563EB',
  STAFF:         '#0284C7',
  EMPLOYEE_USER: '#6B7280',
};

const DirectoryScreen = () => {
  const navigation = useNavigation<NavProp>();
  const [employees, setEmployees] = useState<DirectoryEmployee[]>([]);
  const [loading, setLoading]     = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery]         = useState('');
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async (q?: string) => {
    setLoading(true);
    try {
      const res = await directoryService.getAll({search: q || undefined, size: 100});
      setEmployees(res.employees);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const onQueryChange = (text: string) => {
    setQuery(text);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => load(text), 400);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await load(query);
    setRefreshing(false);
  };

  const initials = (name: string) =>
    name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();

  const roleColor = (role?: string) => ROLE_COLOUR[role ?? ''] ?? Colors.textTertiary;

  const renderItem = ({item}: {item: DirectoryEmployee}) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => navigation.navigate('EmployeeDetail', {employeeId: item.id})}>
      {/* Avatar */}
      <View style={[styles.avatar, {backgroundColor: roleColor(item.role) + '20'}]}>
        <Text style={[styles.avatarText, {color: roleColor(item.role)}]}>
          {initials(item.name)}
        </Text>
      </View>
      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.empName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.empTitle} numberOfLines={1}>
          {item.designationTitle ?? item.jobTitle ?? 'Employee'}
        </Text>
        <Text style={styles.empDept} numberOfLines={1}>
          {item.departmentName ?? item.department ?? ''}
        </Text>
      </View>
      {/* Right side */}
      <View style={styles.right}>
        {item.role && (
          <View style={[styles.roleBadge, {backgroundColor: roleColor(item.role) + '18'}]}>
            <Text style={[styles.roleText, {color: roleColor(item.role)}]}>
              {item.role.replace('_', ' ')}
            </Text>
          </View>
        )}
        {item.userStatus === 'ACTIVE' && (
          <View style={styles.onlineDot} />
        )}
        <Icon name="chevron-right" size={16} color={Colors.textTertiary} style={{marginTop: 4}} />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Directory</Text>
        <View style={{width: 38}} />
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <Icon name="magnify" size={20} color={Colors.textTertiary} />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={onQueryChange}
          placeholder="Search by name or email…"
          placeholderTextColor={Colors.textTertiary}
          autoCapitalize="none"
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => { setQuery(''); load(); }}>
            <Icon name="close-circle" size={18} color={Colors.textTertiary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Count */}
      {!loading && (
        <Text style={styles.countText}>{employees.length} employee{employees.length !== 1 ? 's' : ''}</Text>
      )}

      {loading && employees.length === 0 && (
        <ActivityIndicator color={Colors.primary} style={{marginTop: Spacing.xl}} />
      )}

      <FlatList
        data={employees}
        keyExtractor={item => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListEmptyComponent={
          !loading ? <Text style={styles.empty}>No employees found.</Text> : null
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.background},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
  },
  backBtn: {width: 38, height: 38, alignItems: 'center', justifyContent: 'center'},
  title:   {...Typography.h4, color: Colors.textPrimary},

  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: Spacing.base,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.md,
    height: 46,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
    color: Colors.textPrimary,
    paddingVertical: 0,
  },
  countText: {
    ...Typography.caption,
    color: Colors.textTertiary,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
  },

  listContent: {paddingHorizontal: Spacing.base, paddingBottom: Spacing.xxxl},

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    marginBottom: 10,
    ...Shadow.sm,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  avatarText: {...Typography.h5, fontWeight: '700'},
  info:      {flex: 1, marginRight: 8},
  empName:   {...Typography.bodySmall, color: Colors.textPrimary, fontWeight: '700'},
  empTitle:  {...Typography.caption, color: Colors.textSecondary, marginTop: 1},
  empDept:   {...Typography.caption, color: Colors.textTertiary, marginTop: 1},

  right: {alignItems: 'flex-end', gap: 4},
  roleBadge: {
    borderRadius: BorderRadius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  roleText:  {fontSize: 9, fontWeight: '700'},
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.success,
  },

  empty: {...Typography.body, color: Colors.textTertiary, textAlign: 'center', marginTop: Spacing.xl},
});

export default DirectoryScreen;
