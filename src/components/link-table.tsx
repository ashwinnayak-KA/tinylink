"use client";

import { useState, useEffect } from "react";
import { Copy, ExternalLink, Search, Trash2 } from "lucide-react";
import type { LinkRecord } from "@/types/link";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

type LinkTableProps = {
  links: LinkRecord[];
  shortUrlBase: string;
  onLinkDeleted: (code: string) => void;
  refreshLinks: () => void;
};

export function LinkTable({ links, shortUrlBase, onLinkDeleted, refreshLinks }: LinkTableProps) {
  const [search, setSearch] = useState("");
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  // Initialize origin from the server-provided shortUrlBase so server and
  // client render match during hydration. After mount update to the true
  // runtime origin so copied links point to the correct host/port.
  const [origin, setOrigin] = useState<string>(shortUrlBase);
  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);
  const filtered = links.filter(
    (link) =>
      link.code.toLowerCase().includes(search.toLowerCase()) ||
      link.targetUrl.toLowerCase().includes(search.toLowerCase()),
  );

  async function handleDelete(code: string) {
    if (!confirm(`Delete the link /${code}? This cannot be undone.`)) {
      return;
    }
    setIsDeleting(code);
    try {
      const response = await fetch(`/api/links/${code}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? "Unable to delete link.");
      }
      onLinkDeleted(code);
      refreshLinks();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to delete link.");
    } finally {
      setIsDeleting(null);
    }
  }

  async function copyLink(value: string, code: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode((current) => (current === code ? null : current)), 2000);
    } catch (error) {
      console.error(error);
      alert("Copy failed. Please copy manually.");
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h2 className="text-lg font-semibold text-slate-900">All links</h2>
        <label className="flex w-full items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 shadow-sm focus-within:border-blue-500 md:w-72">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by code or URL"
            className="w-full bg-transparent text-sm focus:outline-none"
          />
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center">
          <p className="text-sm text-slate-500">No links yet. Try creating one above.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead>
              <tr className="text-xs uppercase tracking-wide text-slate-500">
                <th className="py-3">Short code</th>
                <th className="py-3">Target URL</th>
                <th className="py-3">Clicks</th>
                <th className="py-3">Last clicked</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((link) => {
                const shortUrl = `${origin}/${link.code}`;
                return (
                  <tr key={link.id} className="border-t border-slate-100">
                    <td className="py-3 font-semibold text-slate-900">
                      <div className="flex items-center gap-2">
                        {/* Show the full short URL and open the target in a new tab.
                          We POST to `/api/links/[code]/click` which increments clicks
                          and returns the updated link; the client then opens the
                          returned `targetUrl` so we avoid double-increment and can
                          refresh the dashboard immediately. */}
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              // Call increment API and get updated link
                              const res = await fetch(`/api/links/${link.code}/click`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                              });
                              if (res.ok) {
                                const data = await res.json();
                                // Refresh the parent list so counts update
                                try {
                                  refreshLinks();
                                } catch {}
                                // Open the target URL returned by the increment API
                                if (data?.targetUrl) {
                                  window.open(data.targetUrl, "_blank", "noopener,noreferrer");
                                  return;
                                }
                              }
                            } catch (err) {
                              console.error("Increment error:", err);
                            }
                            // Fallback: open the redirect route if API failed
                            window.open(`/${link.code}`, "_blank", "noopener,noreferrer");
                          }}
                          className="hover:underline text-left"
                        >
                          {shortUrl}
                        </button>
                        <button
                          type="button"
                          className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          onClick={() => copyLink(shortUrl, link.code)}
                          aria-label="Copy short URL"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        {copiedCode === link.code && (
                          <span className="text-xs font-semibold text-emerald-600">Copied!</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3">
                      <a
                        href={link.targetUrl}
                        className="flex max-w-sm items-center gap-1 hover:text-blue-600"
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span className="truncate">{link.targetUrl}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                    <td className="py-3">{link.totalClicks}</td>
                    <td className="py-3">
                      {link.lastClickedAt
                        ? formatDistanceToNow(new Date(link.lastClickedAt), { addSuffix: true })
                        : "Never"}
                    </td>
                    <td className="py-3">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/code/${link.code}`}
                          className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:border-blue-200 hover:text-blue-600"
                        >
                          View stats
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(link.code)}
                          disabled={isDeleting === link.code}
                          className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

