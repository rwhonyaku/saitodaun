import test from "node:test";
import assert from "node:assert/strict";
import { confirmationEmailText, hashConfirmationToken, isConfirmationToken, newConfirmationToken, normalizeAlertEmail, unsubscribeSignature, validUnsubscribeSignature } from "../lib/alertConsent.mjs";

test("normalizes email and rejects malformed input", () => {
  assert.equal(normalizeAlertEmail("  USER@example.com "), "user@example.com");
  for (const value of ["", "a@b", "a\nb@example.com", "a@b@example.com", "a<b>@example.com"]) {
    assert.equal(normalizeAlertEmail(value), null);
  }
});

test("confirmation tokens are unguessable, validated and hashed", () => {
  const first = newConfirmationToken();
  const second = newConfirmationToken();
  assert.equal(isConfirmationToken(first), true);
  assert.notEqual(first, second);
  assert.match(hashConfirmationToken(first), /^[a-f0-9]{64}$/);
  assert.equal(isConfirmationToken("not-a-token"), false);
});

test("unsubscribe signatures cannot be swapped between subscriptions", () => {
  const secret = "test-secret";
  const signature = unsubscribeSignature("sub-1", secret);
  assert.equal(validUnsubscribeSignature("sub-1", signature, secret), true);
  assert.equal(validUnsubscribeSignature("sub-2", signature, secret), false);
});

test("Japanese confirmation copy does not claim a confirmed outage", () => {
  const text = confirmationEmailText("LINE", "https://example.com/alerts/confirm?token=test");
  assert.match(text, /異なる利用者からの障害報告が急増/);
  assert.match(text, /公式に確認されたという意味ではありません/);
  assert.match(text, /24時間以内/);
});
