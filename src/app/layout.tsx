import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.BASE_URL ??
  "http://localhost:3000";

export const metadata: Metadata = {
  title: "TinyLink | Short links with insights",
  description:
    "TinyLink lets you shorten URLs, track clicks, and manage your link inventory with a clean interface.",
  metadataBase: new URL(siteUrl),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} bg-slate-50 text-slate-900 antialiased`}>
        <div className="flex min-h-screen flex-col">
          <nav className="border-b border-slate-200 bg-white/80 backdrop-blur">
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
              <Link href="/" className="text-lg font-bold tracking-tight text-slate-900">
                TinyLink
              </Link>
              <div className="flex items-center gap-6 text-sm font-semibold">
                <Link href="/" className="text-slate-600 hover:text-slate-900">
                  Dashboard
                </Link>
                <Link href="/healthz" className="text-slate-600 hover:text-slate-900">
                  Health
                </Link>
              </div>
            </div>
          </nav>
          <div className="flex-1">{children}</div>
          <footer className="border-t border-slate-200 bg-white">
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-6 text-sm text-slate-500">
              <p>© {new Date().getFullYear()} TinyLink</p>
              <p>Made with Next.js, Prisma, and Neon/Postgres.</p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
