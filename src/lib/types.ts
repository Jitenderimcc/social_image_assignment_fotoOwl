// Type utilities for InstantDB entities (Auth-based version)
import type { InstaQLEntity } from "@instantdb/react";
import type { AppSchema } from "../instant.schema";

// Base entity types
export type User = InstaQLEntity<AppSchema, "$users">;
export type Image = InstaQLEntity<AppSchema, "images">;
export type Like = InstaQLEntity<AppSchema, "likes">;
export type Reaction = InstaQLEntity<AppSchema, "reactions">;
export type Comment = InstaQLEntity<AppSchema, "comments">;

// Extended types with relations
export type ImageWithDetails = InstaQLEntity<
  AppSchema,
  "images",
  {
    likes: { user: {} };
    reactions: { user: {} };
    comments: { author: {}; $: { order: { createdAt: "desc" } } };
  }
>;

export type ImageWithFullDetails = InstaQLEntity<
  AppSchema,
  "images",
  {
    likes: { user: {} };
    reactions: { user: {} };
    comments: { author: {} };
  }
>;

export type CommentWithAuthor = InstaQLEntity<
  AppSchema,
  "comments",
  { author: {} }
>;

export type LikeWithUser = InstaQLEntity<AppSchema, "likes", { user: {} }>;

export type ReactionWithUser = InstaQLEntity<
  AppSchema,
  "reactions",
  { user: {} }
>;

// Unsplash API types
export interface UnsplashImage {
  id: string;
  width: number;
  height: number;
  description: string | null;
  alt_description: string | null;
  urls: {
    raw: string;
    full: string;
    regular: string;
    small: string;
    thumb: string;
  };
  user: {
    name: string;
    username: string;
    links: {
      html: string;
    };
  };
}

export interface UnsplashSearchResponse {
  total: number;
  total_pages: number;
  results: UnsplashImage[];
}

// Helper type for emoji reactions
export const EMOJI_OPTIONS = [
  "❤️",
  "👍",
  "🔥",
  "😍",
  "😂",
  "👏",
  "🎉",
  "🤩",
  "🙌",
  "✨",
] as const;

export type EmojiOption = (typeof EMOJI_OPTIONS)[number];

// Helper to count reactions by emoji type
export interface ReactionCount {
  emoji: string;
  count: number;
  hasUserReacted: boolean;
}

export function groupReactionsByEmoji(
  reactions: ReactionWithUser[],
  userId: string
): ReactionCount[] {
  const grouped = reactions.reduce((acc, reaction) => {
    if (!acc[reaction.emoji]) {
      acc[reaction.emoji] = {
        emoji: reaction.emoji,
        count: 0,
        hasUserReacted: false,
      };
    }
    acc[reaction.emoji].count++;
    if (reaction.user?.id === userId) {
      acc[reaction.emoji].hasUserReacted = true;
    }
    return acc;
  }, {} as Record<string, ReactionCount>);

  return Object.values(grouped).sort((a, b) => b.count - a.count);
}
