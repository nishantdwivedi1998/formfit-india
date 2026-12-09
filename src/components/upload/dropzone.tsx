"use client";

import { useId, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { acceptAttribute, kindLabel, type FileKind } from "@/lib/validation/file";
import { cn } from "@/lib/utils";

interface DropzoneProps {
  accept: FileKind[];
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  title?: string;
  hint?: string;
  disabled?: boolean;
  compact?: boolean;
  className?: string;
}

export function Dropzone({ accept, multiple = false, onFiles, title, hint, disabled, compact, className }: DropzoneProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const types = Array.from(new Set(accept.map(kindLabel))).join(", ");

  function emit(list: FileList | null) {
    if (!list || list.length === 0) return;
    const files = Array.from(list);
    onFiles(multiple ? files : files.slice(0, 1));
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!disabled) emit(e.dataTransfer.files);
      }}
      className={cn(
        "relative rounded-xl border-2 border-dashed bg-white text-center transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/30",
        dragging ? "border-primary bg-blue-50" : "border-slate-300 hover:border-blue-400",
        disabled && "pointer-events-none opacity-60",
        compact ? "p-4" : "p-8 sm:p-10",
        className,
      )}
    >
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={acceptAttribute(accept)}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => {
          emit(e.target.files);
          // allow choosing the same file again after a reset
          e.target.value = "";
        }}
      />
      <label htmlFor={id} className="flex cursor-pointer flex-col items-center gap-2">
        {!compact && (
          <span className="inline-flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
            <Upload className="size-6" aria-hidden />
          </span>
        )}
        <span className="text-base font-semibold text-slate-900">
          {title ?? (multiple ? "Choose files" : "Choose a file")}
          <span className="font-normal text-muted-foreground"> or drag {multiple ? "them" : "it"} here</span>
        </span>
        <span className="text-sm text-muted-foreground">{hint ?? types}</span>
      </label>
    </div>
  );
}
