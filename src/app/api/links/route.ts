import { NextResponse } from "next/server";
import { createLink, listLinks, DuplicateCodeError } from "@/lib/links";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const links = await listLinks();
    return NextResponse.json(links);
  } catch (error) {
    console.error("Error in GET /api/links:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to fetch links." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const link = await createLink(payload);
    return NextResponse.json(link, { status: 201 });
  } catch (error) {
    if (error instanceof DuplicateCodeError) {
      return NextResponse.json(
        { error: "Short code already exists. Please pick another one." },
        { status: 409 },
      );
    }
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Unable to create link." }, { status: 500 });
  }
}

