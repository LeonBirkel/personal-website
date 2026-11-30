import path from "node:path";

export const UPLOADS_DIR = path.resolve(process.env.UPLOADS_DIR ?? "./uploads");

export const UPLOAD_EXTENSIONS: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
  ".bib": "application/x-bibtex",
  ".txt": "text/plain",
};

export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

/**
 * Media type of a file by the extension of its path or URL, for the types this
 * site serves from /uploads. Undefined for anything else, such as a page link.
 */
export function mediaTypeOf(pathOrUrl: string): string | undefined {
  return UPLOAD_EXTENSIONS[extensionOf(pathOrUrl)];
}

/** Short format tag shown next to a file link, such as "PDF". */
export function fileFormatOf(pathOrUrl: string): string | undefined {
  const extension = extensionOf(pathOrUrl);
  return extension in UPLOAD_EXTENSIONS ? extension.slice(1).toUpperCase() : undefined;
}

function extensionOf(pathOrUrl: string): string {
  const pathname = pathOrUrl.split(/[?#]/, 1)[0] ?? "";
  return path.posix.extname(pathname).toLowerCase();
}

/** Flatten any client-supplied name into a single safe path segment. */
export function safeUploadName(fileName: string): string | null {
  const base = path
    .basename(fileName)
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "-");
  const trimmed = base.replace(/^[.-]+/, "");
  const ext = path.extname(trimmed);
  if (!trimmed || !(ext in UPLOAD_EXTENSIONS)) return null;
  return trimmed;
}

/** Resolve a requested upload path, refusing anything that escapes UPLOADS_DIR. */
export function resolveUploadPath(segments: string[]): string | null {
  const resolved = path.resolve(UPLOADS_DIR, ...segments);
  if (resolved !== UPLOADS_DIR && !resolved.startsWith(UPLOADS_DIR + path.sep)) return null;
  return resolved;
}
