import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    hasDatabaseUrl: !!process.env.DATABASE_URL,
    databaseUrlLength: process.env.DATABASE_URL?.length ?? 0,
    databaseUrlPreview: process.env.DATABASE_URL
      ? `${process.env.DATABASE_URL.substring(0, 30)}...`
      : "NOT SET",
    baseUrl: process.env.BASE_URL,
    publicSiteUrl: process.env.NEXT_PUBLIC_SITE_URL,
  });
}

