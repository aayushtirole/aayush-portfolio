import { projects } from "@/data/projects";

const SHOWREEL_ID = "1fQG2HPpWJxtFT77hhQifJ7JM9J88QmCb";
const DRIVE_ID_PATTERN = /^[\w-]+$/;
const allowedIds = new Set([
  SHOWREEL_ID,
  ...projects.flatMap((project) => {
    const match = project.embedUrl?.match(
      /drive\.google\.com\/file\/d\/([^/]+)\/preview/,
    );
    return match ? [match[1]] : [];
  }),
]);

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!DRIVE_ID_PATTERN.test(id) || !allowedIds.has(id)) {
    return new Response("Video not found.", { status: 404 });
  }

  const upstreamUrl = new URL(
    "https://drive.usercontent.google.com/download",
  );
  upstreamUrl.searchParams.set("id", id);
  upstreamUrl.searchParams.set("export", "download");
  upstreamUrl.searchParams.set("confirm", "t");

  const range = request.headers.get("range");
  let upstream: Response | undefined;
  let lastError: unknown;

  for (const candidate of [upstreamUrl.toString(), `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}&confirm=t`]) {
    try {
      const response = await fetch(candidate, {
        headers: range ? { range } : undefined,
        cache: "no-store",
        redirect: "follow",
        signal: request.signal,
      });
      const candidateType = response.headers.get("content-type") ?? "";
      if (response.ok || response.status === 206 || response.status === 416) {
        if (response.status === 416 || candidateType.startsWith("video/")) {
          upstream = response;
          break;
        }
      }
      await response.body?.cancel();
      lastError = new Error(`Google Drive returned ${response.status} ${candidateType}`);
    } catch (error) {
      lastError = error;
    }
  }

  if (!upstream) {
    if (lastError instanceof Error) {
      console.error("Google Drive video proxy failure:", id, lastError.message);
    }
    return new Response("The video source is unavailable.", { status: 502 });
  }
  const contentType = upstream.headers.get("content-type") ?? "";

  if (upstream.status === 416) {
    const contentRange = upstream.headers.get("content-range");
    await upstream.body?.cancel();
    return new Response(null, {
      status: 416,
      headers: contentRange ? { "Content-Range": contentRange } : undefined,
    });
  }

  if (
    (!upstream.ok && upstream.status !== 206) ||
    !contentType.startsWith("video/")
  ) {
    return new Response("The video source is unavailable.", { status: 502 });
  }

  const headers = new Headers({
    "Accept-Ranges": upstream.headers.get("accept-ranges") ?? "bytes",
    "Cache-Control": "private, no-store",
    "Content-Disposition": "inline",
    "Content-Type": contentType,
    "X-Content-Type-Options": "nosniff",
  });
  const contentLength = upstream.headers.get("content-length");
  const contentRange = upstream.headers.get("content-range");
  if (contentLength) headers.set("Content-Length", contentLength);
  if (contentRange) headers.set("Content-Range", contentRange);

  return new Response(upstream.body, {
    status: upstream.status,
    headers,
  });
}
