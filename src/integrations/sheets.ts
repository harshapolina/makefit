export type AuthEventName = "signup" | "signin" | "logout";

function getSheetsWebhookUrl(): string | null {
  // Prefer Vite env, then localStorage fallback
  const fromEnv = (import.meta as any)?.env?.VITE_SHEETS_WEBHOOK_URL as string | undefined;
  if (fromEnv && typeof fromEnv === "string" && fromEnv.startsWith("http")) return fromEnv;
  try {
    const fromLocal = localStorage.getItem("sheets_webhook_url");
    if (fromLocal && fromLocal.startsWith("http")) return fromLocal;
  } catch {}
  return null;
}

export async function logAuthEventToSheets(params: {
  event: AuthEventName;
  email: string;
  userId?: string | null;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  const url = getSheetsWebhookUrl();
  if (!url) return; // silently no-op if not configured
  const payload = {
    timestamp: new Date().toISOString(),
    event: params.event,
    email: params.email,
    user_id: params.userId ?? null,
    metadata: params.metadata ?? {},
  };
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      mode: "cors",
    });
  } catch {
    // ignore network errors
  }
}



