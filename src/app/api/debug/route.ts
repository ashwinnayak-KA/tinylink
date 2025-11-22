import { NextResponse } from "next/server";

export async function GET() {
  try {
    // Test 1: Basic response
    const test1 = "Basic response works";
    
    // Test 2: Environment variables
    const hasDbUrl = !!process.env.DATABASE_URL;
    const dbUrlPreview = process.env.DATABASE_URL?.substring(0, 30) ?? "NOT SET";
    
    // Test 3: Try importing Prisma
    let prismaTest = "Not tested";
    try {
      const { prisma } = await import("@/lib/prisma");
      prismaTest = "Prisma imported successfully";
      
      // Test 4: Try a simple query
      try {
        const count = await prisma.link.count();
        prismaTest = `Prisma query works - found ${count} links`;
      } catch (queryError) {
        prismaTest = `Prisma query failed: ${queryError instanceof Error ? queryError.message : String(queryError)}`;
      }
    } catch (importError) {
      prismaTest = `Prisma import failed: ${importError instanceof Error ? importError.message : String(importError)}`;
    }
    
    return NextResponse.json({
      status: "ok",
      tests: {
        basic: test1,
        env: {
          hasDatabaseUrl: hasDbUrl,
          databaseUrlPreview: dbUrlPreview,
        },
        prisma: prismaTest,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 },
    );
  }
}

