import path from "node:path";
import { app, BrowserWindow, dialog, ipcMain } from "electron";
import { optimizeBatch } from "./optimizer";

type OptimizeBatchPayload = {
  files: string[];
  outputDir: string | null;
  maxSizeMB: number;
};

function createWindow(): void {
  const win = new BrowserWindow({
    width: 980,
    height: 760,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.loadFile(path.join(__dirname, "index.html"));
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

ipcMain.handle("pick-files", async () => {
  const result = await dialog.showOpenDialog({
    title: "Selecione vídeos e imagens",
    properties: ["openFile", "multiSelections"],
    filters: [
      {
        name: "Mídias",
        extensions: ["mp4", "mov", "m4v", "webm", "avi", "jpg", "jpeg", "png", "webp", "tiff"]
      }
    ]
  });

  if (result.canceled) return [] as string[];
  return result.filePaths;
});

ipcMain.handle("pick-output", async () => {
  const result = await dialog.showOpenDialog({
    title: "Selecione a pasta de saída",
    properties: ["openDirectory", "createDirectory"]
  });

  if (result.canceled || !result.filePaths[0]) return null;
  return result.filePaths[0];
});

ipcMain.handle("optimize-batch", async (event, payload: OptimizeBatchPayload) => {
  const { files, outputDir, maxSizeMB } = payload;

  if (!files || files.length === 0) {
    return { ok: false, message: "Nenhum arquivo selecionado." };
  }

  if (!outputDir) {
    return { ok: false, message: "Selecione uma pasta de saída." };
  }

  const maxBytes = Math.max(0.1, Number(maxSizeMB) || 1) * 1024 * 1024;

  const report = await optimizeBatch({
    files,
    outputDir,
    maxBytes,
    onProgress: (item) => {
      event.sender.send("optimize-progress", item);
    }
  });

  return { ok: true, report };
});
