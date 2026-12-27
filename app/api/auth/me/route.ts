import { publicAccount, readAccount } from "@/lib/auth";

export async function GET(request: Request) {
  const account = await readAccount(request);
  if (!account) return Response.json({ user: null }, { status: 401, headers: { "cache-control": "private, no-store" } });
  return Response.json({ user: publicAccount(account) }, { headers: { "cache-control": "private, no-store" } });
}
