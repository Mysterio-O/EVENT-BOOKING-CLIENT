import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Explore Events",
  description:
    "Search, filter, sort, and browse upcoming conferences, concerts, workshops, sports, and meetups on EventHive.",
};

export default function EventsSegmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
