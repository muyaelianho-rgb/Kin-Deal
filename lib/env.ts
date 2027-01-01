const PUBLIC_PREFIXES = ["NEXT_PUBLIC_", "VITE_", "REACT_APP_"];

export function assertRuntimeEnv(): void {
  const leaked = Object.keys(process.env).filter((name) =>
    PUBLIC_PREFIXES.some((prefix) => name.startsWith(prefix) && /secret|password|token|key/i.test(name)),
  );
  if (leaked.length > 0) {
    throw new Error("A secret is exposed through a public environment variable");
  }
  if (process.env.NODE_ENV === "production" && process.env.KIN_DEAL_DEBUG === "1") {
    throw new Error("Debug mode must stay off in production");
  }
}

export function adminEmail(): string {
  return process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "";
}
