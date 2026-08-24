import { FlashList } from '@shopify/flash-list';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionErrorToast } from '../components/ActionErrorToast';
import { ErrorState } from '../components/ErrorState';
import { FeedFooter } from '../components/FeedFooter';
import { PostCard } from '../components/PostCard';
import { useFeedQuery } from '../hooks/useFeedQuery';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Feed'>;

export function FeedScreen({ navigation }: Props) {
  const {
    postIds,
    isLoading,
    isError,
    error,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
    isRefetching,
  } = useFeedQuery();

  const openPost = useCallback(
    (postId: string) => navigation.navigate('PostDetail', { postId }),
    [navigation]
  );

  const renderItem = useCallback(
    ({ item }: { item: string }) => <PostCard postId={item} onPress={openPost} />,
    [openPost]
  );

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.center} edges={['top']}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  if (isError && postIds.length === 0) {
    return (
      <SafeAreaView style={styles.flex} edges={['top']}>
        <ErrorState message={(error as Error)?.message} onRetry={() => refetch()} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <View style={styles.headerBar}>
        <Text style={styles.headerTitle}>Konnect Buzz</Text>
      </View>
      <FlashList
        data={postIds}
        keyExtractor={(id) => id}
        renderItem={renderItem}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.6}
        refreshing={isRefetching}
        onRefresh={refetch}
        removeClippedSubviews
        ListFooterComponent={
          <FeedFooter
            isFetchingNextPage={isFetchingNextPage}
            hasNextPage={!!hasNextPage}
            isError={isError && postIds.length > 0}
            onRetry={() => fetchNextPage()}
            itemCount={postIds.length}
          />
        }
      />
      <ActionErrorToast />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#f3f4f6' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f3f4f6' },
  headerBar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
});
