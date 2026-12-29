// Icons from Lucide (https://lucide.dev), ISC License. See THIRD_PARTY_NOTICES.md.
import bot from "lucide-static/icons/bot.svg?raw";
import network from "lucide-static/icons/network.svg?raw";
import brain from "lucide-static/icons/brain.svg?raw";
import database from "lucide-static/icons/database.svg?raw";
import phone from "lucide-static/icons/phone.svg?raw";
import graduationCap from "lucide-static/icons/graduation-cap.svg?raw";
import shieldCheck from "lucide-static/icons/shield-check.svg?raw";
import chart from "lucide-static/icons/chart-column.svg?raw";
import workflow from "lucide-static/icons/workflow.svg?raw";
import mail from "lucide-static/icons/mail.svg?raw";
import link from "lucide-static/icons/link.svg?raw";
import listChecks from "lucide-static/icons/list-checks.svg?raw";
import eyeOff from "lucide-static/icons/eye-off.svg?raw";
import users from "lucide-static/icons/users.svg?raw";
import coins from "lucide-static/icons/coins.svg?raw";
import cloud from "lucide-static/icons/cloud.svg?raw";
import clipboardCheck from "lucide-static/icons/clipboard-check.svg?raw";
import scanSearch from "lucide-static/icons/scan-search.svg?raw";
import gauge from "lucide-static/icons/gauge.svg?raw";
import compass from "lucide-static/icons/compass.svg?raw";
import layers from "lucide-static/icons/layers.svg?raw";
import tag from "lucide-static/icons/tag.svg?raw";
import banknote from "lucide-static/icons/banknote.svg?raw";
import bug from "lucide-static/icons/bug.svg?raw";
import shieldAlert from "lucide-static/icons/shield-alert.svg?raw";
import bookSearch from "lucide-static/icons/book-search.svg?raw";
import audioLines from "lucide-static/icons/audio-lines.svg?raw";

const sources = {
  bot,
  network,
  brain,
  database,
  phone,
  "graduation-cap": graduationCap,
  "shield-check": shieldCheck,
  chart,
  workflow,
  mail,
  link,
  "list-checks": listChecks,
  "eye-off": eyeOff,
  users,
  coins,
  cloud,
  "clipboard-check": clipboardCheck,
  "scan-search": scanSearch,
  gauge,
  compass,
  layers,
  tag,
  banknote,
  bug,
  "shield-alert": shieldAlert,
  "book-search": bookSearch,
  "audio-lines": audioLines,
} as const;

export type IconName = keyof typeof sources;
export const iconNames = Object.keys(sources) as IconName[];

/** Extract the shape elements between the <svg> wrapper of a lucide file. */
function inner(src: string): string {
  const m = src.match(/<svg[^>]*>([\s\S]*?)<\/svg>/);
  return m ? m[1].trim() : "";
}

/** Inline SVG markup for an icon; decorative (aria-hidden) and colored via currentColor. */
export function iconSvg(name: IconName, size = 24): string {
  const src = (sources as Record<string, string>)[name];
  if (!src) throw new Error(`Unknown icon: ${String(name)}`);
  const body = inner(src);
  if (!body) throw new Error(`Icon has no content: ${name}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}
