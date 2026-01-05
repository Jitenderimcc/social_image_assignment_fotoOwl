// Docs: https://www.instantdb.com/docs/modeling-data

import { i } from "@instantdb/react";

const _schema = i.schema({
  entities: {
    // Built-in user entity for authentication
    $users: i.entity({
      email: i.string().unique().indexed().optional(),
      displayName: i.string().optional(),
      avatarURL: i.string().optional(),
    }),

    // Images from Unsplash - only added via API/admin, not by users
    images: i.entity({
      unsplashId: i.string().unique().indexed(),
      url: i.string(), // Full image URL
      thumbnailUrl: i.string(), // Thumbnail for grid display
      description: i.string().optional(),
      altDescription: i.string().optional(),
      photographer: i.string(), // Unsplash photographer name
      photographerUrl: i.string(), // Link to photographer profile
      width: i.number(),
      height: i.number(),
      createdAt: i.number().indexed(), // Timestamp when added to our app
    }),

    // Likes on images - linked to authenticated users
    likes: i.entity({
      unsplashImageId: i.string().indexed(), // Link to Unsplash image
      createdAt: i.number().indexed(),
    }),

    // Emoji reactions on images - linked to authenticated users
    reactions: i.entity({
      unsplashImageId: i.string().indexed(), // Link to Unsplash image
      emoji: i.string().indexed(), // The emoji character (😍, 🔥, 👍, etc.)
      createdAt: i.number().indexed(),
    }),

    // Comments on images - linked to authenticated users
    comments: i.entity({
      unsplashImageId: i.string().indexed(), // Link to Unsplash image
      text: i.string(),
      createdAt: i.number().indexed(),
      updatedAt: i.number().optional(),
    }),
  },
  links: {
    // Link likes to images
    imageLikes: {
      forward: {
        on: "likes",
        has: "one",
        label: "image",
        onDelete: "cascade",
      },
      reverse: {
        on: "images",
        has: "many",
        label: "likes",
      },
    },

    // Link likes to users (who liked)
    userLikes: {
      forward: {
        on: "likes",
        has: "one",
        label: "user",
      },
      reverse: {
        on: "$users",
        has: "many",
        label: "likes",
      },
    },

    // Link reactions to images
    imageReactions: {
      forward: {
        on: "reactions",
        has: "one",
        label: "image",
        onDelete: "cascade",
      },
      reverse: {
        on: "images",
        has: "many",
        label: "reactions",
      },
    },

    // Link reactions to users (who reacted)
    userReactions: {
      forward: {
        on: "reactions",
        has: "one",
        label: "user",
      },
      reverse: {
        on: "$users",
        has: "many",
        label: "reactions",
      },
    },

    // Link comments to images
    imageComments: {
      forward: {
        on: "comments",
        has: "one",
        label: "image",
        onDelete: "cascade",
      },
      reverse: {
        on: "images",
        has: "many",
        label: "comments",
      },
    },

    // Link comments to users (author)
    userComments: {
      forward: {
        on: "comments",
        has: "one",
        label: "author",
      },
      reverse: {
        on: "$users",
        has: "many",
        label: "comments",
      },
    },
  },
});

// This helps Typescript display nicer intellisense
type _AppSchema = typeof _schema;
interface AppSchema extends _AppSchema {}
const schema: AppSchema = _schema;

export type { AppSchema };
export default schema;
