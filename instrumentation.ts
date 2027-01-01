export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const leaked = Object.keys(process.env).filter(
    (name) => name.startsWith("NEXT_PUBLIC_") && /secret|password|token|key/i.test(name),
  );
  if (leaked.length > 0) throw new Error("A secret is exposed through a public environment variable");
  if (process.env.NODE_ENV === "production" && process.env.KIN_DEAL_DEBUG === "1") {
    throw new Error("Debug mode must stay off in production");
  }
  const adminPassword = process.env.ADMIN_PASSWORD ?? "";
  if (adminPassword && adminPassword.length < 10) {
    throw new Error("ADMIN_PASSWORD is too short");
  }
}
