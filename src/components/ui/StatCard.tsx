"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  accentClassName?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  accentClassName = "bg-primary/10 text-primary",
}: StatCardProps) {
  return (
    <Card className="border-border/80 shadow-xs">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {title}
            </p>
            <p className="text-2xl font-bold tracking-tight font-mono truncate">
              {value}
            </p>
            {subtitle && (
              <p className="text-xs text-muted-foreground truncate">{subtitle}</p>
            )}
          </div>
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-lg",
              accentClassName
            )}
          >
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
