export class AurexApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "AurexApiError";
  }
}

export async function aurexApi<T = unknown>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api/aurex${path}`, {
    ...options,
    credentials: "same-origin",
    cache: "no-store",
    headers: options.body instanceof FormData
      ? options.headers
      : { "Content-Type": "application/json", ...options.headers },
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({})) as { error?: string };
    throw new AurexApiError(data.error || "The AUREX service is unavailable. Please try again.", response.status);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function submitAurexEnquiry(form: FormData) {
  return aurexApi<{ reference: string }>("/enquiries", { method: "POST", body: form });
}
