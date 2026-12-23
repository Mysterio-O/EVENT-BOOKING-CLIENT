import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Attendee Dashboard",
};

export default function AttendeeSegmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
