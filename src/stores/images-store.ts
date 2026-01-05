import { create } from "zustand";

export interface UnsplashImage {
  id: string;
  urls: {
    raw: string;
    full: string;
    regular: string;
    small: string;
    thumb: string;
  };
  alt_description: string | null;
  description: string | null;
  user: {
    name: string;
    username: string;
    profile_image: {
      small: string;
      medium: string;
      large: string;
    };
  };
  likes: number;
  width: number;
  height: number;
}

interface ImagesState {
  images: UnsplashImage[];
  page: number;
  isLoading: boolean;
  hasMore: boolean;
  error: string | null;
  fetchImages: () => Promise<void>;
  reset: () => void;
}

const UNSPLASH_ACCESS_KEY = process.env.NEXT_PUBLIC_UNSPLASH_ACCESS_KEY || "";
const IMAGES_PER_PAGE = 20;

export const useImagesStore = create<ImagesState>((set, get) => ({
  images: [],
  page: 1,
  isLoading: false,
  hasMore: true,
  error: null,

  fetchImages: async () => {
    const { isLoading, hasMore, page } = get();
    
    if (isLoading || !hasMore) return;

    set({ isLoading: true, error: null });

    try {
      const response = await fetch(
        `https://api.unsplash.com/photos?page=${page}&per_page=${IMAGES_PER_PAGE}&order_by=popular`,
        {
          headers: {
            Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch images");
      }

      const newImages: UnsplashImage[] = await response.json();

      set((state) => {
        const existingIds = new Set(state.images.map(img => img.id));
        const uniqueNewImages = newImages.filter(img => !existingIds.has(img.id));
        
        return {
          images: [...state.images, ...uniqueNewImages],
          page: state.page + 1,
          isLoading: false,
          hasMore: newImages.length === IMAGES_PER_PAGE,
        };
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : "Failed to fetch images",
      });
    }
  },

  reset: () => {
    set({
      images: [],
      page: 1,
      isLoading: false,
      hasMore: true,
      error: null,
    });
  },
}));