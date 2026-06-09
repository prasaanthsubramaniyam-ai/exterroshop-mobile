import React from 'react';
import {View, Text, Image, StyleSheet} from 'react-native';
import {Colors, BorderRadius, Typography} from '../../theme';
import {getInitials} from '../../utils/formatters';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps {
  name: string;
  uri?: string;
  size?: AvatarSize;
  style?: object;
}

const sizeMap: Record<AvatarSize, number> = {xs: 28, sm: 36, md: 44, lg: 56, xl: 80};
const fontSizeMap: Record<AvatarSize, number> = {xs: 10, sm: 13, md: 16, lg: 20, xl: 28};

const Avatar: React.FC<AvatarProps> = ({name, uri, size = 'md', style}) => {
  const dim = sizeMap[size];
  const fontSize = fontSizeMap[size];

  if (uri) {
    return (
      <Image
        source={{uri}}
        style={[styles.base, {width: dim, height: dim, borderRadius: dim / 2}, style]}
        resizeMode="cover"
      />
    );
  }

  return (
    <View style={[styles.base, styles.fallback, {width: dim, height: dim, borderRadius: dim / 2}, style]}>
      <Text style={[styles.initials, {fontSize}]}>{getInitials(name)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  base: {overflow: 'hidden'},
  fallback: {backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center'},
  initials: {...Typography.label, color: Colors.textInverse, fontFamily: 'DMSans-Bold'},
});

export default Avatar;
