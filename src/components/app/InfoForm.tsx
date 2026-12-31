"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";
import {
  changeSlugAction,
  saveInfoAction,
} from "@/app/(site)/app/actions/info";
import { ProLink } from "@/components/app/ProLink";
import { PhonePreview } from "@/components/app/PhonePreview";
import { SocialsEditor } from "@/components/app/SocialsEditor";
import {
  Alert,
  Button,
  DraftNotice,
  Icon,
  Input,
  cx,
  fieldClasses,
  Spinner,
  Switch,
  Textarea,
  useToast,
} from "@/components/ui";
import { CityInput } from "@/components/ui/CityInput";
import { formatBrPhoneMask } from "@/lib/br-inputs";
import { useLocalDraft } from "@/lib/use-local-draft";
import type { DayKey } from "@/lib/hours";
import {
  DAY_NAMES_PT,
  DAY_ORDER,
  editorStateToHours,
  hoursToEditorState,
  type HoursEditorState,
} from "@/lib/panel-helpers";
import type { PublicPage } from "@/lib/public-page";
import {
  finalizeSlug,
  isValidSlug,
  normalizeSlugInput,
  type SlugStatus,
} from "@/lib/slug";
import {
  mergeActions,
  parseSocials,
  socialsFromLinks,
  type Social,
} from "@/lib/socials";

export function InfoForm({
  pageId,
  initialSlug,
  initialBusinessName,
  initialKind,
  initialBio,
  initialWhatsapp,
  initialPhone,
  initialEmail,
  initialAddress,
  initialCity,
  initialHours,
  initialAllowIndexing,
  previewBase,
  pageUrl,
  canUseHours,
}: {
  pageId: string;
  initialSlug: string;
  initialBusinessName: string;
  initialKind: string;
  initialBio: string;
  initialWhatsapp: string;
  initialPhone: string;
  initialEmail: string;
  initialAddress: string;
  initialCity: string;
  initialHours: unknown;
  initialAllowIndexing: boolean;
  previewBase: PublicPage;
  pageUrl: string;
  /** Opening hours are a Pro feature. */
  canUseHours: boolean;
}) {
  const toast = useToast();
  const [businessName, setBusinessName] = useState(initialBusinessName);
  const [kind, setKind] = useState(initialKind);
  const [bio, setBio] = useState(initialBio);
  const [whatsapp, setWhatsapp] = useState(() =>
    formatBrPhoneMask(initialWhatsapp),
  );
  const [phone, setPhone] = useState(() => formatBrPhoneMask(initialPhone));
  const [email, setEmail] = useState(initialEmail);
  const [address, setAddress] = useState(initialAddress);
  const [city, setCity] = useState(initialCity);
  const [hoursState, setHoursState] = useState<HoursEditorState>(() =>
    hoursToEditorState(initialHours),
  );
  const [allowIndexing, setAllowIndexing] = useState(initialAllowIndexing);

  const [socials, setSocials] = useState<Social[]>(() =>
    parseSocials(previewBase.actions),
  );

  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();

  const infoDraft = useMemo(
    () => ({
      businessName,
      kind,
      bio,
      whatsapp,
      phone,
      email,
      address,
      city,
      hoursState,
      allowIndexing,
      socials,
    }),
    [
      businessName,
      kind,
      bio,
      whatsapp,
      phone,
      email,
      address,
      city,
      hoursState,
      allowIndexing,
      socials,
    ],
  );
  const infoKey = JSON.stringify(infoDraft);
  const [savedInfoKey, setSavedInfoKey] = useState(infoKey);
  const restoreInfoDraft = useCallback((d: typeof infoDraft) => {
    if (typeof d.businessName === "string") setBusinessName(d.businessName);
    if (typeof d.kind === "string") setKind(d.kind);
    if (typeof d.bio === "string") setBio(d.bio);
    if (typeof d.whatsapp === "string")
      setWhatsapp(formatBrPhoneMask(d.whatsapp));
    if (typeof d.phone === "string") setPhone(formatBrPhoneMask(d.phone));
    if (typeof d.email === "string") setEmail(d.email);
    if (typeof d.address === "string") setAddress(d.address);
    if (typeof d.city === "string") setCity(d.city);
    if (d.hoursState && typeof d.hoursState === "object")
      setHoursState(d.hoursState);
    if (typeof d.allowIndexing === "boolean") setAllowIndexing(d.allowIndexing);
    // Through the parser: a draft may come from an older version.
    if (Array.isArray(d.socials)) setSocials(parseSocials(d));
  }, []);
  const {
    clear: clearInfoDraft,
    discard: discardInfoDraft,
    restored: infoDraftRestored,
  } = useLocalDraft(`panel-info:${pageId}`, infoDraft, restoreInfoDraft);

  // Slug change section
  const [currentSlug, setCurrentSlug] = useState(initialSlug);
  const [slugInput, setSlugInput] = useState(initialSlug);
  const [slugCheck, setSlugCheck] = useState<{
    slug: string;
    status: SlugStatus | "checking";
  } | null>(null);
  const [slugError, setSlugError] = useState<string | null>(null);
  const [savingSlug, startSavingSlug] = useTransition();

  const finalizedSlug = finalizeSlug(slugInput);
  const slugChanged = finalizedSlug !== currentSlug;

  useEffect(() => {
    if (!slugChanged || !isValidSlug(finalizedSlug)) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSlugCheck({ slug: finalizedSlug, status: "checking" });
      try {
        const res = await fetch(
          `/api/slug/check?slug=${encodeURIComponent(finalizedSlug)}`,
          { signal: controller.signal },
        );
        if (!res.ok) return;
        const data = (await res.json()) as { slug: string; status: SlugStatus };
        setSlugCheck({ slug: data.slug, status: data.status });
      } catch {
        // Ignore abort/network errors
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [finalizedSlug, slugChanged]);

  function updateDay(
    day: DayKey,
    updater: (prev: HoursEditorState[DayKey]) => HoursEditorState[DayKey],
  ) {
    setHoursState((prev) => ({ ...prev, [day]: updater(prev[day]) }));
  }

  function handleSaveInfo(e: React.FormEvent) {
    e.preventDefault();
    setSaveError(null);
    const serializedHours = editorStateToHours(hoursState);
    startSaving(async () => {
      const res = await saveInfoAction({
        business_name: businessName,
        kind,
        bio,
        whatsapp,
        phone,
        email,
        address,
        city,
        hours: serializedHours,
        allow_indexing: allowIndexing,
        // A network added but left empty is simply not saved.
        socials: socials.filter((s) => s.url.trim()),
      });
      if (res.ok) {
        clearInfoDraft();
        setSavedInfoKey(infoKey);
        toast("Salvo");
      } else {
        setSaveError(res.error);
      }
    });
  }

  function handleSlugSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!slugChanged || !isValidSlug(finalizedSlug)) return;
    setSlugError(null);
    startSavingSlug(async () => {
      const res = await changeSlugAction(finalizedSlug);
      if (res.ok && res.data) {
        setCurrentSlug(res.data.slug);
        setSlugInput(res.data.slug);
        setSlugCheck(null);
        toast("Endereço atualizado");
      } else if (!res.ok) {
        setSlugError(res.error);
      }
    });
  }

  const slugStatus = !slugChanged
    ? null
    : !isValidSlug(finalizedSlug)
      ? ("invalido" as const)
      : slugCheck?.slug === finalizedSlug
        ? slugCheck.status
        : ("checking" as const);

  const livePreview: PublicPage = {
    ...previewBase,
    slug: currentSlug,
    business_name: businessName || currentSlug,
    kind: kind || null,
    bio: bio || null,
    whatsapp: whatsapp || null,
    phone: phone || null,
    email: email || null,
    address: address || null,
    city: city || null,
    hours: editorStateToHours(hoursState),
    actions: mergeActions(previewBase.actions, { socials }),
  };

  const isDirty = infoKey !== savedInfoKey;
  /** Only exists while there is something to save. */
  const saveButton = isDirty && (
    <Button
      type="submit"
      form="info-main-form"
      variant="success"
      aria-label="Salvar informações"
      loading={saving}
      className="animate-rise drop-shadow-lg xl:drop-shadow-none"
    >
      {!saving && <Icon name="check" size={18} />}
      {saving ? "Salvando…" : "Salvar"}
    </Button>
  );

  return (
    <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:gap-8">
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <div className="flex min-h-11 items-center justify-between gap-3 xl:sticky xl:top-0 xl:z-10 xl:bg-white/95 xl:py-2 xl:backdrop-blur-sm dark:xl:bg-paper/95">
          <h1 className="font-display text-display-md tracking-[-0.03em]">
            Informações
          </h1>
          <div className="hidden xl:block">{saveButton}</div>
        </div>

        <form
          id="info-main-form"
          onSubmit={handleSaveInfo}
          className="flex flex-col gap-6"
          noValidate
        >
          {infoDraftRestored && <DraftNotice onDiscard={discardInfoDraft} />}
          {saveError && (
            <Alert tone="error" title="Confira os dados">
              {saveError}
            </Alert>
          )}

          {/* Identity */}
          <section className="flex flex-col gap-4 rounded-[16px] border border-line/70 bg-[#fafafa] p-5 shadow-sm dark:bg-surface">
            <div className="flex min-h-11 items-center justify-between gap-3">
              <h2 className="font-display text-body font-semibold tracking-[-0.01em] text-ink">
                Identidade
              </h2>
              <Link
                href="/app/aparencia"
                className="inline-flex min-h-11 items-center text-small font-semibold text-accent-text underline-offset-4 hover:underline"
              >
                Trocar logo e capa
              </Link>
            </div>

            <Input
              label="Nome do negócio *"
              value={businessName}
              maxLength={60}
              onChange={(e) => setBusinessName(e.target.value)}
              help={`${businessName.trim().length}/60 caracteres`}
              required
            />

            <Input
              label="Categoria (opcional)"
              value={kind}
              maxLength={60}
              onChange={(e) => setKind(e.target.value)}
              placeholder="Ex.: Academia · Treino funcional"
            />

            <Textarea
              label="Descrição (opcional)"
              rows={3}
              maxLength={160}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Conte em poucas palavras o que o seu negócio faz."
              help={`${bio.length}/160 caracteres`}
            />
          </section>

          <SocialsEditor
            value={socials}
            onChange={setSocials}
            suggestions={socialsFromLinks(previewBase.links)}
          />

          {/* Contact */}
          <section className="flex flex-col gap-4 rounded-[16px] border border-line/70 bg-[#fafafa] p-5 shadow-sm dark:bg-surface">
            <h2 className="font-display text-body font-semibold tracking-[-0.01em] text-ink">
              Contato e localização
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="WhatsApp"
                type="tel"
                inputMode="tel"
                maxLength={15}
                value={whatsapp}
                onChange={(e) => setWhatsapp(formatBrPhoneMask(e.target.value))}
                placeholder="(11) 99999-9999"
              />
              <Input
                label="Telefone"
                type="tel"
                inputMode="tel"
                maxLength={15}
                value={phone}
                onChange={(e) => setPhone(formatBrPhoneMask(e.target.value))}
                placeholder="(11) 3333-4444"
                help="Usado em “Ligar” e “Salvar contato”. Vazio, vale o WhatsApp."
              />
            </div>

            <Input
              label="E-mail"
              type="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contato@seunegocio.com.br"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Endereço"
                value={address}
                maxLength={160}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Rua Exemplo, 123"
              />
              <CityInput label="Cidade" value={city} onChange={setCity} />
            </div>
          </section>

          {/* Opening Hours */}
          <section className="flex flex-col gap-3 rounded-[16px] border border-line/70 bg-[#fafafa] p-5 shadow-sm dark:bg-surface">
            <div>
              <h2 className="font-display text-body font-semibold tracking-[-0.01em] text-ink">
                Horário de funcionamento
              </h2>
              <p className="text-caption text-ink-muted">
                Mostra “Aberto agora” automaticamente na página (horário de
                Brasília). Adicione uma segunda faixa para intervalo de almoço.
              </p>
            </div>

            {canUseHours ? (
              <div className="flex flex-col divide-y divide-line">
                {DAY_ORDER.map((day) => {
                  const entry = hoursState[day];
                  return (
                    <div key={day} className="flex flex-col gap-2.5 py-3">
                      <div className="flex items-center justify-between gap-2">
                        <Switch
                          label={DAY_NAMES_PT[day]}
                          checked={entry.enabled}
                          onChange={(e) =>
                            updateDay(day, (prev) => ({
                              ...prev,
                              enabled: e.target.checked,
                            }))
                          }
                        />
                        {entry.enabled && entry.ranges.length < 2 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              updateDay(day, (prev) => ({
                                ...prev,
                                ranges: [
                                  ...prev.ranges,
                                  { open: "13:30", close: "18:00" },
                                ],
                              }))
                            }
                          >
                            <Icon name="plus" size={14} />
                            Intervalo
                          </Button>
                        )}
                      </div>

                      {entry.enabled && (
                        <div className="flex flex-col gap-2 pl-2">
                          {entry.ranges.map((range, idx) => (
                            <div
                              key={idx}
                              className="flex flex-wrap items-center gap-2"
                            >
                              <input
                                type="time"
                                aria-label={`${DAY_NAMES_PT[day]} abertura ${idx + 1}`}
                                value={range.open}
                                onChange={(e) =>
                                  updateDay(day, (prev) => ({
                                    ...prev,
                                    ranges: prev.ranges.map((r, i) =>
                                      i === idx
                                        ? { ...r, open: e.target.value }
                                        : r,
                                    ),
                                  }))
                                }
                                className={cx(fieldClasses, "h-11 w-auto!")}
                              />
                              <span className="text-small text-ink-muted">
                                às
                              </span>
                              <input
                                type="time"
                                aria-label={`${DAY_NAMES_PT[day]} fechamento ${idx + 1}`}
                                value={range.close}
                                onChange={(e) =>
                                  updateDay(day, (prev) => ({
                                    ...prev,
                                    ranges: prev.ranges.map((r, i) =>
                                      i === idx
                                        ? { ...r, close: e.target.value }
                                        : r,
                                    ),
                                  }))
                                }
                                className={cx(fieldClasses, "h-11 w-auto!")}
                              />
                              {entry.ranges.length > 1 && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  aria-label={`Remover faixa ${idx + 1} de ${DAY_NAMES_PT[day]}`}
                                  onClick={() =>
                                    updateDay(day, (prev) => ({
                                      ...prev,
                                      ranges: prev.ranges.filter(
                                        (_, i) => i !== idx,
                                      ),
                                    }))
                                  }
                                >
                                  <Icon name="close" size={14} />
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <ProLink />
            )}
          </section>

          {/* Search Engine Indexing */}
          <section className="flex flex-col gap-2 rounded-[16px] border border-line/70 bg-[#fafafa] p-5 shadow-sm dark:bg-surface">
            <h2 className="font-display text-body font-semibold tracking-[-0.01em] text-ink">
              Aparecer no Google
            </h2>
            <Switch
              label="Mostrar minha página nas buscas do Google"
              checked={allowIndexing}
              onChange={(e) => setAllowIndexing(e.target.checked)}
            />
            <p className="text-caption text-ink-muted">
              Ligado, quem procurar pelo seu negócio pode encontrar esta página.
              Para isso, ela precisa ter nome, pelo menos 1 link ativo e bio ou
              contato preenchidos. O Google pode levar alguns dias para mostrar.
            </p>
          </section>
        </form>

        {/* Page Slug */}
        <section className="flex flex-col gap-4 rounded-[16px] border border-line/70 bg-[#fafafa] p-5 shadow-sm dark:bg-surface">
          <div>
            <h2 className="font-display text-body font-semibold tracking-[-0.01em] text-ink">
              Endereço da página
            </h2>
            <p className="text-caption text-ink-muted">
              Ao trocar o endereço, o link antigo para de funcionar.
            </p>
          </div>

          <form onSubmit={handleSlugSubmit} className="flex flex-col gap-3">
            <Input
              label="Novo endereço"
              prefix="linkmural.com/"
              value={slugInput}
              maxLength={30}
              onChange={(e) => {
                setSlugInput(normalizeSlugInput(e.target.value));
                setSlugError(null);
              }}
              error={
                slugError ??
                (slugStatus === "invalido"
                  ? "Use de 3 a 30 letras minúsculas, números ou hífen."
                  : slugStatus === "ocupado"
                    ? "Esse endereço já está em uso."
                    : slugStatus === "reservado"
                      ? "Esse endereço é reservado."
                      : undefined)
              }
              success={
                slugStatus === "livre" ? "Endereço disponível!" : undefined
              }
              help={
                slugStatus === "checking" ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Spinner className="size-3.5" />
                    Verificando…
                  </span>
                ) : undefined
              }
            />

            {slugChanged && (
              <Alert tone="warning" title="Atenção ao trocar o endereço">
                O link antigo <strong>linkmural.com/{currentSlug}</strong> para
                de funcionar assim que você confirmar. Lembre-se de atualizar
                sua bio e seus QR codes.
              </Alert>
            )}

            <Button
              type="submit"
              variant="secondary"
              size="md"
              className="self-start"
              disabled={!slugChanged || slugStatus !== "livre" || savingSlug}
              loading={savingSlug}
            >
              {savingSlug ? "Alterando…" : "Alterar endereço"}
            </Button>
          </form>
        </section>
      </div>

      <PhonePreview
        page={livePreview}
        pageUrl={pageUrl}
        unsaved={isDirty}
        action={saveButton}
      />
    </div>
  );
}
