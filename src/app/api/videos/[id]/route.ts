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
  const upstream = await fetch(upstreamUrl, {
    headers: range ? { range } : undefined,
    cache: "no-store",
    redirect: "follow",
    signal: request.signal,
  });
  const contentType = upstream.headers.get("content-type") ?? "";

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
