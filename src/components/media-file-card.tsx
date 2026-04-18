import type { FileEntry } from "../types/media-optimizer.type";

type Props = {
  file: FileEntry;
  index: number;
  onRemove: () => void;
  canRemove: boolean;
};

function mediaType(name: string): "image" | "video" {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return ["mp4", "mov", "avi", "mkv", "webm", "m4v"].includes(ext) ? "video" : "image";
}

function ext(name: string) {
  return name.split(".").pop()?.toUpperCase() ?? "?";
}

export function MediaFileCard({ file, index, onRemove, canRemove }: Props) {
  const isVideo = mediaType(file.name) === "video";
  const isProcessing = file.status === "processing";
  const isDone = file.status === "done";
  const isError = file.status === "error";

  const percent = isDone ? 100 : isError ? 100 : (file.percent ?? 0);
  const showPercent = isProcessing || isDone || isError;

  const fillStyle: React.CSSProperties = {
    width: `${percent}%`,
    transition: "width 0.4s ease",
  };

  const fillClass = isProcessing
    ? "file-card-fill file-card-fill--processing"
    : isDone
      ? "file-card-fill file-card-fill--done"
      : isError
        ? "file-card-fill file-card-fill--error"
        : "file-card-fill";

  return (
    <div
      className={`file-card file-card--${file.status}`}
      style={{ animationDelay: `${index * 35}ms` }}
    >
      {/* Icon */}
      <div className="file-card-icon">
        {isVideo ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
          </svg>
        )}
        <span className="file-card-ext">{ext(file.name)}</span>
      </div>

      {/* Body */}
      <div className="file-card-body">
        <div className="file-card-meta">
          <span className="file-card-name">{file.name}</span>
          <span className="file-card-right-meta">
            {isDone && file.sizeKB != null && (
              <span className="file-card-size">
                {file.sizeKB >= 1024 ? `${(file.sizeKB / 1024).toFixed(1)} MB` : `${file.sizeKB} KB`}
              </span>
            )}
            {showPercent && !isDone && !isError && (
              <span className="file-card-percent">{percent}%</span>
            )}
          </span>
        </div>

        {(file.warning || (isError && file.message)) && (
          <p className="file-card-warn">{file.warning ?? file.message}</p>
        )}

        {(isProcessing || isDone || isError) && (
          <div className="file-card-track">
            <div className={fillClass} style={fillStyle} />
          </div>
        )}
      </div>

      {/* Right action */}
      <div className="file-card-action">
        {isDone && (
          <span className="file-card-badge file-card-badge--done">
            <svg viewBox="0 0 16 16" fill="currentColor">
              <path fillRule="evenodd" d="M12.416 3.376a.75.75 0 01.208 1.04l-5 7.5a.75.75 0 01-1.154.114l-3-3a.75.75 0 011.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 011.04-.207z" clipRule="evenodd" />
            </svg>
          </span>
        )}
        {isError && (
          <span className="file-card-badge file-card-badge--error">!</span>
        )}
        {canRemove && file.status === "idle" && (
          <button className="file-card-remove" onClick={onRemove} title="Remover">
            <svg viewBox="0 0 16 16" fill="currentColor">
              <path d="M5.28 4.22a.75.75 0 00-1.06 1.06L6.94 8l-2.72 2.72a.75.75 0 101.06 1.06L8 9.06l2.72 2.72a.75.75 0 101.06-1.06L9.06 8l2.72-2.72a.75.75 0 00-1.06-1.06L8 6.94 5.28 4.22z" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
