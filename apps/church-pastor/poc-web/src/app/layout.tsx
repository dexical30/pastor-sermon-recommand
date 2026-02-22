import type { Metadata } from "next";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Sanctuary AI – A quiet space for your soul",
  description:
    "Whether you're seeking comfort, wisdom, or just a listening ear, this space is sacred and safe for you.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
