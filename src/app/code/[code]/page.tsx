import Link from "next/link";
import { notFound } from "next/navigation";
import { getLink } from "@/lib/links";
import { formatDistanceToNow, format } from "date-fns";

type StatsPageProps = {
  params: Promise<{ code: string }>;
};

export const dynamic = "force-dynamic";

export default async function CodeStatsPage({ params }: StatsPageProps) {
  const { code } = await params;
  const link = await getLink(code);
  if (!link) {
    notFound();
  }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.BASE_URL ?? "";
  const shortUrl = siteUrl
    ? `${siteUrl.replace(/\/$/, "")}/${link.code}`
    : `/${link.code}`;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-8 bg-slate-50 px-4 py-12">
      <div>
        <Link href="/" className="text-sm font-semibold text-blue-600 hover:text-blue-500">
          ← Back to dashboard
        </Link>
        <h1 className="mt-3 text-4xl font-bold text-slate-900">Stats for /{link.code}</h1>
        <p className="mt-2 text-base text-slate-600">
          Target URL:{" "}
          <a
            className="font-medium text-blue-600 underline decoration-dashed underline-offset-4"
            href={link.targetUrl}
            target="_blank"
            rel="noreferrer"
          >
            {link.targetUrl}
          </a>
        </p>
        <p className="mt-1 text-sm text-slate-500">Short URL: {shortUrl}</p>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Total clicks</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{link.totalClicks}</p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Last clicked</p>
          <p className="mt-2 text-xl font-semibold text-slate-900">
            {link.lastClickedAt
              ? `${formatDistanceToNow(new Date(link.lastClickedAt), { addSuffix: true })}`
              : "Not clicked yet"}
          </p>
          {link.lastClickedAt && (
            <p className="text-xs text-slate-500">
              {format(new Date(link.lastClickedAt), "PPpp")}
            </p>
          )}
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Created</p>
          <p className="mt-2 text-xl font-semibold text-slate-900">
            {format(new Date(link.createdAt), "PPpp")}
          </p>
        </article>
      </section>
    </main>
  );
}

