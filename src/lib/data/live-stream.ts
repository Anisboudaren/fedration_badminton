import type { LiveStreamSettings } from "@/lib/admin/types";

export function defaultLiveStream(): LiveStreamSettings {
  return {
    enabled: false,
    url: "",
    title: {
      en: "Live now",
      fr: "En direct",
      ar: "بث مباشر",
    },
  };
}

/**
 * Live stream settings are stored inside the existing `SiteSettings.contactInfo` JSON column
 * (under the `liveStream` key) so that no database migration is needed to ship this feature.
 */
export function normalizeLiveStream(contactInfo: unknown): LiveStreamSettings {
  const defaults = defaultLiveStream();
  if (!contactInfo || typeof contactInfo !== "object" || Array.isArray(contactInfo)) return defaults;
  const raw = (contactInfo as Record<string, unknown>).liveStream;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return defaults;
  const obj = raw as Record<string, unknown>;
  const title = obj.title && typeof obj.title === "object" ? (obj.title as Record<string, unknown>) : {};
  const text = (key: "en" | "fr" | "ar") =>
    typeof title[key] === "string" && (title[key] as string).trim() ? (title[key] as string) : defaults.title[key];
  return {
    enabled: obj.enabled === true,
    url: typeof obj.url === "string" ? obj.url.trim() : "",
    title: { en: text("en"), fr: text("fr"), ar: text("ar") },
  };
}

export function liveStreamToJson(live: LiveStreamSettings) {
  return {
    enabled: live.enabled,
    url: live.url.trim(),
    title: { en: live.title.en, fr: live.title.fr, ar: live.title.ar },
  };
}

export type LiveEmbed =
  | { provider: "facebook"; embedUrl: string; watchUrl: string }
  | { provider: "youtube"; embedUrl: string; watchUrl: string }
  | { provider: "link"; embedUrl: null; watchUrl: string };

/** Turns a pasted Facebook / YouTube link into an embeddable player URL. */
export function resolveLiveEmbed(input: string): LiveEmbed | null {
  const value = input.trim();
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\.|^m\.|^web\./, "");

  if (host === "facebook.com" || host === "fb.watch" || host === "fb.com") {
    // Drop tracking params (rdid, etc.) but keep ?v= for /watch links.
    const v = url.searchParams.get("v");
    const clean = `https://www.facebook.com${url.pathname}${v ? `?v=${encodeURIComponent(v)}` : ""}`;
    const href = host === "fb.watch" ? value : clean;
    return {
      provider: "facebook",
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(href)}&show_text=false&width=1280`,
      watchUrl: href,
    };
  }

  if (host === "youtube.com" || host === "youtu.be") {
    let id = "";
    if (host === "youtu.be") id = url.pathname.slice(1);
    else if (url.searchParams.get("v")) id = url.searchParams.get("v")!;
    else {
      const m = url.pathname.match(/^\/(?:live|embed|shorts)\/([\w-]+)/);
      if (m) id = m[1];
    }
    if (id) {
      return {
        provider: "youtube",
        embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(id)}?autoplay=1&mute=1`,
        watchUrl: value,
      };
    }
  }

  return { provider: "link", embedUrl: null, watchUrl: value };
}
