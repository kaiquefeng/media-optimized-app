import { contextBridge, ipcRenderer } from "electron";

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

type OptimizeBatchPayload = {
  files: string[];
  outputDir: string | null;
  maxSizeMB: number;
};

contextBridge.exposeInMainWorld("mediaOptimizer", {
  pickFiles: (): Promise<string[]> => ipcRenderer.invoke("pick-files"),
  pickOutput: (): Promise<string | null> => ipcRenderer.invoke("pick-output"),
  optimizeBatch: (payload: OptimizeBatchPayload): Promise<{ ok: boolean; message?: string; report?: { success: number; failed: number; aboveTarget: number } }> =>
    ipcRenderer.invoke("optimize-batch", payload),
  onProgress: (cb: (item: ProgressItem) => void): void => {
    ipcRenderer.on("optimize-progress", (_event, data: ProgressItem) => cb(data));
  }
});
