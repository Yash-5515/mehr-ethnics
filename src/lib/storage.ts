type R2Object = { body: ReadableStream; httpMetadata?: { contentType?: string } };
type MinimalR2 = {
  get(key: string): Promise<R2Object | null>;
  put(key: string, value: ArrayBuffer | Uint8Array, opts?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
};

export type FileBucket = MinimalR2;

/** R2 bucket binding, when the app runs on Cloudflare Workers. */
export async function getFileBucket(): Promise<FileBucket | null> {
  try {
    const mod = await import("@opennextjs/cloudflare");
    const ctx = await mod.getCloudflareContext({ async: true });
    return (ctx?.env as { FILES?: FileBucket } | undefined)?.FILES ?? null;
  } catch {
    return null;
  }
}
