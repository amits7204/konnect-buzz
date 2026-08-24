import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet } from 'react-native';

interface Props {
  uri: string;
  size?: number;
}

function AvatarBase({ uri, size = 36 }: Props) {
  return (
    <Image
      source={{ uri }}
      style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]}
      cachePolicy="memory-disk"
      contentFit="cover"
      transition={150}
      recyclingKey={uri}
    />
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: '#e5e7eb',
  },
});

export const Avatar = React.memo(AvatarBase);
