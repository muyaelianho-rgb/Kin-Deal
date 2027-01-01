import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Inscription" };

export default function InscriptionPage() {
  return (
    <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
      <div>
        <p className="text-sm text-ink/55">Compte</p>
        <h1 className="mt-2 font-serif text-4xl">Créer un compte</h1>
        <p className="mt-3 max-w-xl text-ink/70">Vos visites, vos biens gardés et vos annonces restent liés à ce compte.</p>
        <ul className="mt-6 max-w-md space-y-2 text-sm leading-6 text-ink/70">
          <li>Le mot de passe doit contenir au moins 10 caractères.</li>
          <li>Vous pourrez le changer plus tard depuis un lien valable 30 minutes.</li>
          <li>Publier une annonce demande d’être connecté.</li>
        </ul>
      </div>
      <div className="lg:pt-8">
        <AuthForm mode="register" />
      </div>
    </div>
  );
}
