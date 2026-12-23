"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, User as UserIcon, Mail, Lock, Ticket, CalendarPlus } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import { getDashboardHomeByRole } from "@/lib/constants";
import { sanitizeRedirectPath } from "@/lib/format";
import { registerSchema } from "@/validations/auth.schema";
import { GoogleLoginButton } from "@/components/auth/GoogleLoginButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import type { User } from "@/types";

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading, register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"ATTENDEE" | "ORGANIZER">("ATTENDEE");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const safeRedirect = sanitizeRedirectPath(searchParams.get("redirect"));

  const navigateAfterAuth = (loggedInUser: User) => {
    const target = safeRedirect || getDashboardHomeByRole(loggedInUser.role);
    router.replace(target);
  };

  useEffect(() => {
    if (!isLoading && user) {
      const target = safeRedirect || getDashboardHomeByRole(user.role);
      router.replace(target);
    }
  }, [user, isLoading, safeRedirect, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);

    const parsed = registerSchema.safeParse({ name, email, password, role });
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "");
        if (key && !errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      return;
    }

    setIsSubmitting(true);
    try {
      const createdUser = await register(parsed.data);
      toast.success(`Account created! Welcome, ${createdUser.name}.`);
      navigateAfterAuth(createdUser);
    } catch (err) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        setFormError(err.message);
        toast.error(err.message);
      } else {
        setFormError("Unable to create account right now. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">
          Create your account
        </h1>
        <p className="text-sm text-muted-foreground">
          Join EventHive as an Attendee to book tickets, or as an Organizer to
          host live events.
        </p>
      </div>

      <GoogleLoginButton
        text="signup_with"
        onSuccess={(loggedInUser) => navigateAfterAuth(loggedInUser)}
      />

      <div className="relative flex items-center">
        <Separator className="flex-1" />
        <span className="px-3 text-xs uppercase tracking-wider text-muted-foreground">
          or register with email
        </span>
        <Separator className="flex-1" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {formError && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-sm text-destructive">
            {formError}
          </div>
        )}

        {/* Role Selector Cards */}
        <div className="space-y-1.5">
          <Label>Account Type</Label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              aria-pressed={role === "ATTENDEE"}
              onClick={() => setRole("ATTENDEE")}
              className={`flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-all ${
                role === "ATTENDEE"
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "border-border bg-card hover:border-foreground/30"
              }`}
            >
              <Ticket
                className={`size-4 ${
                  role === "ATTENDEE" ? "text-primary" : "text-muted-foreground"
                }`}
              />
              <span className="text-sm font-semibold">Attendee</span>
              <span className="text-xs text-muted-foreground">
                Discover & buy tickets
              </span>
            </button>
            <button
              type="button"
              aria-pressed={role === "ORGANIZER"}
              onClick={() => setRole("ORGANIZER")}
              className={`flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-all ${
                role === "ORGANIZER"
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "border-border bg-card hover:border-foreground/30"
              }`}
            >
              <CalendarPlus
                className={`size-4 ${
                  role === "ORGANIZER" ? "text-primary" : "text-muted-foreground"
                }`}
              />
              <span className="text-sm font-semibold">Organizer</span>
              <span className="text-xs text-muted-foreground">
                Host & manage events
              </span>
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="name">Full name</Label>
          <div className="relative">
            <UserIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="Jane Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="pl-9"
              aria-invalid={Boolean(fieldErrors.name)}
            />
          </div>
          {fieldErrors.name && (
            <p className="text-xs text-destructive">{fieldErrors.name}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email address</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-9"
              aria-invalid={Boolean(fieldErrors.email)}
            />
          </div>
          {fieldErrors.email && (
            <p className="text-xs text-destructive">{fieldErrors.email}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-9"
              aria-invalid={Boolean(fieldErrors.password)}
            />
          </div>
          {fieldErrors.password && (
            <p className="text-xs text-destructive">{fieldErrors.password}</p>
          )}
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
          Create Account
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={
            safeRedirect
              ? `/login?redirect=${encodeURIComponent(safeRedirect)}`
              : "/login"
          }
          className="font-semibold text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      }
    >
      <RegisterFormContent />
    </Suspense>
  );
}
