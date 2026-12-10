import { getFileBucket } from "@/lib/storage";

export const runtime = "nodejs";

/** Serves admin uploads stored in R2. Static files in public/uploads win on Node. */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[\w.-]+$/.test(name)) return new Response("Not found", { status: 404 });
  const bucket = await getFileBucket();
  if (!bucket) return new Response("Not found", { status: 404 });
  const object = await bucket.get(name);
  if (!object) return new Response("Not found", { status: 404 });
  return new Response(object.body, {
    headers: {
      "content-type": object.httpMetadata?.contentType || "application/octet-stream",
      "cache-control": "public, max-age=31536000, immutable",
    },
  });
}
