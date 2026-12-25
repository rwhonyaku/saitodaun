import { createHmac } from "node:crypto";
import { ALERT_CONFIRMATION_HOURS, confirmationEmailText, hashConfirmationToken, newConfirmationToken, unsubscribeSignature, validUnsubscribeSignature } from "@/lib/alertConsent.mjs";
import { getReportingServiceLabel, type ReportingServiceId } from "@/lib/outageReports";
import { SITE } from "@/lib/siteMeta";

export const alertSignupEnabled = process.env.EMAIL_ALERT_SIGNUP_ENABLED === "true";

function config() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  const hashSecret = process.env.REPORT_HASH_SECRET;
  // Accept the existing Vercel secret name until it can be rotated to RESEND_API_KEY.
  const resendKey = process.env.RESEND_API_KEY || process.env.RESENT_API_KEY;
  if (!url || !secretKey || !hashSecret || !resendKey) throw new Error("Alert signup configuration is incomplete");
  return { url, secretKey, hashSecret, resendKey };
}

function clientHash(request: Request, secret: string) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  return createHmac("sha256", secret).update(`alert-signup:${ip}`).digest("hex");
}

export async function callRpc<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const { url, secretKey } = config();
  const response = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: secretKey, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Alert database operation failed: ${response.status}`);
  return (await response.json()) as T;
}

export async function requestAlertSignup(request: Request, serviceId: ReportingServiceId, email: string) {
  const { hashSecret, resendKey } = config();
  const token = newConfirmationToken();
  const tokenHash = hashConfirmationToken(token);
  const outcome = await callRpc<string>("request_alert_subscription", {
    p_service_id: serviceId,
    p_email: email,
    p_token_hash: tokenHash,
    p_expires_at: new Date(Date.now() + ALERT_CONFIRMATION_HOURS * 60 * 60 * 1000).toISOString(),
    p_client_hash: clientHash(request, hashSecret),
  });
  if (outcome !== "send") return outcome;

  const serviceName = getReportingServiceLabel(serviceId);
  const confirmUrl = `${SITE.origin}/api/alerts/confirm?token=${encodeURIComponent(token)}`;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `alert-confirm/${tokenHash}`,
    },
    body: JSON.stringify({
      from: "サイトダウン <alerts@mail.xn--ecke7b4bzb0s.com>",
      to: [email],
      subject: `【確認】${serviceName}の障害報告メール通知｜サイトダウン`,
      text: confirmationEmailText(serviceName, confirmUrl),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Confirmation email failed: ${response.status}`);
  return "sent";
}

export async function confirmAlertSignup(tokenHash: string) {
  return callRpc<string | null>("confirm_alert_subscription", { p_token_hash: tokenHash });
}

export function makeUnsubscribeUrl(subscriptionId: string) {
  const { hashSecret } = config();
  return `${SITE.origin}/api/alerts/unsubscribe?id=${encodeURIComponent(subscriptionId)}&sig=${encodeURIComponent(unsubscribeSignature(subscriptionId, hashSecret))}`;
}

export function verifyUnsubscribe(subscriptionId: string, signature: string) {
  const { hashSecret } = config();
  return validUnsubscribeSignature(subscriptionId, signature, hashSecret);
}

export async function unsubscribeAlert(subscriptionId: string) {
  return callRpc<boolean>("unsubscribe_alert_subscription", { p_id: subscriptionId });
}

export async function requestAlertManagement(request: Request, serviceId: ReportingServiceId, email: string) {
  const { hashSecret, resendKey } = config();
  const id = await callRpc<string | null>("request_alert_management", {
    p_service_id: serviceId,
    p_email: email,
    p_client_hash: clientHash(request, hashSecret),
  });
  if (!id) return;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json", "Idempotency-Key": `alert-manage/${id}/${Math.floor(Date.now() / 900000)}` },
    body: JSON.stringify({
      from: "サイトダウン <alerts@mail.xn--ecke7b4bzb0s.com>", to: [email],
      subject: `【通知の解除】${getReportingServiceLabel(serviceId)}｜サイトダウン`,
      text: `${getReportingServiceLabel(serviceId)}の障害報告メール通知を解除するには、以下のリンクを開いて「通知を解除する」を押してください。\n${makeUnsubscribeUrl(id)}\n\n心当たりがなければ、このメールは無視してください。\n\nサイトダウン`,
    }),
    cache: "no-store", signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Management email failed: ${response.status}`);
}
