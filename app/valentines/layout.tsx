import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "San Valentín",
};

export default function ValentinesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
