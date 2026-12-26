import type { ListingQuery, Property, PropertyCategory } from "./types";

const villa = "/photos/villa.jpg";
const apartment = "/photos/apartment.jpg";
const garden = "/photos/garden.jpg";
const living = "/photos/living.jpg";
const kitchen = "/photos/kitchen.jpg";
const suite = "/photos/suite.jpg";

export const categories: PropertyCategory[] = ["appartement", "maison", "villa", "studio", "terrain"];

export const properties: Property[] = [
  {
    id: "villa-palmiers",
    title: "Villa des Palmiers",
    deal: "location",
    category: "villa",
    price: 2800,
    commune: "Gombe",
    quartier: "Golf",
    address: "12, avenue des Palmiers",
    lat: -4.3098,
    lng: 15.3012,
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
    category: "appartement",
    price: 485000,
    commune: "Gombe",
    quartier: "Fleuve",
    address: "8, boulevard du 30 Juin",
    lat: -4.2974,
    lng: 15.2868,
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
    category: "maison",
    price: 320000,
    commune: "Ngaliema",
    quartier: "Binza-Pigeon",
    address: "4, avenue de la Colline",
    lat: -4.372,
    lng: 15.246,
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
    category: "studio",
    price: 650,
    commune: "Limete",
    quartier: "Résidentiel",
    address: "21, avenue de l’École",
    lat: -4.351,
    lng: 15.341,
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
    category: "appartement",
    price: 1900,
    commune: "Ngaliema",
    quartier: "Joli Parc",
    address: "15, avenue des Orangers, Ma Campagne",
    lat: -4.3515,
    lng: 15.241,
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
    category: "appartement",
    price: 760000,
    commune: "Gombe",
    quartier: "Commerce",
    address: "3, avenue Wagenia",
    lat: -4.3042,
    lng: 15.3124,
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
  {
    id: "terrain-kimuenza",
    title: "Parcelle de Kimuenza",
    deal: "vente",
    category: "terrain",
    price: 85000,
    commune: "Mont-Ngafula",
    quartier: "Kimuenza",
    address: "Route de Kimuenza, parcelle 18",
    lat: -4.478,
    lng: 15.268,
    beds: 0,
    baths: 0,
    area: 1200,
    photo: garden,
    description:
      "Parcelle plane, bornée, avec un accès depuis la route. Le terrain est dégagé, prêt pour une maison ou un petit immeuble.",
    rooms: [{ id: "parcelle", name: "Parcelle", note: "Terrain nu, clôture basse, accès véhicule.", photo: garden }],
  },
];

export function getSeedProperty(id: string): Property | undefined {
  return properties.find((property) => property.id === id);
}

export function filterProperties(list: Property[], query: ListingQuery): Property[] {
  const text = query.q.trim().toLowerCase();
  return list.filter((property) => {
    if (query.deal !== "tous" && property.deal !== query.deal) return false;
    if (query.category !== "tous" && property.category !== query.category) return false;
    if (query.commune && property.commune !== query.commune) return false;
    if (query.quartier && property.quartier !== query.quartier) return false;
    if (!text) return true;
    const haystack =
      `${property.title} ${property.commune} ${property.quartier} ${property.address} ${property.category} ${property.description}`.toLowerCase();
    return haystack.includes(text);
  });
}

export function parseDeal(value: string | undefined): ListingQuery["deal"] {
  if (value === "vente" || value === "location") return value;
  return "tous";
}

export function parseCategory(value: string | undefined): ListingQuery["category"] {
  if (value === "appartement" || value === "maison" || value === "villa" || value === "studio" || value === "terrain") {
    return value;
  }
  return "tous";
}
