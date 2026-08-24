export interface Author {
  id: string;
  name: string;
  avatarUrl: string;
}

export interface Post {
  id: string;
  author: Author;
  text: string;
  imageUrl?: string;
  imageAspectRatio?: number;
  location?: string;
  createdAt: string; // ISO timestamp
  likeCount: number;
  commentCount: number;
  isLiked: boolean;
  isSaved: boolean;
}

export interface Comment {
  id: string;
  postId: string;
  author: Author;
  text: string;
  createdAt: string;
}

export interface FeedPage {
  posts: Post[];
  nextCursor: number | null;
}
