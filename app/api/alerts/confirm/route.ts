import { hashConfirmationToken, isConfirmationToken } from "@/lib/alertConsent.mjs";
import { alertSignupEnabled, confirmAlertSignup, makeUnsubscribeUrl } from "@/lib/alertSignupServer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function html(message: string, token?: string, unsubscribeUrl?: string) {
  const form = token ? `<form method="post" action="/api/alerts/confirm"><input type="hidden" name="token" value="${token}"><button type="submit">先行登録を確認する</button></form>` : "";
  const unsubscribe = unsubscribeUrl ? `<p><a href="${unsubscribeUrl}">通知を解除する</a></p>` : "";
  return new Response(`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><title>メール通知の確認｜サイトダウン</title><main style="font:16px/1.7 system-ui,sans-serif;max-width:36rem;margin:12vh auto;padding:1.5rem"><h1>メール通知の確認</h1><p>${message}</p>${form}${unsubscribe}<p><a href="/status">障害一覧に戻る</a></p></main></html>`, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'", "X-Content-Type-Options": "nosniff" },
  });
}

export async function GET(request: Request) {
  if (!alertSignupEnabled) return html("現在、メール通知は準備中です。");
  const token = new URL(request.url).searchParams.get("token");
  if (typeof token !== "string" || !isConfirmationToken(token)) return html("確認リンクが正しくありません。");
  return html("現在は先行登録の動作確認中で、障害通知メールはまだ送信していません。開始後は、このサービスの障害報告が急増した場合に限りお知らせします。登録する場合は下のボタンを押してください。", token);
}

export async function POST(request: Request) {
  if (!alertSignupEnabled) return html("現在、メール通知は準備中です。");
  try {
    const data = await request.formData();
    const token = data.get("token");
    if (typeof token !== "string" || !isConfirmationToken(token)) return html("確認リンクが正しくありません。");
    const confirmedId = await confirmAlertSignup(hashConfirmationToken(token));
    return html(confirmedId ? "先行登録を確認しました。障害通知メールはまだ送信していません。開始後に通知を希望しない場合は、下のリンクから解除できます。" : "この確認リンクは期限切れか、すでに使用されています。通知を希望する場合はサービスページから再度お申し込みください。", undefined, confirmedId ? makeUnsubscribeUrl(confirmedId) : undefined);
  } catch (error) {
    console.error("[alerts:confirm]", error instanceof Error ? error.message : "Unknown error");
    return html("確認を完了できませんでした。時間をおいて再度お試しください。");
  }
}
