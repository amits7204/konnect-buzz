import { Author, Comment, Post } from '../types';

const AUTHORS: Author[] = [
  { id: 'u1', name: 'Mina Park', avatarUrl: 'https://i.pravatar.cc/150?img=1' },
  { id: 'u2', name: 'Daniel Cho', avatarUrl: 'https://i.pravatar.cc/150?img=12' },
  { id: 'u3', name: 'Sofia Reyes', avatarUrl: 'https://i.pravatar.cc/150?img=5' },
  { id: 'u4', name: 'Kenji Watanabe', avatarUrl: 'https://i.pravatar.cc/150?img=15' },
  { id: 'u5', name: 'Aiden Murphy', avatarUrl: 'https://i.pravatar.cc/150?img=33' },
  { id: 'u6', name: 'Priya Nair', avatarUrl: 'https://i.pravatar.cc/150?img=47' },
  { id: 'u7', name: 'Leo Fischer', avatarUrl: 'https://i.pravatar.cc/150?img=51' },
  { id: 'u8', name: 'Hana Kim', avatarUrl: 'https://i.pravatar.cc/150?img=9' },
];

const LOCATIONS = [
  'Jeju Island, South Korea',
  'Kyoto, Japan',
  'Santorini, Greece',
  'Banff, Canada',
  'Bali, Indonesia',
  'Lisbon, Portugal',
  'Queenstown, New Zealand',
  'Reykjavik, Iceland',
  'Cape Town, South Africa',
  'Seoul, South Korea',
  undefined,
];

const CAPTIONS = [
  'Sunrise hike paid off — worth every step. 🌄',
  'Found the best hole-in-the-wall noodle shop today.',
  'Slow mornings and even slower coffee here.',
  'This view will live in my head rent-free forever.',
  'Three flights, two layovers, one unforgettable sunset.',
  'Locals told us to skip the tourist spot — glad we listened.',
  'Rainy day, better mood. Travel isn’t always sunshine.',
  'Packed a whole trip into a long weekend.',
  'The kind of quiet you can only find off-season.',
  'Still thinking about this street food stall.',
];

// Deterministic-ish picsum photos so the same postId always resolves to the same image,
// which keeps the FlashList image cache/recycling stable across pagination.
function imageFor(seed: number, w = 1080, h = 1080): string {
  return `https://picsum.photos/seed/konnect-${seed}/${w}/${h}`;
}

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

const TOTAL_POSTS = 240;

function buildPost(index: number): Post {
  const author = pick(AUTHORS, index * 7 + 3);
  const hasImage = index % 9 !== 0; // occasional text-only post
  const location = pick(LOCATIONS, index * 5 + 1);
  const hoursAgo = index * 3 + (index % 5);

  return {
    id: `post-${index}`,
    author,
    text: pick(CAPTIONS, index * 11 + 2),
    imageUrl: hasImage ? imageFor(index) : undefined,
    imageAspectRatio: 1,
    location,
    createdAt: new Date(Date.now() - hoursAgo * 60 * 60 * 1000).toISOString(),
    likeCount: (index * 37) % 4200,
    commentCount: (index * 13) % 180,
    isLiked: false,
    isSaved: false,
  };
}

export const ALL_POSTS: Post[] = Array.from({ length: TOTAL_POSTS }, (_, i) => buildPost(i));

const COMMENT_TEXTS = [
  'This is stunning, adding it to my bucket list!',
  'Okay but how was the food??',
  'I was just there last month, so beautiful.',
  'The lighting in this shot is unreal.',
  'Take me with you next time 😭',
  'Which camera/phone did you shoot this on?',
  'This popped up at the perfect time, needed travel inspo.',
  'Underrated spot, glad more people are seeing it.',
];

export function buildComments(postId: string): Comment[] {
  const seed = Number(postId.split('-')[1] ?? 0);
  const count = 3 + (seed % 6);
  return Array.from({ length: count }, (_, i) => {
    const author = pick(AUTHORS, seed * 3 + i * 9 + 1);
    return {
      id: `${postId}-comment-${i}`,
      postId,
      author,
      text: pick(COMMENT_TEXTS, seed + i * 4),
      createdAt: new Date(Date.now() - (i + 1) * 40 * 60 * 1000).toISOString(),
    };
  });
}
