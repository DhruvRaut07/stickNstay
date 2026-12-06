/**
 * Photo → sticker helpers. Runs entirely in the browser: the photo never leaves the
 * student's phone until they place the order.
 *
 * LICENSE: removeBackground() uses @imgly/background-removal (AGPL-3.0). That is why it is
 * isolated in this one function: to swap the engine (e.g. transformers.js + MODNet, Apache-2.0)
 * change only this function, nothing else in the app.
 */

const MAX_SIDE = 1500; // keeps the PNG well under the 10 MB upload limit

/** Decode an image file, downscaled so its longest side is at most MAX_SIDE. */
export async function loadScaled(file: Blob): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

const toBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not export image"))), "image/png"),
  );

/** Remove the background. Returns a transparent PNG. First call downloads the AI model. */
export async function removeBackground(
  file: Blob,
  onProgress?: (fraction: number) => void,
): Promise<Blob> {
  const { removeBackground: run } = await import("@imgly/background-removal");
  const scaled = await toBlob(await loadScaled(file));
  return run(scaled, {
    output: { format: "image/png" },
    progress: (_key: string, current: number, total: number) => {
      if (total > 0) onProgress?.(Math.min(1, current / total));
    },
  });
}

/**
 * Adds the white die-cut border: dilates the alpha mask by `border` px, fills it white,
 * then draws the cutout on top. Pure canvas, no dependencies.
 */
export async function addDieCutBorder(cutout: Blob, border: number): Promise<Blob> {
  const src = await loadScaled(cutout);
  if (border <= 0) return toBlob(src);

  const pad = border + 2;
  const out = document.createElement("canvas");
  out.width = src.width + pad * 2;
  out.height = src.height + pad * 2;
  const ctx = out.getContext("2d")!;

  // White silhouette: the cutout's alpha, flattened to white.
  const white = document.createElement("canvas");
  white.width = src.width;
  white.height = src.height;
  const wctx = white.getContext("2d")!;
  wctx.drawImage(src, 0, 0);
  wctx.globalCompositeOperation = "source-in";
  wctx.fillStyle = "#fff";
  wctx.fillRect(0, 0, white.width, white.height);

  // Stamp the silhouette around a circle to dilate it uniformly.
  const steps = 32;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    ctx.drawImage(white, pad + Math.cos(a) * border, pad + Math.sin(a) * border);
  }
  ctx.drawImage(src, pad, pad);
  return toBlob(out);
}
