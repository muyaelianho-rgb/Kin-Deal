import Link from "next/link";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/logout-button";
import { UploadForm } from "@/components/upload-form";
import { currentUser } from "@/lib/security/session";

export const metadata = { title: "Compte" };

export default async function ComptePage() {
  const user = await currentUser();
  if (!user) redirect("/connexion");

  return (
    <div>
      <p className="text-sm text-ink/55">Compte</p>
      <h1 className="mt-3 font-serif text-5xl">{user.name}</h1>
      <p className="mt-3 text-ink/70">{user.email}</p>
      <div className="mt-8 flex flex-wrap gap-4 text-sm">
        <Link href="/visites" className="underline decoration-gold underline-offset-4">Vos visites</Link>
        <Link href="/gestion" className="underline decoration-gold underline-offset-4">Votre bail</Link>
        {user.role === "admin" ? (
          <Link href="/admin" className="underline decoration-gold underline-offset-4">Journal de sécurité</Link>
        ) : null}
      </div>
      <UploadForm />
      <div className="mt-10">
        <LogoutButton />
      </div>
    </div>
  );
}
