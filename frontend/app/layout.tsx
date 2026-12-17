import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PySentinel",
  description: "Check a Python project's dependencies and code for security problems.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}