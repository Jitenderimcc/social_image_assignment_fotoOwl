"use client";

import { useState, useCallback, useMemo } from "react";
import { Heart, Download, ExternalLink, Smile, MessageCircle } from "lucide-react";
import type { UnsplashImage } from "@/stores/images-store";
import Image from "next/image";
import { db } from "@/lib/db";
import { useAuthStore } from "@/stores";
import { id } from "@instantdb/react";
import dynamic from "next/dynamic";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { EmojiClickData } from "emoji-picker-react";
import { ImageDetailDialog } from "./image-detail-dialog";

const EmojiPicker = dynamic(() => import("emoji-picker-react"), { ssr: false });

interface ImageCardProps {
  image: UnsplashImage;
}

export function ImageCard({ image }: ImageCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { user } = useAuthStore();

  const { data } = db.useQuery({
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
      },
    },
  });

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
    if (!user) return;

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
  }, [user, isLiked, userLike, image.id]);

  const handleEmojiClick = useCallback(async (emojiData: EmojiClickData) => {
    if (!user) return;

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
  }, [user, userReaction, image.id]);

  const handleRemoveReaction = useCallback(async () => {
    if (!user || !userReaction) return;
    await db.transact([db.tx.reactions[userReaction.id].delete()]);
  }, [user, userReaction]);

  const handleDownload = useCallback(() => {
    window.open(`${image.urls.full}&force=true`, "_blank");
  }, [image.urls.full]);

  const handleViewProfile = useCallback(() => {
    window.open(`https://unsplash.com/@${image.user.username}`, "_blank");
  }, [image.user.username]);

  return (
    <>
      <div className="group relative overflow-hidden rounded-xl bg-gray-100 shadow-md hover:shadow-2xl transition-all duration-300">
        <div 
          className="relative aspect-[3/4] overflow-hidden cursor-pointer"
          onClick={() => setDialogOpen(true)}
        >
          {!imageLoaded && (
            <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-gray-200 to-gray-300" />
          )}
          <Image
            src={image.urls.regular}
            alt={image.alt_description || image.description || "Unsplash image"}
            fill
            className={`object-cover transition-all duration-500 group-hover:scale-110 ${
              imageLoaded ? "opacity-100" : "opacity-0"
            }`}
            onLoad={() => setImageLoaded(true)}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute top-4 right-4 flex gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDownload();
              }}
              className="p-2 rounded-full bg-white/90 text-gray-700 hover:bg-white backdrop-blur-md transition-all duration-200"
            >
              <Download className="h-5 w-5" />
            </button>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="flex items-center gap-3">
              <Image
                src={image.user.profile_image.medium}
                alt={image.user.name}
                width={40}
                height={40}
                className="rounded-full ring-2 ring-white/50"
              />
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-sm truncate">
                  {image.user.name}
                </p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleViewProfile();
                  }}
                  className="text-white/80 text-xs hover:text-white flex items-center gap-1 transition-colors"
                >
                  @{image.user.username}
                  <ExternalLink className="h-3 w-3" />
                </button>
              </div>
            </div>
            {(image.description || image.alt_description) && (
              <p className="text-white/90 text-xs mt-2 line-clamp-2">
                {image.description || image.alt_description}
              </p>
            )}
          </div>
        </div>
        </div>

        {/* Reactions and Likes Bar */}
        <div className="bg-white p-2 sm:p-3 flex items-center justify-between gap-1.5 sm:gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          {/* Like Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleLike();
            }}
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

          {/* Emoji Reactions */}
          {Object.entries(reactionGroups).map(([emoji, reactionList]) => {
            const isUserReaction = reactionList.some((r) => r.user?.id === user?.id);
            return (
              <button
                key={emoji}
                onClick={(e) => {
                  e.stopPropagation();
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
                <span className="font-medium">{reactionList.length}</span>
              </button>
            );
          })}

          {/* Add Reaction Button */}
          <Popover open={emojiPickerOpen} onOpenChange={setEmojiPickerOpen}>
            <PopoverTrigger asChild>
              <button
                onClick={(e) => e.stopPropagation()}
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

          {/* Comments Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setDialogOpen(true);
            }}
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all duration-200 text-xs sm:text-sm"
          >
            <MessageCircle className="h-3 w-3 sm:h-4 sm:w-4" />
            {comments.length > 0 && (
              <span className="font-medium">{comments.length}</span>
            )}
          </button>
        </div>
        </div>
      </div>

      <ImageDetailDialog
        image={image}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </>
  );
}