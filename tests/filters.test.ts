import assert from "node:assert/strict";
import test from "node:test";
import { formatMoney, nextDueDate } from "../lib/format.ts";
import { communes } from "../lib/kinshasa.ts";
import { filterProperties, properties } from "../lib/properties.ts";

const empty = { q: "", deal: "tous" as const, category: "tous" as const, commune: "", quartier: "" };

test("filtre une location à Gombe", () => {
  const results = filterProperties(properties, { ...empty, q: "palmiers", deal: "location", commune: "Gombe", quartier: "Golf" });
  assert.deepEqual(
    results.map((property) => property.id),
    ["villa-palmiers"],
  );
});

test("ignore la casse et le quartier vide", () => {
  const results = filterProperties(properties, { ...empty, q: "FLEUVE" });
  assert.equal(results.length, 1);
  assert.equal(results[0]?.id, "appartement-fleuve");
});

test("filtre par catégorie et par commune", () => {
  const villas = filterProperties(properties, { ...empty, category: "villa" });
  assert.deepEqual(
    villas.map((property) => property.id),
    ["villa-palmiers"],
  );
  const terrains = filterProperties(properties, { ...empty, category: "terrain", commune: "Mont-Ngafula" });
  assert.equal(terrains[0]?.id, "terrain-kimuenza");
  const limete = filterProperties(properties, { ...empty, commune: "Limete" });
  assert.equal(limete.every((property) => property.commune === "Limete"), true);
});

test("Kinshasa compte 24 communes et leurs quartiers", () => {
  assert.equal(communes.length, 24);
  assert.equal(
    communes.every((commune) => commune.quartiers.length > 0),
    true,
  );
  assert.equal(communes.find((commune) => commune.name === "Gombe")?.quartiers.includes("Golf"), true);
});

test("formate le loyer et le prix de vente", () => {
  assert.match(formatMoney(2800, "location"), /2[\s\u202f]?800 USD \/ mois/);
  assert.equal(formatMoney(320000, "vente").includes("/ mois"), false);
});

test("échéance du mois suivant si le jour est passé", () => {
  const due = nextDueDate(5, new Date(2026, 11, 17));
  assert.equal(due.getFullYear(), 2027);
  assert.equal(due.getMonth(), 0);
  assert.equal(due.getDate(), 5);
});
