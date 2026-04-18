export type ProgressItem = {
  type: "start" | "progress" | "done" | "warning" | "error";
  file: string;
  index?: number;
  total?: number;
  percent?: number;
  output?: string;
  sizeKB?: number;
  message?: string;
};

export type OptimizeResponse = {
  ok: boolean;
  message?: string;
  report?: {
    success: number;
    failed: number;
    aboveTarget: number;
  };
};

export type OptimizeBatchPayload = {
  files: string[];
  outputDir: string | null;
  maxSizeMB: number;
};

export type FileEntry = {
  path: string;
  name: string;
  status: "idle" | "processing" | "done" | "error";
  percent?: number;
  warning?: string;
  sizeKB?: number;
  message?: string;
};
