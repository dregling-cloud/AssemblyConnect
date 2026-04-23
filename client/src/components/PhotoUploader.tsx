import { Button } from "@/components/ui/button";
import { ImagePlus, X, Loader2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

interface PhotoUploaderProps {
  photos: string[];
  onUpload: (file: { fileName: string; fileData: string; contentType: string }) => Promise<void>;
  onDelete?: (photoUrl: string) => Promise<void>;
  maxPhotos?: number;
  isUploading?: boolean;
}

export default function PhotoUploader({
  photos,
  onUpload,
  onDelete,
  maxPhotos = 8,
  isUploading = false,
}: PhotoUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [deletingUrl, setDeletingUrl] = useState<string | null>(null);

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      if (!ACCEPTED_TYPES.includes(file.type)) {
        toast.error(`"${file.name}" is not a supported image format. Use JPG, PNG, WebP, or GIF.`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        toast.error(`"${file.name}" exceeds the 5MB size limit.`);
        continue;
      }

      if (photos.length >= maxPhotos) {
        toast.error(`Maximum ${maxPhotos} photos allowed.`);
        break;
      }

      // Convert to base64
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          // Remove data:image/xxx;base64, prefix
          resolve(result.split(",")[1]);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      await onUpload({
        fileName: file.name,
        fileData: base64,
        contentType: file.type,
      });
    }

    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDelete = async (url: string) => {
    if (!onDelete) return;
    setDeletingUrl(url);
    try {
      await onDelete(url);
    } finally {
      setDeletingUrl(null);
    }
  };

  return (
    <div className="space-y-3">
      {/* Photo grid */}
      {photos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {photos.map((url, idx) => (
            <div key={url} className="relative group aspect-[4/3] rounded-lg overflow-hidden border bg-muted">
              <img
                src={url}
                alt={`Show photo ${idx + 1}`}
                className="w-full h-full object-cover"
              />
              {idx === 0 && (
                <span className="absolute top-1.5 left-1.5 bg-primary text-primary-foreground text-[10px] font-semibold px-1.5 py-0.5 rounded">
                  Main
                </span>
              )}
              {onDelete && (
                <button
                  onClick={() => handleDelete(url)}
                  disabled={deletingUrl === url}
                  className="absolute top-1.5 right-1.5 bg-black/60 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50"
                >
                  {deletingUrl === url ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <X className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Upload area */}
      {photos.length < maxPhotos && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`
            border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
            ${dragOver ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50"}
            ${isUploading ? "pointer-events-none opacity-60" : ""}
          `}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            multiple
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files)}
          />
          {isUploading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Uploading...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <ImagePlus className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Drop photos here or click to browse</p>
                <p className="text-xs text-muted-foreground mt-1">
                  JPG, PNG, WebP, or GIF up to 5MB. {photos.length}/{maxPhotos} photos.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
