import test from "node:test";
import assert from "node:assert/strict";
import { alertProbeMessage, classifyAlertProbe, evaluateSurgeAlert } from "../lib/emailAlertPolicy.mjs";

const now = Date.parse("2026-12-26T10:10:00.000Z");
const reading = (minutesAgo, reporters = 8, level = "spike") => ({
  updatedAt: new Date(now - minutesAgo * 60_000).toISOString(),
  signal: { level, currentReporters: reporters, spikeThreshold: 6 },
});

test("requires two fresh, separated spikes from distinct reporters", () => {
  const eligible = evaluateSurgeAlert({ previous: reading(7), current: reading(1), now });
  assert.deepEqual(eligible, { eligible: true, reason: "sustained_report_surge", probeContext: "unverified" });
  assert.equal(evaluateSurgeAlert({ previous: reading(7), current: reading(1, 5), now }).eligible, false);
  assert.equal(evaluateSurgeAlert({ previous: reading(7, 8, "elevated"), current: reading(1), now }).eligible, false);
  assert.equal(evaluateSurgeAlert({ previous: reading(4), current: reading(1), now }).eligible, false);
  assert.equal(evaluateSurgeAlert({ previous: reading(8), current: reading(3), now }).eligible, false);
});

test("excludes truncated data and duplicate episodes, with no service-specific restriction", () => {
  assert.equal(evaluateSurgeAlert({ previous: reading(7), current: { ...reading(1), historyTruncated: true }, now }).eligible, false);
  assert.equal(evaluateSurgeAlert({ previous: reading(7), current: reading(1), alreadyNotified: true, now }).reason, "already_notified");
});

test("website probe adds context but never creates or vetoes a surge", () => {
  assert.equal(classifyAlertProbe({ outcome: "http_error", status: 503 }), "server_error");
  assert.equal(classifyAlertProbe({ outcome: "success", online: true, status: 200 }), "website_responds");
  assert.equal(classifyAlertProbe({ outcome: "http_error", status: 403, probeBlocked: true }), "unverified");
  assert.equal(evaluateSurgeAlert({ previous: reading(7), current: reading(1), now, check: { outcome: "success", online: true } }).eligible, true);
  assert.equal(evaluateSurgeAlert({ previous: reading(7, 0, "normal"), current: reading(1, 0, "normal"), now, check: { outcome: "http_error", status: 503 } }).eligible, false);
});

test("alert copy distinguishes an HTTP error, a responding site, and an inconclusive check", () => {
  assert.match(alertProbeMessage("server_error"), /HTTP 5xxエラー/);
  assert.match(alertProbeMessage("website_responds"), /一部の機能や地域・回線による問題/);
  assert.match(alertProbeMessage("unverified"), /判断できませんでした/);
});
