import { AccountPanel } from "@/components/account-panel";

export const metadata = { title: "Compte" };

export default function ComptePage() {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.18em] text-gold">Compte</p>
      <h1 className="mt-3 font-serif text-5xl">Votre compte</h1>
      <div className="mt-8">
        <AccountPanel />
      </div>
    </div>
  );
}
