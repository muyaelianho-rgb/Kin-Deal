import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Connexion" };

export default function ConnexionPage() {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.18em] text-gold">Compte</p>
      <h1 className="mt-3 font-serif text-5xl">Connexion</h1>
      <p className="mt-3 max-w-xl text-ink/70">Le mot de passe est vérifié sur le serveur. Il n’est jamais enregistré en clair.</p>
      <div className="mt-8">
        <AuthForm mode="login" />
      </div>
    </div>
  );
}
