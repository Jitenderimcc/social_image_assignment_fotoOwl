"use client";

import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { useAuthStore } from "@/stores";

export function AppHeader() {
  const { user, signOut } = useAuthStore();
  const userEmail = user?.email;

  return (
    <header className="border-b bg-white/80 backdrop-blur-sm shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm sm:text-base flex-shrink-0">
            {userEmail?.[0].toUpperCase() || "U"}
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base md:text-lg font-semibold text-gray-900">
              Welcome back!
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 truncate">{userEmail}</p>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={signOut}
          className="gap-1.5 sm:gap-2 flex-shrink-0 text-xs sm:text-sm h-8 sm:h-9 px-2 sm:px-4"
        >
          <LogOut className="h-3 w-3 sm:h-4 sm:w-4" />
          <span className="hidden sm:inline">Sign Out</span>
        </Button>
      </div>
    </header>
  );
}