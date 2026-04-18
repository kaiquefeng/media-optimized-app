import { useEffect, useState } from "react";
import type { FileEntry, OptimizeBatchPayload, OptimizeResponse, ProgressItem } from "../types/media-optimizer.type";
import { MediaFileCard } from "../components/media-file-card";

declare global {
  interface Window {
    mediaOptimizer: {
      pickFiles: () => Promise<string[]>;
      pickOutput: () => Promise<string | null>;
      optimizeBatch: (payload: OptimizeBatchPayload) => Promise<OptimizeResponse>;
      onProgress: (cb: (item: ProgressItem) => void) => void;
    };
  }
}

export function HomeContainer() {
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [outputDir, setOutputDir] = useState<string | null>(null);
  const [maxSizeMB, setMaxSizeMB] = useState<number>(1);
  const [isRunning, setIsRunning] = useState(false);
  const [summary, setSummary] = useState<{ success: number; failed: number; aboveTarget: number } | null>(null);

  useEffect(() => {
    window.mediaOptimizer.onProgress((item: ProgressItem) => {
      setFiles(prev =>
        prev.map(f => {
          if (f.name !== item.file) return f;
          if (item.type === "start") return { ...f, status: "processing", percent: 0 };
          if (item.type === "progress") return { ...f, percent: item.percent ?? f.percent };
          if (item.type === "warning") return { ...f, warning: item.message };
          if (item.type === "done") return { ...f, status: "done", percent: 100, sizeKB: item.sizeKB };
          if (item.type === "error") return { ...f, status: "error", percent: 100, message: item.message };
          return f;
        })
      );
    });
  }, []);

  const pickFiles = async () => {
    const paths = await window.mediaOptimizer.pickFiles();
    if (!paths.length) return;
    setFiles(paths.map(p => ({ path: p, name: p.split(/[\\/]/).pop() ?? p, status: "idle" })));
    setSummary(null);
  };

  const removeFile = (path: string) => {
    if (isRunning) return;
    setFiles(prev => prev.filter(f => f.path !== path));
  };

  const pickOutput = async () => {
    const dir = await window.mediaOptimizer.pickOutput();
    if (dir) setOutputDir(dir);
  };

  const startOptimization = async () => {
    if (!files.length || isRunning) return;
    setIsRunning(true);
    setSummary(null);
    setFiles(prev => prev.map(f => ({ ...f, status: "idle", percent: undefined, sizeKB: undefined, warning: undefined, message: undefined })));

    const response = await window.mediaOptimizer.optimizeBatch({
      files: files.map(f => f.path),
      outputDir,
      maxSizeMB,
    });

    setIsRunning(false);
    if (response.ok && response.report) setSummary(response.report);
  };

  const doneCount = files.filter(f => f.status === "done").length;
  const canStart = files.length > 0 && !isRunning;
  const outputDirName = outputDir ? outputDir.split(/[\\/]/).pop() ?? outputDir : null;

  return (
    <div className="app-root">
      <div className="app-container">

        {/* Header */}
        <header className="app-header">
          <div className="app-header-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714a2.25 2.25 0 001.357 2.059l.25.1m-1.607-7.873c.251.023.501.05.75.082M14.25 3.104a24.3 24.3 0 000 17.792M9.75 20.896a24.301 24.301 0 004.5 0M5 14.5l-1.657 1.608a2.25 2.25 0 000 3.184l.328.328a2.25 2.25 0 003.184 0l2.335-2.335M19 14.5l1.657 1.608a2.25 2.25 0 010 3.184l-.328.328a2.25 2.25 0 01-3.184 0l-2.335-2.335M5 14.5h14" />
            </svg>
          </div>
          <div>
            <h1 className="app-title">Otimizador de Mídia</h1>
            <p className="app-subtitle">Compressão inteligente para e-commerce</p>
          </div>
        </header>

        {/* Drop Zone */}
        <button className={`drop-zone${isRunning ? " drop-zone--disabled" : ""}`} onClick={isRunning ? undefined : pickFiles} disabled={isRunning}>
          <div className="drop-zone-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
          </div>
          <p className="drop-zone-title">
            {files.length > 0 ? `${files.length} arquivo${files.length !== 1 ? "s" : ""} selecionado${files.length !== 1 ? "s" : ""}` : "Clique para selecionar arquivos"}
          </p>
          <p className="drop-zone-sub">JPEG · PNG · MP4 · MOV e mais</p>
        </button>

        {/* File Cards */}
        {files.length > 0 && (
          <section className="file-list">
            <div className="file-list-header">
              <span className="file-list-label">{files.length} arquivo{files.length !== 1 ? "s" : ""}</span>
              {isRunning && (
                <span className="file-list-progress">{doneCount} / {files.length} concluídos</span>
              )}
            </div>
            {files.map((file, i) => (
              <MediaFileCard
                key={file.path}
                file={file}
                index={i}
                onRemove={() => removeFile(file.path)}
                canRemove={!isRunning}
              />
            ))}
          </section>
        )}

        {/* Settings */}
        <section className="settings-card">
          <div className="setting-row">
            <label className="setting-label" htmlFor="outputDir">
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
              </svg>
              Pasta de saída
            </label>
            <button className="setting-pill" onClick={pickOutput} id="outputDir">
              <span className="setting-pill-text">{outputDirName ?? "Selecionar pasta"}</span>
              <svg viewBox="0 0 16 16" fill="currentColor">
                <path d="M6.22 3.22a.75.75 0 011.06 0l4.25 4.25a.75.75 0 010 1.06l-4.25 4.25a.75.75 0 01-1.06-1.06L9.94 8 6.22 4.28a.75.75 0 010-1.06z" />
              </svg>
            </button>
          </div>

          <div className="setting-row">
            <label className="setting-label" htmlFor="maxSize">
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z" clipRule="evenodd" />
              </svg>
              Tamanho máximo por arquivo
            </label>
            <div className="setting-number">
              <input
                id="maxSize"
                type="number"
                min={0.1}
                step={0.1}
                value={maxSizeMB}
                onChange={e => setMaxSizeMB(Number(e.target.value || 1))}
                className="setting-input"
              />
              <span className="setting-unit">MB</span>
            </div>
          </div>
        </section>

        {/* Summary */}
        {summary && (
          <div className="summary">
            <div className="summary-chip summary-chip--ok">
              <span className="summary-num">{summary.success}</span>
              <span className="summary-lbl">Concluídos<br />com sucesso</span>
            </div>
            {summary.aboveTarget > 0 && (
              <div className="summary-chip summary-chip--warn">
                <span className="summary-num">{summary.aboveTarget}</span>
                <span className="summary-lbl">Acima<br />da meta</span>
              </div>
            )}
            {summary.failed > 0 && (
              <div className="summary-chip summary-chip--err">
                <span className="summary-num">{summary.failed}</span>
                <span className="summary-lbl">Com<br />erro</span>
              </div>
            )}
          </div>
        )}

        {/* Action Button */}
        <button
          className={`start-btn ${canStart ? "start-btn--active" : "start-btn--disabled"}`}
          onClick={startOptimization}
          disabled={!canStart}
        >
          {isRunning ? (
            <>
              <span className="spinner" />
              Otimizando...
            </>
          ) : (
            <>
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
              </svg>
              Iniciar Otimização
            </>
          )}
        </button>

      </div>
    </div>
  );
}
