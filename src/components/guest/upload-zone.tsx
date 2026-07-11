"use client";

import { useCallback, useRef, useState } from "react";
import { Camera, CheckCircle2, Loader2, Upload, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type UploadItem = {
  id: string;
  file: File;
  status: "queued" | "uploading" | "done" | "error" | "offline";
  error?: string;
};

type UploadZoneProps = {
  slug: string;
  guestName: string;
  accentColor: string;
  onUploadComplete?: () => void;
};

export function UploadZone({
  slug,
  guestName,
  accentColor,
  onUploadComplete,
}: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<UploadItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const uploadFile = useCallback(
    async (file: File, itemId: string) => {
      setItems((prev) =>
        prev.map((i) =>
          i.id === itemId ? { ...i, status: "uploading" } : i
        )
      );

      if (!navigator.onLine) {
        setItems((prev) =>
          prev.map((i) =>
            i.id === itemId ? { ...i, status: "offline" } : i
          )
        );
        return;
      }

      const formData = new FormData();
      formData.append("slug", slug);
      formData.append("file", file);
      if (guestName) formData.append("guestName", guestName);

      const lastModified = new Date(file.lastModified);
      if (!isNaN(lastModified.getTime())) {
        formData.append("takenAt", lastModified.toISOString());
      }

      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Upload failed");
        }

        setItems((prev) =>
          prev.map((i) =>
            i.id === itemId ? { ...i, status: "done" } : i
          )
        );
        onUploadComplete?.();
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Upload failed";
        const isOffline = !navigator.onLine;

        setItems((prev) =>
          prev.map((i) =>
            i.id === itemId
              ? {
                  ...i,
                  status: isOffline ? "offline" : "error",
                  error: message,
                }
              : i
          )
        );
      }
    },
    [slug, guestName, onUploadComplete]
  );

  const processFiles = useCallback(
    (files: FileList | File[]) => {
      const fileArray = Array.from(files).filter(
        (f) => f.type.startsWith("image/") || f.type.startsWith("video/")
      );

      const newItems: UploadItem[] = fileArray.map((file) => ({
        id: crypto.randomUUID(),
        file,
        status: "queued" as const,
      }));

      setItems((prev) => [...prev, ...newItems]);
      newItems.forEach((item) => uploadFile(item.file, item.id));
    },
    [uploadFile]
  );

  const retryOffline = useCallback(() => {
    setItems((prev) => {
      prev
        .filter((i) => i.status === "offline" || i.status === "error")
        .forEach((i) => uploadFile(i.file, i.id));
      return prev;
    });
  }, [uploadFile]);

  const pendingCount = items.filter(
    (i) => i.status === "uploading" || i.status === "queued"
  ).length;
  const doneCount = items.filter((i) => i.status === "done").length;
  const offlineCount = items.filter(
    (i) => i.status === "offline" || i.status === "error"
  ).length;

  return (
    <div className="space-y-4">
      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files.length) {
            processFiles(e.dataTransfer.files);
          }
        }}
        className={cn(
          "relative flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed p-8 text-center transition-all",
          isDragging
            ? "border-amber-500 bg-amber-50"
            : "border-stone-300 bg-white hover:border-amber-400 hover:bg-amber-50/50"
        )}
        style={{ borderColor: isDragging ? accentColor : undefined }}
      >
        <div
          className="mb-4 flex h-16 w-16 items-center justify-center rounded-full"
          style={{ backgroundColor: `${accentColor}15`, color: accentColor }}
        >
          <Camera className="h-8 w-8" />
        </div>
        <p className="text-lg font-medium text-stone-900">
          Tap to choose photos
        </p>
        <p className="mt-1 text-sm text-stone-500">
          or drag and drop · no app needed
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) processFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {offlineCount > 0 && (
        <div className="flex items-center justify-between rounded-2xl bg-amber-50 px-4 py-3 text-sm">
          <div className="flex items-center gap-2 text-amber-800">
            <WifiOff className="h-4 w-4" />
            {offlineCount} waiting to upload
          </div>
          <Button size="sm" variant="outline" onClick={retryOffline}>
            Retry now
          </Button>
        </div>
      )}

      {items.length > 0 && (
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="font-medium text-stone-700">
              {doneCount} uploaded
              {pendingCount > 0 && ` · ${pendingCount} in progress`}
            </span>
            {doneCount > 0 && (
              <span className="flex items-center gap-1 text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
                Thank you!
              </span>
            )}
          </div>
          <ul className="max-h-40 space-y-2 overflow-y-auto">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 text-sm text-stone-600"
              >
                {item.status === "uploading" || item.status === "queued" ? (
                  <Loader2 className="h-4 w-4 animate-spin text-amber-600" />
                ) : item.status === "done" ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : item.status === "offline" ? (
                  <WifiOff className="h-4 w-4 text-amber-500" />
                ) : (
                  <Upload className="h-4 w-4 text-red-400" />
                )}
                <span className="truncate flex-1">{item.file.name}</span>
                {item.error && (
                  <span className="text-xs text-red-500">{item.error}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
