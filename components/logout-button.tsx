"use client";

import { useRouter } from "next/navigation";
import { postJson } from "@/lib/client-api";

export function LogoutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="text-sm underline decoration-gold underline-offset-4"
      onClick={async () => {
        await postJson("/api/auth/logout", {});
        router.push("/");
        router.refresh();
      }}
    >
      Se déconnecter
    </button>
  );
}
