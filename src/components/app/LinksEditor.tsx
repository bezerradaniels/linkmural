"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  createLinkAction,
  deleteLinkAction,
  reorderLinksAction,
  restoreLinkAction,
  updateLinkAction,
  updatePageActionsAction,
} from "@/app/(site)/app/actions/links";
import { IconPicker } from "@/components/app/IconPicker";
import {
  ImageCropModal,
  type CroppedImageResult,
} from "@/components/app/ImageCropModal";
import { LinkIconGlyph } from "@/components/app/LinkIconGlyph";
import { ProLink } from "@/components/app/ProLink";
import { ProUpgradeDialog } from "@/components/app/ProUpgradeDialog";
import { PhonePreview } from "@/components/app/PhonePreview";
import { UnsplashPicker } from "@/components/app/UnsplashPicker";
import { UtmBuilderModal } from "@/components/app/UtmBuilderModal";
import {
  Alert,
  Badge,
  Button,
  Dialog,
  EmptyState,
  Icon,
  Input,
  Progress,
  ProTag,
  Switch,
  cx,
  useToast,
  optionClasses,
} from "@/components/ui";
import {
  detectLink,
  detectPixKey,
  linkUrlSchema,
  type PixType,
} from "@/lib/link-detect";
import {
  LINK_MODAL_PRESETS,
  PIX_KEY_TYPES,
  formatPixInputMask,
  formatWhatsappInputMask,
  resolveOnboardingLink,
  resolvePixInput,
  type LinkSlotKind,
} from "@/lib/onboarding-links";
import { trackGaEvent } from "@/lib/gtm";
import { planInfo, type Plan } from "@/lib/plans";
import { parsePageActions, type PageActions } from "@/lib/public-actions";
import { mergeActions } from "@/lib/socials";
import type { PublicPage } from "@/lib/public-page";
import {
  extractYoutubeId,
  isRichBlockKind,
  parseGalleryData,
  parseServiceData,
  type GalleryImage,
} from "@/lib/rich-blocks";
import { hasUtmParams } from "@/lib/utm";
import { createClient } from "@/utils/supabase/client";
import type { Tables } from "@/utils/supabase/types";

type LinkRow = Tables<"links">;
type BlockModalType = "link" | "gallery" | "youtube" | "service";

const MAX_GALLERY_PX = 1200;
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

function blockTypeBadge(kind: LinkRow["kind"]): string | null {
  if (kind === "gallery") return "Galeria";
  if (kind === "youtube") return "YouTube";
  if (kind === "service") return "Serviço";
  return null;
}

function blockSummaryLine(link: LinkRow): string {
  if (link.kind === "gallery") {
    const g = parseGalleryData(link.data);
    return `${g.images.length} ${g.images.length === 1 ? "foto no carrossel" : "fotos no carrossel"}`;
  }
  if (link.kind === "service") {
    const s = parseServiceData(link.data);
    const parts = [s.price, s.duration, s.ctaLabel].filter(Boolean);
    return parts.length > 0 ? parts.join(" · ") : link.url;
  }
  // The address without the protocol, so the part that matters fits.
  return link.url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
}

function LinkRowCard({
  link,
  onEdit,
  onToggleActive,
  onRequestDelete,
}: {
  link: LinkRow;
  onEdit: (link: LinkRow) => void;
  onToggleActive: (link: LinkRow, active: boolean) => void;
  onRequestDelete: (link: LinkRow) => void;
}) {
  const richBadge = blockTypeBadge(link.kind);
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: link.id });

  const actionClass =
    "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md px-2.5 text-small font-semibold transition-colors @lg:w-11 @lg:px-0";
  // Written out on narrow screens, icon only when the row fits in one line.
  const actionText = "@lg:sr-only";

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cx(
        "flex flex-col rounded-[16px] border border-line bg-surface transition-shadow @lg:flex-row @lg:items-center @lg:pr-2",
        isDragging && "relative z-10 shadow-lg",
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3 py-3.5 pr-4">
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`Mover ${link.title}`}
          className="-mr-5 grid size-11 shrink-0 cursor-grab touch-none place-items-center rounded-md text-ink-muted hover:text-ink active:cursor-grabbing"
        >
          <Icon name="grip" size={16} />
        </button>
        <span
          className={cx(
            "grid size-10 shrink-0 place-items-center rounded-md bg-paper text-ink",
            !link.active && "opacity-60",
          )}
        >
          <LinkIconGlyph iconRef={link.icon} size={20} />
        </span>

        <div className={cx("min-w-0 flex-1", !link.active && "opacity-60")}>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="max-w-full truncate text-small font-semibold text-ink">
              {link.title}
            </p>
            {richBadge && <Badge>{richBadge}</Badge>}
          </div>
          <p className="truncate text-caption text-ink-muted">
            {blockSummaryLine(link)}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 border-t border-line py-1 pr-1.5 pl-4 @lg:border-0 @lg:p-0 @lg:pr-2.5">
        <Switch
          className="mr-auto @lg:mr-1"
          label={<span className="sr-only">Ativar {link.title}</span>}
          checked={link.active}
          onChange={(e) => onToggleActive(link, e.target.checked)}
        />

        <button
          type="button"
          aria-label={`Editar ${link.title}`}
          title="Editar"
          onClick={() => onEdit(link)}
          className={cx(actionClass, "text-ink hover:bg-hover")}
        >
          <Icon name="edit" size={22} />
          <span className={actionText}>Editar</span>
        </button>

        <button
          type="button"
          aria-label={`Excluir ${link.title}`}
          title="Excluir"
          onClick={() => onRequestDelete(link)}
          className={cx(actionClass, "text-negative hover:bg-negative/10")}
        >
          <Icon name="trash" size={22} />
          <span className={actionText}>Excluir</span>
        </button>
      </div>
    </div>
  );
}

type ModalDraft = {
  id?: string;
  blockKind: BlockModalType;
  presetId?: string;
  pixType?: PixType;
  slotKind: LinkSlotKind;
  ctaPlaceholder?: string;
  urlLabel?: string;
  urlPlaceholder?: string;
  title: string;
  titleEdited: boolean;
  subtitle: string;
  url: string;
  icon: string;
  // Gallery fields
  images: GalleryImage[];
  newImageUrl: string;
  newImageCaption: string;
  // Service fields
  price: string;
  duration: string;
  ctaLabel: string;
  badge: string;
  error?: string;
};

export function LinksEditor({
  userId,
  initialLinks,
  previewBase,
  pageUrl,
  plan,
  downgraded = false,
}: {
  userId: string;
  initialLinks: LinkRow[];
  previewBase: PublicPage;
  pageUrl: string;
  plan: Plan;
  downgraded?: boolean;
}) {
  const toast = useToast();
  const limits = planInfo(plan);
  const [links, setLinks] = useState<LinkRow[]>(initialLinks);
  const [actions, setActions] = useState<PageActions>(() =>
    parsePageActions(previewBase.actions),
  );
  const [limitError, setLimitError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const galleryFileRef = useRef<HTMLInputElement>(null);
  const iconFileRef = useRef<HTMLInputElement>(null);

  // Add/Edit dialog state
  const [modalOpen, setModalOpen] = useState(false);
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [proFeature, setProFeature] = useState<string | null>(null);
  const [iconCropFile, setIconCropFile] = useState<File | null>(null);
  const [unsplashOpen, setUnsplashOpen] = useState(false);
  const [galleryCropFile, setGalleryCropFile] = useState<File | null>(null);
  const [utmModalOpen, setUtmModalOpen] = useState(false);
  const [draft, setDraft] = useState<ModalDraft>({
    blockKind: "link",
    slotKind: "custom",
    title: "",
    titleEdited: false,
    subtitle: "",
    url: "",
    icon: "lm:link",
    images: [],
    newImageUrl: "",
    newImageCaption: "",
    price: "",
    duration: "",
    ctaLabel: "Agendar no WhatsApp",
    badge: "",
  });

  // Delete confirmation dialog state
  const [deleteTarget, setDeleteTarget] = useState<LinkRow | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const editId = params.get("edit");
    if (!editId) return;

    const target = initialLinks.find((l) => l.id === editId);
    if (target) {
      openEdit(target);
    }

    params.delete("edit");
    const nextSearch = params.toString();
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
    window.history.replaceState(null, "", nextUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openCreateBlock(kind: BlockModalType = "link") {
    if (kind !== "link" && !limits.richBlocks) {
      toast({
        message:
          "Galeria, vídeo do YouTube e card de serviço são do plano Pro.",
        action: {
          label: "Ver o Pro",
          onClick: () => {
            window.location.href = "/app/plano";
          },
        },
      });
      return;
    }

    setLimitError(null);
    const defaultWa = previewBase.whatsapp
      ? `https://wa.me/${previewBase.whatsapp.replace(/\D/g, "")}`
      : "";
    setDraft({
      blockKind: kind,
      presetId: undefined,
      pixType: undefined,
      slotKind: "custom",
      ctaPlaceholder: undefined,
      urlLabel: undefined,
      urlPlaceholder: undefined,
      title:
        kind === "gallery"
          ? "Galeria de fotos"
          : kind === "youtube"
            ? "Vídeo em destaque"
            : "",
      titleEdited: kind === "gallery" || kind === "youtube",
      subtitle: "",
      url: kind === "service" ? defaultWa : "",
      icon:
        kind === "gallery"
          ? "lm:grid"
          : kind === "youtube"
            ? "si:youtube"
            : kind === "service"
              ? "lm:star"
              : "lm:link",
      images: [],
      newImageUrl: "",
      newImageCaption: "",
      price: "",
      duration: "",
      ctaLabel: "Agendar no WhatsApp",
      badge: "",
    });
    setModalOpen(true);
  }

  function openEdit(link: LinkRow) {
    const blockKind: BlockModalType = isRichBlockKind(link.kind)
      ? link.kind
      : "link";
    const gallery =
      link.kind === "gallery" ? parseGalleryData(link.data) : { images: [] };
    const svc =
      link.kind === "service"
        ? parseServiceData(link.data)
        : { price: "", duration: "", ctaLabel: "Solicitar", badge: "" };

    const detectedPix = blockKind === "link" ? detectPixKey(link.url) : null;
    const isPix =
      blockKind === "link" &&
      (link.icon === "si:pix" || link.kind === "pix" || Boolean(detectedPix));
    const pixType: PixType | undefined = isPix
      ? (detectedPix?.type ?? "cpf")
      : undefined;

    setDraft({
      id: link.id,
      blockKind,
      presetId: isPix ? "pix" : undefined,
      pixType,
      slotKind: "custom",
      title: link.title,
      titleEdited: true,
      subtitle: link.subtitle ?? "",
      url:
        link.kind === "gallery"
          ? ""
          : pixType
            ? formatPixInputMask(pixType, link.url)
            : link.url,
      icon: link.icon ?? "lm:link",
      images: gallery.images,
      newImageUrl: "",
      newImageCaption: "",
      price: svc.price ?? "",
      duration: svc.duration ?? "",
      ctaLabel: svc.ctaLabel ?? "Solicitar",
      badge: svc.badge ?? "",
    });
    setModalOpen(true);
  }

  function handleUrlChange(nextUrl: string) {
    if (draft.blockKind !== "link") {
      setDraft((prev) => ({ ...prev, url: nextUrl, error: undefined }));
      return;
    }
    setDraft((prev) => {
      if (prev.pixType) {
        return {
          ...prev,
          url: formatPixInputMask(prev.pixType, nextUrl),
          error: undefined,
        };
      }
      if (prev.slotKind === "whatsapp") {
        return {
          ...prev,
          url: formatWhatsappInputMask(nextUrl),
          error: undefined,
        };
      }
      const detected = detectLink(nextUrl);
      return {
        ...prev,
        url: nextUrl,
        icon: detected ? detected.icon : prev.icon,
        title: detected && !prev.titleEdited ? detected.title : prev.title,
        error: undefined,
      };
    });
  }

  function handleUploadIconImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_TYPES.has(file.type)) {
      setDraft((p) => ({
        ...p,
        error: "Envie uma imagem PNG, JPG ou WEBP.",
      }));
      if (iconFileRef.current) iconFileRef.current.value = "";
      return;
    }
    setIconCropFile(file);
    if (iconFileRef.current) iconFileRef.current.value = "";
  }

  async function handleCroppedIconConfirm(result: CroppedImageResult) {
    setIconCropFile(null);
    setUploadingPhoto(true);
    try {
      const { blob, ext, contentType } = result;
      if (blob.size > MAX_UPLOAD_BYTES) {
        setDraft((p) => ({
          ...p,
          error: "A imagem ficou acima de 2 MB.",
        }));
        setUploadingPhoto(false);
        return;
      }
      const path = `${userId}/${previewBase.id}-icon-${Date.now()}.${ext}`;
      const supabase = createClient();
      const { error } = await supabase.storage
        .from("media")
        .upload(path, blob, { contentType, upsert: true });
      if (error) {
        setDraft((p) => ({
          ...p,
          error: "Não conseguimos enviar a imagem agora.",
        }));
        setUploadingPhoto(false);
        return;
      }
      const { data } = supabase.storage.from("media").getPublicUrl(path);
      setDraft((p) => ({
        ...p,
        icon: `img:${data.publicUrl}`,
        error: undefined,
      }));
    } catch {
      setDraft((p) => ({
        ...p,
        error: "Não conseguimos enviar a imagem agora.",
      }));
    } finally {
      setUploadingPhoto(false);
    }
  }

  function handleUploadGalleryPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (draft.images.length >= 10) {
      setDraft((p) => ({
        ...p,
        error: "Máximo de 10 fotos por galeria.",
      }));
      if (galleryFileRef.current) galleryFileRef.current.value = "";
      return;
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      setDraft((p) => ({
        ...p,
        error: "Envie uma imagem PNG, JPG ou WEBP.",
      }));
      if (galleryFileRef.current) galleryFileRef.current.value = "";
      return;
    }

    setGalleryCropFile(file);
    if (galleryFileRef.current) galleryFileRef.current.value = "";
  }

  async function handleCroppedGalleryConfirm(result: CroppedImageResult) {
    setGalleryCropFile(null);
    setUploadingPhoto(true);
    try {
      const { blob, ext, contentType } = result;
      if (blob.size > MAX_UPLOAD_BYTES) {
        setDraft((p) => ({
          ...p,
          error: "A imagem ficou acima de 2 MB.",
        }));
        setUploadingPhoto(false);
        return;
      }
      const path = `${userId}/${previewBase.id}-gallery-${Date.now()}.${ext}`;
      const supabase = createClient();
      const { error } = await supabase.storage
        .from("media")
        .upload(path, blob, { contentType, upsert: true });
      if (error) {
        setDraft((p) => ({
          ...p,
          error: "Não conseguimos enviar a foto agora.",
        }));
        setUploadingPhoto(false);
        return;
      }
      const { data } = supabase.storage.from("media").getPublicUrl(path);
      setDraft((p) => ({
        ...p,
        images: [
          ...p.images,
          { url: data.publicUrl, caption: p.newImageCaption.trim() },
        ],
        newImageCaption: "",
        error: undefined,
      }));
    } catch {
      setDraft((p) => ({
        ...p,
        error: "Não foi possível processar essa imagem.",
      }));
    } finally {
      setUploadingPhoto(false);
    }
  }

  function handleAddImageUrl() {
    const rawUrl = draft.newImageUrl.trim();
    if (!rawUrl) return;
    if (draft.images.length >= 10) {
      setDraft((p) => ({ ...p, error: "Máximo de 10 fotos por galeria." }));
      return;
    }
    try {
      const u = new URL(
        /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`,
      );
      setDraft((p) => ({
        ...p,
        images: [
          ...p.images,
          { url: u.toString(), caption: p.newImageCaption.trim() },
        ],
        newImageUrl: "",
        newImageCaption: "",
        error: undefined,
      }));
    } catch {
      setDraft((p) => ({ ...p, error: "Informe uma URL de imagem válida." }));
    }
  }

  function handleSaveModal(e: React.FormEvent) {
    e.preventDefault();
    const title = draft.title.trim();
    if (!title) {
      setDraft((p) => ({ ...p, error: "Digite um título." }));
      return;
    }

    let payloadData: Record<string, unknown> | undefined;
    if (draft.blockKind === "gallery") {
      if (draft.images.length === 0) {
        setDraft((p) => ({
          ...p,
          error: "Adicione pelo menos 1 foto na galeria.",
        }));
        return;
      }
      payloadData = { images: draft.images };
    } else if (draft.blockKind === "youtube") {
      const videoId = extractYoutubeId(draft.url);
      if (!videoId) {
        setDraft((p) => ({
          ...p,
          error:
            "Cole um link válido do YouTube (ex.: youtube.com/watch?v=... ou youtu.be/...).",
        }));
        return;
      }
      payloadData = { videoId };
    } else if (draft.blockKind === "service") {
      const urlCheck = linkUrlSchema.safeParse(draft.url);
      if (!urlCheck.success) {
        setDraft((p) => ({
          ...p,
          error:
            urlCheck.error.issues[0]?.message ??
            "Informe o link de contato ou agendamento do serviço.",
        }));
        return;
      }
      payloadData = {
        price: draft.price.trim(),
        duration: draft.duration.trim(),
        ctaLabel: draft.ctaLabel.trim() || "Solicitar",
        badge: draft.badge.trim(),
      };
    }

    let resolvedUrl = draft.url;
    if (draft.blockKind === "link") {
      if (draft.pixType) {
        const pixRes = resolvePixInput(draft.pixType, draft.url);
        if (!pixRes.ok) {
          setDraft((p) => ({ ...p, error: pixRes.error }));
          return;
        }
        resolvedUrl = pixRes.key;
      } else {
        const resolved = resolveOnboardingLink(draft.slotKind, draft.url);
        if (resolved.status === "empty") {
          setDraft((p) => ({ ...p, error: "Informe o link ou telefone." }));
          return;
        }
        if (resolved.status === "invalid") {
          setDraft((p) => ({ ...p, error: resolved.error }));
          return;
        }
        resolvedUrl = resolved.url;
      }
    }

    startSaving(async () => {
      if (draft.id) {
        const res = await updateLinkAction({
          id: draft.id,
          blockKind: draft.blockKind,
          title,
          subtitle: draft.subtitle.trim() || null,
          url: draft.blockKind === "gallery" ? undefined : resolvedUrl,
          icon: draft.icon,
          data: payloadData,
        });
        if (!res.ok) {
          setDraft((p) => ({ ...p, error: res.error }));
          return;
        }
        if (res.data) {
          const updated = res.data;
          setLinks((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item)),
          );
        }
        setModalOpen(false);
        toast("Salvo");
      } else {
        const res = await createLinkAction({
          blockKind: draft.blockKind,
          title,
          subtitle: draft.subtitle.trim(),
          url: resolvedUrl,
          icon: draft.icon,
          data: payloadData,
        });
        if (!res.ok) {
          if (res.code === "plan_limit_links") {
            setModalOpen(false);
            setLimitError(res.error);
          } else {
            setDraft((p) => ({ ...p, error: res.error }));
          }
          return;
        }
        if (res.data) {
          const created = res.data;
          setLinks((prev) => [...prev, created]);
        }
        trackGaEvent("link_adicionado", {
          icone: draft.icon,
          tipo_link: draft.blockKind,
        });
        setModalOpen(false);
        toast(
          draft.blockKind === "gallery"
            ? "Galeria adicionada"
            : draft.blockKind === "youtube"
              ? "Vídeo adicionado"
              : draft.blockKind === "service"
                ? "Card de serviço adicionado"
                : "Link adicionado",
        );
      }
    });
  }

  function handleToggleActive(link: LinkRow, active: boolean) {
    setLinks((prev) =>
      prev.map((l) => (l.id === link.id ? { ...l, active } : l)),
    );
    startSaving(async () => {
      const res = await updateLinkAction({ id: link.id, active });
      if (res.ok) {
        toast("Salvo");
      } else {
        setLinks((prev) =>
          prev.map((l) => (l.id === link.id ? { ...l, active: !active } : l)),
        );
        if (res.code === "plan_limit_links") {
          setLimitError(res.error);
        } else {
          toast(res.error);
        }
      }
    });
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    setLinks((prev) => prev.filter((l) => l.id !== target.id));

    startSaving(async () => {
      const res = await deleteLinkAction(target.id);
      if (res.ok) {
        trackGaEvent("link_removido", { tipo_link: target.kind });
        toast({
          message: "Bloco excluído",
          action: {
            label: "Desfazer",
            onClick: () => {
              startSaving(async () => {
                const restored = await restoreLinkAction({
                  kind: target.kind,
                  title: target.title,
                  subtitle: target.subtitle,
                  url: target.url,
                  icon: target.icon,
                  position: target.position,
                  active: target.active,
                  data: target.data,
                });
                if (restored.ok && restored.data) {
                  setLinks((prev) =>
                    [...prev, restored.data!].sort(
                      (a, b) => a.position - b.position,
                    ),
                  );
                  toast("Bloco restaurado");
                }
              });
            },
          },
        });
      } else {
        setLinks((prev) =>
          [...prev, target].sort((a, b) => a.position - b.position),
        );
        toast(res.error);
      }
    });
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const placeOf = (id: UniqueIdentifier) =>
    `posição ${links.findIndex((l) => l.id === id) + 1} de ${links.length}`;
  const dragAnnouncements: Announcements = {
    onDragStart: ({ active }) => `Movendo o link da ${placeOf(active.id)}.`,
    onDragOver: ({ over }) => (over ? `Agora na ${placeOf(over.id)}.` : ""),
    onDragEnd: ({ over }) => (over ? `Solto na ${placeOf(over.id)}.` : ""),
    onDragCancel: () => "Movimento cancelado.",
  };

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const previous = links;
    const from = links.findIndex((l) => l.id === active.id);
    const to = links.findIndex((l) => l.id === over.id);
    if (from < 0 || to < 0) return;
    const next = arrayMove(links, from, to).map((l, position) => ({
      ...l,
      position,
    }));
    setLinks(next);
    startSaving(async () => {
      const res = await reorderLinksAction(next.map((l) => l.id));
      if (res.ok) {
        toast("Ordem salva");
      } else {
        setLinks(previous);
        toast(res.error);
      }
    });
  }

  function handleToggleAction(key: keyof PageActions, checked: boolean) {
    const next = { ...actions, [key]: checked };
    setActions(next);
    startSaving(async () => {
      const res = await updatePageActionsAction(next);
      if (res.ok) {
        toast("Salvo");
      } else {
        setActions(actions);
        toast(res.error);
      }
    });
  }

  const livePreviewPage: PublicPage = {
    ...previewBase,
    actions: mergeActions(previewBase.actions, actions),
    links: links
      .filter((l) => l.active)
      .sort((a, b) => a.position - b.position)
      .map((l) => ({
        id: l.id,
        kind: l.kind,
        title: l.title,
        subtitle: l.subtitle,
        url: l.url,
        icon: l.icon,
        position: l.position,
        data: l.data,
      })),
  };

  const liveCount = links.filter((l) => l.active).length;

  const modalTitle =
    draft.blockKind === "gallery"
      ? draft.id
        ? "Editar galeria (carrossel)"
        : "Nova galeria (carrossel)"
      : draft.blockKind === "youtube"
        ? draft.id
          ? "Editar vídeo do YouTube"
          : "Novo vídeo do YouTube"
        : draft.blockKind === "service"
          ? draft.id
            ? "Editar card de serviço"
            : "Novo card de serviço"
          : draft.id
            ? "Editar link"
            : "Novo link";

  return (
    <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:gap-8">
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="min-w-0 flex-1 font-display text-display-md tracking-[-0.03em]">
            Links
          </h1>
          <Button
            variant="success"
            size="sm"
            onClick={() => openCreateBlock("link")}
          >
            <Icon name="plus" size={18} />
            Adicionar link
          </Button>
        </div>

        {/* Free plan link counter */}
        {limits.maxLinks !== null && (
          <section
            aria-label="Limite de links"
            className="flex flex-col gap-1 rounded-[16px] border border-line/70 bg-[#fafafa] px-5 pt-2 pb-5 shadow-sm dark:bg-surface"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-small font-semibold text-ink">
                {links.length} de {limits.maxLinks} links do plano Grátis
              </p>
              <ProLink />
            </div>
            <Progress
              value={links.length}
              max={limits.maxLinks}
              label="Links usados"
              tone={links.length >= limits.maxLinks ? "warning" : "default"}
            />
          </section>
        )}

        {downgraded && links.some((l) => !l.active) && (
          <Alert tone="warning" title="Links pausados no retorno ao Grátis">
            Links acima do limite de 5 foram pausados automaticamente (nenhum
            foi apagado). Para reativar todos de uma vez, volte para o{" "}
            <Link href="/app/plano" className="font-semibold underline">
              plano Pro
            </Link>
          </Alert>
        )}

        {limitError && (
          <Alert tone="warning" title="Limite de links atingido">
            {limitError}{" "}
            <Link href="/app/plano" className="font-semibold underline">
              Conhecer o Pro
            </Link>
          </Alert>
        )}

        {/* Sortable links & blocks list */}
        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-title">Seus links e blocos</h2>
              {limits.maxLinks === null && links.length > 0 && (
                <span className="grid h-6 min-w-6 place-items-center rounded-pill bg-line px-2 text-caption font-semibold tabular-nums">
                  {links.length}
                </span>
              )}
            </div>
            {links.length > 0 && (
              <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-small text-ink-muted">
                {liveCount < links.length && (
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden
                      className={cx(
                        "size-2 rounded-full",
                        liveCount > 0 ? "bg-positive" : "bg-line-strong",
                      )}
                    />
                    {liveCount} no ar, {links.length - liveCount}{" "}
                    {links.length - liveCount === 1 ? "pausado" : "pausados"}
                  </span>
                )}
                {links.length > 1 && (
                  <span className="inline-flex items-center gap-1">
                    <Icon name="grip" size={14} />
                    Arraste para mudar a ordem
                  </span>
                )}
              </p>
            )}
          </div>

          {links.length === 0 ? (
            <EmptyState
              icon="link"
              title="Nenhum link ainda"
              text="Adicione seu Instagram, WhatsApp, galeria de fotos, vídeo ou card de serviço."
              action={
                <Button size="md" onClick={() => openCreateBlock("link")}>
                  <Icon name="plus" size={16} />
                  Adicionar primeiro link
                </Button>
              }
            />
          ) : (
            <DndContext
              id="links-order"
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
              accessibility={{
                announcements: dragAnnouncements,
                screenReaderInstructions: {
                  draggable:
                    "Para mover, aperte espaço, use as setas para cima e para baixo e aperte espaço de novo para soltar. Esc cancela.",
                },
              }}
            >
              <SortableContext
                items={links.map((l) => l.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="@container flex flex-col gap-2.5">
                  {links.map((link) => (
                    <LinkRowCard
                      key={link.id}
                      link={link}
                      onEdit={openEdit}
                      onToggleActive={handleToggleActive}
                      onRequestDelete={setDeleteTarget}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </section>

        {/* Rich blocks toolbar */}
        <section className="@container flex flex-col gap-3 rounded-[16px] border border-line/70 bg-[#fafafa] p-5 shadow-sm dark:bg-surface">
          <h2 className="flex items-center gap-2 font-display text-body font-semibold tracking-[-0.01em] text-ink">
            Fotos, vídeo e serviços
            <ProTag />
          </h2>
          <div className="grid grid-cols-1 gap-2.5 @2xl:grid-cols-3">
            {[
              {
                kind: "gallery" as const,
                title: "Galeria de fotos",
                desc: "Fotos para passar com o dedo",
                icon: "image" as const,
              },
              {
                kind: "youtube" as const,
                title: "Vídeo do YouTube",
                desc: "O vídeo toca dentro da página",
                icon: null,
              },
              {
                kind: "service" as const,
                title: "Card de serviço",
                desc: "Foto, preço, duração e botão",
                icon: "bag" as const,
              },
            ].map((b) => (
              <button
                key={b.kind}
                type="button"
                onClick={() => openCreateBlock(b.kind)}
                className={optionClasses(
                  false,
                  "flex items-center gap-3 rounded-[16px] p-3 pb-4 text-left",
                )}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-md bg-paper text-ink">
                  {b.icon ? (
                    <Icon name={b.icon} size={18} />
                  ) : (
                    <LinkIconGlyph iconRef="si:youtube" size={18} />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-small font-semibold text-ink">
                    {b.title}
                  </p>
                  <p className="truncate text-caption text-ink-muted">
                    {b.desc}
                  </p>
                </div>
                <Icon
                  name={limits.richBlocks ? "plus" : "lock"}
                  size={16}
                  className="shrink-0 text-ink-muted"
                />
              </button>
            ))}
          </div>
        </section>

        {/* Contact shortcuts */}
        <section className="flex flex-col gap-2 rounded-[16px] border border-line/70 bg-[#fafafa] p-5 shadow-sm dark:bg-surface">
          <h2 className="flex items-center gap-2 font-display text-body font-semibold tracking-[-0.01em] text-ink">
            Botões rápidos
            <ProTag />
          </h2>
          <p className="text-caption text-ink-muted">
            Ficam no topo da página e no botão de compartilhar, com os dados que
            você preencheu em Informações.
          </p>
          {limits.quickActions && (
            <div className="mt-1 flex flex-col divide-y divide-line">
              <Switch
                label="WhatsApp"
                checked={actions.whatsapp}
                onChange={(e) =>
                  handleToggleAction("whatsapp", e.target.checked)
                }
              />
              <Switch
                label="Salvar contato"
                checked={actions.contact}
                onChange={(e) =>
                  handleToggleAction("contact", e.target.checked)
                }
              />
              <Switch
                label="Como chegar"
                checked={actions.directions}
                onChange={(e) =>
                  handleToggleAction("directions", e.target.checked)
                }
              />
            </div>
          )}
        </section>
      </div>

      <PhonePreview page={livePreviewPage} pageUrl={pageUrl} />

      {/* Add / Edit Link or Rich Block Dialog */}
      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalTitle}
        actions={
          <>
            <Button
              variant="ghost"
              onClick={() => setModalOpen(false)}
              disabled={saving || uploadingPhoto}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              form="link-modal-form"
              loading={saving}
              disabled={uploadingPhoto}
            >
              {saving ? "Salvando…" : "Salvar"}
            </Button>
          </>
        }
      >
        <form
          id="link-modal-form"
          onSubmit={handleSaveModal}
          className="flex flex-col gap-4"
          noValidate
        >
          {draft.error && (
            <Alert tone="error" title="Confira os dados">
              {draft.error}
            </Alert>
          )}

          {/* Block Type Switcher when creating new */}
          {!draft.id && limits.richBlocks && (
            <div className="grid grid-cols-4 gap-1.5 rounded-lg border border-line bg-paper p-1">
              {(
                [
                  { id: "link", label: "Link" },
                  { id: "gallery", label: "Galeria" },
                  { id: "youtube", label: "YouTube" },
                  { id: "service", label: "Serviço" },
                ] as { id: BlockModalType; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({
                      ...p,
                      blockKind: t.id,
                      icon:
                        t.id === "gallery"
                          ? "lm:grid"
                          : t.id === "youtube"
                            ? "si:youtube"
                            : t.id === "service"
                              ? "lm:star"
                              : "lm:link",
                      error: undefined,
                    }))
                  }
                  className={
                    draft.blockKind === t.id
                      ? optionClasses(
                          true,
                          "h-10 rounded-[10px] text-caption font-semibold",
                        )
                      : "h-10 cursor-pointer rounded-[10px] text-caption font-semibold text-ink-muted hover:text-ink"
                  }
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}

          {/* Presets when creating a link */}
          {!draft.id && draft.blockKind === "link" && (
            <div className="flex flex-col gap-2">
              <span className="text-caption font-semibold tracking-wide text-ink-muted uppercase">
                Atalhos rápidos
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {LINK_MODAL_PRESETS.map((preset) => {
                  const active = draft.presetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          presetId: preset.id,
                          pixType:
                            preset.id === "pix"
                              ? (prev.pixType ?? "cpf")
                              : undefined,
                          slotKind: preset.slotKind,
                          icon: preset.icon,
                          ctaPlaceholder: preset.ctaPlaceholder,
                          urlLabel: preset.urlLabel,
                          urlPlaceholder: preset.urlPlaceholder,
                          url:
                            preset.id === "pix"
                              ? formatPixInputMask(
                                  prev.pixType ?? "cpf",
                                  prev.url,
                                )
                              : preset.slotKind === "whatsapp"
                                ? formatWhatsappInputMask(prev.url)
                                : prev.url,
                          error: undefined,
                        }))
                      }
                      className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-[10px] border bg-surface px-2 py-2.5 text-center text-[12px] leading-tight font-medium transition-colors ${
                        active
                          ? "border-[#34d399] text-ink ring-1 ring-[#34d399]"
                          : "border-transparent text-ink-muted hover:text-ink"
                      }`}
                    >
                      <LinkIconGlyph iconRef={preset.icon} size={18} />
                      <span className="max-w-full truncate">
                        {preset.label === "Google Maps" ? "Maps" : preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {draft.blockKind === "link" && draft.pixType && (
            <Alert
              tone="warning"
              title="Como funciona o Pix na página"
              className="border border-line bg-butter/65!"
            >
              Ao clicar no botão, o visitante copia sua chave Pix para pagar no
              app do banco. O pagamento não é feito diretamente pela página.
            </Alert>
          )}

          <div className="flex items-end gap-2.5">
            {draft.blockKind !== "youtube" && (
              <div className="flex flex-col gap-1.5">
                <span className="text-small font-semibold">Ícone</span>
                <button
                  type="button"
                  aria-label="Escolher ícone"
                  onClick={() => setIconPickerOpen(true)}
                  className="grid size-11 cursor-pointer place-items-center overflow-hidden rounded-[10px] bg-surface text-ink transition-colors hover:bg-hover"
                >
                  <LinkIconGlyph iconRef={draft.icon} size={20} />
                </button>
              </div>
            )}
            <Input
              label={
                draft.blockKind === "service"
                  ? "Nome do serviço"
                  : draft.blockKind === "gallery"
                    ? "Título da galeria"
                    : "Texto do botão *"
              }
              value={draft.title}
              maxLength={80}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  title: e.target.value,
                  titleEdited: true,
                  error: undefined,
                }))
              }
              placeholder={
                draft.blockKind === "service"
                  ? "Ex.: Consultoria Individual"
                  : draft.blockKind === "gallery"
                    ? "Ex.: Nosso Portfólio"
                    : (draft.ctaPlaceholder ?? "Ex.: Chamar no WhatsApp")
              }
              className="flex-1"
              required
            />
          </div>

          {draft.blockKind === "link" && draft.pixType && (
            <div className="flex flex-col gap-2">
              <span className="text-small font-semibold text-ink">
                Tipo de chave
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PIX_KEY_TYPES.map((pt) => {
                  const active = draft.pixType === pt.id;
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          pixType: pt.id,
                          url: "",
                          error: undefined,
                        }))
                      }
                      className={optionClasses(
                        active,
                        "inline-flex h-10 items-center rounded-[10px] px-3 text-caption font-semibold",
                      )}
                    >
                      {pt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* URL Field (for Link, YouTube, Service) */}
          {draft.blockKind !== "gallery" && (
            <div className="flex flex-col gap-1.5">
              <Input
                label={
                  draft.blockKind === "youtube"
                    ? "Link do vídeo no YouTube"
                    : draft.blockKind === "service"
                      ? "Link de ação (WhatsApp, agendamento ou checkout)"
                      : draft.pixType
                        ? `Chave Pix (${PIX_KEY_TYPES.find((p) => p.id === draft.pixType)?.label}) *`
                        : (draft.urlLabel ?? "Link ou chave Pix *")
                }
                type={
                  draft.blockKind === "link" &&
                  (draft.pixType || draft.slotKind !== "custom")
                    ? "text"
                    : "url"
                }
                prefix={
                  draft.blockKind === "link" &&
                  (draft.slotKind === "whatsapp" || draft.pixType === "phone")
                    ? "+55"
                    : undefined
                }
                inputMode={
                  draft.blockKind === "link" && draft.pixType
                    ? PIX_KEY_TYPES.find((p) => p.id === draft.pixType)
                        ?.inputMode
                    : draft.blockKind === "link" &&
                        draft.slotKind === "whatsapp"
                      ? "tel"
                      : "url"
                }
                maxLength={
                  draft.blockKind === "link" && draft.pixType
                    ? PIX_KEY_TYPES.find((p) => p.id === draft.pixType)
                        ?.maxLength
                    : undefined
                }
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder={
                  draft.blockKind === "youtube"
                    ? "https://www.youtube.com/watch?v=..."
                    : draft.blockKind === "service"
                      ? "https://wa.me/5511999999999"
                      : draft.pixType
                        ? PIX_KEY_TYPES.find((p) => p.id === draft.pixType)
                            ?.placeholder
                        : (draft.urlPlaceholder ??
                          "https://seusite.com.br ou chave Pix")
                }
                value={draft.url}
                onChange={(e) => handleUrlChange(e.target.value)}
                required
              />
              {((draft.blockKind === "link" && !draft.pixType) ||
                draft.blockKind === "service") && (
                <button
                  type="button"
                  onClick={() => setUtmModalOpen(true)}
                  className="mt-0.5 inline-flex cursor-pointer items-center gap-1.5 self-start rounded-[8px] px-1 py-0.5 text-caption font-medium text-ink-muted transition-colors hover:text-ink"
                >
                  <Icon
                    name={hasUtmParams(draft.url) ? "check" : "link"}
                    size={13}
                    className={
                      hasUtmParams(draft.url) ? "text-positive" : undefined
                    }
                  />
                  {hasUtmParams(draft.url)
                    ? "UTM configurado · Editar"
                    : "Adicionar parâmetros UTM"}
                </button>
              )}
            </div>
          )}

          <Input
            label={
              draft.blockKind === "service"
                ? "Descrição do serviço (opcional)"
                : "Subtítulo (opcional)"
            }
            value={draft.subtitle}
            maxLength={120}
            onChange={(e) =>
              setDraft((p) => ({ ...p, subtitle: e.target.value }))
            }
            placeholder={
              draft.blockKind === "service"
                ? "Ex.: Atendimento completo de 1h com diagnóstico e plano."
                : "Ex.: Resposta rápida"
            }
          />

          {/* GALLERY SPECIFIC FIELDS */}
          {draft.blockKind === "gallery" && (
            <div className="flex flex-col gap-3 rounded-lg border border-line bg-paper p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-small font-semibold">
                  Fotos do carrossel ({draft.images.length}/10)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <input
                    ref={galleryFileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={handleUploadGalleryPhoto}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    loading={uploadingPhoto}
                    onClick={() => galleryFileRef.current?.click()}
                  >
                    + Enviar foto
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setUnsplashOpen(true)}
                  >
                    Buscar no Unsplash
                  </Button>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  label="Legenda da próxima foto (opcional)"
                  value={draft.newImageCaption}
                  maxLength={80}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      newImageCaption: e.target.value,
                    }))
                  }
                  placeholder="Ex.: Antes e depois"
                  className="flex-1"
                />
              </div>

              <div className="flex items-end gap-2">
                <Input
                  label="Ou adicione por URL de imagem"
                  value={draft.newImageUrl}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, newImageUrl: e.target.value }))
                  }
                  placeholder="https://..."
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="md"
                  onClick={handleAddImageUrl}
                >
                  Adicionar
                </Button>
              </div>

              {draft.images.length > 0 && (
                <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {draft.images.map((img, idx) => (
                    <div
                      key={`${img.url}-${idx}`}
                      className="group relative overflow-hidden rounded-md border border-line bg-surface"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.url}
                        alt={img.caption || `Foto ${idx + 1}`}
                        className="h-20 w-full object-cover"
                      />
                      {img.caption && (
                        <p className="truncate px-1.5 py-1 text-caption text-ink-muted">
                          {img.caption}
                        </p>
                      )}
                      <button
                        type="button"
                        aria-label={`Remover foto ${idx + 1}`}
                        onClick={() =>
                          setDraft((p) => ({
                            ...p,
                            images: p.images.filter((_, i) => i !== idx),
                          }))
                        }
                        className="absolute top-1 right-1 grid size-6 cursor-pointer place-items-center rounded-full bg-black/70 text-white"
                      >
                        <Icon name="close" size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SERVICE SPECIFIC FIELDS */}
          {draft.blockKind === "service" && (
            <div className="grid grid-cols-1 gap-3 rounded-lg border border-line bg-paper p-3.5 sm:grid-cols-2">
              <Input
                label="Preço (opcional)"
                value={draft.price}
                maxLength={32}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, price: e.target.value }))
                }
                placeholder="Ex.: R$ 150"
              />
              <Input
                label="Duração / Detalhe (opcional)"
                value={draft.duration}
                maxLength={32}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, duration: e.target.value }))
                }
                placeholder="Ex.: 60 min"
              />
              <Input
                label="Texto do botão"
                value={draft.ctaLabel}
                maxLength={40}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, ctaLabel: e.target.value }))
                }
                placeholder="Ex.: Agendar no WhatsApp"
              />
              <Input
                label="Selo de destaque (opcional)"
                value={draft.badge}
                maxLength={28}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, badge: e.target.value }))
                }
                placeholder="Ex.: Mais pedido"
              />
            </div>
          )}
        </form>
      </Dialog>

      <input
        ref={iconFileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        onChange={handleUploadIconImage}
      />

      <IconPicker
        open={iconPickerOpen}
        value={draft.icon}
        allowImage={limits.customTheme}
        onUploadImage={() => iconFileRef.current?.click()}
        onProBlocked={(feature) => setProFeature(feature)}
        onSelect={(iconRef) => setDraft((p) => ({ ...p, icon: iconRef }))}
        onClose={() => setIconPickerOpen(false)}
      />

      <ProUpgradeDialog
        open={proFeature !== null}
        feature={proFeature}
        onClose={() => setProFeature(null)}
      />

      <UnsplashPicker
        open={unsplashOpen}
        onClose={() => setUnsplashOpen(false)}
        title="Adicionar foto do Unsplash à galeria"
        onSelect={(photo) => {
          if (draft.images.length >= 10) {
            setDraft((p) => ({
              ...p,
              error: "Máximo de 10 fotos por galeria.",
            }));
            return;
          }
          setDraft((p) => ({
            ...p,
            images: [
              ...p.images,
              {
                url: photo.regularUrl,
                caption:
                  p.newImageCaption.trim() || `Foto por ${photo.authorName}`,
              },
            ],
            newImageCaption: "",
            error: undefined,
          }));
        }}
      />

      <UtmBuilderModal
        open={utmModalOpen}
        onClose={() => setUtmModalOpen(false)}
        mode="link"
        initialUrl={draft.url}
        defaultContent={draft.title}
        onApply={(nextUrl) => {
          const detected = detectLink(nextUrl);
          setDraft((prev) => ({
            ...prev,
            url: nextUrl,
            icon:
              prev.blockKind === "link" && detected ? detected.icon : prev.icon,
            title:
              prev.blockKind === "link" &&
              detected &&
              !prev.titleEdited &&
              !prev.title.trim()
                ? detected.title
                : prev.title,
            error: undefined,
          }));
          toast(
            hasUtmParams(nextUrl) ? "Link com UTM gerado" : "UTMs removidos",
          );
        }}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Excluir este item?"
        description={
          deleteTarget
            ? `“${deleteTarget.title}” será removido da sua página.`
            : undefined
        }
        actions={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              Excluir
            </Button>
          </>
        }
      />

      <ImageCropModal
        file={iconCropFile}
        onClose={() => setIconCropFile(null)}
        aspectRatio={1}
        maxWidth={256}
        title="Recortar imagem do ícone"
        onConfirm={handleCroppedIconConfirm}
      />

      <ImageCropModal
        file={galleryCropFile}
        onClose={() => setGalleryCropFile(null)}
        aspectRatio={4 / 3}
        maxWidth={MAX_GALLERY_PX}
        title="Recortar foto da galeria"
        onConfirm={handleCroppedGalleryConfirm}
      />
    </div>
  );
}
