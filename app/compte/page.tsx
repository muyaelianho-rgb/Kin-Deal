import { AccountPanel } from "@/components/account-panel";

export const metadata = { title: "Compte" };

export default function ComptePage() {
  return (
    <div>
      <p className="text-sm text-ink/55">Compte</p>
      <h1 className="mt-2 font-serif text-4xl">Votre compte</h1>
      <div className="mt-8">
        <AccountPanel />
      </div>
    </div>
  );
}
