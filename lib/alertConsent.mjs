import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const ALERT_CONFIRMATION_HOURS = 24;

export function normalizeAlertEmail(value) {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length < 6 || email.length > 254 || /[\s<>\r\n]/.test(email)) return null;
  if (!/^[^@]+@[^@]+\.[^@]+$/.test(email)) return null;
  return email;
}

export function newConfirmationToken() {
  return randomBytes(32).toString("base64url");
}

export function hashConfirmationToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export function isConfirmationToken(token) {
  return typeof token === "string" && /^[A-Za-z0-9_-]{43}$/.test(token);
}

export function unsubscribeSignature(subscriptionId, secret) {
  return createHmac("sha256", secret).update(`alert-unsubscribe:${subscriptionId}`).digest("base64url");
}

export function validUnsubscribeSignature(subscriptionId, signature, secret) {
  if (typeof signature !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(signature)) return false;
  const expected = Buffer.from(unsubscribeSignature(subscriptionId, secret));
  return timingSafeEqual(expected, Buffer.from(signature));
}

export function confirmationEmailText(serviceName, confirmUrl) {
  return `サイトダウンの「${serviceName}」障害報告メール通知にお申し込みいただきありがとうございます。\n\n以下のリンクを開き、24時間以内に「先行登録を確認する」を押してください。確認が終わるまで登録されません。\n${confirmUrl}\n\n現在は先行登録の動作確認中で、障害通知メールはまだ送信していません。開始後は、異なる利用者からの障害報告が急増した場合に限り通知します。サービスの障害が公式に確認されたという意味ではありません。広告・宣伝メールは送りません。\n\nお申し込みに心当たりがなければ、このメールは無視してください。\n\nサイトダウン`;
}
