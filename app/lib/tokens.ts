import "server-only";

import { createHash, randomBytes } from "node:crypto";

export function createPublicToken(byteLength = 18) {
  return randomBytes(byteLength).toString("base64url");
}

export function createSlug() {
  return `m-${randomBytes(5).toString("base64url").toLowerCase()}`;
}

export function hashAdminToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
