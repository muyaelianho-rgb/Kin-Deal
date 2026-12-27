const MAX_PHOTO_BYTES = 240_000;
const CATALOG = new Set([
  "/photos/villa.jpg",
  "/photos/apartment.jpg",
  "/photos/garden.jpg",
  "/photos/living.jpg",
  "/photos/suite.jpg",
  "/photos/kitchen.jpg",
]);

export function catalogPhoto(path: string): boolean {
  return CATALOG.has(path);
}

export function photoFromBytes(bytes: Uint8Array): string | null {
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_PHOTO_BYTES) return null;
  const kind = imageKind(bytes);
  if (!kind) return null;
  return `data:${kind};base64,${Buffer.from(bytes).toString("base64")}`;
}

export function safeStoredPhoto(photo: string): boolean {
  if (catalogPhoto(photo)) return true;
  if (!photo.startsWith("data:image/jpeg;base64,") && !photo.startsWith("data:image/png;base64,") && !photo.startsWith("data:image/webp;base64,")) {
    return false;
  }
  const comma = photo.indexOf(",");
  if (comma < 0) return false;
  try {
    const bytes = Buffer.from(photo.slice(comma + 1), "base64");
    return photoFromBytes(bytes) !== null;
  } catch {
    return false;
  }
}

function imageKind(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}
