import { PublishForm } from "@/components/publish-form";

export const metadata = { title: "Publier" };

export default function PublierPage() {
  return (
    <div>
      <p className="text-sm text-ink/55">Propriétaires</p>
      <h1 className="mt-2 font-serif text-4xl">Publier une annonce</h1>
      <p className="mt-3 max-w-2xl text-ink/70">
        Déposez un logement, un terrain ou un bureau avec son prix. Un hôtel ou un restaurant se publie pour la visite
        virtuelle, avec la commune, le quartier et l’adresse. La publication demande un compte.
      </p>
      <div className="mt-8">
        <PublishForm />
      </div>
    </div>
  );
}
