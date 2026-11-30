/** Sends one file to the admin upload route. Browser only: it relies on the admin session cookie. */
export async function uploadFile(
  file: File,
  folder?: string,
): Promise<{ url: string } | { error: string }> {
  const body = new FormData();
  body.set("file", file);
  if (folder) body.set("folder", folder);
  try {
    const response = await fetch("/api/admin/upload", { method: "POST", body });
    const data = (await response.json()) as { url?: string; error?: string };
    if (response.ok && data.url) return { url: data.url };
    return { error: data.error ?? "Upload failed" };
  } catch {
    return { error: "Upload failed" };
  }
}
