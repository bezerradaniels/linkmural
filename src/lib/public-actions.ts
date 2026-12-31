import { openStatus, type OpenStatus } from "./hours";
import { planInfo } from "./plans";
import type { PublicLink, PublicPage } from "./public-page";

/** Digits only, with Brazil's country code when it is missing. */
export function phoneDigits(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 10) return null;
  return digits.length <= 11 ? `55${digits}` : digits;
}

/** (11) 99999-0000 for Brazilian numbers, +<digits> otherwise. */
export function formatPhone(digits: string): string {
  const local = digits.startsWith("55") ? digits.slice(2) : null;
  if (local && (local.length === 10 || local.length === 11)) {
    const ddd = local.slice(0, 2);
    const rest = local.slice(2);
    const cut = rest.length - 4;
    return `(${ddd}) ${rest.slice(0, cut)}-${rest.slice(cut)}`;
  }
  return `+${digits}`;
}

export function linkHref(link: PublicLink) {
  return `/l/${link.id}`;
}

export function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const first = words[0][0] ?? "";
  const last = words.length > 1 ? (words[words.length - 1][0] ?? "") : "";
  return (first + last).toLocaleUpperCase("pt-BR");
}

export type PageActions = {
  whatsapp: boolean;
  contact: boolean;
  directions: boolean;
};

/** Parses pages.actions jsonb. Defaults all contact shortcuts to true. */
export function parsePageActions(raw: unknown): PageActions {
  const obj =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  return {
    whatsapp: obj.whatsapp !== false,
    contact: obj.contact !== false,
    directions: obj.directions !== false,
  };
}

export type PageModel = {
  name: string;
  initials: string;
  status: OpenStatus | null;
  place: string | null;
  featured: PublicLink | null;
  /** Links shown in the list or grid (not the featured one, not the WhatsApp action). */
  links: PublicLink[];
  whatsapp: { href: string; tracked: boolean } | null;
  call: { href: string; label: string } | null;
  directions: { href: string; label: string } | null;
  contactHref: string | null;
};

/**
 * What the plan lets a page show. A page that went back to Free keeps its
 * content in the database: galleries are hidden, videos and service cards
 * become plain links.
 */
function linksForPlan(page: PublicPage): PublicLink[] {
  if (planInfo(page.plan).richBlocks) return page.links;
  return page.links
    .filter((l) => l.kind !== "gallery")
    .map((l) =>
      l.kind === "youtube" || l.kind === "service"
        ? { ...l, kind: "link" as const }
        : l,
    );
}

/**
 * Everything the public page needs, derived once from the page row. The plan
 * rules for contact buttons, opening hours and rich blocks live here, so the
 * page and the previews always agree.
 */
export function buildModel(
  page: PublicPage,
  now: Date = new Date(),
): PageModel {
  const name = page.business_name.trim() || page.slug;
  const plan = planInfo(page.plan);
  const actions = plan.quickActions
    ? parsePageActions(page.actions)
    : { whatsapp: false, contact: false, directions: false };
  const links = linksForPlan(page);
  const featured =
    links.find(
      (l) =>
        l.featured &&
        l.kind !== "pix" &&
        l.kind !== "gallery" &&
        l.kind !== "youtube" &&
        l.kind !== "service",
    ) ?? null;
  const waLink = links.find((l) => l.kind === "whatsapp") ?? null;
  const waDigits = phoneDigits(page.whatsapp);
  const callDigits = phoneDigits(page.phone) ?? waDigits;

  const whatsapp = actions.whatsapp
    ? waLink
      ? { href: linkHref(waLink), tracked: true }
      : waDigits
        ? { href: `https://wa.me/${waDigits}`, tracked: false }
        : null
    : null;

  const placeParts = [page.address, page.city].filter(Boolean) as string[];
  const place = page.city ?? page.address ?? null;
  const directions =
    actions.directions && placeParts.length
      ? {
          href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placeParts.join(", "))}`,
          label: placeParts.join(" · "),
        }
      : null;

  return {
    name,
    initials: initialsOf(name),
    status: plan.openingHours
      ? (openStatus(page.hours, now) ??
        (page.status_text ? { open: true, label: page.status_text } : null))
      : null,
    place,
    featured,
    // The WhatsApp link leaves the list only when the quick button replaces it.
    links: links.filter((l) => l !== featured && !(whatsapp && l === waLink)),
    whatsapp,
    call:
      plan.quickActions && callDigits
        ? { href: `tel:+${callDigits}`, label: formatPhone(callDigits) }
        : null,
    directions,
    contactHref: actions.contact ? `/${page.slug}/contato.vcf` : null,
  };
}
