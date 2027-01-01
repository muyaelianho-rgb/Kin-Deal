import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Connexion" };

export default function ConnexionPage() {
  return (
    <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
      <div>
        <p className="text-sm text-ink/55">Compte</p>
        <h1 className="mt-2 font-serif text-4xl">Connexion</h1>
        <p className="mt-3 max-w-xl text-ink/70">Retrouvez vos visites, vos biens gardés et vos annonces.</p>
      </div>
      <div className="lg:pt-8">
        <AuthForm mode="login" />
      </div>
    </div>
  );
}
