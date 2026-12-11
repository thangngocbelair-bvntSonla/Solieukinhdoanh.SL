import { describe, expect, it } from "vitest";
import { createSessionToken, hashPassword, hashSessionToken, verifyPassword } from "./credentials";

describe("portal credentials", () => {
  it("stores a salted scrypt hash and verifies only the matching password", async () => {
    const hash = await hashPassword("example-strong-password");
    expect(hash).not.toContain("example-strong-password");
    expect(await verifyPassword("example-strong-password", hash)).toBe(true);
    expect(await verifyPassword("wrong-password", hash)).toBe(false);
  });

  it("creates opaque sessions and stores only a stable SHA-256 token hash", () => {
    const token = createSessionToken();
    expect(token).not.toBe(createSessionToken());
    expect(hashSessionToken(token)).toMatch(/^[a-f0-9]{64}$/);
    expect(hashSessionToken(token)).toBe(hashSessionToken(token));
  });
});
