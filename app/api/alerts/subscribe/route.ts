import { NextResponse } from "next/server";
import { normalizeAlertEmail } from "@/lib/alertConsent.mjs";
import { alertSignupEnabled, requestAlertSignup } from "@/lib/alertSignupServer";
import { isReportingServiceId } from "@/lib/outageReports";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!alertSignupEnabled) return NextResponse.json({ error: "メール通知は準備中です。" }, { status: 503 });
  if (Number(request.headers.get("content-length") || 0) > 2048) {
    return NextResponse.json({ error: "入力内容が大きすぎます。" }, { status: 413 });
  }
  try {
    const body = await request.json() as { email?: unknown; serviceId?: unknown; consent?: unknown; website?: unknown };
    const email = normalizeAlertEmail(body.email);
    if (!email || typeof body.serviceId !== "string" || !isReportingServiceId(body.serviceId) || body.consent !== true || body.website) {
      return NextResponse.json({ error: "メールアドレスと同意内容を確認してください。" }, { status: 400 });
    }
    const outcome = await requestAlertSignup(request, body.serviceId, email);
    if (outcome === "limited") return NextResponse.json({ error: "時間をおいてから再度お試しください。" }, { status: 429 });
    return NextResponse.json({ message: "確認メールが届いた場合は、記載のリンクから24時間以内に登録を完了してください。" }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[alerts:subscribe]", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "申し込みを処理できませんでした。時間をおいて再度お試しください。" }, { status: 503 });
  }
}
