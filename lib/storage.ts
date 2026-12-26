import type { MaintenanceRequest, SavedState } from "@/lib/types";

const KEY = "kin-deal.v1";

export const emptyState: SavedState = {
  savedIds: [],
  tourIds: [],
  leaseId: null,
  requests: [],
};

export function readState(): SavedState {
  if (typeof window === "undefined") return emptyState;
  const raw = window.localStorage.getItem(KEY);
  if (!raw) return emptyState;
  try {
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    return {
      savedIds: Array.isArray(parsed.savedIds) ? parsed.savedIds.filter((id) => typeof id === "string") : [],
      tourIds: Array.isArray(parsed.tourIds) ? parsed.tourIds.filter((id) => typeof id === "string") : [],
      leaseId: typeof parsed.leaseId === "string" ? parsed.leaseId : null,
      requests: Array.isArray(parsed.requests) ? parsed.requests.filter(isRequest) : [],
    };
  } catch {
    return emptyState;
  }
}

export function writeState(state: SavedState): void {
  window.localStorage.setItem(KEY, JSON.stringify(state));
}

function isRequest(value: unknown): value is MaintenanceRequest {
  if (!value || typeof value !== "object") return false;
  const request = value as Partial<MaintenanceRequest>;
  return (
    typeof request.id === "string" &&
    typeof request.propertyId === "string" &&
    typeof request.message === "string" &&
    typeof request.createdAt === "string"
  );
}
