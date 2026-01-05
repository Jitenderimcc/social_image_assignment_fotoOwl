"use client";

import { ImageGallery } from "./image-gallery";
import { LiveFeed } from "./live-feed";
import { Image as ImageIcon, Sparkles } from "lucide-react";

export function MainDashboard() {
  return (
    <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-8">
      <div className="mb-4 sm:mb-6 md:mb-8">
        <div className="flex items-center gap-2 sm:gap-3 mb-2">
          <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center flex-shrink-0">
            <ImageIcon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-1.5 sm:gap-2">
              <span className="truncate">Discover Amazing Photos</span>
              <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 text-yellow-500 flex-shrink-0" />
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 line-clamp-1 sm:line-clamp-none">
              Explore stunning images from talented photographers around the world
            </p>
          </div>
        </div>
      </div>

      <ImageGallery />
      <LiveFeed />
    </main>
  );
}