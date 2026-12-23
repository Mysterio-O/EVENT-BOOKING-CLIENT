import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Organizer Dashboard",
};

export default function OrganizerSegmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
