"use client";

import { useRef, useState } from "react";
import { INPUT_CLASSES } from "@/components/admin/form-controls";
import { labelFromFileName } from "@/lib/content-links";
import { uploadFile } from "@/lib/upload-client";
import { slugSchema } from "@/lib/validation";

type Message = { text: string; isError: boolean };

/**
 * Uploads files into the publication's own folder, /uploads/<slug>/, and hands
 * one "Label | URL" line per stored file to the materials field. It is a plain
 * control rather than a form, because it sits inside the publication form and
 * forms cannot nest.
 */
export function MaterialUploader({
  readSlug,
  onUploaded,
}: {
  /** Read at upload time: on a new publication the slug may still be changing. */
  readSlug: () => string;
  onUploaded: (lines: string[]) => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<Message>();

  async function upload() {
    const files = [...(fileInput.current?.files ?? [])];
    if (files.length === 0) {
      setMessage({ text: "Choose one or more files first.", isError: true });
      return;
    }
    const slug = slugSchema.safeParse(readSlug().trim());
    if (!slug.success) {
      setMessage({ text: "Set a valid slug first. Files go to /uploads/<slug>/.", isError: true });
      return;
    }

    setPending(true);
    setMessage(undefined);
    const lines: string[] = [];
    const failures: string[] = [];
    for (const file of files) {
      const outcome = await uploadFile(file, slug.data);
      if ("url" in outcome) lines.push(`${labelFromFileName(file.name)} | ${outcome.url}`);
      else failures.push(`${file.name}: ${outcome.error}`);
    }
    if (lines.length > 0) onUploaded(lines);
    if (fileInput.current) fileInput.current.value = "";
    setPending(false);
    setMessage(
      failures.length > 0
        ? { text: failures.join(". "), isError: true }
        : {
            text: `Added ${lines.length} ${lines.length === 1 ? "file" : "files"}. Adjust the labels, then save.`,
            isError: false,
          },
    );
  }

  return (
    <div>
      <label className="mono-label mb-2 block text-muted" htmlFor="materialFiles">
        Upload materials
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          ref={fileInput}
          className={INPUT_CLASSES}
          type="file"
          id="materialFiles"
          multiple
          aria-describedby="materialFiles-hint"
        />
        <button
          type="button"
          onClick={upload}
          disabled={pending}
          className="mono-label shrink-0 cursor-pointer border border-hairline px-5 py-3 hover:border-accent disabled:opacity-60"
        >
          {pending ? "Uploading…" : "Upload and add"}
        </button>
      </div>
      <p id="materialFiles-hint" className="mt-1 text-sm text-muted">
        pdf, jpg, png, webp, bib or txt, max 20 MB each. A file with the same name replaces the old
        one at the same URL.
      </p>
      {message ? (
        <p
          role={message.isError ? "alert" : "status"}
          className={`mt-1 text-sm ${message.isError ? "text-accent" : "text-muted"}`}
        >
          {message.text}
        </p>
      ) : null}
    </div>
  );
}
