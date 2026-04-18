import { spawn } from "node:child_process";
import ffmpegPath from "ffmpeg-static";

export async function runFFmpeg(args: string[], onProgress?: (percent: number) => void): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const proc = spawn(ffmpegPath as string, args, { stdio: ["ignore", "ignore", "pipe"] });

    let errBuf = "";
    let duration: number | null = null;

    proc.stderr.on("data", (chunk: Buffer) => {
      const text = chunk.toString();
      errBuf += text;

      if (!duration) {
        const m = text.match(/Duration:\s*(\d+):(\d+):(\d+\.?\d*)/);
        if (m) duration = Number(m[1]) * 3600 + Number(m[2]) * 60 + parseFloat(m[3]);
      }

      if (duration && onProgress) {
        const m = text.match(/time=(\d+):(\d+):(\d+\.?\d*)/);
        if (m) {
          const elapsed = Number(m[1]) * 3600 + Number(m[2]) * 60 + parseFloat(m[3]);
          onProgress(Math.min(99, Math.round((elapsed / duration) * 100)));
        }
      }
    });

    proc.on("close", (code) => {
      if (code === 0) return resolve();
      reject(new Error(errBuf.split("\n").slice(-6).join(" ").trim() || `ffmpeg falhou com codigo ${code}`));
    });
  });
}
