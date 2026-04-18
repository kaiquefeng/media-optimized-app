import fs from "node:fs/promises";
import path from "node:path";
import { isImage, isVideo } from "./helpers/media-types";
import { optimizeImage } from "./helpers/image-helper";
import { optimizeVideo } from "./helpers/video-helper";

type ProgressItem = {
  type: "start" | "progress" | "done" | "warning" | "error";
  file: string;
  index?: number;
  total?: number;
  percent?: number;
  output?: string;
  sizeKB?: number;
  message?: string;
};

type OptimizeBatchInput = {
  files: string[];
  outputDir: string;
  maxBytes: number;
  onProgress: (item: ProgressItem) => void;
};

type OptimizeBatchReport = {
  success: number;
  failed: number;
  aboveTarget: number;
};

export async function optimizeBatch({ files, outputDir, maxBytes, onProgress }: OptimizeBatchInput): Promise<OptimizeBatchReport> {
  let success = 0;
  let failed = 0;
  let aboveTarget = 0;

  for (let i = 0; i < files.length; i += 1) {
    const input = files[i];
    onProgress({ type: "start", file: path.basename(input), index: i + 1, total: files.length });

    try {
      let output: { path: string; note?: string | null };

      const emitPercent = (percent: number) => {
        onProgress({ type: "progress", file: path.basename(input), percent });
      };

      if (isImage(input)) {
        output = await optimizeImage(input, outputDir, maxBytes, emitPercent);
      } else if (isVideo(input)) {
        output = await optimizeVideo(input, outputDir, maxBytes, emitPercent);
      } else {
        throw new Error("Formato nao suportado");
      }

      const stat = await fs.stat(output.path);

      if (output.note) {
        onProgress({
          type: "warning",
          file: path.basename(input),
          message: output.note
        });
      }

      if (stat.size > maxBytes) {
        aboveTarget += 1;
        onProgress({
          type: "warning",
          file: path.basename(input),
          message: `Nao atingiu tamanho alvo (${Math.round(stat.size / 1024)} KB)`
        });
      }

      success += 1;
      onProgress({
        type: "done",
        file: path.basename(input),
        output: output.path,
        sizeKB: Math.round(stat.size / 1024)
      });
    } catch (error) {
      failed += 1;
      onProgress({
        type: "error",
        file: path.basename(input),
        message: error instanceof Error ? error.message : "Erro inesperado"
      });
    }
  }

  return { success, failed, aboveTarget };
}
