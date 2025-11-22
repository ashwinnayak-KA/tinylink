"use client";

import { useCallback, useEffect, useState } from "react";
import type { LinkRecord } from "@/types/link";
import { LinkForm } from "./link-form";
import { LinkTable } from "./link-table";

type LinksDashboardProps = {
  initialLinks: LinkRecord[];
  shortUrlBase: string;
};

export function LinksDashboard({ initialLinks, shortUrlBase }: LinksDashboardProps) {
  const [links, setLinks] = useState<LinkRecord[]>(initialLinks);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [health, setHealth] = useState<{
    ok: boolean;
    version: string;
    uptimeSeconds: number;
    timestamp: string;
  } | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [healthLoading, setHealthLoading] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    setLastRefreshed(new Date());
  }, []);

  const refreshLinks = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch("/api/links");
      if (!response.ok) {
        throw new Error("Unable to refresh links.");
      }
      const data = await response.json();
      setLinks(data);
      setLastRefreshed(new Date());
    } catch (error) {
      console.error(error);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const handleLinkCreated = useCallback(
    (link: LinkRecord) => {
      setLinks((prev) => [link, ...prev]);
    },
    [setLinks],
  );

  const handleLinkDeleted = useCallback(
    (code: string) => {
      setLinks((prev) => prev.filter((link) => link.code !== code));
    },
    [setLinks],
  );

  const checkHealth = useCallback(async () => {
    setHealthLoading(true);
    setHealthError(null);
    try {
      const response = await fetch("/healthz");
      if (!response.ok) {
        throw new Error("Health check failed.");
      }
      const data = await response.json();
      setHealth(data);
    } catch (error) {
      setHealthError(error instanceof Error ? error.message : "Unable to fetch health.");
    } finally {
      setHealthLoading(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  function formatUptime(seconds?: number) {
    if (!seconds && seconds !== 0) return "—";
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hours}h ${minutes}m ${secs}s`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row">
        <div className="w-full lg:w-2/5">
          <LinkForm onLinkCreated={handleLinkCreated} />
        </div>
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:w-3/5">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
            System status
          </p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900">Health & uptime</h2>
          <div className="mt-4 space-y-2 text-sm text-slate-600">
            <p>
              Status:{" "}
              <span className="font-semibold text-slate-900">
                {healthLoading
                  ? "Checking…"
                  : health?.ok
                    ? "Operational"
                    : healthError
                      ? "Unavailable"
                      : "Degraded"}
              </span>
            </p>
            <p>Version: {health?.version ?? "—"}</p>
            <p>Uptime: {formatUptime(health?.uptimeSeconds)}</p>
            <p>
              Last refreshed:{" "}
              {isRefreshing
                ? "Refreshing..."
                : !isMounted || !lastRefreshed
                  ? "—"
                  : lastRefreshed.toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    })}
            </p>
            {healthError && <p className="text-sm text-red-600">{healthError}</p>}
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={refreshLinks}
              className="inline-flex items-center rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-900"
            >
              Refresh links
            </button>
            <button
              type="button"
              onClick={checkHealth}
              className="inline-flex items-center rounded-full border border-slate-800 bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Check health
            </button>
          </div>
        </div>
      </div>

      <LinkTable
        links={links}
        shortUrlBase={shortUrlBase}
        onLinkDeleted={handleLinkDeleted}
        refreshLinks={refreshLinks}
      />
    </div>
  );
}

