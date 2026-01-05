"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Heart, MessageCircle, Smile, Activity, X } from "lucide-react";
import { db } from "@/lib/db";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useAuthStore } from "@/stores";
import { ImageDetailDialog } from "./image-detail-dialog";
import type { UnsplashImage } from "@/stores/images-store";

type ActivityType = "like" | "comment" | "reaction";

interface Activity {
  id: string;
  type: ActivityType;
  timestamp: number;
  unsplashImageId: string;
  userName: string;
  userEmail: string;
  userId: string;
  emoji?: string;
  commentText?: string;
  imageData?: UnsplashImage;
}

interface StoredActivity extends Activity {
  shown: boolean;
}

export function LiveFeed() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [storedActivities, setStoredActivities] = useState<StoredActivity[]>(
    []
  );
  const [floatingActivities, setFloatingActivities] = useState<Activity[]>([]);
  const { user } = useAuthStore();
  const previousActivityIds = useRef<Set<string>>(new Set());

  const { data } = db.useQuery({
    likes: {
      $: {
        order: { createdAt: "desc" },
      },
      user: {},
    },
    comments: {
      $: {
        order: { createdAt: "desc" },
      },
      author: {},
    },
    reactions: {
      $: {
        order: { createdAt: "desc" },
      },
      user: {},
    },
  });

  const likes = data?.likes || [];
  const comments = data?.comments || [];
  const reactions = data?.reactions || [];

  const fetchImageData = useCallback(
    async (unsplashId: string): Promise<UnsplashImage | null> => {
      try {
        const response = await fetch(
          `https://api.unsplash.com/photos/${unsplashId}`,
          {
            headers: {
              Authorization: `Client-ID ${process.env.NEXT_PUBLIC_UNSPLASH_ACCESS_KEY}`,
            },
          }
        );
        if (response.ok) {
          const imageData = await response.json();
          return {
            id: imageData.id,
            urls: {
              raw: imageData.urls.raw,
              full: imageData.urls.full,
              regular: imageData.urls.regular,
              small: imageData.urls.small,
              thumb: imageData.urls.thumb,
            },
            alt_description: imageData.alt_description,
            description: imageData.description,
            user: {
              name: imageData.user.name,
              username: imageData.user.username,
              profile_image: {
                small: imageData.user.profile_image.small,
                medium: imageData.user.profile_image.medium,
                large: imageData.user.profile_image.large,
              },
            },
            likes: imageData.likes,
            width: imageData.width,
            height: imageData.height,
          };
        }
      } catch (error) {
        console.error("Failed to fetch image data:", error);
      }
      return null;
    },
    []
  );

  useEffect(() => {
    const processActivities = async () => {
      const currentActivities: Activity[] = [
        ...likes.map((like) => ({
          id: `like-${like.id}`,
          type: "like" as ActivityType,
          timestamp: like.createdAt,
          unsplashImageId: like.unsplashImageId,
          userName:
            like.user?.displayName || like.user?.email?.split("@")[0] || "User",
          userEmail: like.user?.email || "",
          userId: like.user?.id || "",
        })),
        ...comments.map((comment) => ({
          id: `comment-${comment.id}`,
          type: "comment" as ActivityType,
          timestamp: comment.createdAt,
          unsplashImageId: comment.unsplashImageId,
          userName:
            comment.author?.displayName ||
            comment.author?.email?.split("@")[0] ||
            "User",
          userEmail: comment.author?.email || "",
          userId: comment.author?.id || "",
          commentText: comment.text,
        })),
        ...reactions.map((reaction) => ({
          id: `reaction-${reaction.id}`,
          type: "reaction" as ActivityType,
          timestamp: reaction.createdAt,
          unsplashImageId: reaction.unsplashImageId,
          userName:
            reaction.user?.displayName ||
            reaction.user?.email?.split("@")[0] ||
            "User",
          userEmail: reaction.user?.email || "",
          userId: reaction.user?.id || "",
          emoji: reaction.emoji,
        })),
      ]
        .filter((activity) => activity.userId && activity.userId !== user?.id)
        .sort((a, b) => b.timestamp - a.timestamp);

      const currentActivityIds = new Set(currentActivities.map((a) => a.id));
      const newActivities: Activity[] = [];

      for (const activity of currentActivities) {
        if (!previousActivityIds.current.has(activity.id)) {
          const imageData = await fetchImageData(activity.unsplashImageId);
          if (imageData) {
            newActivities.push({ ...activity, imageData });
          }
        }
      }

      if (newActivities.length > 0) {
        setFloatingActivities((prev) =>
          [...newActivities.slice(0, 3), ...prev].slice(0, 3)
        );

        newActivities.forEach((activity, index) => {
          setTimeout(() => {
            setFloatingActivities((prev) =>
              prev.filter((a) => a.id !== activity.id)
            );
          }, 5000 + index * 100);
        });
      }

      const activitiesWithImages = await Promise.all(
        currentActivities.slice(0, 50).map(async (activity) => {
          const existing = storedActivities.find((a) => a.id === activity.id);
          if (existing) {
            return existing;
          }
          const imageData = await fetchImageData(activity.unsplashImageId);
          return {
            ...activity,
            imageData,
            shown: previousActivityIds.current.has(activity.id),
          };
        })
      );
      setStoredActivities(
        activitiesWithImages.map((activity) => ({
          ...activity,
          // If imageData is null, set to undefined to match type
          imageData:
            activity.imageData === null ? undefined : activity.imageData,
        }))
      );
      previousActivityIds.current = currentActivityIds;
    };

    processActivities();
  }, [likes, comments, reactions, user?.id]);

  const formatTimeAgo = useCallback((timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 10) return "just now";
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }, []);

  const getActivityIcon = useCallback((type: ActivityType) => {
    switch (type) {
      case "like":
        return <Heart className="h-4 w-4 text-red-500 fill-current" />;
      case "comment":
        return <MessageCircle className="h-4 w-4 text-blue-500" />;
      case "reaction":
        return <Smile className="h-4 w-4 text-yellow-500" />;
    }
  }, []);

  const getActivityText = useCallback((activity: Activity) => {
    switch (activity.type) {
      case "like":
        return "liked a photo";
      case "comment":
        return "commented on a photo";
      case "reaction":
        return `reacted ${activity.emoji} to a photo`;
    }
  }, []);

  const handleActivityClick = useCallback((unsplashImageId: string) => {
    setSelectedImageId(unsplashImageId);
    setDialogOpen(true);
  }, []);

  const selectedImage: UnsplashImage | null = useMemo(
    () =>
      selectedImageId
        ? storedActivities.find((a) => a.unsplashImageId === selectedImageId)
            ?.imageData || null
        : null,
    [selectedImageId, storedActivities]
  );

  return (
    <>
      {/* Floating Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <Button
          onClick={() => setIsExpanded(true)}
          className="h-14 w-14 rounded-full shadow-2xl bg-gradient-to-br from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 transition-all duration-300 hover:scale-110 relative"
          size="icon"
        >
          <Activity className="h-6 w-6 text-white" />
          {storedActivities.length > 0 && (
            <span className="absolute -top-1 -right-1 h-6 w-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold animate-pulse">
              {storedActivities.length > 99 ? "99+" : storedActivities.length}
            </span>
          )}
        </Button>
      </div>

      {/* Floating Notifications */}
      <div className="fixed bottom-24 right-6 z-30 space-y-2">
        {floatingActivities.map((activity, index) => (
          <div
            key={activity.id}
            onClick={(e) => {
              e.stopPropagation();
              handleActivityClick(activity.unsplashImageId);
            }}
            className="bg-white rounded-xl shadow-2xl p-3 flex items-center gap-3 animate-in slide-in-from-right duration-300 border-2 border-purple-200 max-w-[320px] cursor-pointer hover:scale-105 transition-transform pointer-events-auto"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {activity.userEmail?.[0]?.toUpperCase() || "?"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 mb-0.5">
                {getActivityIcon(activity.type)}
                <p className="text-sm font-bold text-gray-900 truncate">
                  {activity.userName}
                </p>
              </div>
              <p className="text-xs text-gray-600 truncate">
                {getActivityText(activity)}
              </p>
            </div>
            {activity.imageData && (
              <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 ring-2 ring-purple-200">
                <Image
                  src={activity.imageData.urls.thumb}
                  alt="Activity"
                  fill
                  className="object-cover"
                  sizes="48px"
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Expanded Modal */}
      {isExpanded && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-[80vh] shadow-2xl overflow-hidden border-2 border-purple-200 animate-in zoom-in-95 duration-300">
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4 flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <Activity className="h-6 w-6 text-white" />
                <h3 className="text-white font-bold text-xl">
                  Live Activity Feed
                </h3>
                <span className="bg-white/20 text-white text-sm px-3 py-1 rounded-full font-semibold">
                  {storedActivities.length}
                </span>
              </div>
              <Button
                onClick={() => setIsExpanded(false)}
                variant="ghost"
                size="icon"
                className="h-9 w-9 text-white hover:bg-white/20 rounded-full"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="max-h-[calc(80vh-80px)] overflow-y-auto bg-gray-50">
              {storedActivities.length === 0 ? (
                <div className="p-12 text-center">
                  <Activity className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-base font-medium">
                    No activity yet
                  </p>
                  <p className="text-gray-400 text-sm mt-2">
                    Activity from other users will appear here
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {storedActivities.map((activity) => (
                    <div
                      key={activity.id}
                      onClick={() => {
                        handleActivityClick(activity.unsplashImageId);
                        setIsExpanded(false);
                      }}
                      className="p-5 hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 cursor-pointer transition-all duration-200 group bg-white"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0">
                          <div className="h-12 w-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white text-base font-bold shadow-lg group-hover:scale-110 transition-transform duration-200 ring-2 ring-purple-100">
                            {activity.userEmail?.[0]?.toUpperCase() || "?"}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5">
                            {getActivityIcon(activity.type)}
                            <p className="text-base font-bold text-gray-900 truncate">
                              {activity.userName}
                            </p>
                          </div>
                          <p className="text-sm text-gray-600 mb-1 font-medium">
                            {getActivityText(activity)}
                          </p>
                          {activity.type === "comment" &&
                            activity.commentText && (
                              <p className="text-sm text-gray-700 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-3 mt-2 line-clamp-2 italic border border-purple-100">
                                "{activity.commentText}"
                              </p>
                            )}
                          <p className="text-xs text-gray-400 mt-2 font-semibold uppercase tracking-wide">
                            {formatTimeAgo(activity.timestamp)}
                          </p>
                        </div>
                        {activity.imageData && (
                          <div className="flex-shrink-0 group-hover:scale-110 transition-transform duration-200">
                            <div className="relative w-16 h-16 rounded-lg overflow-hidden shadow-md ring-2 ring-purple-200">
                              <Image
                                src={activity.imageData.urls.thumb}
                                alt="Activity image"
                                fill
                                className="object-cover"
                                sizes="64px"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      <ImageDetailDialog
        image={selectedImage}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </>
  );
}
