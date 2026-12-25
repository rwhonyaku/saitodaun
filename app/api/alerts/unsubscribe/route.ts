import { alertSignupEnabled, unsubscribeAlert, verifyUnsubscribe } from "@/lib/alertSignupServer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function validId(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function html(message: string, id?: string, sig?: string) {
  const form = id && sig ? `<form method="post" action="/api/alerts/unsubscribe"><input type="hidden" name="id" value="${id}"><input type="hidden" name="sig" value="${sig}"><button type="submit">通知を解除する</button></form>` : "";
  return new Response(`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><title>メール通知の解除｜サイトダウン</title><main style="font:16px/1.7 system-ui,sans-serif;max-width:36rem;margin:12vh auto;padding:1.5rem"><h1>メール通知の解除</h1><p>${message}</p>${form}<p><a href="/status">障害一覧に戻る</a></p></main></html>`, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'", "X-Content-Type-Options": "nosniff" },
  });
}

export async function GET(request: Request) {
  if (!alertSignupEnabled) return html("現在、メール通知は準備中です。");
  const params = new URL(request.url).searchParams;
  const id = params.get("id");
  const sig = params.get("sig");
  if (!validId(id) || typeof sig !== "string" || !verifyUnsubscribe(id, sig)) return html("解除リンクが正しくありません。");
  return html("このサービスの障害報告メール通知を停止します。よろしければ下のボタンを押してください。", id, sig);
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
