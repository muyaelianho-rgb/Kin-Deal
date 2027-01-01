import { ResetConfirmForm } from "@/components/reset-confirm-form";

export const metadata = { title: "Nouveau mot de passe" };

export default async function NouveauMotDePassePage({
  searchParams,
}: {
  searchParams: Promise<{ jeton?: string }>;
}) {
  const params = await searchParams;
  const token = typeof params.jeton === "string" ? params.jeton : "";
  return (
    <div>
      <p className="text-sm text-ink/55">Compte</p>
      <h1 className="mt-2 font-serif text-4xl">Nouveau mot de passe</h1>
      <p className="mt-3 max-w-xl text-ink/70">Choisissez un mot de passe d’au moins 10 caractères.</p>
      <div className="mt-8">
        <ResetConfirmForm token={token} />
      </div>
    </div>
  );
}
