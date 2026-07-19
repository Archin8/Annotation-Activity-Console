import type { Metadata } from "next";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Annotation Activity Console",
  description:
    "Internal dashboard for watching and managing annotation tasks in real time.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-secondary-light antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
