import { emptyState, readState, writeState } from "@/lib/storage";
import type { SavedState } from "@/lib/types";

let current: SavedState = emptyState;
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSnapshot(): SavedState {
  return current;
}

export function getServerSnapshot(): SavedState {
  return emptyState;
}

export function hydrateState(): void {
  current = readState();
  emit();
}

export function commitState(next: SavedState): void {
  current = next;
  writeState(next);
  emit();
}
