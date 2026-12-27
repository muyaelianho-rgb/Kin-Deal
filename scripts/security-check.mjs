import assert from "node:assert/strict";

const base = process.env.SECURITY_BASE ?? "http://127.0.0.1:3000";
const adminEmail = process.env.ADMIN_EMAIL ?? "";
const adminPassword = process.env.ADMIN_PASSWORD ?? "";

function cookieFrom(response) {
  const raw = response.headers.getSetCookie?.() ?? [];
  const line = raw.find((item) => item.startsWith("kin_session=")) ?? response.headers.get("set-cookie") ?? "";
  return line.split(";")[0];
}

async function json(path, options = {}) {
  const response = await fetch(`${base}${path}`, options);
  const body = await response.json().catch(() => null);
  return { response, body };
}

const stamp = Date.now();
const ownerA = { name: "Amina", email: `amina-${stamp}@example.com`, password: "motdepasse-a" };
const ownerB = { name: "Joel", email: `joel-${stamp}@example.com`, password: "motdepasse-b" };

const registered = await json("/api/auth/register", {
  method: "POST",
  headers: { "content-type": "application/json", "sec-fetch-site": "same-origin" },
  body: JSON.stringify(ownerA),
});
assert.equal(registered.response.status, 201);
assert.equal(JSON.stringify(registered.body).includes("password"), false);
const cookieA = cookieFrom(registered.response);
assert.match(cookieA, /^kin_session=/);
assert.match(registered.response.headers.get("set-cookie") ?? "", /HttpOnly/i);

const badLogin = await json("/api/auth/login", {
  method: "POST",
  headers: { "content-type": "application/json", "sec-fetch-site": "same-origin" },
  body: JSON.stringify({ email: ownerA.email, password: "mauvais-mot" }),
});
assert.equal(badLogin.response.status, 401);

const goodLogin = await json("/api/auth/login", {
  method: "POST",
  headers: { "content-type": "application/json", "sec-fetch-site": "same-origin" },
  body: JSON.stringify({ email: ownerA.email, password: ownerA.password }),
});
assert.equal(goodLogin.response.status, 200);
const me = await json("/api/auth/me", { headers: { cookie: cookieFrom(goodLogin.response) } });
assert.equal(me.body.user.email, ownerA.email);

const lockedEmail = `lock-${stamp}@example.com`;
await json("/api/auth/register", {
  method: "POST",
  headers: { "content-type": "application/json", "sec-fetch-site": "same-origin" },
  body: JSON.stringify({ name: "Lock", email: lockedEmail, password: "motdepasse-lock" }),
});
let lastStatus = 0;
for (let attempt = 0; attempt < 5; attempt += 1) {
  const failed = await json("/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json", "sec-fetch-site": "same-origin", "x-forwarded-for": `203.0.113.${stamp % 200}` },
    body: JSON.stringify({ email: lockedEmail, password: "mauvais-mot" }),
  });
  lastStatus = failed.response.status;
}
assert.equal(lastStatus, 401);
const blocked = await json("/api/auth/login", {
  method: "POST",
  headers: { "content-type": "application/json", "sec-fetch-site": "same-origin", "x-forwarded-for": `203.0.113.${stamp % 200}` },
  body: JSON.stringify({ email: lockedEmail, password: "motdepasse-lock" }),
});
assert.equal(blocked.response.status, 429);

const adminPage = await fetch(`${base}/admin`);
const adminHtml = await adminPage.text();
assert.match(adminHtml, /Page verrouillée/);
assert.equal(adminHtml.includes("Comptes et annonces"), false);
const adminApi = await json("/api/admin");
assert.equal(adminApi.response.status, 401);
const ownerAdmin = await json("/api/admin", { headers: { cookie: cookieA } });
assert.equal(ownerAdmin.response.status, 403);

if (adminEmail && adminPassword) {
  const adminLogin = await json("/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json", "sec-fetch-site": "same-origin" },
    body: JSON.stringify({ email: adminEmail, password: adminPassword }),
  });
  assert.equal(adminLogin.response.status, 200);
  const adminCookie = cookieFrom(adminLogin.response);
  const adminOk = await json("/api/admin", { headers: { cookie: adminCookie } });
  assert.equal(adminOk.response.status, 200);
  assert.equal(JSON.stringify(adminOk.body).includes("password_hash"), false);
  assert.equal(JSON.stringify(adminOk.body).includes(adminPassword), false);
}

const form = new FormData();
form.set("title", "<img src=x onerror=alert(1)>");
form.set("deal", "location");
form.set("category", "studio");
form.set("price", "900");
form.set("commune", "Gombe");
form.set("quartier", "Golf");
form.set("address", "4 avenue de la Paix");
form.set("beds", "1");
form.set("baths", "1");
form.set("area", "36");
form.set("description", "Studio publie pour le controle de securite.");
form.set("catalogPhoto", "/photos/apartment.jpg");
const created = await fetch(`${base}/api/listings`, {
  method: "POST",
  headers: { cookie: cookieA, "sec-fetch-site": "same-origin" },
  body: form,
});
const createdBody = await created.json();
assert.equal(created.status, 201);
const listingId = createdBody.listing.id;

const page = await fetch(`${base}/annonces/${listingId}`);
const html = await page.text();
assert.equal(html.includes("<img src=x onerror=alert(1)>"), false);
assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);

const badPrice = new FormData();
for (const [key, value] of form.entries()) badPrice.set(key, value);
badPrice.set("title", "Studio prix refuse");
badPrice.set("price", "-20");
const refused = await fetch(`${base}/api/listings`, {
  method: "POST",
  headers: { cookie: cookieA, "sec-fetch-site": "same-origin" },
  body: badPrice,
});
assert.equal(refused.status, 400);

const trapped = new FormData();
for (const [key, value] of form.entries()) trapped.set(key, value);
trapped.set("title", "Studio fichier piege");
trapped.delete("catalogPhoto");
trapped.set("photo", new File([Buffer.from("<html><script>alert(1)</script></html>")], "photo.jpg", { type: "image/jpeg" }));
const trappedResponse = await fetch(`${base}/api/listings`, {
  method: "POST",
  headers: { cookie: cookieA, "sec-fetch-site": "same-origin" },
  body: trapped,
});
assert.equal(trappedResponse.status, 400);

const injection = await json("/api/auth/login", {
  method: "POST",
  headers: { "content-type": "application/json", "sec-fetch-site": "same-origin" },
  body: JSON.stringify({ email: "' OR '1'='1", password: "' OR '1'='1" }),
});
assert.equal(injection.response.status, 401);

const registeredB = await json("/api/auth/register", {
  method: "POST",
  headers: { "content-type": "application/json", "sec-fetch-site": "same-origin" },
  body: JSON.stringify(ownerB),
});
const cookieB = cookieFrom(registeredB.response);
const stolen = await fetch(`${base}/api/listings/${listingId}`, {
  method: "DELETE",
  headers: { cookie: cookieB, "sec-fetch-site": "same-origin" },
});
assert.equal(stolen.status, 404);

await fetch(`${base}/api/me/space`, {
  method: "PUT",
  headers: { cookie: cookieA, "content-type": "application/json", "sec-fetch-site": "same-origin" },
  body: JSON.stringify({ savedIds: ["villa-palmiers"], tourIds: [], leaseId: null }),
});
const spaceB = await json("/api/me/space", { headers: { cookie: cookieB } });
assert.deepEqual(spaceB.body.savedIds, []);
const spaceA = await json("/api/me/space", { headers: { cookie: cookieA } });
assert.deepEqual(spaceA.body.savedIds, ["villa-palmiers"]);

const anonymous = await json("/api/me/space");
assert.equal(anonymous.response.status, 401);

const home = await fetch(`${base}/`);
assert.equal(home.headers.get("x-content-type-options"), "nosniff");
assert.equal((home.headers.get("x-powered-by") ?? "").includes("Next"), false);

console.log("security-check: ok");
