"use client";

import { useState, useCallback, useMemo } from "react";
import Image from "next/image";
import { X, Send, Heart, Smile, Download, ExternalLink, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { UnsplashImage } from "@/stores/images-store";
import { db } from "@/lib/db";
import { useAuthStore } from "@/stores";
import { id } from "@instantdb/react";
import dynamic from "next/dynamic";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { EmojiClickData } from "emoji-picker-react";

const EmojiPicker = dynamic(() => import("emoji-picker-react"), { ssr: false });

interface ImageDetailDialogProps {
  image: UnsplashImage | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ImageDetailDialog({
  image,
  open,
  onOpenChange,
}: ImageDetailDialogProps) {
  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const { user } = useAuthStore();

  const { data } = db.useQuery(
    image
      ? {
          likes: {
            $: {
              where: {
                unsplashImageId: image.id,
              },
            },
            user: {},
          },
          reactions: {
            $: {
              where: {
                unsplashImageId: image.id,
              },
            },
            user: {},
          },
          comments: {
            $: {
              where: {
                unsplashImageId: image.id,
              },
              order: {
                createdAt: "desc",
              },
            },
            author: {},
          },
        }
      : null
  );

  const likes = data?.likes || [];
  const reactions = data?.reactions || [];
  const comments = data?.comments || [];

  const userLike = useMemo(() => likes.find((like) => like.user?.id === user?.id), [likes, user?.id]);
  const isLiked = !!userLike;
  const userReaction = useMemo(() => reactions.find((reaction) => reaction.user?.id === user?.id), [reactions, user?.id]);

  const reactionGroups = useMemo(() => reactions.reduce((acc, reaction) => {
    const emoji = reaction.emoji;
    if (!acc[emoji]) {
      acc[emoji] = [];
    }
    acc[emoji].push(reaction);
    return acc;
  }, {} as Record<string, typeof reactions>), [reactions]);

  const handleLike = useCallback(async () => {
    if (!user || !image) return;

    if (isLiked && userLike) {
      await db.transact([db.tx.likes[userLike.id].delete()]);
    } else {
      const likeId = id();
      await db.transact([
        db.tx.likes[likeId]
          .update({
            unsplashImageId: image.id,
            createdAt: Date.now(),
          })
          .link({ user: user.id }),
      ]);
    }
  }, [user, image, isLiked, userLike]);

  const handleEmojiClick = useCallback(async (emojiData: EmojiClickData) => {
    if (!user || !image) return;

    setEmojiPickerOpen(false);

    if (userReaction) {
      await db.transact([
        db.tx.reactions[userReaction.id].update({
          emoji: emojiData.emoji,
        }),
      ]);
    } else {
      const reactionId = id();
      await db.transact([
        db.tx.reactions[reactionId]
          .update({
            unsplashImageId: image.id,
            emoji: emojiData.emoji,
            createdAt: Date.now(),
          })
          .link({ user: user.id }),
      ]);
    }
  }, [user, image, userReaction]);

  const handleRemoveReaction = useCallback(async () => {
    if (!user || !userReaction) return;
    await db.transact([db.tx.reactions[userReaction.id].delete()]);
  }, [user, userReaction]);

  const handleSubmitComment = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !image || !commentText.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const commentId = id();
      await db.transact([
        db.tx.comments[commentId]
          .update({
            unsplashImageId: image.id,
            text: commentText.trim(),
            createdAt: Date.now(),
          })
          .link({ author: user.id }),
      ]);
      setCommentText("");
    } catch (error) {
      console.error("Failed to post comment:", error);
    } finally {
      setIsSubmitting(false);
    }
  }, [user, image, commentText, isSubmitting]);

  const handleDeleteComment = useCallback(async (commentId: string) => {
    await db.transact([db.tx.comments[commentId].delete()]);
  }, []);

  const formatTimeAgo = useCallback((timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return "just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }, []);

  if (!image) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="max-w-none min-w-[80vw] h-[90vh] max-h-[90vh] p-0 gap-0 overflow-hidden"
        onInteractOutside={() => onOpenChange(false)}
      >
        <DialogTitle className="sr-only">
          Image by {image.user.name}
        </DialogTitle>
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr,1fr] h-full">
          {/* Left: Image */}
          <div className="relative bg-black flex items-center justify-center h-[40vh] lg:h-full">
            <Image
              src={image.urls.regular}
              alt={image.alt_description || image.description || "Image"}
              fill
              className="object-contain"
              sizes="(max-width: 1024px) 100vw, 60vw"
              priority
            />
          </div>

          {/* Right: Details and Comments */}
          <div className="flex flex-col h-[50vh] lg:h-full bg-white overflow-hidden">
            {/* Header */}
            <div className="p-3 sm:p-4 border-b flex-shrink-0">
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <Image
                    src={image.user.profile_image.medium}
                    alt={image.user.name}
                    width={32}
                    height={32}
                    className="rounded-full flex-shrink-0 sm:w-10 sm:h-10"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-xs sm:text-sm truncate">{image.user.name}</p>
                    <button
                      onClick={() =>
                        window.open(
                          `https://unsplash.com/@${image.user.username}`,
                          "_blank"
                        )
                      }
                      className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
                    >
                      @{image.user.username}
                      <ExternalLink className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="flex-shrink-0"
                  onClick={() =>
                    window.open(`${image.urls.full}&force=true`, "_blank")
                  }
                >
                  <Download className="h-4 w-4" />
                </Button>
              </div>

              {(image.description || image.alt_description) && (
                <p className="text-xs sm:text-sm text-gray-700 line-clamp-2">
                  {image.description || image.alt_description}
                </p>
              )}
            </div>

            {/* Reactions Bar */}
            <div className="p-2 sm:p-3 border-b flex items-center gap-1.5 sm:gap-2 flex-wrap flex-shrink-0 overflow-x-auto">
              <button
                onClick={handleLike}
                disabled={!user}
                className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full transition-all duration-200 text-xs sm:text-sm ${
                  isLiked
                    ? "bg-red-50 text-red-600 hover:bg-red-100"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                } ${!user ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <Heart className={`h-3 w-3 sm:h-4 sm:w-4 ${isLiked ? "fill-current" : ""}`} />
                <span className="font-medium">{likes.length}</span>
              </button>

              {Object.entries(reactionGroups).map(([emoji, reactionList]) => {
                const isUserReaction = reactionList.some(
                  (r) => r.user?.id === user?.id
                );
                return (
                  <button
                    key={emoji}
                    onClick={() => {
                      if (isUserReaction) {
                        handleRemoveReaction();
                      }
                    }}
                    className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full transition-all duration-200 text-xs sm:text-sm ${
                      isUserReaction
                        ? "bg-blue-50 text-blue-600 ring-2 ring-blue-200"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    <span className="text-sm sm:text-base">{emoji}</span>
                    <span className="font-medium">
                      {reactionList.length}
                    </span>
                  </button>
                );
              })}

              <Popover open={emojiPickerOpen} onOpenChange={setEmojiPickerOpen}>
                <PopoverTrigger asChild>
                  <button
                    disabled={!user}
                    className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all duration-200 ${
                      !user ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    <Smile className="h-3 w-3 sm:h-4 sm:w-4" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 border-0" align="start">
                  <EmojiPicker
                    onEmojiClick={handleEmojiClick}
                    width={320}
                    height={400}
                    searchPlaceHolder="Search emoji..."
                    previewConfig={{ showPreview: false }}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Comments Section */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4">
              {comments.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-sm">No comments yet</p>
                  <p className="text-xs mt-1">Be the first to comment!</p>
                </div>
              ) : (
                comments.map((comment) => (
                  <div key={comment.id} className="flex gap-2 sm:gap-3 group">
                    <div className="flex-shrink-0">
                      {comment.author?.email && (
                        <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-semibold">
                          {comment.author.email[0].toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                        <p className="text-xs sm:text-sm font-semibold truncate">
                          {comment.author?.displayName || comment.author?.email?.split('@')[0] || "User"}
                        </p>
                        <span className="text-xs text-gray-500 flex-shrink-0">
                          {formatTimeAgo(comment.createdAt)}
                        </span>
                        {comment.author?.id === user?.id && (
                          <button
                            onClick={() => handleDeleteComment(comment.id)}
                            className="text-xs text-red-500 hover:text-red-700 opacity-0 group-hover:opacity-100 transition-opacity ml-auto"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-gray-700 mt-1 whitespace-pre-wrap break-words">
                        {comment.text}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Comment Input */}
            <div className="p-2 sm:p-3 md:p-4 border-t bg-gray-50 flex-shrink-0">
              {user ? (
                <form onSubmit={handleSubmitComment} className="flex gap-2">
                  <Textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add a comment..."
                    className="flex-1 min-h-[50px] sm:min-h-[60px] max-h-[100px] sm:max-h-[120px] resize-none text-xs sm:text-sm"
                    disabled={isSubmitting}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    disabled={!commentText.trim() || isSubmitting}
                    className="flex-shrink-0 h-9 w-9 sm:h-10 sm:w-10"
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
                    ) : (
                      <Send className="h-3 w-3 sm:h-4 sm:w-4" />
                    )}
                  </Button>
                </form>
              ) : (
                <div className="text-center py-3 sm:py-4 text-gray-500 text-xs sm:text-sm">
                  Sign in to comment
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}