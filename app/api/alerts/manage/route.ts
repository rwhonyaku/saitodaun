import { normalizeAlertEmail } from "@/lib/alertConsent.mjs";
import { alertSignupEnabled, requestAlertManagement } from "@/lib/alertSignupServer";
import { getReportingServiceLabel, isReportingServiceId, REPORTING_SERVICE_IDS } from "@/lib/outageReports";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function page(message: string, selected?: string) {
  const options = REPORTING_SERVICE_IDS.map((id) => `<option value="${id}"${id === selected ? " selected" : ""}>${getReportingServiceLabel(id)}</option>`).join("");
  return new Response(`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width,initial-scale=1"><title>メール通知の解除｜サイトダウン</title><style>*,*::before,*::after{box-sizing:border-box}body{margin:0;background:#f5f8fc;color:#101a32;font:16px/1.6 system-ui,sans-serif}main{max-width:38rem;margin:clamp(2rem,8vh,5rem) auto;padding:0 1rem}section{background:#fff;border:1px solid #dbe4f0;border-radius:1rem;padding:clamp(1.4rem,5vw,2.25rem);box-shadow:0 8px 28px #13254b0d}h1{font-size:clamp(1.6rem,5vw,2rem);line-height:1.3;margin:0 0 1rem}h2{font-size:1.1rem;margin:2rem 0 .4rem}p{margin:.5rem 0 1rem;color:#354561}.notice{background:#edf7ff;border-left:4px solid #009ddc;padding:.8rem 1rem;border-radius:.35rem}label{display:block;font-weight:600;margin:1rem 0 .35rem}select,input{display:block;width:100%;min-height:3rem;padding:.7rem;border:1px solid #a7b8d2;border-radius:.5rem;background:#fff;color:#101a32;font:inherit}button{width:100%;min-height:3rem;margin-top:1.5rem;padding:.65rem 1rem;border:0;border-radius:.5rem;background:#0077be;color:#fff;font:600 1rem system-ui,sans-serif;cursor:pointer}button:hover{background:#005d96}a{color:#0067a9}footer{margin-top:1.5rem}</style><main><section><h1>メール通知の解除</h1><p class="notice">通知メールの末尾にある「通知を解除する」リンクから、サービスやメールアドレスを入力せずに解除できます。</p><h2>通知メールが見つからない場合</h2><p>登録したサービスとメールアドレスを入力すると、解除用リンクをメールでお送りします。</p><p role="status">${message}</p><form method="post"><label for="service">サービス</label><select id="service" name="serviceId" required>${options}</select><label for="email">登録したメールアドレス</label><input id="email" name="email" type="email" required maxlength="254" autocomplete="email"><button type="submit">解除用リンクを受け取る</button></form><footer><a href="/status">障害一覧に戻る</a></footer></section></main></html>`, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'", "X-Content-Type-Options": "nosniff" } });
}

export async function GET(request: Request) {
  const selected = new URL(request.url).searchParams.get("serviceId");
  return page(alertSignupEnabled ? "登録が有効な場合にのみメールを送ります。" : "現在、メール通知は準備中です。", selected && isReportingServiceId(selected) ? selected : undefined);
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
