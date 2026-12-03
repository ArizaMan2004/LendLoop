import { describe, expect, it } from "vitest";
import {
  buildMinimizedNotificationPayload,
  buildReminderIdempotencyKey,
  signPayload,
  timingSafeEqualHex,
  verifySignedRequest,
} from "../convex/lib/security";
import {
  automationSummaryLabel,
  formatRelativeTime,
} from "../src/lib/format";
import {
  DICTIONARIES,
  type TranslationKey,
} from "../src/lib/i18n/dictionaries";

describe("HMAC signing & verification", () => {
  const secret = "test-shared-secret-32-chars-minimum";

  it("verifies a valid signature inside the replay window", async () => {
    const now = 1_760_000_000_000;
    const ts = String(now - 10_000);
    const body = JSON.stringify({ loanId: "loan_123", status: "sent" });
    const sig = await signPayload(secret, ts, body);

    const res = await verifySignedRequest({
      secret,
      signatureHeader: sig,
      timestampHeader: ts,
      body,
      nowMs: now,
    });
    expect(res).toEqual({ ok: true });
  });

  it("rejects tampered payloads", async () => {
    const now = 1_760_000_000_000;
    const ts = String(now);
    const sig = await signPayload(secret, ts, '{"loanId":"loan_1"}');

    const res = await verifySignedRequest({
      secret,
      signatureHeader: sig,
      timestampHeader: ts,
      body: '{"loanId":"loan_2"}',
      nowMs: now,
    });
    expect(res.ok).toBe(false);
    expect(res.reason).toBe("Signature mismatch");
  });

  it("rejects expired timestamps outside the 5-minute replay window", async () => {
    const now = 1_760_000_000_000;
    const staleTs = String(now - 6 * 60 * 1000);
    const body = "GET./api/n8n/overdue-loans";
    const sig = await signPayload(secret, staleTs, body);

    const res = await verifySignedRequest({
      secret,
      signatureHeader: sig,
      timestampHeader: staleTs,
      body,
      nowMs: now,
    });
    expect(res.ok).toBe(false);
    expect(res.reason).toContain("replay window");
  });

  it("rejects requests when the signing secret is missing", async () => {
    const res = await verifySignedRequest({
      secret: "",
      signatureHeader: "sha256=abcd",
      timestampHeader: String(Date.now()),
      body: "{}",
    });
    expect(res.ok).toBe(false);
    expect(res.reason).toContain("not configured");
  });

  it("performs constant-time hex comparison safely", () => {
    expect(timingSafeEqualHex("sha256=AbCd", "sha256=abcd")).toBe(true);
    expect(timingSafeEqualHex("sha256=abcd", "sha256=abce")).toBe(false);
    expect(timingSafeEqualHex("", "")).toBe(false);
  });
});

describe("Idempotency & data minimization", () => {
  it("builds deterministic daily reminder keys", () => {
    expect(buildReminderIdempotencyKey("loan_abc", "2026-12-01")).toBe(
      "overdue:loan_abc:2026-12-01",
    );
  });

  it("strips extra properties and internal ids from webhook payloads", () => {
    const extraInput = {
      eventId: "evt_1",
      eventType: "loan.approved" as const,
      loanId: "loan_1",
      toolName: "Cordless Drill",
      status: "approved",
      startDate: "2026-12-01",
      endDate: "2026-12-03",
      recipientName: "Alex",
      recipientUserId: "usr_1",
      email: "private@example.com",
      address: "123 Hidden St",
    };
    const minimized = buildMinimizedNotificationPayload(extraInput);
    expect(Object.keys(minimized).sort()).toEqual([
      "endDate",
      "eventId",
      "eventType",
      "loanId",
      "recipientName",
      "startDate",
      "status",
      "toolName",
    ]);
    expect(minimized).not.toHaveProperty("recipientUserId");
    expect(minimized).not.toHaveProperty("email");
  });

  it("formats relative automation activity strings", () => {
    const now = new Date("2026-12-05T12:00:00Z").getTime();
    const twoDaysAgo = new Date("2026-12-03T12:00:00Z").getTime();
    const t = (
      key: TranslationKey,
      vars?: Record<string, string | number>,
    ) => {
      const template = DICTIONARIES.en[key] ?? key;
      return vars
        ? template.replace(/\{(\w+)\}/g, (match, name: string) =>
            name in vars ? String(vars[name]) : match,
          )
        : template;
    };

    const summary = automationSummaryLabel("Reminder sent", t);
    expect(
      `${summary} ${formatRelativeTime(twoDaysAgo, t, now)}`,
    ).toBe("Reminder sent 2 days ago");
    expect(`${summary} ${formatRelativeTime(now, t, now)}`).toBe(
      "Reminder sent today",
    );
  });
});
