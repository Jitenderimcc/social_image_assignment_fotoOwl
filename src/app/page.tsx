"use client";

import { useAuthStore } from "@/stores";
import { AuthPage } from "@/components/auth-page";
import { LoadingScreen } from "@/components/loading-screen";
import { ErrorScreen } from "@/components/error-screen";
import { AppHeader } from "@/components/app-header";
import { MainDashboard } from "@/components/main-dashboard";

function App() {
  const { isLoading, user, error } = useAuthStore();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (error) {
    return <ErrorScreen message={error.message} />;
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <AppHeader />
      <MainDashboard />
    </div>
  );
}

export default App;
