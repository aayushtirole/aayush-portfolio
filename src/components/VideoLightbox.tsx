"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { resolveVideoSource } from "@/lib/videoSource";

interface VideoLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  youtubeId?: string;
  embedUrl?: string;
  originalUrl?: string;
  title?: string;
  poster?: string;
  aspectRatio?: "16:9" | "9:16";
  projectPlayback?: boolean;
}

export default function VideoLightbox({
  isOpen,
  onClose,
  youtubeId,
  embedUrl,
  originalUrl,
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
  const youtubeFrameRef = useRef<HTMLIFrameElement>(null);
  const source = resolveVideoSource(
    { youtubeId, embedUrl, originalUrl },
    typeof window !== "undefined" ? window.location.origin : undefined,
  );
  const driveVideoId = source?.type === "drive" ? source.id : undefined;
  const resolvedYouTubeId = source?.type === "youtube" ? source.id : undefined;
  const nativeSource =
    source?.type === "drive"
      ? source.streamSrc
      : source?.type === "native"
        ? source.src
        : undefined;
  const frameSource =
    source?.type === "youtube"
      ? source.src
      : source?.type === "drive" && showDrivePreview
        ? source.src
        : undefined;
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
    if (!isOpen || !isPlaying || !resolvedYouTubeId) return;

    const handlePlayerMessage = (event: MessageEvent) => {
      if (
        event.origin !== "https://www.youtube.com" ||
        event.source !== youtubeFrameRef.current?.contentWindow ||
        typeof event.data !== "string"
      ) {
        return;
      }

      let data: unknown;
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }

      if (!data || typeof data !== "object") return;
      const message = data as { event?: unknown; info?: unknown; data?: unknown };
      if (message.event !== "onError") return;

      const code =
        typeof message.info === "number"
          ? message.info
          : typeof message.data === "number"
            ? message.data
            : undefined;
      if ([2, 5, 100, 101, 150, 153].includes(code ?? -1)) {
        setHasPlaybackError(true);
      }
    };

    window.addEventListener("message", handlePlayerMessage);
    return () => window.removeEventListener("message", handlePlayerMessage);
  }, [isOpen, isPlaying, resolvedYouTubeId]);

  useEffect(() => {
    if (!nativeSource || !isOpen || !isPlaying || hasPlaybackError) return;
    if (isLoaded && !isBuffering) return;
    const timeout = window.setTimeout(() => {
      videoRef.current?.pause();
      setIsBuffering(false);
      if (driveVideoId && !showDrivePreview) {
        setIsLoaded(false);
        setShowDrivePreview(true);
      } else {
        setHasPlaybackError(true);
      }
    }, 45000);
    return () => window.clearTimeout(timeout);
  }, [
    nativeSource,
    isOpen,
    isPlaying,
    hasPlaybackError,
    isLoaded,
    isBuffering,
    driveVideoId,
    showDrivePreview,
  ]);

  const tryDrivePreview = () => {
    videoRef.current?.pause();
    setIsLoaded(false);
    setHasPlaybackError(false);
    setIsBuffering(false);
    setShowDrivePreview(true);
  };

  const handlePlayRejection = (error: DOMException) => {
    if (error.name !== "AbortError") {
      if (driveVideoId && !showDrivePreview) {
        tryDrivePreview();
      } else {
        setHasPlaybackError(true);
      }
    }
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
                    setIsBuffering(false);
                    if (driveVideoId && !showDrivePreview) {
                      tryDrivePreview();
                    } else {
                      setHasPlaybackError(true);
                    }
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
                    className="group/play absolute inset-0 z-10 flex items-center justify-center"
                  >
                    <Image
                      src={thumbnail}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 100vw, 80vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute inset-0 bg-transparent transition-colors duration-300 ease-out group-hover/play:bg-black/20 group-focus-visible/play:bg-black/20 [@media(hover:none)]:bg-black/20" />
                    <span className="relative z-10 flex h-20 w-20 scale-90 items-center justify-center rounded-full bg-white pl-1 font-bold text-black opacity-0 transition-[opacity,transform] duration-300 ease-out group-hover/play:scale-100 group-hover/play:opacity-100 group-focus-visible/play:scale-100 group-focus-visible/play:opacity-100 [@media(hover:none)]:scale-100 [@media(hover:none)]:opacity-100 motion-reduce:transition-none">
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
                    {driveVideoId && !showDrivePreview && (
                      <button
                        type="button"
                        className="text-sm underline"
                        onClick={tryDrivePreview}
                      >
                        Play Drive preview
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : isPlaying && (hasPlaybackError || !frameSource) ? (
              <div role="alert" className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-neutral-950 p-6 text-center text-white">
                <p className="text-sm">
                  {resolvedYouTubeId
                    ? "This video can’t be embedded here."
                    : "This video couldn&apos;t be loaded."}
                </p>
                {source?.type === "youtube" && (
                  <a
                    href={source.watchUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm underline"
                  >
                    Watch on YouTube
                  </a>
                )}
                {source?.type === "drive" && (
                  <a
                    href={source.viewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm underline"
                  >
                    Open in Google Drive
                  </a>
                )}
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
                <div className="group/player relative h-full w-full">
                  <iframe
                    key={frameSource}
                    src={frameSource}
                    ref={resolvedYouTubeId ? youtubeFrameRef : undefined}
                    title={title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    onError={() => setHasPlaybackError(true)}
                    onLoad={() => {
                      setIsLoaded(true);
                      if (resolvedYouTubeId) {
                        youtubeFrameRef.current?.contentWindow?.postMessage(
                          JSON.stringify({
                            event: "command",
                            func: "addEventListener",
                            args: ["onError"],
                          }),
                          "https://www.youtube.com",
                        );
                      }
                    }}
                    className="w-full h-full border-0"
                  />
                  {source?.type === "youtube" && (
                    <a
                      href={source.watchUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="pointer-events-none absolute right-3 top-3 z-20 rounded-full bg-black/75 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white opacity-0 transition-opacity duration-300 hover:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100 group-hover/player:pointer-events-auto group-hover/player:opacity-100 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100"
                    >
                      Watch on YouTube
                    </a>
                  )}
                  {source?.type === "drive" && showDrivePreview && (
                    <a
                      href={source.viewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="pointer-events-none absolute right-3 top-3 z-20 rounded-full bg-black/75 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white opacity-0 transition-opacity duration-300 hover:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100 group-hover/player:pointer-events-auto group-hover/player:opacity-100 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100"
                    >
                      Open in Google Drive
                    </a>
                  )}
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsLoaded(false);
                  setIsPlaying(true);
                }}
                aria-label={`Play ${title}`}
                className="group/play relative w-full h-full"
              >
                <Image
                  src={thumbnail}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 100vw, 80vw"
                  className="object-cover transition-transform duration-500 group-hover/play:scale-105"
                />
                <span className="absolute inset-0 bg-transparent transition-colors duration-300 ease-out group-hover/play:bg-black/20 group-focus-visible/play:bg-black/20 [@media(hover:none)]:bg-black/20" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-20 w-20 scale-90 items-center justify-center rounded-full bg-white pl-1 font-bold text-black opacity-0 transition-[opacity,transform] duration-300 ease-out group-hover/play:scale-100 group-hover/play:opacity-100 group-focus-visible/play:scale-100 group-focus-visible/play:opacity-100 [@media(hover:none)]:scale-100 [@media(hover:none)]:opacity-100 motion-reduce:transition-none">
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
