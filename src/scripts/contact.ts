import { CALC_SUMMARY_KEY } from "../lib/calcSummary";

export interface ContactData {
  name: string;
  company: string;
  email: string;
  message: string;
  website: string;
}
export interface ContactOptions {
  endpoint?: string;
  fetchFn?: typeof fetch;
  email: string;
  /** Request timeout in ms (default 12000). */
  timeoutMs?: number;
  /** Pre-filled mailto subject (dictionary copy supplied by the page). */
  subject?: string;
  /** Field labels used in the mailto body (dictionary copy supplied by the page). */
  labels?: Partial<Record<"name" | "company" | "email" | "message", string>>;
}
export type ContactResult = { ok: true } | { ok: false; mailto: string };

export function buildMailto(data: ContactData, opts: ContactOptions): string {
  const l = opts.labels ?? {};
  const body = (["name", "company", "email", "message"] as const)
    .map((k) => `${l[k] ?? k}: ${data[k]}`)
    .join("\n");
  return `mailto:${opts.email}?subject=${encodeURIComponent(opts.subject ?? "")}&body=${encodeURIComponent(body)}`;
}

export async function submitContact(data: ContactData, opts: ContactOptions): Promise<ContactResult> {
  // Honeypot: pretend success so bots learn nothing, but never send.
  if (data.website) return { ok: true };
  const fallback: ContactResult = { ok: false, mailto: buildMailto(data, opts) };
  if (!opts.endpoint) return fallback;
  const { website: _hp, ...fields } = data;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 12000);
  try {
    const res = await (opts.fetchFn ?? fetch)(opts.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(fields),
      signal: ctrl.signal,
    });
    return res.ok ? { ok: true } : fallback;
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}

const FIELDS = ["name", "company", "email", "message"] as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Puts the calculator summary (if the visitor chose to send it) into an empty message, once. */
export function prefillFromCalculator(form: HTMLFormElement): void {
  const msg = form.elements.namedItem("message") as HTMLTextAreaElement | null;
  try {
    const summary = sessionStorage.getItem(CALC_SUMMARY_KEY);
    if (summary === null) return;
    sessionStorage.removeItem(CALC_SUMMARY_KEY);
    if (msg && !msg.value.trim()) msg.value = summary;
  } catch {
    // Storage blocked: nothing to pre-fill.
  }
}

export function initContactForm(form: HTMLFormElement): void {
  if (form.dataset.contactBound !== undefined) return;
  form.dataset.contactBound = "";
  prefillFromCalculator(form);

  const d = form.dataset;
  const status = form.querySelector<HTMLElement>("[data-status]");
  const btn = form.querySelector<HTMLButtonElement>("[data-submit]");
  const el = (n: string) => form.elements.namedItem(n) as HTMLInputElement | HTMLTextAreaElement | null;
  const val = (n: string) => (el(n)?.value ?? "").trim();

  for (const n of FIELDS) {
    const f = el(n);
    if (!f) continue;
    f.dataset.describedby0 = f.getAttribute("aria-describedby") ?? "";
    f.addEventListener("input", () => clearError(f));
  }

  const clearError = (f: HTMLInputElement | HTMLTextAreaElement) => {
    f.removeAttribute("aria-invalid");
    const orig = f.dataset.describedby0;
    if (orig) f.setAttribute("aria-describedby", orig);
    else f.removeAttribute("aria-describedby");
    document.getElementById(`${f.id}-error`)?.remove();
  };
  const setError = (f: HTMLInputElement | HTMLTextAreaElement, msg: string) => {
    f.setAttribute("aria-invalid", "true");
    const id = `${f.id}-error`;
    let p = document.getElementById(id);
    if (!p) {
      p = document.createElement("p");
      p.id = id;
      p.className = "field-error";
      f.insertAdjacentElement("afterend", p);
    }
    p.textContent = msg;
    f.setAttribute("aria-describedby", [f.dataset.describedby0, id].filter(Boolean).join(" "));
  };

  const validate = (): HTMLInputElement | HTMLTextAreaElement | null => {
    let first: HTMLInputElement | HTMLTextAreaElement | null = null;
    for (const n of FIELDS) {
      const f = el(n);
      if (!f) continue;
      clearError(f);
      let msg = "";
      if (f.required && !f.value.trim()) msg = d.required ?? "";
      else if (n === "email" && f.value.trim() && !EMAIL_RE.test(f.value.trim())) msg = d.invalidEmail ?? "";
      if (msg) {
        setError(f, msg);
        first ??= f;
      }
    }
    return first;
  };

  const say = (nodes: (Node | string)[]) => {
    if (!status) return;
    status.replaceChildren(...nodes);
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (btn?.disabled) return;
    const invalid = validate();
    if (invalid) {
      say([]);
      invalid.focus();
      return;
    }
    const data: ContactData = {
      name: val("name"),
      company: val("company"),
      email: val("email"),
      message: val("message"),
      website: val("website"),
    };
    const labels: ContactOptions["labels"] = {};
    for (const n of FIELDS) {
      const f = el(n);
      const labEl = f?.id ? form.querySelector("label[for='" + f.id + "']")?.cloneNode(true) : undefined;
      (labEl as Element | undefined)?.querySelectorAll("[aria-hidden]").forEach((x) => x.remove());
      const lab = labEl?.textContent?.trim();
      if (lab) labels[n] = lab;
    }
    if (btn) btn.disabled = true;
    form.setAttribute("aria-busy", "true");
    say([d.sending ?? ""]);
    if (!d.endpoint && !data.website) {
      // No endpoint configured: mailto is the intended path, not an error.
      form.removeAttribute("aria-busy");
      if (btn) btn.disabled = false;
      const mailto = buildMailto(data, { email: d.email ?? "", subject: d.subject, labels });
      const a = document.createElement("a");
      a.href = mailto;
      a.textContent = d.email ?? "";
      say([`${d.mailOpened ?? ""} `, a]);
      status?.focus();
      window.location.href = mailto;
      return;
    }
    const res = await submitContact(data, {
      endpoint: d.endpoint || undefined,
      email: d.email ?? "",
      subject: d.subject,
      labels,
    });
    form.removeAttribute("aria-busy");
    if (btn) btn.disabled = false;
    if (res.ok) {
      form.reset();
      say([d.success ?? ""]);
    } else {
      const a = document.createElement("a");
      a.href = res.mailto;
      a.textContent = d.email ?? "";
      say([`${d.error ?? ""} `, a]);
    }
    status?.focus();
  });
}
