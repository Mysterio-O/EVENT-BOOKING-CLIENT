"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle, RefreshCw, Loader2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { CreateBookingResponseData } from "@/types";

function CheckoutCancelContent() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("booking_id");
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetryPayment = async () => {
    if (!bookingId) return;
    setIsRetrying(true);
    try {
      const res = await api.post<CreateBookingResponseData>(
        `/bookings/${bookingId}/checkout`
      );
      if (res.data.checkoutUrl) {
        toast.success("Reopening Stripe Checkout...");
        window.location.assign(res.data.checkoutUrl);
      } else {
        toast.error("Could not generate a new checkout link.");
        setIsRetrying(false);
      }
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Unable to resume checkout. Try from My Bookings."
      );
      setIsRetrying(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <Card className="border-border/80 shadow-sm">
        <CardContent className="p-8 text-center space-y-5">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
            <XCircle className="size-7" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight">
              Payment Not Completed
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your Stripe Checkout session was cancelled and you were not
              charged. Your booking remains saved as{" "}
              <span className="font-semibold text-foreground">Pending</span>{" "}
              until you complete payment or cancel it.
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            {bookingId && (
              <Button
                className="flex-1"
                disabled={isRetrying}
                onClick={handleRetryPayment}
              >
                {isRetrying ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <RefreshCw className="mr-2 size-4" />
                )}
                Retry Stripe Payment
              </Button>
            )}
            <Button variant="outline" className="flex-1" asChild>
              <Link href="/dashboard/attendee/bookings">
                Go to My Bookings
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function CheckoutCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-16">
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      }
    >
      <RoleGuard allowedRoles={["ATTENDEE"]}>
        <CheckoutCancelContent />
      </RoleGuard>
    </Suspense>
  );
}
