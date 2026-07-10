"use client";

import { useRef, useState } from "react";

/* Compresses + resizes selected photos to WebP in the browser (canvas) before
   upload — improves Core Web Vitals & storage with no server `sharp` dependency.
   Compressed files are written to a hidden <input name="photos"> that the product
   form submits. Falls back to the original file if compression isn't supported. */

const MAX_DIM = 1600;
const QUALITY = 0.8;

async function compress(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  try {
    const bitmap = await createImageBitmap(file);
    let { width, height } = bitmap;
    if (width > MAX_DIM || height > MAX_DIM) {
      const r = Math.min(MAX_DIM / width, MAX_DIM / height);
      width = Math.round(width * r);
      height = Math.round(height * r);
    }
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", QUALITY));
    if (!blob || blob.size === 0) return file;
    const name = file.name.replace(/\.[^.]+$/, "") + ".webp";
    return new File([blob], name, { type: "image/webp" });
  } catch {
    return file;
  }
}

export function PhotoInput() {
  const hiddenRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<{ name: string; kb: number }[]>([]);
  const [busy, setBusy] = useState(false);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setBusy(true);
    const out = await Promise.all(files.map(compress));
    const dt = new DataTransfer();
    out.forEach((f) => dt.items.add(f));
    if (hiddenRef.current) hiddenRef.current.files = dt.files;
    setItems(out.map((f) => ({ name: f.name, kb: Math.round(f.size / 1024) })));
    setBusy(false);
  }

  return (
    <div>
      <input
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
        onChange={onChange}
        className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-sm"
      />
      {/* Actual field submitted with the form — holds the compressed WebP files. */}
      <input ref={hiddenRef} type="file" name="photos" multiple className="hidden" tabIndex={-1} />
      <p className="mt-1 text-xs text-muted-foreground">
        Otomatis dikompres ke WebP (maks 1600px) di browser sebelum diunggah. GIF tetap utuh.
      </p>
      {busy && <p className="mt-1 text-xs text-primary">Mengompres gambar…</p>}
      {items.length > 0 && (
        <ul className="mt-1 space-y-0.5 text-xs text-muted-foreground">
          {items.map((it, i) => (
            <li key={i}>
              ✓ {it.name} — {it.kb} KB
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
