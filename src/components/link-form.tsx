"use client";

import { FormEvent, useMemo, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import type { LinkRecord } from "@/types/link";

type LinkFormProps = {
  onLinkCreated: (link: LinkRecord) => void;
};

const CODE_PATTERN = /^[A-Za-z0-9]{6,8}$/;

export function LinkForm({ onLinkCreated }: LinkFormProps) {
  const [url, setUrl] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const codeHelper = useMemo(() => {
    if (!code) return "Leave empty to auto-generate.";
    if (!CODE_PATTERN.test(code)) {
      return "Use 6-8 letters or numbers.";
    }
    return "Looks good!";
  }, [code]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!url) {
      setError("Please enter a destination URL.");
      return;
    }
    if (code && !CODE_PATTERN.test(code)) {
      setError("Codes must be 6-8 letters or numbers.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, code: code || undefined }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "Failed to create link.");
      }
      onLinkCreated(data);
      setUrl("");
      setCode("");
      setSuccess("Short link created!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <label htmlFor="target-url" className="text-sm font-medium text-slate-700">
          Target URL
        </label>
        <input
          id="target-url"
          name="url"
          type="url"
          placeholder="https://example.com/docs"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-base shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          required
        />
      </div>
      <div>
        <label htmlFor="custom-code" className="text-sm font-medium text-slate-700">
          Custom short code (optional)
        </label>
        <input
          id="custom-code"
          name="code"
          placeholder="docs123"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-base shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
        <p
          className={`mt-1 text-sm ${
            code && !CODE_PATTERN.test(code) ? "text-red-600" : "text-slate-500"
          }`}
        >
          {codeHelper}
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-700">
          {success}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Creating...
          </>
        ) : (
          <>
            <Plus className="h-4 w-4" />
            Create link
          </>
        )}
      </button>
    </form>
  );
}

