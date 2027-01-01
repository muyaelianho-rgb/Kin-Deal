import { ResetRequestForm } from "@/components/reset-request-form";

export const metadata = { title: "Mot de passe" };

export default function MotDePassePage() {
  return (
    <div>
      <p className="text-sm text-ink/55">Compte</p>
      <h1 className="mt-2 font-serif text-4xl">Mot de passe oublié</h1>
      <p className="mt-3 max-w-xl text-ink/70">
        Indiquez l’e-mail du compte. Le lien expire au bout de 30 minutes et ne sert qu’une fois.
      </p>
      <div className="mt-8">
        <ResetRequestForm />
      </div>
    </div>
  );
}
