"use client";

import { useState } from "react";
import type { DisplayInput } from "@/lib/chains/card-view";
import type { ChainDetail } from "@/lib/chains/types";
import { prepareImage, type PreparedImage } from "@/lib/runs/prepare-image";

/** A photo picked now, or the photo of the chain's latest run (reused without a new upload). */
export type InputPhoto =
  | { kind: "new"; prepared: PreparedImage }
  | { kind: "previous"; runId: string; url: string; width: number | null; height: number | null };

export type RunInput = {
  photo: InputPhoto | null;
  text: string;
  preparing: boolean;
  error: string | null;
  choose: (file: File | undefined) => Promise<void>;
  removePhoto: () => void;
  setText: (text: string) => void;
  setError: (message: string | null) => void;
};

export function toDisplayInput(photo: InputPhoto | null, text: string): DisplayInput {
  const image = !photo ? null
    : photo.kind === "new" ? { url: photo.prepared.previewUrl, width: photo.prepared.width, height: photo.prepared.height }
    : { url: photo.url, width: photo.width, height: photo.height };
  return { text: text.trim() || null, image };
}

export const hasRunInput = (input: RunInput) => input.photo !== null || input.text.trim() !== "";

function previousPhoto(latest: ChainDetail["latestInput"]): InputPhoto | null {
  if (!latest?.image) return null;
  return { kind: "previous", runId: latest.runId, url: latest.image.url, width: latest.image.width, height: latest.image.height };
}

/** Starts from the latest run's input, so the Input card shows exactly what "Run chain" will send. */
export function useRunInput(latest: ChainDetail["latestInput"]): RunInput {
  const [photo, setPhoto] = useState<InputPhoto | null>(() => previousPhoto(latest));
  const [text, setText] = useState(latest?.text ?? "");
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function choose(file: File | undefined) {
    if (!file) return;
    setError(null);
    setPreparing(true);
    try {
      setPhoto({ kind: "new", prepared: await prepareImage(file) });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPreparing(false);
    }
  }

  return { photo, text, preparing, error, choose, removePhoto: () => setPhoto(null), setText, setError };
}
