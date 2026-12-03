const encoder = new TextEncoder();

function toHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let hex = "";
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

/**
 * Constant-time hex string comparison to prevent timing side-channels.
 */
export function timingSafeEqualHex(a: string, b: string): boolean {
  const normA = a.trim().toLowerCase();
  const normB = b.trim().toLowerCase();
  if (normA.length !== normB.length || normA.length === 0) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < normA.length; i += 1) {
    diff |= normA.charCodeAt(i) ^ normB.charCodeAt(i);
  }
  return diff === 0;
}

async function computeHmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return toHex(sig);
}

/**
 * Signs `<timestamp>.<body>` with HMAC-SHA256 using the shared secret.
 */
export async function signPayload(
  secret: string,
  timestampMs: string,
  body: string,
): Promise<string> {
  if (!secret) {
    throw new Error("Missing webhook signing secret");
  }
  const hex = await computeHmacHex(secret, `${timestampMs}.${body}`);
  return `sha256=${hex}`;
}

export interface VerifyRequestInput {
  secret: string;
  signatureHeader: string | null;
  timestampHeader: string | null;
  body: string;
  nowMs?: number;
  maxAgeMs?: number;
}

/**
 * Verifies an incoming HMAC-SHA256 signed request and checks replay window.
 */
export async function verifySignedRequest({
  secret,
  signatureHeader,
  timestampHeader,
  body,
  nowMs = Date.now(),
  maxAgeMs = 5 * 60 * 1000,
}: VerifyRequestInput): Promise<{ ok: boolean; reason?: string }> {
  if (!secret) {
    return { ok: false, reason: "Webhook secret is not configured" };
  }
  if (!signatureHeader || !timestampHeader) {
    return { ok: false, reason: "Missing signature or timestamp header" };
  }
  const ts = Number(timestampHeader);
  if (!Number.isFinite(ts) || ts <= 0) {
    return { ok: false, reason: "Invalid timestamp header" };
  }
  if (Math.abs(nowMs - ts) > maxAgeMs) {
    return { ok: false, reason: "Timestamp outside allowed replay window" };
  }
  const expected = await signPayload(secret, timestampHeader, body);
  if (!timingSafeEqualHex(signatureHeader, expected)) {
    return { ok: false, reason: "Signature mismatch" };
  }
  return { ok: true };
}

/**
 * Deterministic key so retried reminder write-backs remain idempotent per loan and UTC day.
 */
export function buildReminderIdempotencyKey(loanId: string, dateYmd: string): string {
  return `overdue:${loanId}:${dateYmd}`;
}

export interface MinimizedNotificationPayload {
  eventId: string;
  eventType: "loan.requested" | "loan.approved" | "loan.declined" | "loan.returned";
  loanId: string;
  toolName: string;
  status: string;
  startDate: string;
  endDate: string;
  recipientName: string;
}

/**
 * Strips sensitive/unrelated fields before sending data across the n8n webhook boundary.
 * The internal Convex user id stays inside the deployment; n8n only needs a display name.
 */
export function buildMinimizedNotificationPayload(
  input: MinimizedNotificationPayload,
): MinimizedNotificationPayload {
  return {
    eventId: input.eventId,
    eventType: input.eventType,
    loanId: input.loanId,
    toolName: input.toolName,
    status: input.status,
    startDate: input.startDate,
    endDate: input.endDate,
    recipientName: input.recipientName,
  };
}
