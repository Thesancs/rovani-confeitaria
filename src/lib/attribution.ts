export type Attribution = {
  session_id: string;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  referrer?: string | null;
};

/** Origem legível: UTM > app (navegador interno do Instagram/Facebook) > referrer > direto. */
export function classifySource(a: Pick<Attribution, "utm_source" | "referrer">, userAgent = ""): string {
  const utm = a.utm_source?.trim().toLowerCase();
  if (utm) return utm.slice(0, 40);
  const ua = userAgent.toLowerCase();
  if (ua.includes("instagram")) return "instagram";
  if (ua.includes("fban") || ua.includes("fbav")) return "facebook";
  const ref = a.referrer ?? "";
  try {
    const host = ref ? new URL(ref).hostname.replace(/^www\./, "") : "";
    if (!host) return "direto";
    if (host.includes("instagram")) return "instagram";
    if (host.includes("facebook") || host === "l.facebook.com") return "facebook";
    if (host.includes("google")) return "google";
    if (host.includes("whatsapp") || host === "wa.me") return "whatsapp";
    if (host.includes("beacons")) return "link na bio";
    return host.slice(0, 40);
  } catch {
    return "direto";
  }
}
