"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import { ROLE_LABELS } from "@/lib/constants";
import { formatDate, getInitials } from "@/lib/format";
import { updateProfileSchema } from "@/validations/auth.schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { User } from "@/types";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();

  const [name, setName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setAvatarUrl(user.avatarUrl || "");
    }
  }, [user]);

  if (!user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    const parsed = updateProfileSchema.safeParse({
      name,
      avatarUrl: avatarUrl.trim(),
    });

    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "");
        if (key && !errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      return;
    }

    setIsSaving(true);
    try {
      await api.patch<User>("/users/me", {
        name: parsed.data.name,
        avatarUrl: parsed.data.avatarUrl === "" ? null : parsed.data.avatarUrl,
      });
      await refreshUser();
      toast.success("Profile updated successfully.");
    } catch (err) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        toast.error(err.message);
      } else {
        toast.error("Failed to update profile.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Profile</h1>
        <p className="text-sm text-muted-foreground">
          Update your display name and profile avatar across EventHive.
        </p>
      </div>

      <Card className="border-border/80 shadow-xs">
        <CardHeader className="flex flex-row items-center gap-4 pb-4">
          <Avatar className="size-16 border border-border">
            <AvatarImage src={avatarUrl || undefined} alt={name || user.name} />
            <AvatarFallback className="bg-primary/10 text-lg font-bold text-primary">
              {getInitials(name || user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1 min-w-0">
            <CardTitle className="text-lg truncate">{user.name}</CardTitle>
            <CardDescription className="truncate">{user.email}</CardDescription>
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
              <Badge variant="outline" className="text-xs">
                Joined {formatDate(user.createdAt)}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="profile-name">Full Name</Label>
              <Input
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={Boolean(fieldErrors.name)}
              />
              {fieldErrors.name && (
                <p className="text-xs text-destructive">{fieldErrors.name}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-email">Email Address</Label>
              <Input id="profile-email" value={user.email} disabled />
              <p className="text-xs text-muted-foreground">
                Email addresses cannot be changed after registration.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-avatar">
                Avatar URL <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="profile-avatar"
                type="url"
                placeholder="https://api.dicebear.com/9.x/initials/svg?seed=Jane"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                aria-invalid={Boolean(fieldErrors.avatarUrl)}
              />
              {fieldErrors.avatarUrl && (
                <p className="text-xs text-destructive">
                  {fieldErrors.avatarUrl}
                </p>
              )}
            </div>

            <div className="pt-2">
              <Button type="submit" disabled={isSaving}>
                {isSaving ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <Save className="mr-2 size-4" />
                )}
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
