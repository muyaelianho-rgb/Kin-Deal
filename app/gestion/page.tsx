import { GestionBoard } from "@/components/gestion-board";

export const metadata = { title: "Gestion" };

export default function GestionPage() {
  return (
    <div>
      <p className="text-sm text-ink/55">Locataire</p>
      <h1 className="mt-2 font-serif text-4xl">Gestion</h1>
      <p className="mt-3 max-w-xl text-ink/70">Loyer, échéance et demandes, visibles seulement sur votre compte.</p>
      <div className="mt-8">
        <GestionBoard />
      </div>
    </div>
  );
}
