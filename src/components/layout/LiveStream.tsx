"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { pickLocalized } from "@/lib/db/mappers";
import { resolveLiveEmbed } from "@/lib/data/live-stream";
import { cn } from "@/lib/utils";

/** Returns the resolved live stream when the admin has switched it on, otherwise null. */
export function useActiveLiveStream() {
  const { siteSettings } = useI18n();
  const live = siteSettings.liveStream;
  if (!live?.enabled) return null;
  const embed = resolveLiveEmbed(live.url);
  if (!embed) return null;
  return { ...live, embed };
}

export function LiveDot({ className }: { className?: string }) {
  return (
    <span className={cn("relative flex h-2 w-2", className)} aria-hidden>
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
    </span>
  );
}

/** Small red "LIVE" pill that links to the player on the home page. */
export function LiveBadgeLink({ className, onClick }: { className?: string; onClick?: () => void }) {
  const { t } = useI18n();
  const live = useActiveLiveStream();
  if (!live) return null;
  return (
    <Link
      href="/#live"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-white shadow-md shadow-red-600/30 transition hover:bg-red-700",
        className,
      )}
    >
      <LiveDot />
      {t.live.badge}
    </Link>
  );
}

/** Full-width section with the embedded live player. Renders nothing when live is off. */
export function LiveStreamSection() {
  const { t, lang } = useI18n();
  const live = useActiveLiveStream();
  if (!live) return null;

  const title = pickLocalized(live.title, lang) || t.live.title;
  const { embed } = live;
  const buttonLabel = embed.provider === "facebook" ? t.live.watchOnFacebook : t.live.open;

  return (
    <section id="live" className="scroll-mt-24 bg-footer py-10 text-white md:py-14">
      <div className="container-px">
        <div className="mx-auto max-w-5xl">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">
                <LiveDot />
                {t.live.badge}
              </span>
              <h2 className="text-xl font-bold md:text-2xl">{title}</h2>
            </div>
            <a
              href={embed.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold transition hover:bg-white/20"
            >
              {buttonLabel}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {embed.embedUrl ? (
            <>
              <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black shadow-2xl ring-1 ring-white/10">
                <iframe
                  src={embed.embedUrl}
                  title={title}
                  className="absolute inset-0 h-full w-full border-0"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
              <p className="mt-3 text-center text-xs text-white/60">{t.live.fallback}</p>
            </>
          ) : (
            <div className="flex flex-col items-center gap-4 rounded-xl border border-white/10 bg-white/5 px-6 py-12 text-center">
              <p className="text-sm text-white/80">{t.live.subtitle}</p>
              <a
                href={embed.watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-red-600 px-6 py-3 text-sm font-bold uppercase tracking-wide shadow-lg transition hover:bg-red-700"
              >
                <LiveDot />
                {buttonLabel}
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
