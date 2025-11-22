import { NextResponse } from "next/server";
import { incrementAndFetchLink } from "@/lib/links";
import { codeParamSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const parsed = codeParamSchema.safeParse({ code });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid code." }, { status: 400 });
  }

  const link = await incrementAndFetchLink(parsed.data.code);
  if (!link) {
    return NextResponse.json({ error: "Link not found." }, { status: 404 });
  }
  return NextResponse.json(link);
}
