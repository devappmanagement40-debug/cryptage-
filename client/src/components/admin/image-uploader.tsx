/**
 * ImageUploader — composant réutilisable d'upload d'image depuis la galerie.
 * Envoie le fichier au serveur via POST /api/admin/upload et retourne l'URL publique.
 * Pas de base64, pas de lien manuel à saisir.
 */
import { useEffect, useRef, useState } from "react";
import { Image as ImageIcon, ImagePlus, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface ImageUploaderProps {
  value: string;           // URL actuelle de l'image
  onChange: (url: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
  purpose?: string;
  uploadDisabled?: boolean;
  uploadDisabledMessage?: string;
  label?: string;
  maxSizeMb?: number;
  previewHeight?: number;
  removeLabel?: string;
}

export default function ImageUploader({
  value,
  onChange,
  onUploadingChange,
  purpose,
  uploadDisabled = false,
  uploadDisabledMessage,
  label = "Image",
  maxSizeMb = 5,
  previewHeight = 120,
  removeLabel = "Supprimer l’image",
}: ImageUploaderProps) {
  const { toast } = useToast();
  const fileRef  = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);

  useEffect(() => {
    setPreviewFailed(false);
  }, [value]);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > maxSizeMb * 1024 * 1024) {
      toast({ title: "Image trop lourde", description: `Maximum ${maxSizeMb} Mo`, variant: "destructive" });
      return;
    }

    setLoading(true);
    onUploadingChange?.(true);
    try {
      const form = new FormData();
      if (purpose) form.append("purpose", purpose);
      form.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
        credentials: "include",
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: "Erreur upload" }));
        throw new Error(err.message || "Erreur upload");
      }

      const { url } = await res.json();
      onChange(url);
    } catch (err: any) {
      toast({ title: "Erreur", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
      onUploadingChange?.(false);
    }
  }

  return (
    <div className="space-y-2">
      {label && (
        <p className="text-sm font-medium leading-none">{label}</p>
      )}

      {/* Preview */}
      {value && (
        <div
          className="relative w-full rounded-xl border border-border overflow-hidden bg-secondary/30"
          style={{ height: previewHeight }}
        >
          {previewFailed ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center text-sm text-muted-foreground">
              <ImageIcon className="h-7 w-7" aria-hidden="true" />
              <span>L’image ne peut pas être affichée. Vous pouvez la remplacer ou la supprimer.</span>
            </div>
          ) : (
            <img
              src={value}
              alt="Aperçu"
              onError={() => setPreviewFailed(true)}
              className="w-full h-full object-contain"
            />
          )}
          <button
            type="button"
            onClick={() => onChange("")}
            disabled={loading || uploadDisabled}
            className="absolute top-1 right-1 bg-destructive text-white rounded-full p-0.5 hover:opacity-80 transition"
            aria-label={removeLabel}
            title="Supprimer l’image"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        disabled={uploadDisabled}
        onChange={handleFile}
      />

      {/* Pick button */}
      <Button
        type="button"
        variant="outline"
        className="w-full"
        disabled={loading || uploadDisabled}
        onClick={() => fileRef.current?.click()}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        ) : (
          <ImagePlus className="w-4 h-4 mr-2" />
        )}
        {loading ? "Envoi en cours…" : value ? "Changer l'image" : "Choisir depuis la galerie"}
      </Button>
      {uploadDisabledMessage && (
        <p className="text-xs text-muted-foreground">{uploadDisabledMessage}</p>
      )}
    </div>
  );
}
