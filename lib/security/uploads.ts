export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const ALLOWED_UPLOAD_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export function uploadRejection(mime: string, size: number): string | null {
  if (!ALLOWED_UPLOAD_TYPES.includes(mime as (typeof ALLOWED_UPLOAD_TYPES)[number])) {
    return "Seules les images JPEG, PNG ou WebP sont acceptées.";
  }
  if (size <= 0 || size > MAX_UPLOAD_BYTES) {
    return "Le fichier doit peser au plus 2 Mo.";
  }
  return null;
}
