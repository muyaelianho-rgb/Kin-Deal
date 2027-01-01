import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Créer un compte" };

export default function InscriptionPage() {
  return (
    <div>
      <p className="text-sm text-ink/55">Compte</p>
      <h1 className="mt-3 font-serif text-5xl">Créer un compte</h1>
      <p className="mt-3 max-w-xl text-ink/70">Vos visites, vos biens gardés et vos demandes restent liés à ce compte.</p>
      <AuthForm mode="register" />
    </div>
  );
}
