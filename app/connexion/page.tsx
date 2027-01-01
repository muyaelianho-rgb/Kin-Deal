import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Connexion" };

export default function ConnexionPage() {
  return (
    <div>
      <p className="text-sm text-ink/55">Compte</p>
      <h1 className="mt-3 font-serif text-5xl">Connexion</h1>
      <p className="mt-3 max-w-xl text-ink/70">Retrouvez vos visites et le suivi de votre bail.</p>
      <AuthForm mode="login" />
    </div>
  );
}
