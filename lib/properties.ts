import type { ListingQuery, Property } from "@/lib/types";

const villa = "/photos/villa.jpg";
const apartment = "/photos/apartment.jpg";
const garden = "/photos/garden.jpg";
const living = "/photos/living.jpg";
const kitchen = "/photos/kitchen.jpg";
const suite = "/photos/suite.jpg";

export const properties: Property[] = [
  {
    id: "villa-palmiers",
    title: "Villa des Palmiers",
    deal: "location",
    price: 2800,
    neighborhood: "Gombe",
    address: "12, avenue des Palmiers",
    beds: 4,
    baths: 3,
    area: 320,
    photo: villa,
    description:
      "Villa récente sur une cour calme. Les pièces de jour s’ouvrent sur le jardin, et la suite parentale est à l’écart de l’aile des enfants.",
    rooms: [
      { id: "facade", name: "Façade", note: "Entrée abritée, cour pavée, palmiers en bordure.", photo: villa },
      { id: "salon", name: "Salon", note: "Double séjour, lumière basse en fin de journée.", photo: living },
      { id: "cuisine", name: "Cuisine", note: "Îlot en pierre, rangements jusqu’au plafond.", photo: kitchen },
      { id: "suite", name: "Suite", note: "Chambre parentale côté jardin, salle d’eau attenante.", photo: suite },
    ],
  },
  {
    id: "appartement-fleuve",
    title: "Appartement du Fleuve",
    deal: "vente",
    price: 485000,
    neighborhood: "Gombe",
    address: "8, boulevard du 30 Juin",
    beds: 3,
    baths: 2,
    area: 168,
    photo: apartment,
    description:
      "Dernier étage face au fleuve. Le séjour traverse l’appartement, et chaque chambre a sa propre ouverture.",
    rooms: [
      { id: "facade", name: "Immeuble", note: "Résidence gardée, balcons filants, ascenseur.", photo: apartment },
      { id: "salon", name: "Séjour", note: "Toute la largeur de la façade, vers le fleuve.", photo: living },
      { id: "cuisine", name: "Cuisine", note: "Cuisine fermée, ouverte sur le coin repas.", photo: kitchen },
      { id: "suite", name: "Chambre principale", note: "Dressing et salle d’eau indépendante.", photo: suite },
    ],
  },
  {
    id: "maison-binza",
    title: "Maison du Jardin",
    deal: "vente",
    price: 320000,
    neighborhood: "Ngaliema",
    address: "4, avenue de la Colline, Binza",
    beds: 5,
    baths: 3,
    area: 280,
    photo: garden,
    description:
      "Maison basse derrière un mur de jardin. Le terrain est planté, et les chambres se répartissent sur un seul niveau.",
    rooms: [
      { id: "facade", name: "Jardin", note: "Accès par une cour intérieure, ombre l’après-midi.", photo: garden },
      { id: "salon", name: "Salon", note: "Pièce longue, sol en pierre, peu de cloison.", photo: living },
      { id: "cuisine", name: "Cuisine", note: "Côté cour, lumière du matin.", photo: kitchen },
      { id: "suite", name: "Chambre", note: "Une des cinq chambres, calme sur l’arrière.", photo: suite },
    ],
  },
  {
    id: "studio-limete",
    title: "Studio Lumière",
    deal: "location",
    price: 650,
    neighborhood: "Limete",
    address: "21, avenue de l’École",
    beds: 1,
    baths: 1,
    area: 42,
    photo: suite,
    description:
      "Studio clair pour une première installation. La pièce unique sépare le lit du coin cuisine sans cloison lourde.",
    rooms: [
      { id: "piece", name: "Pièce de vie", note: "Lit, rangement et fenêtre sur rue calme.", photo: suite },
      { id: "cuisine", name: "Coin cuisine", note: "Plan de travail court, évier sous la fenêtre.", photo: kitchen },
    ],
  },
  {
    id: "residence-macampagne",
    title: "Résidence Ma Campagne",
    deal: "location",
    price: 1900,
    neighborhood: "Ngaliema",
    address: "15, avenue des Orangers",
    beds: 3,
    baths: 2,
    area: 150,
    photo: garden,
    description:
      "Appartement de plain-pied dans une petite résidence. Deux places de parking et un gardien le soir.",
    rooms: [
      { id: "facade", name: "Résidence", note: "Entrée commune, jardin partagé.", photo: garden },
      { id: "salon", name: "Salon", note: "Ouvert sur une terrasse couverte.", photo: living },
      { id: "cuisine", name: "Cuisine", note: "Équipée, séparée du salon.", photo: kitchen },
      { id: "suite", name: "Chambre", note: "La plus grande des trois, avec dressing.", photo: suite },
    ],
  },
  {
    id: "penthouse-gombe",
    title: "Penthouse Royal",
    deal: "vente",
    price: 760000,
    neighborhood: "Gombe",
    address: "3, avenue Wagenia",
    beds: 4,
    baths: 4,
    area: 410,
    photo: apartment,
    description:
      "Le dernier niveau d’un immeuble récent. Terrasse continue, quatre suites, et une vue dégagée sur la ville.",
    rooms: [
      { id: "facade", name: "Immeuble", note: "Hall gardé, accès privé au dernier étage.", photo: apartment },
      { id: "salon", name: "Grand séjour", note: "Toute la terrasse s’ouvre depuis cette pièce.", photo: living },
      { id: "cuisine", name: "Cuisine", note: "Îlot long, office attenant.", photo: kitchen },
      { id: "suite", name: "Suite", note: "Une des quatre suites, salle de bain en pierre.", photo: suite },
    ],
  },
];

export const neighborhoods = [...new Set(properties.map((property) => property.neighborhood))];

export function getProperty(id: string): Property | undefined {
  return properties.find((property) => property.id === id);
}

export function filterProperties(list: Property[], query: ListingQuery): Property[] {
  const text = query.q.trim().toLowerCase();
  return list.filter((property) => {
    if (query.deal !== "tous" && property.deal !== query.deal) return false;
    if (query.quartier && property.neighborhood !== query.quartier) return false;
    if (!text) return true;
    const haystack = `${property.title} ${property.neighborhood} ${property.address} ${property.description}`.toLowerCase();
    return haystack.includes(text);
  });
}

export function parseDeal(value: string | undefined): ListingQuery["deal"] {
  if (value === "vente" || value === "location") return value;
  return "tous";
}
