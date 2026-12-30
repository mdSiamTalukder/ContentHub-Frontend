import { useRef, useState } from "react";
import { Image as ImageIcon, Upload } from "lucide-react";
import { cx } from "../../utils/cx";

interface ImageUploadProps {
  label?: string;
  previewUrl: string | null;
  fileName?: string | null;
  uploading?: boolean;
  error?: string | null;
  onFileSelect: (file: File) => void;
  onClear?: () => void;
}

export default function ImageUpload({
  label = "Featured image",
  previewUrl,
  fileName,
  uploading = false,
  error,
  onFileSelect,
  onClear,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [failed, setFailed] = useState(false);
  const [prevPreview, setPrevPreview] = useState(previewUrl);

  if (previewUrl !== prevPreview) {
    setPrevPreview(previewUrl);
    setFailed(false);
  }

  const openPicker = () => inputRef.current?.click();

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file) onFileSelect(file);
  };

  const showPreview = Boolean(previewUrl) && !failed;

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>

      {showPreview ? (
        <div className="overflow-hidden rounded-lg border border-line bg-white">
          <img
            src={previewUrl as string}
            alt="Featured preview"
            className="h-44 w-full object-cover sm:h-56"
            onError={() => setFailed(true)}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2.5">
            <p className="min-w-0 truncate text-xs text-slate-500">
              {uploading ? "Uploading…" : (fileName ?? "Image ready")}
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={openPicker}
                className="cursor-pointer text-xs font-semibold text-brand hover:text-maroon"
              >
                Replace
              </button>
              {onClear && (
                <button
                  type="button"
                  onClick={onClear}
                  className="cursor-pointer text-xs font-semibold text-red-600 hover:text-red-700"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={openPicker}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            handleFiles(event.dataTransfer.files);
          }}
          className={cx(
            "flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-white px-6 py-10 text-center",
            dragging ? "border-brand bg-brand/5" : "border-line hover:border-brand hover:bg-brand/5",
          )}
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-page text-slate-500">
            <Upload size={20} />
          </span>
          <span className="text-sm font-semibold text-slate-700">
            {failed ? "Choose another image" : "Click to upload an image"}
          </span>
          <span className="text-xs text-slate-500">
            {failed
              ? "The current image preview could not be loaded."
              : "or drag and drop · PNG, JPG up to 5 MB"}
          </span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
        }}
      />

      <div className="mt-2 flex items-start gap-2">
        {uploading && (
          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <ImageIcon size={14} /> Uploading image…
          </p>
        )}
        {error && <p className="text-xs font-medium text-red-600">{error}</p>}
      </div>
    </div>
  );
}
