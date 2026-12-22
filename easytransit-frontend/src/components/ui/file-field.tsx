"use client";

import { useEffect, useId, useState } from "react";
import { FileText, ImageIcon } from "lucide-react";
import { FieldShell } from "./field";
import { cn } from "@/lib/utils";
import { formatFileSize } from "@/lib/format";

interface FileFieldProps {
  label: string;
  accept: string;
  file: File | null;
  onChange: (file: File | null) => void;
  error?: string;
  hint?: string;
  optional?: boolean;
  disabled?: boolean;
}

export function FileField({ label, accept, file, onChange, error, hint, optional, disabled }: FileFieldProps) {
  const id = useId();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (file && file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setPreviewUrl(null);
    return undefined;
  }, [file]);

  return (
    <FieldShell label={label} hint={hint} error={error} htmlFor={id} optional={optional}>
      <div
        className={cn(
          "flex items-center gap-3 rounded border bg-white p-2.5",
          error ? "border-danger" : "border-paper-400",
        )}
      >
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-paper-200 text-ink-faint">
          {previewUrl ? (
            <img src={previewUrl} alt="" className="h-full w-full object-cover" />
          ) : file ? (
            <FileText className="h-6 w-6" aria-hidden="true" />
          ) : (
            <ImageIcon className="h-6 w-6" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-ink">{file ? file.name : "No file chosen"}</p>
          {file && <p className="text-xs text-ink-faint">{formatFileSize(file.size)}</p>}
        </div>
        <input
          id={id}
          type="file"
          accept={accept}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          onChange={(event) => onChange(event.target.files?.[0] ?? null)}
          className="max-w-[11rem] cursor-pointer text-xs text-ink-soft file:mr-2 file:cursor-pointer file:rounded file:border file:border-paper-400 file:bg-paper file:px-2.5 file:py-1.5 file:text-xs file:font-semibold file:text-night hover:file:bg-paper-200 disabled:opacity-50"
        />
      </div>
    </FieldShell>
  );
}
