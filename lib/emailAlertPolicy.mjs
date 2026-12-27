// This module decides whether an alert is eligible for a validated reporting service.
// It does not store addresses or send mail.

const MIN_REPORTERS = 6;
const MIN_POLL_GAP_MS = 5 * 60 * 1000;
const MAX_POLL_GAP_MS = 15 * 60 * 1000;
const MAX_READING_AGE_MS = 2 * 60 * 1000;

function isSustainedSpike(reading) {
  const signal = reading?.signal;
  return reading?.historyTruncated !== true &&
    signal?.level === "spike" &&
    Number.isInteger(signal.currentReporters) &&
    Number.isInteger(signal.spikeThreshold) &&
    signal.currentReporters >= Math.max(MIN_REPORTERS, signal.spikeThreshold);
}

export function classifyAlertProbe(check) {
  if (!check || check.probeBlocked || check.outcome === "inconclusive" || check.outcome === "connection_error") {
    return "unverified";
  }
  if (check.outcome === "http_error" && Number.isInteger(check.status) && check.status >= 500) {
    return "server_error";
  }
  if (check.outcome === "success" && check.online === true) return "website_responds";
  return "unverified";
}

export function alertProbeMessage(context) {
  if (context === "server_error") return "外部からの接続確認では、対象URLからHTTP 5xxエラーが返りました。影響範囲はこの結果だけでは判断できません。";
  if (context === "website_responds") return "外部からの接続確認ではサイトから応答がありました。一部の機能や地域・回線による問題は、この結果だけでは否定できません。";
  return "外部からの接続確認では、障害の有無を判断できませんでした。";
}

export function evaluateSurgeAlert({ previous, current, alreadyNotified = false, now = Date.now(), check = null }) {
  if (alreadyNotified) return { eligible: false, reason: "already_notified" };
  if (!isSustainedSpike(previous) || !isSustainedSpike(current)) return { eligible: false, reason: "not_sustained" };

  const previousAt = Date.parse(previous.updatedAt);
  const currentAt = Date.parse(current.updatedAt);
  const gap = currentAt - previousAt;
  if (!Number.isFinite(previousAt) || !Number.isFinite(currentAt) ||
      gap < MIN_POLL_GAP_MS || gap > MAX_POLL_GAP_MS ||
      currentAt > now || now - currentAt > MAX_READING_AGE_MS) {
    return { eligible: false, reason: "stale_or_invalid_readings" };
  }

  return { eligible: true, reason: "sustained_report_surge", probeContext: classifyAlertProbe(check) };
}
