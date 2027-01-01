export async function csrfHeaders(headers?: HeadersInit): Promise<Headers> {
  const response = await fetch("/api/csrf", { credentials: "same-origin", cache: "no-store" });
  const body = (await response.json()) as { token?: string };
  const next = new Headers(headers);
  next.set("x-csrf-token", body.token ?? "");
  return next;
}
