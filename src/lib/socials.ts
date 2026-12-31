import { z } from "zod";
import { normalizeUrl } from "./link-detect";

/*
 * Social profiles shown as a row of icons under the bio. Stored in
 * pages.actions.socials, on every plan, outside the link limit. Only addresses
 * on the network's own domain are accepted, so an icon never lies about where
 * it goes.
 */

export type SocialNetwork = {
  label: string;
  icon: string;
  hosts: readonly string[];
  /** Profile address for a typed user name. Missing: a full link is needed. */
  base?: string;
  /** Required start of the path. */
  path?: string;
  placeholder: string;
};

export const SOCIAL_NETWORKS = {
  instagram: {
    label: "Instagram",
    icon: "si:instagram",
    hosts: ["instagram.com", "instagr.am"],
    base: "https://instagram.com/",
    placeholder: "@seunegocio",
  },
  tiktok: {
    label: "TikTok",
    icon: "si:tiktok",
    hosts: ["tiktok.com"],
    base: "https://tiktok.com/@",
    placeholder: "@seunegocio",
  },
  youtube: {
    label: "YouTube",
    icon: "si:youtube",
    hosts: ["youtube.com", "youtu.be"],
    base: "https://youtube.com/@",
    placeholder: "@seucanal",
  },
  facebook: {
    label: "Facebook",
    icon: "si:facebook",
    hosts: ["facebook.com", "fb.com"],
    base: "https://facebook.com/",
    placeholder: "seunegocio",
  },
  whatsapp: {
    label: "Canal do WhatsApp",
    icon: "si:whatsapp",
    hosts: ["whatsapp.com"],
    path: "/channel/",
    placeholder: "https://whatsapp.com/channel/…",
  },
  threads: {
    label: "Threads",
    icon: "si:threads",
    hosts: ["threads.net", "threads.com"],
    base: "https://threads.net/@",
    placeholder: "@seunegocio",
  },
  x: {
    label: "X",
    icon: "si:x",
    hosts: ["x.com", "twitter.com"],
    base: "https://x.com/",
    placeholder: "@seunegocio",
  },
  linkedin: {
    label: "LinkedIn",
    icon: "lm:linkedin",
    hosts: ["linkedin.com"],
    placeholder: "https://linkedin.com/company/…",
  },
  kwai: {
    label: "Kwai",
    icon: "lm:kwai",
    hosts: ["kwai.com"],
    base: "https://kwai.com/@",
    placeholder: "@seunegocio",
  },
  telegram: {
    label: "Telegram",
    icon: "si:telegram",
    hosts: ["t.me", "telegram.me"],
    base: "https://t.me/",
    placeholder: "@seucanal",
  },
  pinterest: {
    label: "Pinterest",
    icon: "si:pinterest",
    hosts: ["pinterest.com", "pin.it"],
    base: "https://pinterest.com/",
    placeholder: "seunegocio",
  },
  spotify: {
    label: "Spotify",
    icon: "si:spotify",
    hosts: ["open.spotify.com"],
    placeholder: "https://open.spotify.com/…",
  },
  twitch: {
    label: "Twitch",
    icon: "si:twitch",
    hosts: ["twitch.tv"],
    base: "https://twitch.tv/",
    placeholder: "seucanal",
  },
  discord: {
    label: "Discord",
    icon: "si:discord",
    hosts: ["discord.gg", "discord.com"],
    placeholder: "https://discord.gg/…",
  },
} as const satisfies Record<string, SocialNetwork>;

export type SocialKey = keyof typeof SOCIAL_NETWORKS;
export const SOCIAL_KEYS = Object.keys(SOCIAL_NETWORKS) as SocialKey[];
export type Social = { network: SocialKey; url: string };

export function socialNetwork(key: SocialKey): SocialNetwork {
  return SOCIAL_NETWORKS[key];
}

const USER_RE = /^@?[\p{L}\p{N}_.-]{1,100}$/u;

/**
 * Turns a user name ("@studioforca") or a profile link into the address to
 * save. Returns null when it does not belong to that network.
 */
export function normalizeSocial(key: SocialKey, input: string): string | null {
  const value = input.trim();
  if (!value || value.length > 500) return null;
  const network = socialNetwork(key);

  if (!value.includes("/")) {
    return network.base && USER_RE.test(value)
      ? `${network.base}${encodeURIComponent(value.replace(/^@/, ""))}`
      : null;
  }

  const url = normalizeUrl(value);
  if (!url || !/^https?:$/.test(url.protocol)) return null;
  if (url.username || url.password || url.port) return null;
  const host = url.hostname.toLowerCase();
  if (!network.hosts.some((h) => host === h || host.endsWith(`.${h}`)))
    return null;
  if (url.pathname.length < 2) return null;
  if (network.path && !url.pathname.startsWith(network.path)) return null;
  url.protocol = "https:";
  return url.href;
}

export const socialsSchema = z
  .array(
    z.object({
      network: z.enum(SOCIAL_KEYS as [SocialKey, ...SocialKey[]]),
      url: z.string().max(500),
    }),
  )
  .max(SOCIAL_KEYS.length);

/** Reads pages.actions.socials, dropping anything invalid or repeated. */
export function parseSocials(actions: unknown): Social[] {
  const raw = (actions as { socials?: unknown } | null | undefined)?.socials;
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  return raw.flatMap((item: unknown) => {
    const { network, url } = (item ?? {}) as Record<string, unknown>;
    if (typeof network !== "string" || typeof url !== "string") return [];
    if (!Object.hasOwn(SOCIAL_NETWORKS, network) || seen.has(network))
      return [];
    const key = network as SocialKey;
    const href = normalizeSocial(key, url);
    if (!href) return [];
    seen.add(network);
    return [{ network: key, url: href }];
  });
}

/** Social profiles already saved as link cards, one per network. */
export function socialsFromLinks(links: readonly { url: string }[]): Social[] {
  return SOCIAL_KEYS.flatMap((network) => {
    for (const link of links) {
      if (!link.url.includes("/")) continue;
      const url = normalizeSocial(network, link.url);
      if (url) return [{ network, url }];
    }
    return [];
  });
}

/** pages.actions with some keys replaced and all the others kept. */
export function mergeActions<T extends Record<string, unknown>>(
  current: unknown,
  patch: T,
) {
  const base =
    current && typeof current === "object" && !Array.isArray(current)
      ? (current as Record<string, unknown>)
      : {};
  return { ...base, ...patch };
}
