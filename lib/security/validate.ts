const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type FieldErrors = Record<string, string>;

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function validateRegistration(input: { name?: unknown; email?: unknown; password?: unknown }): FieldErrors {
  const errors: FieldErrors = {};
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? normalizeEmail(input.email) : "";
  const password = typeof input.password === "string" ? input.password : "";
  if (name.length < 2 || name.length > 80) errors.name = "Indiquez un nom entre 2 et 80 caractères.";
  if (!EMAIL.test(email) || email.length > 120) errors.email = "Indiquez une adresse e-mail valide.";
  if (password.length < 10 || password.length > 128) {
    errors.password = "Le mot de passe doit contenir entre 10 et 128 caractères.";
  }
  return errors;
}

export function validateLogin(input: { email?: unknown; password?: unknown }): FieldErrors {
  const errors: FieldErrors = {};
  const email = typeof input.email === "string" ? normalizeEmail(input.email) : "";
  const password = typeof input.password === "string" ? input.password : "";
  if (!EMAIL.test(email)) errors.email = "Indiquez une adresse e-mail valide.";
  if (password.length < 1 || password.length > 128) errors.password = "Indiquez votre mot de passe.";
  return errors;
}

export function validateMessage(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const message = value.trim();
  if (message.length < 3 || message.length > 500) return null;
  return message;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || "local";
}
