import React, {useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useSelector, useDispatch} from 'react-redux';
import {RootState, AppDispatch} from '../../redux/store';
import {useAuth} from '../../hooks/useAuth';
import {fetchProfileThunk, setUser} from '../../redux/slices/authSlice';
import {authService} from '../../services/auth.service';
import {ProfileStackParamList} from '../../navigation/types';
import {Colors, Spacing, Typography, BorderRadius, Shadow} from '../../theme';
import Avatar from '../../components/common/Avatar';
import {
  launchImageLibrary,
  ImageLibraryOptions,
} from 'react-native-image-picker';

type NavProp = NativeStackNavigationProp<ProfileStackParamList, 'Profile'>;

const MenuItem = ({
  icon,
  label,
  onPress,
  badge,
  destructive = false,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  badge?: string;
  destructive?: boolean;
}) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
    <View style={[styles.menuIcon, destructive && styles.menuIconDestructive]}>
      <Icon name={icon} size={20} color={destructive ? Colors.error : Colors.primary} />
    </View>
    <Text style={[styles.menuLabel, destructive && styles.menuLabelDestructive]}>
      {label}
    </Text>
    {badge && (
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{badge}</Text>
      </View>
    )}
    {!destructive && <Icon name="chevron-right" size={18} color={Colors.textTertiary} />}
  </TouchableOpacity>
);

const ProfileScreen = () => {
  const navigation = useNavigation<NavProp>();
  const {user} = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();
  const {logout} = useAuth();
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Logout', style: 'destructive', onPress: () => logout()},
    ]);
  };

  const handleAvatarUpload = async () => {
    const options: ImageLibraryOptions = {
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 512,
      maxHeight: 512,
    };

    launchImageLibrary(options, async response => {
      if (response.didCancel || response.errorCode) return;
      const asset = response.assets?.[0];
      if (!asset?.uri) return;

      const formData = new FormData();
      formData.append('file', {
        uri: asset.uri,
        type: asset.type ?? 'image/jpeg',
        name: asset.fileName ?? 'avatar.jpg',
      } as unknown as Blob);

      setUploadingAvatar(true);
      try {
        await authService.uploadAvatar(formData);
        // Refresh profile to get new avatar URL
        const updated = await dispatch(fetchProfileThunk()).unwrap();
        dispatch(setUser(updated));
      } catch {
        Alert.alert('Upload Failed', 'Could not upload profile photo. Please try again.');
      } finally {
        setUploadingAvatar(false);
      }
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerBg}>
          <View style={styles.profileRow}>
            {/* Avatar with upload overlay */}
            <TouchableOpacity
              style={styles.avatarWrapper}
              onPress={handleAvatarUpload}
              disabled={uploadingAvatar}>
              <Avatar name={user?.name ?? 'U'} uri={user?.avatarUrl} size="xl" />
              <View style={styles.avatarOverlay}>
                {uploadingAvatar ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Icon name="camera" size={14} color="#fff" />
                )}
              </View>
            </TouchableOpacity>

            <View style={styles.profileInfo}>
              <Text style={styles.name}>{user?.name}</Text>
              <Text style={styles.email}>{user?.email}</Text>
              {user?.location && (
                <View style={styles.locationBadge}>
                  <Icon name="map-marker-outline" size={12} color={Colors.primary} />
                  <Text style={styles.locationText}>{user.location}</Text>
                </View>
              )}
              {user?.role && user.role !== 'EMPLOYEE_USER' && (
                <View style={styles.roleBadge}>
                  <Text style={styles.roleText}>
                    {user.role === 'SUPER_ADMIN' ? 'Admin' : 'Staff'}
                  </Text>
                </View>
              )}
            </View>
          </View>
          {user?.department && (
            <View style={styles.deptBadge}>
              <Text style={styles.deptText}>{user.department}</Text>
            </View>
          )}
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            {label: 'Listed', value: '—'},
            {label: 'Sold', value: '—'},
            {label: 'Favorites', value: '—'},
          ].map(stat => (
            <View key={stat.label} style={styles.statItem}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Menu */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My Activity</Text>
          <View style={styles.card}>
            <MenuItem
              icon="package-variant-closed"
              label="My Marketplace"
              onPress={() => navigation.navigate('MyProducts')}
            />
            <MenuItem
              icon="heart-outline"
              label="Favorites"
              onPress={() => navigation.navigate('Favorites')}
            />
            <MenuItem
              icon="phone-outline"
              label="Call Requests"
              onPress={() => navigation.navigate('CallRequests')}
            />
            <MenuItem
              icon="chat-outline"
              label="Messages"
              onPress={() => navigation.navigate('ChatList')}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.card}>
            <MenuItem
              icon="cog-outline"
              label="Settings"
              onPress={() => navigation.navigate('Settings')}
            />
            <MenuItem
              icon="help-circle-outline"
              label="Help & Support"
              onPress={() => {}}
            />
            <MenuItem
              icon="information-outline"
              label="About ExterroShop"
              onPress={() => {}}
            />
          </View>
        </View>

        <View style={[styles.section, styles.lastSection]}>
          <View style={styles.card}>
            <MenuItem icon="logout" label="Logout" onPress={handleLogout} destructive />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.backgroundSecondary},
  headerBg: {
    backgroundColor: Colors.background,
    padding: Spacing.xl,
    paddingBottom: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  profileRow: {flexDirection: 'row', gap: Spacing.base, alignItems: 'flex-start'},
  avatarWrapper: {position: 'relative'},
  avatarOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.background,
  },
  profileInfo: {flex: 1, paddingTop: Spacing.xs},
  name: {...Typography.h4},
  email: {...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2},
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: Spacing.xs,
    alignSelf: 'flex-start',
    backgroundColor: `${Colors.primary}12`,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  locationText: {...Typography.caption, color: Colors.primary},
  roleBadge: {
    marginTop: Spacing.xs,
    alignSelf: 'flex-start',
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  roleText: {fontFamily: 'DMSans-SemiBold', fontSize: 11, color: '#fff'},
  deptBadge: {
    marginTop: Spacing.md,
    alignSelf: 'flex-start',
    backgroundColor: Colors.backgroundSecondary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  deptText: {...Typography.caption, color: Colors.textSecondary},
  statsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    paddingVertical: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: Spacing.base,
  },
  statItem: {flex: 1, alignItems: 'center'},
  statValue: {...Typography.h3, color: Colors.primary},
  statLabel: {...Typography.caption, color: Colors.textSecondary, marginTop: 2},
  section: {paddingHorizontal: Spacing.base, marginBottom: Spacing.md},
  lastSection: {marginBottom: Spacing.xxxl},
  sectionTitle: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadow.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.base,
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    backgroundColor: `${Colors.primary}12`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIconDestructive: {backgroundColor: `${Colors.error}12`},
  menuLabel: {...Typography.body, flex: 1},
  menuLabelDestructive: {color: Colors.error},
  badge: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 1,
    marginRight: Spacing.sm,
  },
  badgeText: {...Typography.caption, color: Colors.textInverse, fontFamily: 'DMSans-Bold'},
});

export default ProfileScreen;
