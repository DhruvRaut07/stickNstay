"use client";

import { useEffect, useRef, useState } from "react";
import { FridgeMockup } from "@/components/FridgeMockup";
import { addDieCutBorder, removeBackground } from "@/lib/cutout";

type Props = {
  /** Native error from the server for the image field, if any. */
  error: string | null;
  /** The File that will be submitted with the form (or null for none). */
  onFile: (file: File | null) => void;
  /** Chosen print size in inches, for the preview. */
  widthIn?: number;
  heightIn?: number;
};

const ACCEPT = "image/jpeg,image/png,image/webp";

/** Photo → die-cut sticker, plus a live fridge preview. Falls back to the plain photo. */
export function StickerMaker({ error, onFile, widthIn = 5, heightIn = 7 }: Props) {
  const [original, setOriginal] = useState<File | null>(null);
  const [cutout, setCutout] = useState<Blob | null>(null);
  const [border, setBorder] = useState(14);
  const [useCutout, setUseCutout] = useState(true);
  const [status, setStatus] = useState<"idle" | "working" | "failed">("idle");
  const [progress, setProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const run = useRef(0);

  // Rebuild the final image whenever the choice changes.
  useEffect(() => {
    if (!original) return;
    const id = ++run.current;
    (async () => {
      let blob: Blob = original;
      let name = original.name;
      if (useCutout && cutout) {
        blob = await addDieCutBorder(cutout, border);
        name = "sticker.png";
      }
      if (id !== run.current) return;
      onFile(blob instanceof File ? blob : new File([blob], name, { type: "image/png" }));
      setPreviewUrl((old) => {
        if (old) URL.revokeObjectURL(old);
        return URL.createObjectURL(blob);
      });
    })().catch(() => {
      if (id === run.current) setStatus("failed");
    });
  }, [original, cutout, border, useCutout, onFile]);

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  async function pick(file: File | undefined) {
    setCutout(null);
    setStatus("idle");
    setPreviewUrl(null);
    if (!file) {
      setOriginal(null);
      onFile(null);
      return;
    }
    setOriginal(file);
    setUseCutout(true);
    setStatus("working");
    setProgress(0);
    try {
      setCutout(await removeBackground(file, setProgress));
      setStatus("idle");
    } catch {
      setUseCutout(false);
      setStatus("failed"); // the original photo still works
    }
  }

  const working = status === "working";

  return (
    <div>
      <label className="block">
        <span className="mb-2 block text-sm font-medium">Your photo</span>
        <input
          type="file"
          accept={ACCEPT}
          required={!original}
          onChange={(e) => pick(e.target.files?.[0])}
          aria-describedby="sticker-help"
          className="w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-base file:mr-3 file:rounded-full file:border-0 file:bg-accent file:px-4 file:py-1.5 file:text-sm file:font-semibold file:text-accent-fg"
        />
      </label>
      <p id="sticker-help" className="mt-1.5 text-sm text-muted">
        JPG, PNG or WEBP, up to 10 MB. We can cut out the background for a sticker look. It happens on your
        phone; your photo isn&apos;t uploaded until you order.
      </p>
      {error && (
        <p role="alert" className="mt-1.5 text-sm font-medium text-link">
          {error}
        </p>
      )}

      <div aria-live="polite" className="mt-3 text-sm">
        {working && (
          <p className="font-medium">
            Cutting out the background… {progress > 0 && `${Math.round(progress * 100)}%`}
            <span className="block font-normal text-muted">The first time downloads a small AI model.</span>
          </p>
        )}
        {status === "failed" && (
          <p className="text-muted">Couldn&apos;t remove the background. We&apos;ll print your photo as it is.</p>
        )}
      </div>

      {previewUrl && (
        <div className="mt-5 space-y-4">
          {cutout && (
            <fieldset className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <legend className="sr-only">Sticker options</legend>
              <label className="flex min-h-11 items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={useCutout}
                  onChange={(e) => setUseCutout(e.target.checked)}
                  className="size-5 accent-[var(--sns-ink)]"
                />
                Sticker cutout
              </label>
              {useCutout && (
                <label className="flex min-h-11 flex-1 items-center gap-3 text-sm font-medium">
                  White border
                  <input
                    type="range"
                    min={0}
                    max={32}
                    value={border}
                    onChange={(e) => setBorder(Number(e.target.value))}
                    className="flex-1 accent-[var(--sns-ink)]"
                  />
                </label>
              )}
            </fieldset>
          )}
          <FridgeMockup
            src={previewUrl}
            alt="Preview of your magnet on a fridge door"
            shape={useCutout && cutout ? "sticker" : "card"}
            widthIn={widthIn}
            heightIn={heightIn}
          />
        </div>
      )}
    </div>
  );
}
