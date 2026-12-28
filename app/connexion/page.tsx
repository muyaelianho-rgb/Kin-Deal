import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Connexion" };

export default function ConnexionPage() {
  return (
    <div>
      <p className="text-sm text-ink/55">Compte</p>
      <h1 className="mt-2 font-serif text-4xl">Connexion</h1>
      <p className="mt-3 max-w-xl text-ink/70">Retrouvez vos visites, vos biens gardés et vos annonces.</p>
      <div className="mt-8">
        <AuthForm mode="login" />
      </div>
    </div>
  );
}
