export const PORTAL_ROLES = ["AD", "TB", "TN", "TVV", "GUEST"] as const;
export type PortalRole = (typeof PORTAL_ROLES)[number];

export const FORECAST_MODULES = ["TB", "TN", "TVV"] as const;
export type ForecastModule = (typeof FORECAST_MODULES)[number];

const ROLE_MODULES: Record<PortalRole, readonly ForecastModule[]> = {
  AD: ["TB", "TN", "TVV"],
  TB: ["TB", "TN", "TVV"],
  TN: ["TN", "TVV"],
  TVV: ["TVV"],
  GUEST: ["TB", "TN", "TVV"],
};

export function canAccessModule(role: PortalRole, module: ForecastModule): boolean {
  return ROLE_MODULES[role].includes(module);
}

export function modulesForRole(role: PortalRole): readonly ForecastModule[] {
  return ROLE_MODULES[role];
}

export function canManageAccounts(role: PortalRole): boolean {
  return role === "AD";
}

export function canManageSourceData(role: PortalRole): boolean {
  return role === "AD";
}

export function canSubmitFeedback(role: PortalRole): boolean {
  return role === "GUEST";
}

export function normalizeLoginCode(value: string): string {
  return value.trim().toUpperCase();
}
