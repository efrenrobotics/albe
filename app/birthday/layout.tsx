import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cumpleaños",
};

export default function BirthdayLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
