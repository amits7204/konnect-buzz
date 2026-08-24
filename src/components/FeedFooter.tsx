import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

interface Props {
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  isError: boolean;
  onRetry: () => void;
  itemCount: number;
}

function FeedFooterBase({ isFetchingNextPage, hasNextPage, isError, onRetry, itemCount }: Props) {
  if (isError) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Couldn’t load more posts.</Text>
        <Pressable onPress={onRetry} style={styles.retryButton} accessibilityRole="button">
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (isFetchingNextPage) {
    return (
      <View style={styles.container}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!hasNextPage && itemCount > 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.endText}>You’re all caught up ✈️</Text>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 24,
    alignItems: 'center',
    gap: 8,
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 13,
  },
  retryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#111827',
    borderRadius: 20,
  },
  retryText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  endText: {
    color: '#9ca3af',
    fontSize: 13,
  },
});

export const FeedFooter = React.memo(FeedFooterBase);
