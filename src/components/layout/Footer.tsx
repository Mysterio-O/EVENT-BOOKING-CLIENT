"use client";

import React from "react";
import Link from "next/link";
import { Ticket } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getDashboardHomeByRole } from "@/lib/constants";

export function Footer() {
  const { user, isLoading } = useAuth();
  const dashboardHref = user ? getDashboardHomeByRole(user.role) : "/dashboard";
  return (
    <footer className="border-t border-border/80 bg-card mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Ticket className="size-4" />
              </div>
              <span className="text-base font-bold tracking-tight">
                EventHive
              </span>
            </Link>
            <p className="max-w-sm text-sm text-muted-foreground leading-relaxed">
              Modern event discovery and verified ticket booking platform.
              Real-time seat inventory, Stripe Sandbox checkout, and role-based
              dashboards for Attendees, Organizers, and Admins.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Explore
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/events"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  All Events
                </Link>
              </li>
              <li>
                <Link
                  href="/events?category=CONFERENCE"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Conferences
                </Link>
              </li>
              <li>
                <Link
                  href="/events?category=CONCERT"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Concerts
                </Link>
              </li>
              <li>
                <Link
                  href="/events?category=WORKSHOP"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Workshops
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Account
            </h3>
            <ul className="space-y-2 text-sm">
              {isLoading ? (
                <li className="space-y-2">
                  <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                  <div className="h-4 w-28 animate-pulse rounded bg-muted" />
                </li>
              ) : user ? (
                <>
                  <li>
                    <Link
                      href={dashboardHref}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      My Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/dashboard/profile"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Profile Settings
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link
                      href="/login"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/register"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Create Account
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} EventHive. All rights reserved.</p>
          <p>Powered by Next.js, Express, Prisma &amp; Stripe Sandbox</p>
        </div>
      </div>
    </footer>
  );
}
