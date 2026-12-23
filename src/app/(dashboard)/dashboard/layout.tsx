"use client";

import React, { Suspense, useState } from "react";
import { Menu, Ticket } from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SkeletonStatGrid, SkeletonTable } from "@/components/ui/SkeletonCard";

function DashboardShell({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <RoleGuard>
      <div className="flex min-h-screen bg-background">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-md"
        >
          Skip to main content
        </a>
        {/* Desktop persistent sidebar */}
        <aside className="hidden lg:block lg:w-64 lg:shrink-0 border-r border-sidebar-border sticky top-0 h-screen">
          <DashboardSidebar />
        </aside>

        {/* Main content column */}
        <div className="flex flex-1 flex-col min-w-0">
          {/* Mobile topbar */}
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur-xs lg:hidden">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Ticket className="size-4" />
              </div>
              <span className="font-bold text-sm">EventHive Dashboard</span>
            </div>
            <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Open navigation"
                  />
                }
              >
                <Menu className="size-5" />
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0">
                <SheetTitle className="sr-only">Dashboard Navigation</SheetTitle>
                <DashboardSidebar onNavigate={() => setDrawerOpen(false)} />
              </SheetContent>
            </Sheet>
          </header>

          <main
            id="main-content"
            className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[90vw] w-full mx-auto"
          >
            {children}
          </main>
        </div>
      </div>
    </RoleGuard>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-6 space-y-6 max-w-[90vw] w-full mx-auto">
          <SkeletonStatGrid count={4} />
          <SkeletonTable rows={4} />
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
