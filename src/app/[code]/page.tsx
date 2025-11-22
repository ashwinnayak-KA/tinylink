import { notFound, redirect } from "next/navigation";
import { incrementAndFetchLink } from "@/lib/links";

type RedirectPageProps = {
  params: Promise<{ code: string }>;
};

export const dynamic = "force-dynamic";

export default async function RedirectPage({ params }: RedirectPageProps) {
  const { code } = await params;
  const link = await incrementAndFetchLink(code);
  if (!link) {
    notFound();
  }
  redirect(link.targetUrl);
}

