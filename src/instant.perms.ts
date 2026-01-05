// Docs: https://www.instantdb.com/docs/permissions

import type { InstantRules } from "@instantdb/react";

const rules = {
  // Images: Everyone can view, but only admins can add (via API/backend)
  images: {
    allow: {
      view: "true", // Everyone can see images
      create: "false", // Users cannot add images (only via backend/API)
      update: "false", // Images can't be updated by users
      delete: "false", // Images can't be deleted by users
    },
  },

  // Likes: Authenticated users can like/unlike
  likes: {
    allow: {
      view: "true", // Everyone can see likes
      create: "auth.id != null", // Only authenticated users can like
      update: "false", // Likes can't be updated
      delete: "isOwner", // Users can only delete their own likes
    },
    bind: ["isOwner", "auth.id in data.ref('user.id')"],
  },

  // Reactions: Authenticated users can react
  reactions: {
    allow: {
      view: "true", // Everyone can see reactions
      create: "auth.id != null", // Only authenticated users can react
      update: "isOwner", // Users can update their own reactions (change emoji)
      delete: "isOwner", // Users can delete their own reactions
    },
    bind: ["isOwner", "auth.id in data.ref('user.id')"],
  },

  // Comments: Authenticated users can comment
  comments: {
    allow: {
      view: "true", // Everyone can see comments
      create: "auth.id != null", // Only authenticated users can comment
      update: "isAuthor", // Only the author can edit their comment
      delete: "isAuthor", // Only the author can delete their comment
    },
    bind: ["isAuthor", "auth.id in data.ref('author.id')"],
  },

  // Users: Users can update their own profile
  $users: {
    allow: {
      view: "true", // Everyone can see user profiles
      create: "false", // Users are created by auth system
      update: "isOwner", // Users can only update their own profile
      delete: "false", // Users can't be deleted
    },
    bind: ["isOwner", "auth.id == data.id"],
  },
} satisfies InstantRules;

export default rules;
