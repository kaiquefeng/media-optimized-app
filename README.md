# Optimize medias

Desktop application to batch optimize images and videos for e-commerce use, reducing file size while maintaining visual quality.

![App screenshot](assets/app.png)

## How it works

1. Select media files (images and videos).
2. Choose the output folder.
3. Set the maximum size per file in MB.
4. Click **Start Optimization** and monitor the status of each file.

At the end, the app shows a summary with:

- files successfully optimized
- files above the target size
- files with errors

## Supported formats

Input:

- Videos: `mp4`, `mov`, `m4v`, `webm`, `avi`, `mkv`
- Images: `jpg`, `jpeg`, `png`, `webp`, `tiff`, `avif`

Output:

- Videos: `.optimized.mp4`
- Images: `.optimized.webp`

## How to run

Prerequisites:

- Bun 1.3+
- macOS, Linux, or Windows

Install dependencies and start the app:

```bash
bun install
bun run start
```

Build the app:

```bash
bun run build
```

## Notes

- Processing is done locally, with no data sent to external servers.
- For longer videos, the target file size might not be reached without significant visual loss.
- When this happens, the app keeps the best possible result and shows a warning.
