import assert from "node:assert/strict";
import test from "node:test";
import { csrfCookie, csrfOk } from "../lib/csrf.ts";
import { resetLinkOpen } from "../lib/reset-link.ts";
import { hashPassword, passwordProblem, verifyPassword } from "../lib/password.ts";
import { photoFromBytes, safeStoredPhoto } from "../lib/photo.ts";
import { headerOrigin, requestOrigin } from "../lib/site-url.ts";

test("le mot de passe est haché et se vérifie", async () => {
  const stored = await hashPassword("phrase-secrete");
  assert.equal(stored.includes("phrase-secrete"), false);
  assert.equal(stored.startsWith("scrypt$"), true);
  assert.equal(await verifyPassword("phrase-secrete", stored), true);
  assert.equal(await verifyPassword("autre-phrase", stored), false);
  assert.equal(passwordProblem("court"), "Le mot de passe doit contenir au moins 10 caractères.");
});

test("une photo piégée est refusée", () => {
  const html = Buffer.from("<svg onload=alert(1)></svg>");
  assert.equal(photoFromBytes(html), null);
  assert.equal(safeStoredPhoto("data:image/svg+xml;base64,PHN2Zz4="), false);
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xd9]);
  assert.equal(photoFromBytes(jpeg)?.startsWith("data:image/jpeg;base64,"), true);
});

test("le jeton de formulaire doit correspondre au cookie", () => {
  const token = "a".repeat(32);
  const ok = new Request("http://kin-deal.local/api", {
    headers: { cookie: `kin_csrf=${token}`, "x-csrf-token": token },
  });
  const bad = new Request("http://kin-deal.local/api", {
    headers: { cookie: `kin_csrf=${token}`, "x-csrf-token": "b".repeat(32) },
  });
  assert.equal(csrfOk(ok), true);
  assert.equal(csrfOk(bad), false);
});

test("l’origine publique suit l’hôte transmis par le proxy", () => {
  const request = new Request("http://internal.local/api/auth/login", {
    headers: {
      host: "internal.local",
      "x-forwarded-host": "kin-deal.example",
      "x-forwarded-proto": "https",
    },
  });
  assert.equal(requestOrigin(request), "https://kin-deal.example");
  assert.equal(csrfCookie("a".repeat(32), true).includes("Secure"), true);
  assert.equal(csrfCookie("a".repeat(32), false).includes("Secure"), false);
  assert.equal(
    headerOrigin({
      get(name: string) {
        if (name === "host") return "127.0.0.1:3020";
        return null;
      },
    }),
    "http://127.0.0.1:3020",
  );
});

test("un lien de réinitialisation expire et ne sert qu’une fois", () => {
  const future = new Date(Date.now() + 60_000).toISOString();
  const past = new Date(Date.now() - 60_000).toISOString();
  assert.equal(resetLinkOpen(future, null), true);
  assert.equal(resetLinkOpen(past, null), false);
  assert.equal(resetLinkOpen(future, new Date().toISOString()), false);
});
