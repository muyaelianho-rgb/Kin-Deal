import assert from "node:assert/strict";
import test from "node:test";
import { hashPassword, hashToken, verifyPassword } from "../lib/security/crypto.ts";
import { getProperty } from "../lib/properties.ts";
import { uploadRejection } from "../lib/security/uploads.ts";
import { validateLogin, validateRegistration } from "../lib/security/validate.ts";

test("le mot de passe est haché et vérifié", async () => {
  const stored = await hashPassword("phrase-secrete-1");
  assert.equal(stored.includes("phrase-secrete-1"), false);
  assert.equal(stored.startsWith("scrypt$"), true);
  assert.equal(await verifyPassword("phrase-secrete-1", stored), true);
  assert.equal(await verifyPassword("autre-phrase", stored), false);
});

test("un jeton de réinitialisation n'est pas stocké en clair", () => {
  const token = "jeton-de-test";
  assert.notEqual(hashToken(token), token);
  assert.equal(hashToken(token), hashToken(token));
});

test("l'inscription refuse un mot de passe trop court", () => {
  const errors = validateRegistration({ name: "Amina", email: "amina@example.com", password: "court" });
  assert.equal(Boolean(errors.password), true);
  assert.deepEqual(validateLogin({ email: "amina@example.com", password: "phrase-secrete-1" }), {});
});

test("le prix doit correspondre à l'annonce", () => {
  assert.equal(getProperty("villa-palmiers")?.price, 2800);
  assert.notEqual(getProperty("villa-palmiers")?.price, 1);
  assert.equal(getProperty("inconnu"), undefined);
});

test("les envois refusent un mauvais type ou une taille excessive", () => {
  assert.equal(uploadRejection("application/pdf", 1200), "Seules les images JPEG, PNG ou WebP sont acceptées.");
  assert.equal(uploadRejection("image/png", 3 * 1024 * 1024), "Le fichier doit peser au plus 2 Mo.");
  assert.equal(uploadRejection("image/jpeg", 1200), null);
});
