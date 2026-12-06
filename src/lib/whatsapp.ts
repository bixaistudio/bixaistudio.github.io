import { site } from "../i18n";

/** wa.me link to the studio's WhatsApp, optionally with a pre-filled message (fully URL-encoded). */
export function whatsappHref(text = ""): string {
  const base = `https://wa.me/${site.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
