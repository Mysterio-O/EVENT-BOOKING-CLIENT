"use client";

import React, { useState } from "react";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import type { User } from "@/types";

interface GoogleLoginButtonProps {
  onSuccess: (user: User) => void;
  text?: "signin_with" | "signup_with" | "continue_with";
}

export function GoogleLoginButton({
  onSuccess,
  text = "continue_with",
}: GoogleLoginButtonProps) {
  const { googleLogin } = useAuth();
  const [isPending, setIsPending] = useState(false);

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!clientId) {
    return (
      <p className="rounded-lg border border-dashed border-border bg-muted/40 px-3 py-2 text-center text-xs text-muted-foreground">
        Google Sign-In unavailable (NEXT_PUBLIC_GOOGLE_CLIENT_ID not set)
      </p>
    );
  }

  const handleCredential = async (response: CredentialResponse) => {
    if (!response.credential) {
      toast.error("Google did not return a valid credential.");
      return;
    }

    setIsPending(true);
    try {
      const user = await googleLogin(response.credential);
      toast.success(`Welcome back, ${user.name}!`);
      onSuccess(user);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Google sign-in failed. Please try again.";
      toast.error(message);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div
      className={`flex justify-center ${
        isPending ? "pointer-events-none opacity-60" : ""
      }`}
    >
      <GoogleLogin
        onSuccess={handleCredential}
        onError={() => toast.error("Google sign-in was cancelled or failed.")}
        text={text}
        shape="rectangular"
        theme="outline"
        size="large"
        width="360"
      />
    </div>
  );
}
