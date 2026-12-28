import assert from "node:assert/strict";
import test from "node:test";
import { formatMoney, nextDueDate } from "../lib/format.ts";
import { communes } from "../lib/kinshasa.ts";
import { distanceKm } from "../lib/nearby.ts";
import { filterProperties, properties } from "../lib/properties.ts";

const empty = {
  q: "",
  deal: "tous" as const,
  category: "tous" as const,
  commune: "",
  quartier: "",
  autour: "",
  lat: null,
  lng: null,
  rayon: 5,
};

test("filtre une location à Gombe", () => {
  const results = filterProperties(properties, { ...empty, q: "palmiers", deal: "location", commune: "Gombe", quartier: "Golf" });
  assert.deepEqual(
    results.map((property) => property.id),
    ["villa-palmiers"],
  );
});

test("ignore la casse et le quartier vide", () => {
  const results = filterProperties(properties, { ...empty, q: "APPARTEMENT DU FLEUVE" });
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

test("filtre les hôtels, bureaux et restaurants", () => {
  assert.equal(filterProperties(properties, { ...empty, category: "hotel" })[0]?.id, "hotel-fleuve");
  assert.equal(filterProperties(properties, { ...empty, category: "bureau" })[0]?.id, "bureau-commerce");
  assert.equal(filterProperties(properties, { ...empty, category: "restaurant" })[0]?.id, "restaurant-matonge");
});

test("les hôtels et restaurants restent hors vente et location", () => {
  const sales = filterProperties(properties, { ...empty, deal: "vente" });
  const rents = filterProperties(properties, { ...empty, deal: "location" });
  const visits = filterProperties(properties, { ...empty, deal: "visite" });
  assert.equal(sales.some((property) => property.category === "hotel" || property.category === "restaurant"), false);
  assert.equal(rents.some((property) => property.category === "hotel" || property.category === "restaurant"), false);
  assert.deepEqual(
    visits.map((property) => property.id),
    ["hotel-fleuve", "restaurant-matonge"],
  );
  assert.equal(visits.every((property) => property.deal === "visite" && property.price === 0), true);
});

test("garde les biens dans le rayon et les trie du plus proche", () => {
  const gombe = communes.find((commune) => commune.name === "Gombe");
  assert.ok(gombe);
  const results = filterProperties(properties, {
    ...empty,
    autour: "Gombe",
    lat: gombe.lat,
    lng: gombe.lng,
    rayon: 5,
  });
  assert.equal(results.some((property) => property.id === "terrain-kimuenza"), false);
  assert.equal(results[0]?.commune, "Gombe");
  const first = distanceKm(gombe.lat, gombe.lng, results[0].lat, results[0].lng);
  const last = distanceKm(gombe.lat, gombe.lng, results[results.length - 1].lat, results[results.length - 1].lng);
  assert.equal(first <= last, true);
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
