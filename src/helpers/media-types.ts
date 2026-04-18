import path from "node:path";

export const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".tiff", ".avif"]);
export const VIDEO_EXT = new Set([".mp4", ".mov", ".m4v", ".webm", ".avi", ".mkv"]);

export function getFileExtension(filePath: string): string {
  return path.extname(filePath).toLowerCase();
}

export function isImage(filePath: string): boolean {
  return IMAGE_EXT.has(getFileExtension(filePath));
}

export function isVideo(filePath: string): boolean {
  return VIDEO_EXT.has(getFileExtension(filePath));
}
