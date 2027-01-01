const HOST = /^[a-z0-9.-]+(?::\d{1,5})?$/i;

export function safeHost(value: string | null | undefined): string {
  const host = (value ?? "").split(",")[0]?.trim() ?? "";
  return HOST.test(host) ? host : "";
}

export function requestHost(request: Request): string {
  return safeHost(request.headers.get("x-forwarded-host")) || safeHost(request.headers.get("host"));
}

export function headerHost(headers: { get(name: string): string | null }): string {
  return safeHost(headers.get("x-forwarded-host")) || safeHost(headers.get("host"));
}

export function isLocalHost(host: string): boolean {
  return host.startsWith("localhost") || host.startsWith("127.0.0.1") || host.startsWith("[::1]");
}

export function requestIsHttps(request: Request): boolean {
  const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwarded) return forwarded === "https";
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function requestOrigin(request: Request): string {
  const host = requestHost(request) || "localhost";
  const proto = requestIsHttps(request) || !isLocalHost(host) ? "https" : "http";
  if (isLocalHost(host) && !requestIsHttps(request)) return `http://${host}`;
  return `${proto}://${host}`;
}

export function headerOrigin(headers: { get(name: string): string | null }): string {
  const host = headerHost(headers) || "localhost";
  const forwarded = headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const https = forwarded ? forwarded === "https" : !isLocalHost(host);
  return `${https ? "https" : "http"}://${host}`;
}
