"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { EventCard } from "@/components/events/EventCard";
import {
  EventFilterBar,
  type EventFilterState,
} from "@/components/events/EventFilterBar";
import { Pagination } from "@/components/ui/Pagination";
import { SkeletonCard } from "@/components/ui/SkeletonCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import type { EventItem, PaginationMeta } from "@/types";

const DEFAULT_LIMIT = 9;

function EventsListingContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState<EventFilterState>({
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    city: searchParams.get("city") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    sortBy: searchParams.get("sortBy") || "eventDate",
    sortOrder: searchParams.get("sortOrder") || "asc",
  });
  const [page, setPage] = useState<number>(
    Math.max(1, Number(searchParams.get("page")) || 1)
  );
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search);
  const [debouncedCity, setDebouncedCity] = useState(filters.city);

  const [events, setEvents] = useState<EventItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debounce text inputs (350ms) before syncing URL and querying backend
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
      setDebouncedCity(filters.city);
    }, 350);
    return () => clearTimeout(timer);
  }, [filters.search, filters.city]);

  // Sync URL query params as single source of truth
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
    if (filters.category) params.set("category", filters.category);
    if (debouncedCity.trim()) params.set("city", debouncedCity.trim());
    if (filters.minPrice) params.set("minPrice", filters.minPrice);
    if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
    if (filters.sortBy !== "eventDate") params.set("sortBy", filters.sortBy);
    if (filters.sortOrder !== "asc") params.set("sortOrder", filters.sortOrder);
    if (page > 1) params.set("page", String(page));

    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [
    debouncedSearch,
    debouncedCity,
    filters.category,
    filters.minPrice,
    filters.maxPrice,
    filters.sortBy,
    filters.sortOrder,
    page,
    pathname,
    router,
  ]);

  const fetchEvents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get<EventItem[]>("/events", {
        skipAuth: true,
        params: {
          search: debouncedSearch.trim() || undefined,
          category: filters.category || undefined,
          city: debouncedCity.trim() || undefined,
          minPrice: filters.minPrice || undefined,
          maxPrice: filters.maxPrice || undefined,
          sortBy: filters.sortBy,
          sortOrder: filters.sortOrder,
          page,
          limit: DEFAULT_LIMIT,
        },
      });
      setEvents(res.data || []);
      setMeta(res.meta || null);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load events. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    debouncedSearch,
    debouncedCity,
    filters.category,
    filters.minPrice,
    filters.maxPrice,
    filters.sortBy,
    filters.sortOrder,
    page,
  ]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchEvents());
  }, [fetchEvents]);

  const handleFilterChange = (patch: Partial<EventFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const handleReset = () => {
    setFilters({
      search: "",
      category: "",
      city: "",
      minPrice: "",
      maxPrice: "",
      sortBy: "eventDate",
      sortOrder: "asc",
    });
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-1">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
          Live Event Catalog
        </p>
        <h1 className="text-3xl font-bold tracking-tight">Explore Events</h1>
        <p className="text-sm text-muted-foreground">
          Server-side search, filtering, sorting, and pagination across all
          published EventHive listings.
        </p>
      </div>

      <EventFilterBar
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleReset}
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchEvents} />
      ) : events.length === 0 ? (
        <EmptyState
          title="No events match your filters"
          description="Try adjusting your search keywords, category, city, or price range."
          actionLabel="Reset Filters"
          onAction={handleReset}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
          <Pagination
            meta={meta}
            onPageChange={(nextPage) => {
              setPage(nextPage);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      )}
    </div>
  );
}

export default function EventsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      }
    >
      <EventsListingContent />
    </Suspense>
  );
}
