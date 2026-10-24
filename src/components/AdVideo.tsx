import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useT } from "@/lib/i18n";

/**
 * The short Jukora ad (files in public/ads), shown on the parent homepage and For Tutors.
 * 16:9 on wide screens, 4:5 on phones; only the one for this screen is ever downloaded, and only
 * once the video is close to the screen. It plays muted while in view (not if the visitor prefers
 * reduced motion), with its own play/pause and sound buttons. Voiceover captions are a WebVTT track.
 */
export function AdVideo({ name }: { name: "parents" | "tutors" }) {
  const { t, lang } = useT();
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const inView = useRef(false);
  const userPaused = useRef(false);
  const [shape, setShape] = useState<"169" | "45" | null>(null); // null until we know the screen (server render)
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  // Wide or tall version, following the screen width.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const pick = () => setShape(mq.matches ? "169" : "45");
    pick();
    mq.addEventListener("change", pick);
    return () => mq.removeEventListener("change", pick);
  }, []);

  const tryAutoplay = () => {
    const v = video.current;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (v && inView.current && !reduce && !userPaused.current && v.paused)
      void v.play().catch(() => {});
  };

  useEffect(() => {
    const el = wrap.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setNear(true);
          inView.current = e.intersectionRatio >= 0.5;
          if (inView.current) tryAutoplay();
          else if (e.intersectionRatio < 0.2 && video.current && !video.current.paused)
            video.current.pause();
        }
      },
      { rootMargin: "200px 0px", threshold: [0, 0.2, 0.5] },
    );
    io.observe(el);
    return () => io.disconnect();
    // tryAutoplay only reads refs
  }, []);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      void v.play().catch(() => {});
    } else {
      userPaused.current = true;
      v.pause();
    }
  };
  const toggleSound = () => {
    const v = video.current;
    const next = !muted;
    setMuted(next);
    if (v) {
      v.muted = next;
      if (!next && v.paused) {
        userPaused.current = false;
        void v.play().catch(() => {});
      }
    }
  };

  const ready = near && shape !== null;
  const base = `/ads/jukora-${name}`;

  return (
    <div>
      <div
        ref={wrap}
        className="relative aspect-[4/5] overflow-hidden rounded-2xl border-2 border-ink bg-card shadow-sticker-lg md:aspect-video"
      >
        {ready && (
          <video
            key={shape}
            ref={(v) => {
              video.current = v;
              if (v) tryAutoplay();
            }}
            className="block h-full w-full object-cover"
            src={`${base}-${shape}.mp4`}
            poster={`${base}-${shape}.jpg`}
            muted={muted}
            playsInline
            loop
            preload="none"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            aria-label={name === "parents" ? t.videoParentsAlt : t.videoTutorsAlt}
          >
            <track kind="captions" src={`${base}.vtt`} srcLang="en" label="English" />
          </video>
        )}
        <div className="absolute bottom-3 right-3 flex gap-2">
          <button
            type="button"
            onClick={toggle}
            disabled={!ready}
            aria-label={playing ? t.videoPause : t.videoPlay}
            className="press grid size-11 place-items-center rounded-full border-2 border-ink bg-card text-foreground shadow-sticker"
          >
            {playing ? (
              <Pause className="size-5" aria-hidden />
            ) : (
              <Play className="size-5" aria-hidden />
            )}
          </button>
          <button
            type="button"
            onClick={toggleSound}
            aria-label={muted ? t.videoSoundOn : t.videoSoundOff}
            aria-pressed={!muted}
            className="press grid size-11 place-items-center rounded-full border-2 border-ink bg-accent text-accent-foreground shadow-sticker"
          >
            {muted ? (
              <VolumeX className="size-5" aria-hidden />
            ) : (
              <Volume2 className="size-5" aria-hidden />
            )}
          </button>
        </div>
      </div>
      {lang !== "en" && <p className="mt-2 text-sm text-muted-foreground">{t.videoInEnglish}</p>}
    </div>
  );
}
