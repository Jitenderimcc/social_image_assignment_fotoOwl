"use client";

import { useAuthStore, useUIStore } from "@/stores";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Mail, Lock, User, Loader2, CheckCircle2 } from "lucide-react";

export function AuthPage() {
  // Get state and actions from stores
  const {
    sendMagicCode,
    verifyMagicCode,
    setPendingDisplayName,
  } = useAuthStore();

  const {
    authMode,
    authEmail,
    authCode,
    authDisplayName,
    authIsLoading,
    authError,
    authMessage,
    setAuthMode,
    setAuthEmail,
    setAuthCode,
    setAuthDisplayName,
    setAuthIsLoading,
    setAuthError,
    setAuthMessage,
    switchToSignIn,
    switchToSignUp,
  } = useUIStore();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthIsLoading(true);
    setAuthError("");
    setAuthMessage("");

    const result = await sendMagicCode(authEmail);
    
    if (result.success) {
      setAuthMessage("Check your email for a verification code!");
      setAuthMode("verify");
    } else {
      setAuthError(result.error?.message || "Failed to send magic code. Please try again.");
    }
    
    setAuthIsLoading(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthIsLoading(true);
    setAuthError("");
    setAuthMessage("");

    const result = await sendMagicCode(authEmail);
    
    if (result.success) {
      setAuthMessage("Check your email for a verification code to create your account!");
      // Store display name to be set after verification
      if (authDisplayName) {
        setPendingDisplayName(authDisplayName);
      }
      setAuthMode("verify");
    } else {
      setAuthError(result.error?.message || "Failed to send magic code. Please try again.");
    }
    
    setAuthIsLoading(false);
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthIsLoading(true);
    setAuthError("");
    setAuthMessage("");

    const result = await verifyMagicCode(authEmail, authCode);
    
    if (result.success) {
      setAuthMessage("Successfully logged in!");
      // The user will be automatically redirected after successful login
      // because the parent component checks for auth status
    } else {
      setAuthError(result.error?.message || "Invalid code. Please try again.");
    }
    
    setAuthIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md">
        {authMode === "verify" ? (
          <Card className="shadow-2xl border-0 backdrop-blur-sm bg-white/95">
            <CardHeader className="space-y-1 pb-4">
              <div className="flex justify-center mb-4">
                <div className="h-16 w-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                  <Mail className="h-8 w-8 text-white" />
                </div>
              </div>
              <CardTitle className="text-2xl text-center font-bold">
                Check your email
              </CardTitle>
              <CardDescription className="text-center">
                We sent a verification code to <strong>{authEmail}</strong>
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleVerifyCode}>
              <CardContent className="space-y-4">
                {authMessage && (
                  <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm">
                    <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                    <p>{authMessage}</p>
                  </div>
                )}
                {authError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
                    {authError}
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="code">Verification Code</Label>
                  <Input
                    id="code"
                    type="text"
                    placeholder="Enter 6-digit code"
                    value={authCode}
                    onChange={(e) => setAuthCode(e.target.value)}
                    required
                    maxLength={6}
                    className="text-center text-2xl tracking-widest font-mono"
                    autoFocus
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col space-y-3">
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  disabled={authIsLoading || authCode.length !== 6}
                >
                  {authIsLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    "Verify Code"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => setAuthMode("signin")}
                >
                  Back to Sign In
                </Button>
              </CardFooter>
            </form>
          </Card>
        ) : authMode === "signin" ? (
          <Card className="shadow-2xl border-0 backdrop-blur-sm bg-white/95">
            <CardHeader className="space-y-1 pb-4">
              <div className="flex justify-center mb-4">
                <div className="h-16 w-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                  <Lock className="h-8 w-8 text-white" />
                </div>
              </div>
              <CardTitle className="text-2xl text-center font-bold">
                Welcome Back
              </CardTitle>
              <CardDescription className="text-center">
                Sign in to your account to continue
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSignIn}>
              <CardContent className="space-y-4">
                {authMessage && (
                  <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm">
                    <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                    <p>{authMessage}</p>
                  </div>
                )}
                {authError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
                    {authError}
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      required
                      className="pl-10"
                      autoFocus
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col space-y-3">
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  disabled={authIsLoading}
                >
                  {authIsLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending code...
                    </>
                  ) : (
                    "Continue with Email"
                  )}
                </Button>
                <div className="relative w-full">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-gray-500">
                      Don&apos;t have an account?
                    </span>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={switchToSignUp}
                >
                  Create an account
                </Button>
              </CardFooter>
            </form>
          </Card>
        ) : (
          <Card className="shadow-2xl border-0 backdrop-blur-sm bg-white/95">
            <CardHeader className="space-y-1 pb-4">
              <div className="flex justify-center mb-4">
                <div className="h-16 w-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <User className="h-8 w-8 text-white" />
                </div>
              </div>
              <CardTitle className="text-2xl text-center font-bold">
                Create Account
              </CardTitle>
              <CardDescription className="text-center">
                Join us today and start exploring
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSignUp}>
              <CardContent className="space-y-4">
                {authMessage && (
                  <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm">
                    <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                    <p>{authMessage}</p>
                  </div>
                )}
                {authError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
                    {authError}
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="signup-name">Display Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="signup-name"
                      type="text"
                      placeholder="Your name"
                      value={authDisplayName}
                      onChange={(e) => setAuthDisplayName(e.target.value)}
                      required
                      className="pl-10"
                      autoFocus
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="you@example.com"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      required
                      className="pl-10"
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col space-y-3">
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                  disabled={authIsLoading}
                >
                  {authIsLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </Button>
                <div className="relative w-full">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-gray-500">
                      Already have an account?
                    </span>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={switchToSignIn}
                >
                  Sign in instead
                </Button>
              </CardFooter>
            </form>
          </Card>
        )}
        <p className="text-center text-xs text-gray-500 mt-6">
          By continuing, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}
