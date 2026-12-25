import { normalizeAlertEmail } from "@/lib/alertConsent.mjs";
import { alertSignupEnabled, requestAlertManagement } from "@/lib/alertSignupServer";
import { getReportingServiceLabel, isReportingServiceId, REPORTING_SERVICE_IDS } from "@/lib/outageReports";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function page(message: string, selected?: string) {
  const options = REPORTING_SERVICE_IDS.map((id) => `<option value="${id}"${id === selected ? " selected" : ""}>${getReportingServiceLabel(id)}</option>`).join("");
  return new Response(`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width,initial-scale=1"><title>メール通知の解除｜サイトダウン</title><main style="font:16px/1.7 system-ui,sans-serif;max-width:36rem;margin:8vh auto;padding:1.5rem"><h1>メール通知の解除</h1><p>${message}</p><form method="post"><label>サービス <select name="serviceId" required style="display:block;width:100%;padding:.7rem;margin:.3rem 0 1rem">${options}</select></label><label>登録したメールアドレス <input name="email" type="email" required maxlength="254" autocomplete="email" style="display:block;width:100%;padding:.7rem;margin:.3rem 0 1rem"></label><button type="submit" style="padding:.7rem 1rem">解除用リンクをメールで受け取る</button></form><p><a href="/status">障害一覧に戻る</a></p></main></html>`, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'", "X-Content-Type-Options": "nosniff" } });
}

export async function GET(request: Request) {
  const selected = new URL(request.url).searchParams.get("serviceId");
  return page(alertSignupEnabled ? "登録したサービスとメールアドレスを入力してください。登録が有効な場合、解除用リンクを送ります。" : "現在、メール通知は準備中です。", selected && isReportingServiceId(selected) ? selected : undefined);
}

export async function POST(request: Request) {
  if (!alertSignupEnabled) return page("現在、メール通知は準備中です。");
  try {
    if (Number(request.headers.get("content-length") || 0) > 2048) return page("入力内容を確認してください。");
    const data = await request.formData();
    const serviceId = data.get("serviceId");
    const email = normalizeAlertEmail(data.get("email"));
    if (typeof serviceId !== "string" || !isReportingServiceId(serviceId) || !email) return page("サービスIDとメールアドレスを確認してください。");
    await requestAlertManagement(request, serviceId, email);
    return page("登録が有効な場合は、解除用リンクをメールでお送りします。届かない場合は、時間をおいて再度お試しください。");
  } catch (error) {
    console.error("[alerts:manage]", error instanceof Error ? error.message : "Unknown error");
    return page("現在処理できません。時間をおいて再度お試しください。");
  }
}
