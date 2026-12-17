export interface VideoSourceInput {
  youtubeId?: string;
  embedUrl?: string;
  originalUrl?: string;
}

export type VideoSource =
  | {
      type: "youtube";
      id: string;
      src: string;
      watchUrl: string;
    }
  | {
      type: "drive";
      id: string;
      src: string;
      streamSrc: string;
      viewUrl: string;
    }
  | {
      type: "native";
      src: string;
    };

const YOUTUBE_ID_PATTERN = /^[\w-]{11}$/;
const VIDEO_FILE_PATTERN = /\.(?:mp4|webm|ogg)(?:[?#].*)?$/i;

function getYouTubeId(value: string) {
  if (YOUTUBE_ID_PATTERN.test(value)) return value;

  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id && YOUTUBE_ID_PATTERN.test(id) ? id : undefined;
    }

    if (
      host === "youtube.com" ||
      host.endsWith(".youtube.com") ||
      host === "youtube-nocookie.com" ||
      host.endsWith(".youtube-nocookie.com")
    ) {
      const id =
        url.searchParams.get("v") ??
        url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1];
      return id && YOUTUBE_ID_PATTERN.test(id) ? id : undefined;
    }
  } catch {
    return undefined;
  }

  return undefined;
}

export function resolveVideoSource(
  input: VideoSourceInput,
  origin?: string,
): VideoSource | null {
  const urls = [input.embedUrl, input.originalUrl].filter(
    (value): value is string => Boolean(value),
  );
  const youtubeId =
    (input.youtubeId && YOUTUBE_ID_PATTERN.test(input.youtubeId)
      ? input.youtubeId
      : undefined) ?? urls.map(getYouTubeId).find(Boolean);

  if (youtubeId) {
    const params = new URLSearchParams({
      autoplay: "1",
      controls: "1",
      playsinline: "1",
      rel: "0",
      enablejsapi: "1",
    });
    if (origin) params.set("origin", origin);

    return {
      type: "youtube",
      id: youtubeId,
      src: `https://www.youtube.com/embed/${youtubeId}?${params.toString()}`,
      watchUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
    };
  }

  for (const value of urls) {
    try {
      const url = new URL(value);
      if (url.hostname !== "drive.google.com") continue;

      const id =
        url.pathname.match(/\/file\/d\/([\w-]+)/)?.[1] ??
        url.searchParams.get("id") ??
        undefined;
      if (!id || !/^[\w-]+$/.test(id)) continue;

      return {
        type: "drive",
        id,
        src: `https://drive.google.com/file/d/${id}/preview`,
        streamSrc: `/api/videos/${encodeURIComponent(id)}`,
        viewUrl: `https://drive.google.com/file/d/${id}/view`,
      };
    } catch {
      continue;
    }
  }

  for (const value of urls) {
    if (VIDEO_FILE_PATTERN.test(value) && /^https:\/\//i.test(value)) {
      return { type: "native", src: value };
    }
    if (VIDEO_FILE_PATTERN.test(value) && /^\/(?!\/)/.test(value)) {
      return { type: "native", src: value };
    }
  }

  return null;
}
