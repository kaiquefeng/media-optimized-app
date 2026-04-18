import fs from "node:fs/promises";
import path from "node:path";
import { runFFmpeg } from "./ffmpeg";

type VideoAttempt = {
  maxWidth: number;
  crf: number;
  audio: number;
  preset: "slow" | "slower";
};

type VideoCandidate = {
  path: string;
  size: number;
  score: number;
};

export async function optimizeVideo(inputPath: string, outputDir: string, maxBytes: number, onProgress?: (percent: number) => void): Promise<{ path: string; note: string | null }> {
  const basename = path.basename(inputPath, path.extname(inputPath));
  const outPath = path.join(outputDir, `${basename}.optimized.mp4`);
  const originalSize = (await fs.stat(inputPath)).size;
  const targetReductionRatio = 0.6;
  const targetMaxSizeByReduction = Math.floor(originalSize * (1 - targetReductionRatio));

  const attempts: VideoAttempt[] = [
    { maxWidth: 1920, crf: 20, audio: 128000, preset: "slow" },
    { maxWidth: 1920, crf: 22, audio: 112000, preset: "slow" },
    { maxWidth: 1600, crf: 22, audio: 96000, preset: "slow" },
    { maxWidth: 1280, crf: 23, audio: 96000, preset: "slow" },
    { maxWidth: 1280, crf: 24, audio: 80000, preset: "slow" },
    { maxWidth: 1080, crf: 24, audio: 80000, preset: "slower" },
    { maxWidth: 960, crf: 25, audio: 64000, preset: "slower" },
    { maxWidth: 854, crf: 26, audio: 64000, preset: "slower" },
    { maxWidth: 720, crf: 27, audio: 56000, preset: "slower" },
    { maxWidth: 640, crf: 28, audio: 48000, preset: "slower" }
  ];

  let lastError: Error | null = null;
  const candidates: VideoCandidate[] = [];
  const totalAttempts = attempts.length;

  for (let i = 0; i < attempts.length; i += 1) {
    const preset = attempts[i];
    const tempPath = path.join(outputDir, `${basename}.attempt-${i}.mp4`);
    const attemptBase = Math.round((i / totalAttempts) * 100);
    const attemptShare = Math.round(100 / totalAttempts);

    const args = [
      "-y",
      "-i",
      inputPath,
      "-vf",
      `scale='if(gt(iw,${preset.maxWidth}),${preset.maxWidth},iw)':-2`,
      "-c:v",
      "libx264",
      "-preset",
      preset.preset,
      "-profile:v",
      "high",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      String(preset.crf),
      "-movflags",
      "+faststart",
      "-c:a",
      "aac",
      "-b:a",
      `${preset.audio}`,
      "-ac",
      "2",
      "-ar",
      "44100",
      tempPath
    ];

    try {
      await runFFmpeg(args, onProgress ? (p) => {
        onProgress(Math.min(99, attemptBase + Math.round((p * attemptShare) / 100)));
      } : undefined);
      const stat = await fs.stat(tempPath);
      if (stat.size > 0) {
        candidates.push({
          path: tempPath,
          size: stat.size,
          score: preset.maxWidth * 100 - preset.crf * 120 + Math.floor(preset.audio / 1000)
        });
      }
    } catch (err) {
      lastError = err as Error;
    }
  }

  if (candidates.length === 0) {
    throw new Error(lastError?.message || "Falha ao otimizar video");
  }

  const chosen = [...candidates].sort((a, b) => a.size - b.size || b.score - a.score)[0];
  let note: string | null = null;
  const reductionPercent = Math.max(0, Math.round((1 - chosen.size / originalSize) * 100));
  const reachedReductionTarget = chosen.size <= targetMaxSizeByReduction;
  const reachedMaxBytes = chosen.size <= maxBytes;

  if (!reachedReductionTarget) {
    note = `Nao foi possivel atingir 60% de reducao sem degradacao visual forte. Melhor resultado: ${reductionPercent}% de reducao.`;
  } else if (!reachedMaxBytes) {
    note = `Atingiu ${reductionPercent}% de reducao com qualidade visual, mas nao chegou ao tamanho maximo configurado.`;
  }

  for (const item of candidates) {
    if (item.path !== chosen.path) {
      await fs.rm(item.path, { force: true }).catch(() => undefined);
    }
  }

  await fs.copyFile(chosen.path, outPath);
  await fs.rm(chosen.path, { force: true }).catch(() => undefined);

  return { path: outPath, note };
}
