"use client";

import React, { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EVENT_CATEGORIES } from "@/lib/constants";

export interface EventFilterState {
  search: string;
  category: string;
  city: string;
  minPrice: string;
  maxPrice: string;
  sortBy: string;
  sortOrder: string;
}

interface EventFilterBarProps {
  filters: EventFilterState;
  onChange: (patch: Partial<EventFilterState>) => void;
  onReset: () => void;
}

export function EventFilterBar({
  filters,
  onChange,
  onReset,
}: EventFilterBarProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.category ||
      filters.city ||
      filters.minPrice ||
      filters.maxPrice ||
      filters.sortBy !== "eventDate" ||
      filters.sortOrder !== "asc"
  );

  const sortValue = `${filters.sortBy}:${filters.sortOrder}`;

  const handleSortChange = (val: string) => {
    const [sortBy, sortOrder] = val.split(":");
    onChange({ sortBy, sortOrder });
  };

  return (
    <div className="rounded-xl border border-border/80 bg-card p-4 shadow-xs space-y-3">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search events by title, venue, or city"
            placeholder="Search events by title, venue, or city..."
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            className="pl-9"
          />
        </div>

        {/* Category Select */}
        <Select
          value={filters.category || "ALL"}
          onValueChange={(val) =>
            onChange({ category: val === "ALL" ? "" : val })
          }
        >
          <SelectTrigger aria-label="Filter by category" className="w-full md:w-44">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Categories</SelectItem>
            {EVENT_CATEGORIES.map((cat) => (
              <SelectItem key={cat.value} value={cat.value}>
                {cat.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Sort Select */}
        <Select value={sortValue} onValueChange={handleSortChange}>
          <SelectTrigger aria-label="Sort events" className="w-full md:w-48">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="eventDate:asc">Date: Soonest First</SelectItem>
            <SelectItem value="eventDate:desc">Date: Latest First</SelectItem>
            <SelectItem value="price:asc">Price: Low to High</SelectItem>
            <SelectItem value="price:desc">Price: High to Low</SelectItem>
            <SelectItem value="createdAt:desc">Newest Added</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9"
            onClick={() => setShowAdvanced((prev) => !prev)}
          >
            <SlidersHorizontal className="mr-1.5 size-3.5" />
            Filters
          </Button>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-9 text-muted-foreground hover:text-foreground"
              onClick={onReset}
            >
              <X className="mr-1 size-3.5" />
              Reset
            </Button>
          )}
        </div>
      </div>

      {showAdvanced && (
        <div className="grid grid-cols-1 gap-3 border-t border-border/70 pt-3 sm:grid-cols-3">
          <Input
            aria-label="Filter by city"
            placeholder="Filter by city (e.g., Dhaka, Austin)"
            value={filters.city}
            onChange={(e) => onChange({ city: e.target.value })}
          />
          <Input
            type="number"
            min={0}
            aria-label="Minimum ticket price"
            placeholder="Min price ($)"
            value={filters.minPrice}
            onChange={(e) => onChange({ minPrice: e.target.value })}
          />
          <Input
            type="number"
            min={0}
            aria-label="Maximum ticket price"
            placeholder="Max price ($)"
            value={filters.maxPrice}
            onChange={(e) => onChange({ maxPrice: e.target.value })}
          />
        </div>
      )}
    </div>
  );
}
