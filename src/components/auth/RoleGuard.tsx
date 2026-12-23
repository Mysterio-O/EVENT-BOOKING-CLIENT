"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getDashboardHomeByRole } from "@/lib/constants";
import { SkeletonStatGrid, SkeletonTable } from "@/components/ui/SkeletonCard";
import type { Role } from "@/types";

interface RoleGuardProps {
  allowedRoles?: Role[];
  children: React.ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      const query = searchParams.toString();
      const intended = query ? `${pathname}?${query}` : pathname;
      router.replace(`/login?redirect=${encodeURIComponent(intended)}`);
      return;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      router.replace(getDashboardHomeByRole(user.role));
    }
  }, [user, isLoading, allowedRoles, router, pathname, searchParams]);

  if (isLoading || !user) {
    return (
      <div className="space-y-6 p-6">
        <SkeletonStatGrid count={4} />
        <SkeletonTable rows={4} />
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="space-y-6 p-6">
        <SkeletonStatGrid count={4} />
      </div>
    );
  }

  return <>{children}</>;
}
