import { projects } from "@/data/projects";

const SHOWREEL_ID = "1fQG2HPpWJxtFT77hhQifJ7JM9J88QmCb";
const DRIVE_ID_PATTERN = /^[\w-]+$/;
const VIDEO_CONTENT_TYPES = ["video/", "application/octet-stream"];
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

function hasVideoSignature(bytes: Uint8Array) {
  const text = (start: number, length: number) =>
    String.fromCharCode(...bytes.slice(start, start + length));

  if (
    bytes.length >= 8 &&
    ["ftyp", "styp", "moov", "free", "wide", "mdat"].includes(text(4, 4))
  ) {
    return true;
  }
  if (bytes.length >= 4 && bytes[0] === 0x1a && bytes[1] === 0x45 &&
    bytes[2] === 0xdf && bytes[3] === 0xa3) {
    return true;
  }
  if (bytes.length >= 4 && text(0, 4) === "OggS") return true;
  return bytes.length >= 12 && text(0, 4) === "RIFF" && text(8, 4) === "AVI ";
}

async function peekVideoBody(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;

  try {
    while (length < 12) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.byteLength > 0) {
        chunks.push(value);
        length += value.byteLength;
      }
    }
  } catch (error) {
    await reader.cancel(error).catch(() => {});
    throw error;
  }

  const prefixLength = Math.min(length, 12);
  const prefix = new Uint8Array(prefixLength);
  let offset = 0;
  for (const chunk of chunks) {
    if (offset >= prefixLength) break;
    const slice = chunk.subarray(0, prefixLength - offset);
    prefix.set(slice, offset);
    offset += slice.byteLength;
  }

  let index = 0;
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (index < chunks.length) {
        controller.enqueue(chunks[index++]);
        return;
      }
      const { done, value } = await reader.read();
      if (done) {
        controller.close();
        return;
      }
      controller.enqueue(value);
    },
    cancel(reason) {
      return reader.cancel(reason);
    },
  });

  return { prefix, stream };
}

function isVideoFilename(contentDisposition: string | null) {
  return Boolean(contentDisposition?.match(/filename[^;]*\.(?:mp4|webm|ogg|mov)/i));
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
  const upstreamHeaders = new Headers({ "Accept-Encoding": "identity" });
  if (range) upstreamHeaders.set("Range", range);
  let upstream: Response | undefined;
  let lastError: unknown;

  for (const candidate of [
    upstreamUrl.toString(),
    `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}&confirm=t`,
  ]) {
    const controller = new AbortController();
    const abortOnRequest = () => controller.abort(request.signal.reason);
    let timedOut = false;
    if (request.signal.aborted) {
      abortOnRequest();
    } else {
      request.signal.addEventListener("abort", abortOnRequest, { once: true });
    }
    const timeout = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 15_000);

    try {
      const response = await fetch(candidate, {
        headers: upstreamHeaders,
        cache: "no-store",
        redirect: "follow",
        signal: controller.signal,
      });
      const candidateType = (response.headers.get("content-type") ?? "").toLowerCase();
      if (response.status === 416) {
        clearTimeout(timeout);
        upstream = response;
        break;
      }

      const supportedType = VIDEO_CONTENT_TYPES.some((type) =>
        candidateType.startsWith(type),
      );
      if (
        (response.status !== 200 && response.status !== 206) ||
        !supportedType ||
        !response.body
      ) {
        clearTimeout(timeout);
        await response.body?.cancel();
        lastError = new Error(
          `Google Drive returned ${response.status} ${candidateType}`,
        );
        continue;
      }

      const contentRange = response.headers.get("content-range");
      const start = range?.match(/^bytes=(\d+)-/i)?.[1] ??
        contentRange?.match(/^bytes (\d+)-/i)?.[1];
      const startsAtZero = start === undefined || start === "0";
      const { prefix, stream } = await peekVideoBody(response.body);
      clearTimeout(timeout);
      const signatureValid = hasVideoSignature(prefix);
      const hasEnoughBytesToCheck = prefix.length >= 8;
      const isOctetStream = candidateType.startsWith("application/octet-stream");
      const validMedia =
        startsAtZero
          ? signatureValid ||
            (!isOctetStream && !hasEnoughBytesToCheck)
          : !isOctetStream || isVideoFilename(response.headers.get("content-disposition"));

      if (!validMedia) {
        await stream.cancel();
        lastError = new Error(
          `Google Drive returned non-video content (${candidateType})`,
        );
        continue;
      }

      upstream = new Response(stream, {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      });
      break;
    } catch (error) {
      clearTimeout(timeout);
      lastError = timedOut ? new Error("Google Drive video request timed out") : error;
    } finally {
      request.signal.removeEventListener("abort", abortOnRequest);
    }
  }

  if (!upstream) {
    if (lastError instanceof Error) {
      console.error("Google Drive video proxy failure:", id, lastError.message);
    }
    return new Response("The video source is unavailable.", { status: 502 });
  }
  const contentType = (upstream.headers.get("content-type") ?? "").toLowerCase();

  if (upstream.status === 416) {
    const contentRange = upstream.headers.get("content-range");
    await upstream.body?.cancel();
    return new Response(null, {
      status: 416,
      headers: contentRange ? { "Content-Range": contentRange } : undefined,
    });
  }

  if (
    (upstream.status !== 200 && upstream.status !== 206) ||
    !VIDEO_CONTENT_TYPES.some((type) => contentType.startsWith(type)) ||
    !upstream.body
  ) {
    return new Response("The video source is unavailable.", { status: 502 });
  }

  const headers = new Headers({
    "Cache-Control": "private, no-store",
    "Content-Disposition": "inline",
    "X-Content-Type-Options": "nosniff",
  });
  for (const name of [
    "content-type",
    "content-length",
    "content-range",
    "accept-ranges",
    "last-modified",
    "etag",
  ]) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers,
  });
}
