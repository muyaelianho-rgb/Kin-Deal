import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Inscription" };

export default function InscriptionPage() {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.18em] text-gold">Compte</p>
      <h1 className="mt-3 font-serif text-5xl">Créer un compte</h1>
      <p className="mt-3 max-w-xl text-ink/70">Vos visites, vos biens gardés et vos annonces restent liés à ce compte.</p>
      <div className="mt-8">
        <AuthForm mode="register" />
      </div>
    </div>
  );
}
