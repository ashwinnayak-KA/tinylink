import { NextResponse } from "next/server";

const startedAt = Date.now();
const version = "1.0.0";

export async function GET() {
  const uptimeSeconds = Math.round((Date.now() - startedAt) / 1000);
  return NextResponse.json({
    ok: true,
    version,
    uptimeSeconds,
    timestamp: new Date().toISOString(),
  });
}

