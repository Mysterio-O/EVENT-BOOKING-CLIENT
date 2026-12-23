import Link from "next/link";
import { Ticket, ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-16 text-center bg-background">
      <div className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Ticket className="size-8" />
      </div>
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
        Error 404
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        This page is not on the guest list
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        The event or dashboard page you are looking for may have moved, been
        removed, or never existed.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link href="/">
            <ArrowLeft className="mr-2 size-4" />
            Back to Home
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/events">
            <Compass className="mr-2 size-4" />
            Browse Events
          </Link>
        </Button>
      </div>
    </div>
  );
}
