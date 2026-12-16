"use client";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { uploadImage } from "../lib/api";
import toast from "react-hot-toast";

const MAX = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// Controlled ImgBB upload field: value = hosted URL string, onChange(url)
export default function ImageUpload({ value, onChange, label = "Profile image", optional = true }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [failedSrc, setFailedSrc] = useState(null);

  const handleFile = async (file) => {
    if (!file) return;
    if (!TYPES.includes(file.type)) return toast.error("Please choose a JPEG, PNG, WebP or GIF image.");
    if (file.size > MAX) return toast.error("Image must be 5 MB or smaller.");
    setBusy(true);
    try {
      const url = await uploadImage(file);
      onChange(url);
      toast.success("Image uploaded.");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <label className="mb-2 block text-sm font-medium">{label}{optional && <span className="text-stone-400"> (optional)</span>}</label>
      <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
      {value ? (
        <div className="flex w-full min-w-0 items-center gap-4 rounded-xl border border-stone-200 p-3 dark:border-stone-700">
          {value && failedSrc !== value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="Uploaded preview"
              referrerPolicy="no-referrer"
              onError={() => setFailedSrc(value)}
              className="h-16 w-16 shrink-0 rounded-lg object-cover"
            />
          ) : (
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-lg bg-stone-100 text-stone-400 dark:bg-stone-800">
              <ImagePlus className="h-6 w-6" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">Image ready</p>
            <p className="truncate text-xs text-stone-400">{value}</p>
          </div>
          <button type="button" onClick={() => inputRef.current?.click()} className="shrink-0 rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-medium hover:border-tomato-500 dark:border-stone-600">Change</button>
          <button type="button" onClick={() => onChange("")} aria-label="Remove image" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10">
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-stone-300 px-4 py-5 text-sm font-medium text-stone-500 transition hover:border-tomato-500 hover:text-tomato-600 disabled:opacity-60 dark:border-stone-600"
        >
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
          {busy ? "Uploading…" : "Upload image (max 5 MB)"}
        </button>
      )}
    </div>
  );
}
