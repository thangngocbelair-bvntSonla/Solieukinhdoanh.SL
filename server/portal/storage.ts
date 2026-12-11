export async function uploadPrivateObject(path: string, bytes: Buffer, contentType: string): Promise<void> {
  const apiBase = process.env.MANUS_API_URL;
  const apiKey = process.env.MANUS_API_KEY;
  if (!apiBase || !apiKey) throw new Error("Private storage is not configured.");
  if (!path.startsWith("private/") || /[^\x20-\x7E]/.test(path)) {
    throw new Error("Invalid private storage object key.");
  }

  const presignUrl = new URL(`${apiBase.replace(/\/+$/, "")}/v1/storage/presign/put`);
  presignUrl.searchParams.set("path", path);
  const presignResponse = await fetch(presignUrl, {
    headers: { Authorization: `Bearer ${apiKey}` },
    signal: AbortSignal.timeout(20_000),
  });
  const presignBody = await presignResponse.json() as { url?: string; error?: string };
  if (!presignResponse.ok || !presignBody.url) {
    throw new Error("Storage could not authorize the private upload.");
  }

  const uploadResponse = await fetch(presignBody.url, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: new Uint8Array(bytes),
    signal: AbortSignal.timeout(90_000),
  });
  if (!uploadResponse.ok) throw new Error("Private storage upload failed.");
}
