import React from "react";
import Link from "next/link";
import { Ticket, ShieldCheck, Zap, Sparkles } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Left editorial showcase panel */}
      <div className="hidden lg:flex flex-col justify-between bg-zinc-950 text-zinc-50 p-12 relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, #e11d48 0%, transparent 45%), radial-gradient(circle at 80% 80%, #f97316 0%, transparent 40%)",
          }}
        />
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Ticket className="size-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">EventHive</span>
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <p className="font-mono text-xs uppercase tracking-widest text-rose-400">
            Verified Live Ticketing
          </p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Every seat accounted for. Every ticket verified in real time.
          </h1>
          <p className="text-sm leading-relaxed text-zinc-400">
            Browse curated conferences, concerts, and workshops, check out
            securely via Stripe Sandbox, and track ticket approvals from one
            unified workspace.
          </p>

          <div className="grid gap-3 pt-4 border-t border-zinc-800">
            <div className="flex items-center gap-3 text-sm text-zinc-300">
              <ShieldCheck className="size-4 text-rose-400 shrink-0" />
              <span>Atomic seat inventory prevents overselling</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-zinc-300">
              <Zap className="size-4 text-rose-400 shrink-0" />
              <span>Server-verified Stripe Checkout & instant receipts</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-zinc-300">
              <Sparkles className="size-4 text-rose-400 shrink-0" />
              <span>Dedicated dashboards for Attendees, Organizers & Admins</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-zinc-500">
          © {new Date().getFullYear()} EventHive Platform. Built with Next.js &
          Express.
        </div>
      </div>

      {/* Right auth form container */}
      <div className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Ticket className="size-5" />
              </div>
              <span className="text-lg font-bold tracking-tight">
                EventHive
              </span>
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
