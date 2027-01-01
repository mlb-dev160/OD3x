"use client";

import { useRef, useState } from "react";
import { ImageIcon, Loader2, UploadCloud, X } from "lucide-react";

interface ImageUploaderProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  hint?: string;
}

export function ImageUploader({
  label,
  value,
  onChange,
  folder = "media",
  hint,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file: File) => {
    setError("");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "فشل رفع الصورة.");
        return;
      }
      onChange(json.url);
    } catch {
      setError("حدث خطأ أثناء رفع الصورة.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-200">{label}</label>

      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="w-24 h-20 rounded-xl overflow-hidden border border-white/10 bg-[#0b1020] flex items-center justify-center shrink-0 relative">
          {value ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={value} alt={label} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => onChange("")}
                className="absolute top-1 end-1 w-5 h-5 rounded-full bg-black/75 text-white flex items-center justify-center hover:bg-red-500 transition"
                title="إزالة الصورة"
              >
                <X className="w-3 h-3" />
              </button>
            </>
          ) : (
            <ImageIcon className="w-6 h-6 text-slate-500" />
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="/images/... أو https://..."
              dir="ltr"
              className="flex-1 rounded-xl bg-white/[0.04] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[color:var(--accent-hex)]"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/[0.08] border border-white/15 text-white hover:bg-white/[0.14] transition disabled:opacity-50 shrink-0 cursor-pointer"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <UploadCloud className="w-3.5 h-3.5 accent-text" />
              )}
              <span>{uploading ? "جاري الرفع" : "رفع صورة"}</span>
            </button>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/webp,image/png,image/jpeg,image/avif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
              e.target.value = "";
            }}
          />

          {hint && <p className="text-[11px] text-slate-400">{hint}</p>}
          {error && <p className="text-[11px] text-red-300">{error}</p>}
        </div>
      </div>
    </div>
  );
}
