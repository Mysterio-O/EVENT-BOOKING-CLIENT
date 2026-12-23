"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Ticket,
  LayoutDashboard,
  Compass,
  Calendar,
  PlusCircle,
  ClipboardList,
  Users,
  CreditCard,
  User as UserIcon,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ROLE_LABELS, ROLE_NAV_ITEMS, type NavItem } from "@/lib/constants";
import { getInitials } from "@/lib/format";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const ICON_MAP: Record<NavItem["icon"], React.ComponentType<{ className?: string }>> = {
  "layout-dashboard": LayoutDashboard,
  ticket: Ticket,
  compass: Compass,
  calendar: Calendar,
  "plus-circle": PlusCircle,
  "clipboard-list": ClipboardList,
  users: Users,
  "credit-card": CreditCard,
  user: UserIcon,
};

interface DashboardSidebarProps {
  onNavigate?: () => void;
}

export function DashboardSidebar({ onNavigate }: DashboardSidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  if (!user) return null;

  const navItems = ROLE_NAV_ITEMS[user.role] || [];

  const isItemActive = (href: string) => {
    if (
      href === "/dashboard/attendee" ||
      href === "/dashboard/organizer" ||
      href === "/dashboard/admin"
    ) {
      return pathname === href;
    }
    if (href === "/events") {
      return pathname === "/events";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 group"
        >
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Ticket className="size-4" />
          </div>
          <span className="text-base font-bold tracking-tight">EventHive</span>
        </Link>
        <Badge variant="secondary" className="text-[10px] font-semibold">
          {ROLE_LABELS[user.role]}
        </Badge>
      </div>

      {/* Role-specific navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {ROLE_LABELS[user.role]} Menu
        </p>
        {navItems.map((item) => {
          const Icon = ICON_MAP[item.icon];
          const active = isItemActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon
                className={`size-4 shrink-0 ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}

        <div className="pt-4 mt-4 border-t border-sidebar-border">
          <Link
            href="/"
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <ExternalLink className="size-3.5" />
            Public Storefront
          </Link>
        </div>
      </nav>

      {/* User footer */}
      <div className="border-t border-sidebar-border p-4 space-y-3">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar className="size-9 border border-border shrink-0">
            <AvatarImage src={user.avatarUrl || undefined} alt={user.name} />
            <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold leading-tight">
              {user.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-start text-muted-foreground hover:text-destructive"
          onClick={() => logout("/")}
        >
          <LogOut className="mr-2 size-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
