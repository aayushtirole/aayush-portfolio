"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

interface VideoLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  youtubeId?: string;
  embedUrl?: string;
  title?: string;
  poster?: string;
  aspectRatio?: "16:9" | "9:16";
  projectPlayback?: boolean;
}

function getYouTubeVideoId(source?: string) {
  if (!source) return undefined;
  if (/^[\w-]{11}$/.test(source)) return source;

  let url: URL;
  try {
    url = new URL(source, "https://youtube.com");
  } catch {
    return undefined;
  }

  const host = url.hostname.replace(/^www\./, "");
  let id: string | null = null;
  if (host === "youtu.be") {
    id = url.pathname.split("/").filter(Boolean)[0] ?? null;
  } else if (
    host === "youtube.com" ||
    host === "m.youtube.com" ||
    host === "youtube-nocookie.com"
  ) {
    id =
      url.searchParams.get("v") ??
      url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1] ??
      null;
  }

  return id && /^[\w-]{11}$/.test(id) ? id : undefined;
}

function getYouTubeEmbedUrl(id: string, origin: string) {
  const params = new URLSearchParams({
    autoplay: "1",
    controls: "1",
    playsinline: "1",
    rel: "0",
    enablejsapi: "1",
    origin,
  });

  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

export default function VideoLightbox({
  isOpen,
  onClose,
  youtubeId,
  embedUrl,
  title = "Video Preview",
  poster,
  aspectRatio = "16:9",
  projectPlayback = false,
}: VideoLightboxProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasPlaybackError, setHasPlaybackError] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [showDrivePreview, setShowDrivePreview] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const driveVideoId = embedUrl?.match(
    /drive\.google\.com\/file\/d\/([^/]+)\/preview/,
  )?.[1];
  const resolvedYouTubeId =
    getYouTubeVideoId(youtubeId) ?? getYouTubeVideoId(embedUrl);
  const localMp4 = projectPlayback && /^\/(?!\/)[^?#]+\.mp4(?:[?#]|$)/i.test(embedUrl ?? "");
  const nativeSource = driveVideoId ? `/api/videos/${driveVideoId}` : localMp4 && embedUrl;
  const youtubeEmbedUrl =
    resolvedYouTubeId && typeof window !== "undefined"
      ? getYouTubeEmbedUrl(resolvedYouTubeId, window.location.origin)
      : undefined;
  const frameSource = showDrivePreview ? embedUrl : youtubeEmbedUrl;
  const thumbnail =
    poster ||
    (resolvedYouTubeId
      ? `https://img.youtube.com/vi/${resolvedYouTubeId}/maxresdefault.jpg`
      : "/reel-hero-poster.jpg");

  const closePlayer = useCallback(() => {
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.currentTime = 0;
    }
    setIsPlaying(false);
    setIsLoaded(false);
    setHasPlaybackError(false);
    setIsBuffering(false);
    setShowDrivePreview(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePlayer();
    };

    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "auto";
    };
  }, [isOpen, closePlayer]);

  useEffect(() => {
    if (!isOpen || !isPlaying || !projectPlayback) return;
    document.querySelectorAll<HTMLVideoElement>("video[data-project-player]").forEach((video) => {
      if (video !== videoRef.current) video.pause();
    });
  }, [isOpen, isPlaying, projectPlayback]);

  useEffect(() => {
    if (!nativeSource || !isOpen || !isPlaying || hasPlaybackError) return;
    if (isLoaded && !isBuffering) return;
    const timeout = window.setTimeout(() => {
      videoRef.current?.pause();
      setHasPlaybackError(true);
      setIsBuffering(false);
    }, 45000);
    return () => window.clearTimeout(timeout);
  }, [nativeSource, isOpen, isPlaying, hasPlaybackError, isLoaded, isBuffering]);

  const handlePlayRejection = (error: DOMException) => {
    if (error.name !== "AbortError") setHasPlaybackError(true);
    setIsBuffering(false);
  };

  const startVideo = () => {
    setIsLoaded(false);
    setHasPlaybackError(false);
    setIsBuffering(true);
    setIsPlaying(true);

    const video = videoRef.current;
    if (!video) return;
    document.querySelectorAll<HTMLVideoElement>("video[data-project-player]").forEach((otherVideo) => {
      if (otherVideo !== video) otherVideo.pause();
    });
    video.muted = false;
    video.volume = 1;
    video.controls = true;
    void video.play().catch(handlePlayRejection);
  };

  const retryVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    setIsLoaded(false);
    setHasPlaybackError(false);
    setIsBuffering(true);
    video.muted = false;
    video.volume = 1;
    video.load();
    video.addEventListener(
      "loadedmetadata",
      () => {
        void video.play().catch(handlePlayRejection);
      },
      { once: true },
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[999999] flex items-center justify-center p-4 md:p-8 bg-black/95"
          onClick={closePlayer}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <div className="absolute top-6 left-6 right-6 flex items-center justify-between text-white z-20 pointer-events-none">
            <span className="font-bold text-sm tracking-wider uppercase opacity-80 truncate max-w-[70vw]">
              {title}
            </span>
            <button
              onClick={closePlayer}
              className="pointer-events-auto px-5 py-2.5 rounded-full border border-white/30 bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors"
            >
              Close ✕
            </button>
          </div>

          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 28 }}
            className={`relative w-full overflow-hidden rounded-xl bg-black shadow-2xl border border-white/10 ${
              aspectRatio === "9:16"
                ? "max-w-[390px] max-h-[82vh] aspect-[9/16]"
                : "max-w-5xl aspect-video"
            }`}
            onClick={(event) => event.stopPropagation()}
          >
            {nativeSource && !showDrivePreview && !resolvedYouTubeId ? (
              <div className="relative h-full w-full">
                <video
                  ref={videoRef}
                  data-project-player={projectPlayback ? "" : undefined}
                  src={nativeSource}
                  poster={thumbnail}
                  controls={isPlaying}
                  playsInline
                  preload={isPlaying ? "metadata" : "none"}
                  onLoadedData={() => {
                    setIsLoaded(true);
                    setIsBuffering(false);
                  }}
                  onWaiting={() => setIsBuffering(true)}
                  onCanPlay={projectPlayback ? () => setIsBuffering(false) : undefined}
                  onPlaying={() => setIsBuffering(false)}
                  onError={() => {
                    setHasPlaybackError(true);
                    setIsBuffering(false);
                  }}
                  className={`h-full w-full object-contain ${
                    isPlaying ? "" : "pointer-events-none opacity-0"
                  }`}
                />

                {!isPlaying && (
                  <button
                    type="button"
                    onClick={startVideo}
                    aria-label={`Play ${title}`}
                    className="absolute inset-0 z-10 flex items-center justify-center group"
                  >
                    <Image
                      src={thumbnail}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 100vw, 80vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute inset-0 bg-black/40 group-hover:bg-black/25 transition-colors" />
                    <span className="relative z-10 w-20 h-20 rounded-full bg-white text-black flex items-center justify-center font-bold pl-1 group-hover:scale-110 transition-transform">
                      ▶
                    </span>
                  </button>
                )}

                {isPlaying && !hasPlaybackError && (!isLoaded || isBuffering) && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/45 text-white text-xs font-bold uppercase tracking-widest pointer-events-none">
                    {isLoaded ? "Buffering…" : "Loading video…"}
                  </div>
                )}

                {isPlaying && hasPlaybackError && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-neutral-950 p-6 text-center text-white">
                    <p className="text-sm">This video couldn&apos;t be loaded.</p>
                    <button
                      type="button"
                      onClick={retryVideo}
                      className="rounded-full bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-black"
                    >
                      Try again
                    </button>
                    {projectPlayback && driveVideoId && (
                      <button
                        type="button"
                        className="text-sm underline"
                        onClick={() => {
                          setIsLoaded(false);
                          setIsBuffering(false);
                          setHasPlaybackError(false);
                          setShowDrivePreview(true);
                        }}
                      >
                        Play Drive preview
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : isPlaying && projectPlayback && (hasPlaybackError || !frameSource) ? (
              <div role="alert" className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-neutral-950 p-6 text-center text-white">
                <p className="text-sm">This video couldn&apos;t be loaded.</p>
                <button
                  type="button"
                  className="rounded-full bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-black"
                  onClick={() => {
                    setIsPlaying(false);
                    setHasPlaybackError(false);
                    setShowDrivePreview(false);
                  }}
                >
                  Try again
                </button>
              </div>
            ) : isPlaying ? (
              <>
                {!isLoaded && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-neutral-950 text-white text-xs font-bold uppercase tracking-widest">
                    Loading video…
                  </div>
                )}
                <iframe
                  key={frameSource || embedUrl}
                  src={frameSource || embedUrl}
                  title={title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  onError={projectPlayback ? () => setHasPlaybackError(true) : undefined}
                  onLoad={() => setIsLoaded(true)}
                  className="w-full h-full border-0"
                />
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsLoaded(false);
                  setIsPlaying(true);
                }}
                aria-label={`Play ${title}`}
                className="relative w-full h-full group"
              >
                <Image
                  src={thumbnail}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 100vw, 80vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute inset-0 bg-black/40 group-hover:bg-black/25 transition-colors" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="w-20 h-20 rounded-full bg-white text-black flex items-center justify-center font-bold pl-1 group-hover:scale-110 transition-transform">
                    ▶
                  </span>
                </span>
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
