import { NextResponse } from "next/server";
import { deleteLink, getLink } from "@/lib/links";
import { codeParamSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const parsed = codeParamSchema.safeParse({ code });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().formErrors.join(", ") },
      { status: 400 },
    );
  }
  const link = await getLink(parsed.data.code);
  if (!link) {
    return NextResponse.json({ error: "Link not found." }, { status: 404 });
  }
  return NextResponse.json(link);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const parsed = codeParamSchema.safeParse({ code });
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid code." },
      { status: 400 },
    );
  }
  try {
    await deleteLink(parsed.data.code);
    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json({ error: "Link not found." }, { status: 404 });
  }
}

