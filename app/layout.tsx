import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nanohanans Thumbnail Studio",
  description:
    "Generate expressive video thumbnails with the Nanohanans creative pipeline. Upload a selfie, describe the look, and craft catchy text in seconds."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
