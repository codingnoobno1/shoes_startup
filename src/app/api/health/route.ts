import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(
    {
      status: "UP",
      service: "lucabrasi-storefront",
      timestamp: new Date().toISOString(),
    },
    { status: 200 },
  );
}
