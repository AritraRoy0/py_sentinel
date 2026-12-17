import type { Metadata } from "next";
import NavBar from "@/components/NavBar";
import "./globals.css";

export const metadata: Metadata = {
  title: "PySentinel",
  description: "Check a Python project's dependencies and code for security problems.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <NavBar />
        <main className="mx-auto w-full max-w-[720px] px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
