import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ticket Checkout",
};

export default function CheckoutSegmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
