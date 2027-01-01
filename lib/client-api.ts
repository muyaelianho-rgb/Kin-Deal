export async function csrfToken(): Promise<string> {
  const response = await fetch("/api/csrf", { credentials: "same-origin" });
  const body = (await response.json()) as { token?: string };
  return body.token ?? "";
}

export async function postJson(url: string, body: unknown): Promise<Response> {
  const token = await csrfToken();
  return fetch(url, {
    method: "POST",
    credentials: "same-origin",
    headers: { "content-type": "application/json", "x-csrf-token": token },
    body: JSON.stringify(body),
  });
}
