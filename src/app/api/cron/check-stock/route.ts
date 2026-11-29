import { NextRequest, NextResponse } from "next/server";
import { checkAndDispatchStockAlertPush } from "@/lib/push";

/**
 * Background Stock Alert Checker
 *
 * Triggered automatically by Vercel Cron (every 5 minutes).
 * Can also be triggered manually:
 *   curl http://localhost:3000/api/cron/check-stock
 *
 * On Vercel, the cron system sends the `Authorization: Bearer <CRON_SECRET>` header
 * when CRON_SECRET is configured in Environment Variables.
 */
export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }
  }

  try {
    const result = await checkAndDispatchStockAlertPush();
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Cron check-stock error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  return GET(request);
}
