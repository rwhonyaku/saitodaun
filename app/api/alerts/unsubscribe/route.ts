import { alertSignupEnabled, unsubscribeAlert, verifyUnsubscribe } from "@/lib/alertSignupServer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function validId(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function html(message: string, id?: string, sig?: string) {
  const form = id && sig ? `<form method="post" action="/api/alerts/unsubscribe"><input type="hidden" name="id" value="${id}"><input type="hidden" name="sig" value="${sig}"><button type="submit">通知を解除する</button></form>` : "";
  return new Response(`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><title>メール通知の解除｜サイトダウン</title><style>*,*::before,*::after{box-sizing:border-box}body{margin:0;background:#f5f8fc;color:#101a32;font:16px/1.6 system-ui,sans-serif}main{max-width:38rem;margin:clamp(2rem,12vh,6rem) auto;padding:0 1rem}section{background:#fff;border:1px solid #dbe4f0;border-radius:1rem;padding:clamp(1.4rem,5vw,2.25rem);box-shadow:0 8px 28px #13254b0d}h1{font-size:clamp(1.6rem,5vw,2rem);line-height:1.3;margin:0 0 1rem}p{margin:.5rem 0 1.4rem;color:#354561}button{width:100%;min-height:3rem;padding:.65rem 1rem;border:0;border-radius:.5rem;background:#0077be;color:#fff;font:600 1rem system-ui,sans-serif;cursor:pointer}button:hover{background:#005d96}a{color:#0067a9}footer{margin-top:1.5rem}</style><main><section><h1>メール通知の解除</h1><p>${message}</p>${form}<footer><a href="/status">障害一覧に戻る</a></footer></section></main></html>`, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'", "X-Content-Type-Options": "nosniff" },
  });
}

export async function GET(request: Request) {
  if (!alertSignupEnabled) return html("現在、メール通知は準備中です。");
  const params = new URL(request.url).searchParams;
  const id = params.get("id");
  const sig = params.get("sig");
  if (!validId(id) || typeof sig !== "string" || !verifyUnsubscribe(id, sig)) return html("解除リンクが正しくありません。");
  return html("このサービスのメール通知を停止します。サービスやメールアドレスの再入力は不要です。", id, sig);
}

export async function POST(request: Request) {
  if (!alertSignupEnabled) return html("現在、メール通知は準備中です。");
  try {
    const data = await request.formData();
    const id = data.get("id");
    const sig = data.get("sig");
    if (!validId(id) || typeof sig !== "string" || !verifyUnsubscribe(id, sig)) return html("解除リンクが正しくありません。");
    await unsubscribeAlert(id);
    return html("このサービスのメール通知を停止しました。");
  } catch (error) {
    console.error("[alerts:unsubscribe]", error instanceof Error ? error.message : "Unknown error");
    return html("解除を完了できませんでした。時間をおいて再度お試しください。");
  }
}
