"use client";

import { useState } from "react";
import { INPUT_CLASSES } from "@/components/admin/form-controls";
import { uploadFile } from "@/lib/upload-client";

export function UploadWidget() {
  const [result, setResult] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const file = new FormData(event.currentTarget).get("file");
    if (!(file instanceof File)) return;
    setPending(true);
    setError(undefined);
    setResult(undefined);
    const outcome = await uploadFile(file);
    if ("url" in outcome) setResult(outcome.url);
    else setError(outcome.error);
    setPending(false);
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-[42rem] space-y-4">
      <label className="mono-label block text-muted" htmlFor="file">
        Upload file (jpg, png, webp, pdf, bib, txt, max 20 MB)
      </label>
      <input className={INPUT_CLASSES} type="file" id="file" name="file" required />
      <button
        type="submit"
        disabled={pending}
        className="mono-label cursor-pointer border border-hairline bg-text px-6 py-3 text-bg hover:bg-accent disabled:opacity-60"
      >
        {pending ? "Uploading…" : "Upload"}
      </button>
      {result ? (
        <p role="status">
          Uploaded: <code className="font-mono text-sm">{result}</code>
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="text-accent">
          {error}
        </p>
      ) : null}
    </form>
  );
}
