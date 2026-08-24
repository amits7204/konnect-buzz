# Konnect Buzz — Feed Assignment

A high-performance, infinite-scrolling travel feed built with **React Native (Expo) + TypeScript**, done as a technical assignment for Konnect. Includes a paginated feed, optimistic like/save, a post detail screen with async comments, and native share.

## Running it

Requirements: Node 20+ (Node 22/24 also fine), and either Expo Go on a physical device, or an iOS Simulator / Android emulator.

```bash
npm install
npm start        # then press i (iOS), a (Android), or w (web), or scan the QR code with Expo Go
```

No backend setup is needed — all data comes from an in-memory mock API (see [Mock backend](#mock-backend-decision)).

## What's implemented

- **Feed** — author, avatar, text, image, location, relative timestamp, like, save, comment count, share, all on one card ([`PostCard`](src/components/PostCard.tsx)).
- **Pagination** — `useInfiniteQuery` (React Query) driving 12-post pages from the mock API, triggered by `FlashList`'s `onEndReached`. Distinct states for initial load, page loading, end-of-feed, and fetch error with retry (initial-load error is full-screen; page-load error is an inline footer with a retry button) — see [`FeedScreen`](src/screens/FeedScreen.tsx) and [`FeedFooter`](src/components/FeedFooter.tsx).
- **Performance** — see [Performance notes](#performance-notes) below.
- **Optimistic like/save** — UI flips immediately; on request failure the previous state is restored and a small auto-dismissing toast appears (see [`usePostsStore`](src/store/usePostsStore.ts), [`ActionErrorToast`](src/components/ActionErrorToast.tsx)). The mock API fails ~15% of like/save calls and ~12% of feed-page fetches on purpose, so both paths are easy to see in a normal run rather than only in theory.
- **State consistency** — a single normalized post store (Zustand, keyed by post id) is the only place like/save/count state lives. Both the feed and the detail screen read the same entry, so there is nothing to keep in sync across navigation. Details in [Architecture](#architecture--why).
- **Post detail** — full text, image, author, like/save/share, and comments loaded asynchronously from mock data with loading/error/retry states ([`PostDetailScreen`](src/screens/PostDetailScreen.tsx)).
- **Native share** — the Share action uses React Native's built-in `Share.share()`, which opens the native iOS/Android share sheet. No extra library needed for this.

## Architecture & why

```
src/
  api/        mock network layer (delay + injected failure rate)
  data/       deterministic seed data (posts, authors, comments)
  store/      Zustand store — single source of truth for post state
  hooks/      React Query hooks (feed pagination, comments)
  components/ PostCard, ActionBar, PostImage, Avatar, feed states
  screens/    FeedScreen, PostDetailScreen
  navigation/ React Navigation stack
```

**Two data layers, on purpose.** React Query owns *pagination* (page cursors, in-flight/error/retry status for fetching). Zustand owns *entity state* (the posts themselves — like/save/counts). When a page arrives, its posts are upserted into the Zustand store by id; the feed list itself only holds an ordered array of `postId`s, and `PostCard` looks up its post directly from the store via a per-id selector (`usePost(postId)`). This is what satisfies "avoid unnecessary duplicate copies" — there's exactly one `Post` object per id in memory, and the detail screen reads that same object, so a like on the detail screen is already correct when you navigate back to the feed. No manual cache invalidation or event bus needed.

**Optimistic updates live in the store, not the components.** `toggleLike`/`toggleSave` flip state synchronously, fire the mock request, and roll back + set a transient error message on failure. Any component reading that post id re-renders with the reverted value automatically — the rollback path is exactly the same code as if the user had never tapped it.

## Performance notes

- **List rendering**: `@shopify/flash-list` instead of `FlatList` for cell recycling on a feed that's mostly-similar-height image cards.
- **Per-item subscriptions, not prop drilling**: `PostCard` receives only a `postId` string and selects its own post from the Zustand store. Liking post #3 re-renders exactly one `PostCard` — every other card's props are referentially unchanged, so React (and FlashList's recycler) skips them. This matters more than list-library choice once the feed is a few hundred items long.
- **Memoization**: `PostCard`, `ActionBar` (with a field-level custom comparator), `Avatar`, and `PostImage` are all `React.memo`. Callbacks passed into cards (`onPress`, `onToggleLike`, etc.) are `useCallback`'d in the parent so memoization isn't defeated by a new function identity every render.
- **Images**: `expo-image` for decode-off-main-thread rendering and disk+memory caching (`cachePolicy="memory-disk"`), plus a `recyclingKey` per image so FlashList's view recycling doesn't briefly show a stale photo from the cell's previous item. Feed images are also requested at `~screenWidth × 2` (via a `?w=&h=` query param against the mock CDN) rather than full resolution, to cut decode cost and memory per cell during fast scroll.
- **`removeClippedSubviews`** on the feed list to unmount offscreen cells' native views.

## Trade-offs (given assignment scope)

- **Mock backend decision**: rather than standing up a separate mock server process, the "backend" is an in-process module (`src/api/mockApi.ts`) with artificial latency and an injected failure rate. This keeps `npm start` as the only setup step for you to run/review it, while still exercising every network state (loading, success, failure, retry) the assignment asks for. A real integration would swap this module for real `fetch` calls without touching any component or the store.
- **No persistence**: like/save state resets on app restart (in-memory Zustand only, no AsyncStorage/MMKV). Given the emphasis on runtime state consistency and interaction behavior rather than storage, this was left out to keep the store simple; it's a small addition (`zustand/middleware persist` + AsyncStorage) if needed.
- **Comments are read-only**: the assignment allows mock comment data and async loading, so there's no "post a comment" composer — comments load per-post via the same mock-API pattern as the feed.
- **Single global "action failed" toast**: rather than per-card inline error UI, a failed like/save shows one bottom toast. It's less precise about *which* card failed but stays unobtrusive as specified, and avoids adding error-state fields to every card's render path.
- **Styling**: plain `StyleSheet` objects, no UI kit or styling library — kept dependencies minimal for a scoped assignment.
