import { VisitsBoard } from "@/components/visits-board";

export const metadata = { title: "Visites" };

export default function VisitesPage() {
  return (
    <div>
      <p className="text-sm text-ink/55">Votre compte</p>
      <h1 className="mt-3 font-serif text-5xl">Visites</h1>
      <div className="mt-10">
        <VisitsBoard />
      </div>
    </div>
  );
}
