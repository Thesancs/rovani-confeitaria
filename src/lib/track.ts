"use client";
import type { EventType } from "./types";

const SESSION_KEY = "rv_sid";
const ATTR_KEY = "rv_attr";

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

export function sessionId(): string {
  return safe(() => {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  }, "anon-" + Math.random().toString(36).slice(2, 12));
}

type Attr = { referrer: string | null; utm_source: string | null; utm_medium: string | null; utm_campaign: string | null };

/** Guarda a origem da primeira página da sessão, para o pedido herdar a mesma atribuição. */
export function attribution(): Attr {
  return safe(() => {
    const saved = sessionStorage.getItem(ATTR_KEY);
    if (saved) return JSON.parse(saved) as Attr;
    const q = new URLSearchParams(location.search);
    const a: Attr = {
      referrer: document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : null,
      utm_source: q.get("utm_source"),
      utm_medium: q.get("utm_medium"),
      utm_campaign: q.get("utm_campaign"),
    };
    sessionStorage.setItem(ATTR_KEY, JSON.stringify(a));
    return a;
  }, { referrer: null, utm_source: null, utm_medium: null, utm_campaign: null });
}

const isUuid = (v?: string | null) => !!v && /^[0-9a-f-]{36}$/i.test(v);

export function track(type: Exclude<EventType, "order_created">, productId?: string) {
  const body = JSON.stringify({
    type,
    session_id: sessionId(),
    product_id: isUuid(productId) ? productId : null,
    path: location.pathname,
    ...attribution(),
  });
  if (navigator.sendBeacon) {
    navigator.sendBeacon("/api/track", new Blob([body], { type: "text/plain" }));
  } else {
    fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
  }
}
