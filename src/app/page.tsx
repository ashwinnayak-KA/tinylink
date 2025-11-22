import { listLinks } from "@/lib/links";
import type { LinkDTO } from "@/lib/links";
import { LinksDashboard } from "@/components/links-dashboard";

export const dynamic = "force-dynamic";

export default async function Home() {
  let links: LinkDTO[] = [];
  try {
    links = await listLinks();
  } catch (error) {
    console.error("Error loading links:", error);
    links = [];
  }
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.BASE_URL ??
    "http://localhost:3000";
  const shortUrlBase = siteUrl.replace(/\/$/, "");

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-12">
        <header className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 p-10 text-white shadow-2xl shadow-slate-900/20">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
            TinyLink
          </p>
          <h1 className="mt-4 text-4xl font-bold sm:text-5xl">
            Short links with clear insights.
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-200">
            Create branded short links, monitor click-through performance, and manage your link
            inventory from one clean dashboard.
          </p>
          <div className="mt-6 text-sm text-slate-300">
            Base URL:&nbsp;
            <span className="font-semibold text-white">{shortUrlBase}</span>
          </div>
        </header>

        <LinksDashboard initialLinks={links} shortUrlBase={shortUrlBase} />
      </div>
    </main>
  );
}
