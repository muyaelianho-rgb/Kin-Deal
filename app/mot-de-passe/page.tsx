import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Mot de passe" };

export default async function MotDePassePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <div>
      <p className="text-sm text-ink/55">Compte</p>
      <h1 className="mt-3 font-serif text-5xl">{token ? "Nouveau mot de passe" : "Mot de passe oublié"}</h1>
      <p className="mt-3 max-w-xl text-ink/70">
        {token ? "Le lien expire au bout de 30 minutes et ne sert qu’une fois." : "Indiquez l’adresse du compte. Le lien expire au bout de 30 minutes."}
      </p>
      <AuthForm mode={token ? "confirm" : "reset"} />
    </div>
  );
}
