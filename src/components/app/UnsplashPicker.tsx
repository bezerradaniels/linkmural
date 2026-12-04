"use client";

import { useCallback, useState } from "react";
import { Button, Dialog, Icon, Input, Spinner } from "@/components/ui";
import { trackGaEvent } from "@/lib/gtm";
import {
  CURATED_UNSPLASH_PHOTOS,
  UNSPLASH_HOME_URL,
  UNSPLASH_TOPICS,
  type UnsplashPhoto,
} from "@/lib/unsplash";

export function UnsplashPicker({
  open,
  onClose,
  onSelect,
  orientation = "landscape",
  title = "Buscar foto gratuita no Unsplash",
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (photo: UnsplashPhoto) => void;
  orientation?: "landscape" | "portrait" | "squarish";
  title?: string;
}) {
  const [query, setQuery] = useState("");
  const [photos, setPhotos] = useState<UnsplashPhoto[]>(
    CURATED_UNSPLASH_PHOTOS,
  );
  const [loading, setLoading] = useState(false);

  const runSearch = useCallback(
    async (q: string) => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/unsplash?q=${encodeURIComponent(q)}&orientation=${orientation}`,
        );
        if (!res.ok) return;
        const data = (await res.json()) as { photos?: UnsplashPhoto[] };
        if (Array.isArray(data.photos)) {
          setPhotos(data.photos);
        }
      } catch {
        // Keep current photos on network error
      } finally {
        setLoading(false);
      }
    },
    [orientation],
  );

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    void runSearch(query);
  }

  function handlePickPhoto(photo: UnsplashPhoto) {
    if (photo.downloadLocation) {
      void fetch("/api/unsplash", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ downloadLocation: photo.downloadLocation }),
      }).catch(() => {});
    }
    trackGaEvent("unsplash_foto_selecionada", { orientacao: orientation });
    onSelect(photo);
    onClose();
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={title}
      description="Escolha uma imagem profissional gratuita para sua capa."
      actions={
        <Button variant="ghost" radius="sm" onClick={onClose}>
          Fechar
        </Button>
      }
    >
      <div className="flex flex-col gap-3.5">
        <form onSubmit={handleSearchSubmit} className="flex items-end gap-2">
          <Input
            label="Pesquisar no Unsplash"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex.: cafeteria, academia, estética, minimalista..."
            className="flex-1"
          />
          <Button type="submit" size="md" radius="sm" loading={loading}>
            Buscar
          </Button>
        </form>

        {/* Sugestões rápidas de nicho */}
        <div className="flex flex-wrap gap-1.5">
          {UNSPLASH_TOPICS.map((t) => (
            <button
              key={t.query}
              type="button"
              onClick={() => {
                setQuery(t.label);
                void runSearch(t.query);
              }}
              className="cursor-pointer rounded-[6px] border border-line bg-paper px-2.5 py-1 text-caption font-medium text-ink-muted transition-[border-color,color] duration-(--duration-fast) ease-out hover:border-ink hover:text-ink"
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Grade de fotos */}
        {loading ? (
          <div className="grid h-64 place-items-center">
            <Spinner />
          </div>
        ) : photos.length === 0 ? (
          <div className="grid h-44 place-items-center rounded-[8px] border border-dashed border-line bg-paper p-4 text-center text-small text-ink-muted">
            Nenhuma foto encontrada para “{query}”. Tente outro termo (em
            português ou inglês).
          </div>
        ) : (
          <div className="grid max-h-[420px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="group relative overflow-hidden rounded-[8px] border border-line bg-paper"
              >
                <button
                  type="button"
                  aria-label={`Usar foto de ${photo.authorName}`}
                  onClick={() => handlePickPhoto(photo)}
                  className="relative block aspect-[16/10] w-full cursor-pointer overflow-hidden border-0 p-0"
                  style={{ backgroundColor: photo.color }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- Unsplash CDN hotlink required by Unsplash API guidelines */}
                  <img
                    src={photo.thumbUrl}
                    alt={photo.alt}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-200 ease-out group-hover:scale-105"
                  />
                  <span className="absolute inset-0 grid place-items-center bg-black/35 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                    <span className="inline-flex items-center gap-1 rounded-[6px] bg-surface px-2.5 py-1 text-caption font-semibold text-ink">
                      <Icon name="check" size={12} />
                      Selecionar
                    </span>
                  </span>
                </button>
                <a
                  href={photo.authorUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute right-1.5 bottom-1.5 max-w-[calc(100%-12px)] truncate rounded-[4px] bg-black/65 px-1.5 py-0.5 text-[10px] font-medium text-white opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100"
                >
                  {photo.authorName}
                </a>
              </div>
            ))}
          </div>
        )}

        <p className="text-right text-caption text-ink-muted">
          Fotos fornecidas por{" "}
          <a
            href={UNSPLASH_HOME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-ink underline underline-offset-2"
          >
            Unsplash
          </a>
        </p>
      </div>
    </Dialog>
  );
}
