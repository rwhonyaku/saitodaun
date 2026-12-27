import { timingSafeEqual } from "node:crypto";
import { callRpc, makeUnsubscribeUrl } from "@/lib/alertSignupServer";
import { alertProbeMessage, classifyAlertProbe } from "@/lib/emailAlertPolicy.mjs";
import { getReportingServiceLabel, REPORTING_SERVICE_IDS, type ReportingServiceId } from "@/lib/outageReports";
import { getSiteById } from "@/lib/statusSites";
import type { CheckResult } from "@/lib/checkTypes";
import { SITE } from "@/lib/siteMeta";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

type Reading = { signal?: { level?: string; currentReporters?: number; spikeThreshold?: number }; updatedAt?: string; historyTruncated?: boolean };
type Delivery = { id: string; service_id: ReportingServiceId; subscription_id: string; email: string; reporters: number; threshold: number; detected_at: string };

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  const value = request.headers.get("authorization") || "";
  if (!secret) return false;
  const actual = Buffer.from(value);
  const expected = Buffer.from(`Bearer ${secret}`);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

async function observe(serviceId: ReportingServiceId) {
  const response = await fetch(`${SITE.origin}/api/reports?serviceId=${serviceId}`, { cache: "no-store", signal: AbortSignal.timeout(12_000) });
  if (!response.ok) throw new Error(`Report read failed for ${serviceId}: ${response.status}`);
  const reading = await response.json() as Reading;
  if (typeof reading.updatedAt !== "string" || !reading.signal || typeof reading.signal.currentReporters !== "number") throw new Error(`Invalid report reading for ${serviceId}`);
  return callRpc<number>("record_alert_observation", { p_service_id: serviceId, p_reading: reading });
}

async function checkService(serviceId: ReportingServiceId) {
  const site = getSiteById(serviceId);
  if (!site) return "unverified";
  try {
    const response = await fetch(`${SITE.origin}/api/check`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: site.url }), cache: "no-store", signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return "unverified";
    return classifyAlertProbe(await response.json() as CheckResult);
  } catch {
    return "unverified";
  }
}

async function send(delivery: Delivery, probeContext: string) {
  const resendKey = process.env.RESEND_API_KEY || process.env.RESENT_API_KEY;
  if (!resendKey) throw new Error("Resend configuration is incomplete");
  const name = getReportingServiceLabel(delivery.service_id);
  const statusUrl = `${SITE.origin}/status/sites/${delivery.service_id}`;
  const unsubscribeUrl = makeUnsubscribeUrl(delivery.subscription_id);
  const at = new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", dateStyle: "medium", timeStyle: "short" }).format(new Date(delivery.detected_at));
  const body = {
    from: "サイトダウン <alerts@mail.xn--ecke7b4bzb0s.com>", to: [delivery.email],
    subject: `【障害報告が急増】${name}｜サイトダウン`,
    text: `${at}時点で、${name}について複数の利用者からの障害報告が急増しています。直近30分の報告者数は${delivery.reporters}人です。\n\n${alertProbeMessage(probeContext)}\n\nこれは利用者報告に基づく通知です。サービス側の障害が確認された、または復旧したという意味ではありません。公式の案内も確認してください。\n\n現在の報告状況: ${statusUrl}\n\n通知を解除する: ${unsubscribeUrl}\n\nサイトダウン`,
  };
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json", "Idempotency-Key": `alert-delivery/${delivery.id}` },
    body: JSON.stringify(body), cache: "no-store", signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`Incident email failed: ${response.status}`);
}

export async function GET(request: Request) {
  if (!authorized(request)) return new Response("Unauthorized", { status: 401 });
  if (process.env.EMAIL_ALERT_SIGNUP_ENABLED !== "true") return Response.json({ error: "Alerts disabled" }, { status: 503 });
  let queued = 0;
  const errors: string[] = [];
  for (const serviceId of REPORTING_SERVICE_IDS) {
    try { queued += await observe(serviceId); }
    catch (error) { errors.push(error instanceof Error ? error.message : `Observation failed: ${serviceId}`); }
  }
  let sent = 0;
  const checks = new Map<ReportingServiceId, Promise<string>>();
  for (let i = 0; i < 50; i++) {
    let delivery: Delivery | null;
    try { delivery = await callRpc<Delivery | null>("claim_alert_delivery", {}); }
    catch (error) { errors.push(error instanceof Error ? error.message : "Delivery claim failed"); break; }
    // PostgREST serializes a null composite result as an object with null fields.
    if (!delivery?.id) break;
    try {
      if (!checks.has(delivery.service_id)) checks.set(delivery.service_id, checkService(delivery.service_id));
      await send(delivery, await checks.get(delivery.service_id)!);
      await callRpc("finish_alert_delivery", { p_id: delivery.id, p_sent: true });
      sent++;
    } catch (error) {
      errors.push(error instanceof Error ? error.message : `Delivery failed: ${delivery.id}`);
      await callRpc("finish_alert_delivery", { p_id: delivery.id, p_sent: false }).catch(() => {});
    }
  }
  if (errors.length) console.error("[alerts:dispatch]", errors.join("; "));
  return Response.json({ observed: REPORTING_SERVICE_IDS.length - errors.filter((e) => e.startsWith("Report") || e.startsWith("Invalid")).length, queued, sent, errors }, { status: errors.length ? 503 : 200, headers: { "Cache-Control": "no-store" } });
}
