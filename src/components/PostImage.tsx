import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';

interface Props {
  uri: string;
  aspectRatio?: number;
}

function PostImageBase({ uri, aspectRatio = 1 }: Props) {
  const { width } = useWindowDimensions();
  // Request a downscaled image sized for the device's actual render width
  // (x2 for retina) instead of pulling a full-resolution original — cuts
  // decode cost and memory per cell, which matters most during fast scroll.
  const targetWidth = Math.round(width * 2);
  const targetHeight = Math.round(targetWidth / aspectRatio);
  const sizedUri = `${uri}?w=${targetWidth}&h=${targetHeight}`;

  return (
    <Image
      source={{ uri: sizedUri }}
      style={[styles.image, { aspectRatio }]}
      cachePolicy="memory-disk"
      contentFit="cover"
      transition={200}
      recyclingKey={uri}
      priority="normal"
    />
  );
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
    backgroundColor: '#e5e7eb',
  },
});

export const PostImage = React.memo(PostImageBase);
