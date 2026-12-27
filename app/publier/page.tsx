import { PublishForm } from "@/components/publish-form";

export const metadata = { title: "Publier" };

export default function PublierPage() {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.18em] text-gold">Propriétaires</p>
      <h1 className="mt-3 font-serif text-5xl">Publier une annonce</h1>
      <p className="mt-3 max-w-2xl text-ink/70">
        Déposez un appartement, une maison, une villa, un studio, un terrain, un hôtel, un bureau ou un restaurant.
        Indiquez la commune, le quartier et l’adresse. La publication demande un compte, et le serveur revérifie le prix.
      </p>
      <div className="mt-8">
        <PublishForm />
      </div>
    </div>
  );
}
