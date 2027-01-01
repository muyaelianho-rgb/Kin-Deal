export function resetLinkOpen(expiresAt: string | Date, usedAt: string | Date | null, now = Date.now()): boolean {
  if (usedAt) return false;
  return new Date(expiresAt).getTime() > now;
}
