"use client";

import { useEffect, useRef, useCallback } from "react";
import { useImagesStore } from "@/stores/images-store";
import { ImageCard } from "./image-card";
import { Loader2, AlertCircle, ImageIcon } from "lucide-react";

export function ImageGallery() {
  const { images, isLoading, hasMore, error, fetchImages } = useImagesStore();
  const observerTarget = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (images.length === 0) {
      fetchImages();
    }
  }, []);

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [target] = entries;
      if (target.isIntersecting && hasMore && !isLoading) {
        fetchImages();
      }
    },
    [hasMore, isLoading, fetchImages]
  );

  useEffect(() => {
    const element = observerTarget.current;
    if (!element) return;

    const observer = new IntersectionObserver(handleObserver, {
      threshold: 0.1,
      rootMargin: "100px",
    });

    observer.observe(element);

    return () => {
      if (element) {
        observer.unobserve(element);
      }
    };
  }, [handleObserver]);

  if (error && images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 max-w-md text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-900 mb-2">
            Failed to Load Images
          </h3>
          <p className="text-red-700 text-sm mb-4">{error}</p>
          <button
            onClick={() => fetchImages()}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (isLoading && images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-12 w-12 animate-spin text-blue-600 mb-4" />
        <p className="text-gray-600 font-medium">Loading beautiful images...</p>
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <ImageIcon className="h-16 w-16 text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          No Images Found
        </h3>
        <p className="text-gray-500 text-center">
          Start exploring amazing photos from Unsplash
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 space-y-4">
        {images.map((image) => (
          <div key={`gallery-${image.id}`} className="break-inside-avoid">
            <ImageCard image={image} />
          </div>
        ))}
      </div>

      {isLoading && images.length > 0 && (
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      )}

      {error && images.length > 0 && (
        <div className="flex justify-center py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg px-6 py-3 flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            <span className="text-red-700 text-sm">{error}</span>
            <button
              onClick={() => fetchImages()}
              className="ml-2 text-red-600 hover:text-red-700 font-medium text-sm underline"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {!hasMore && images.length > 0 && (
        <div className="flex justify-center py-8">
          <p className="text-gray-500 text-sm">
            You've reached the end! 🎉
          </p>
        </div>
      )}

      <div ref={observerTarget} className="h-10" />
    </div>
  );
}