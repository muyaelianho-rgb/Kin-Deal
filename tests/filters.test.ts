import assert from "node:assert/strict";
import test from "node:test";
import { formatMoney, nextDueDate } from "../lib/format.ts";
import { filterProperties, properties } from "../lib/properties.ts";


test("filtre une location à Gombe", () => {
  const results = filterProperties(properties, { q: "palmiers", deal: "location", quartier: "Gombe" });
  assert.deepEqual(
    results.map((property) => property.id),
    ["villa-palmiers"],
  );
});

test("ignore la casse et le quartier vide", () => {
  const results = filterProperties(properties, { q: "FLEUVE", deal: "tous", quartier: "" });
  assert.equal(results.length, 1);
  assert.equal(results[0]?.id, "appartement-fleuve");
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
