import type { Modality, SignedImage } from "./types";

const TILE_COLORS = ["cyan", "lime", "orange", "mint"] as const;
export type TileColor = (typeof TILE_COLORS)[number];

export const tileColor = (index: number): TileColor => TILE_COLORS[((index % 4) + 4) % 4];
export const pad2 = (n: number) => String(n).padStart(2, "0");

export function snippet(text: string, max = 120): string {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

export function describeTrail(trail: readonly Modality[]): string {
  if (trail.length === 0) return "No steps yet";
  const runs = trail.filter((m, i) => i === 0 || m !== trail[i - 1]);
  return `${trail.length} ${trail.length === 1 ? "step" : "steps"} · ${runs.join(" → ")}`;
}

export const ratioOf = (image: SignedImage) =>
  image.width && image.height ? `${image.width} / ${image.height}` : "3 / 4";

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Model output for a card: JSON objects become "Key: value" paragraphs; anything else is shown as written. */
export function readableOutput(text: string): string {
  const trimmed = text.trim();
  const unfenced = trimmed.replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();
  if (!unfenced.startsWith("{")) return trimmed;
  try {
    const parsed: unknown = JSON.parse(unfenced);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return trimmed;
    const lines = Object.entries(parsed)
      .filter(([, value]) => typeof value === "string" || typeof value === "number")
      .map(([key, value]) => `${capitalise(key.replace(/_/g, " "))}: ${value}`);
    return lines.length > 0 ? lines.join("\n\n") : trimmed;
  } catch {
    return trimmed; // Not valid JSON: the reader sees the model's text exactly as written.
  }
}
