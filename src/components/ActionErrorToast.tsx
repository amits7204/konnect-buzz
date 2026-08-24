import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { usePostsStore } from '../store/usePostsStore';

/**
 * Unobtrusive indicator for failed optimistic actions (like/save). The
 * store already rolled the UI state back by the time this fires — this
 * is purely a "here's why the heart un-filled itself" hint, not a blocking
 * error, so it auto-dismisses and never requires interaction.
 */
export function ActionErrorToast() {
  const message = usePostsStore((state) => state.lastActionError);
  const dismiss = usePostsStore((state) => state.dismissActionError);
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!message) return;
    Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }),
      Animated.delay(1800),
      Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start(({ finished }) => {
      if (finished) dismiss();
    });
  }, [message, opacity, dismiss]);

  if (!message) return null;

  return (
    <Animated.View style={[styles.toast, { opacity }]} pointerEvents="none">
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    bottom: 24,
    alignSelf: 'center',
    backgroundColor: 'rgba(17, 24, 39, 0.92)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  text: {
    color: '#ffffff',
    fontSize: 13,
  },
});
