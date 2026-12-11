import { describe, expect, it } from "vitest";
import {
  canAccessModule,
  canManageAccounts,
  canManageSourceData,
  canSubmitFeedback,
  modulesForRole,
  normalizeLoginCode,
} from "./access";

describe("portal access policy", () => {
  it("enforces the agreed forecast module matrix", () => {
    expect(modulesForRole("AD")).toEqual(["TB", "TN", "TVV"]);
    expect(modulesForRole("TB")).toEqual(["TB", "TN", "TVV"]);
    expect(modulesForRole("TN")).toEqual(["TN", "TVV"]);
    expect(modulesForRole("TVV")).toEqual(["TVV"]);
    expect(modulesForRole("GUEST")).toEqual(["TB", "TN", "TVV"]);
  });

  it("denies modules outside each role's scope", () => {
    expect(canAccessModule("TN", "TB")).toBe(false);
    expect(canAccessModule("TVV", "TN")).toBe(false);
    expect(canAccessModule("GUEST", "TB")).toBe(true);
  });

  it("restricts administration to AD and feedback to guests", () => {
    expect(canManageAccounts("AD")).toBe(true);
    expect(canManageAccounts("TB")).toBe(false);
    expect(canManageSourceData("GUEST")).toBe(false);
    expect(canSubmitFeedback("GUEST")).toBe(true);
    expect(canSubmitFeedback("TVV")).toBe(false);
  });

  it("normalizes login codes consistently", () => {
    expect(normalizeLoginCode("  d1004a2mxu ")).toBe("D1004A2MXU");
  });
});
