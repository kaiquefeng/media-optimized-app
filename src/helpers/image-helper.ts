import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

export async function optimizeImage(inputPath: string, outputDir: string, maxBytes: number, onProgress?: (percent: number) => void): Promise<{ path: string }> {
  const basename = path.basename(inputPath, path.extname(inputPath));
  const outPath = path.join(outputDir, `${basename}.optimized.webp`);

  let quality = 82;
  let width: number | null = null;
  let finalBuffer: Buffer | null = null;
  const maxAttempts = 10;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    onProgress?.(Math.round((attempt / maxAttempts) * 100));
    const pipeline = sharp(inputPath).rotate();

    if (width) {
      pipeline.resize({ width, withoutEnlargement: true });
    }

    const buffer = await pipeline
      .webp({
        quality,
        effort: 6,
        smartSubsample: true
      })
      .toBuffer();

    finalBuffer = buffer;

    if (buffer.length <= maxBytes) {
      break;
    }

    if (quality > 45) {
      quality -= 8;
    } else {
      width = width ? Math.floor(width * 0.85) : 1600;
    }
  }

  if (!finalBuffer) {
    throw new Error("Falha ao otimizar imagem");
  }

  await fs.writeFile(outPath, finalBuffer);
  return { path: outPath };
}
