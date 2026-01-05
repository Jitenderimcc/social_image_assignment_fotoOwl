import { id } from "@instantdb/react";
import { db } from "./db";

export async function toggleLike(
  unsplashImageId: string,
  existingLikes: any[],
  userId: string
) {
  const existingLike = existingLikes.find((like) => like.user?.id === userId);

  if (existingLike) {
    await db.transact([db.tx.likes[existingLike.id].delete()]);
  } else {
    const likeId = id();
    await db.transact([
      db.tx.likes[likeId]
        .update({
          unsplashImageId,
          createdAt: Date.now(),
        })
        .link({ user: userId }),
    ]);
  }
}

export async function setReaction(
  unsplashImageId: string,
  emoji: string,
  existingReactions: any[],
  userId: string
) {
  const existingReaction = existingReactions.find((r) => r.user?.id === userId);

  if (existingReaction) {
    if (existingReaction.emoji === emoji) {
      await db.transact([db.tx.reactions[existingReaction.id].delete()]);
    } else {
      await db.transact([
        db.tx.reactions[existingReaction.id].update({ emoji }),
      ]);
    }
  } else {
    const reactionId = id();
    await db.transact([
      db.tx.reactions[reactionId]
        .update({
          unsplashImageId,
          emoji,
          createdAt: Date.now(),
        })
        .link({ user: userId }),
    ]);
  }
}

export async function removeReaction(
  imageId: string,
  existingReactions: any[],
  userId: string
) {
  const existingReaction = existingReactions.find((r) => r.user?.id === userId);

  if (existingReaction) {
    await db.transact([db.tx.reactions[existingReaction.id].delete()]);
  }
}

export async function addComment(
  unsplashImageId: string,
  text: string,
  userId: string
) {
  const commentId = id();

  await db.transact([
    db.tx.comments[commentId]
      .update({
        unsplashImageId,
        text,
        createdAt: Date.now(),
      })
      .link({ author: userId }),
  ]);

  return commentId;
}

export async function editComment(
  commentId: string,
  newText: string,
  commentAuthorId: string,
  currentUserId: string
) {
  if (currentUserId !== commentAuthorId) {
    throw new Error("Cannot edit comment from different user");
  }

  await db.transact([
    db.tx.comments[commentId].update({
      text: newText,
      updatedAt: Date.now(),
    }),
  ]);
}

export async function deleteComment(
  commentId: string,
  commentAuthorId: string,
  currentUserId: string
) {
  if (currentUserId !== commentAuthorId) {
    throw new Error("Cannot delete comment from different user");
  }

  await db.transact([db.tx.comments[commentId].delete()]);
}

export function hasCurrentUserLiked(likes: any[], userId: string): boolean {
  return likes.some((like) => like.user?.id === userId);
}

export function getCurrentUserReaction(
  reactions: any[],
  userId: string
): string | null {
  const reaction = reactions.find((r) => r.user?.id === userId);
  return reaction?.emoji || null;
}

export function isCurrentUserComment(
  commentAuthorId: string,
  userId: string
): boolean {
  return commentAuthorId === userId;
}
