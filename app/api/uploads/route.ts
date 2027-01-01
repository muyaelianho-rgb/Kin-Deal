import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { jsonError, requireUser } from "@/lib/security/guard";
import { uploadRejection } from "@/lib/security/uploads";

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return jsonError("Ajoutez un fichier.", 400);
  const rejection = uploadRejection(file.type, file.size);
  if (rejection) return jsonError(rejection, 400);
  const buffer = Buffer.from(await file.arrayBuffer());
  const id = randomUUID();
  await sql("insert into uploads (id, user_id, mime, content) values ($1, $2, $3, $4)", [
    id,
    auth.user.id,
    file.type,
    buffer.toString("base64"),
  ]);
  return NextResponse.json({ ok: true, id });
}
