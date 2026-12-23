"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getDashboardHomeByRole } from "@/lib/constants";
import { SkeletonStatGrid } from "@/components/ui/SkeletonCard";

export default function DashboardIndexPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(getDashboardHomeByRole(user.role));
    }
  }, [user, isLoading, router]);

  return <SkeletonStatGrid count={4} />;
}
