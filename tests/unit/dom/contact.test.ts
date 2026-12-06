import { beforeEach, describe, expect, it, vi } from "vitest";
import { initContactForm, submitContact } from "../../../src/scripts/contact";
import { CALC_SUMMARY_KEY } from "../../../src/lib/calcSummary";

const EMAIL = "eduardo.toledo@bixaistudio.com";
const data = { name: "Ana Pérez", company: "Acme", email: "ana@acme.co", message: "Hola & gracias", website: "" };
const ok = () => Promise.resolve(new Response("{}", { status: 200 }));

describe("submitContact", () => {
  it("2xx posts JSON without the honeypot and returns ok", async () => {
    const fetchFn = vi.fn(ok);
    const res = await submitContact(data, { endpoint: "https://f.test/x", fetchFn: fetchFn as unknown as typeof fetch, email: EMAIL });
    expect(res).toEqual({ ok: true });
    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://f.test/x");
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>).Accept).toBe("application/json");
    const body = JSON.parse(init.body as string);
    expect(body).not.toHaveProperty("website");
    expect(body).toMatchObject({ name: "Ana Pérez", email: "ana@acme.co" });
  });

  it("rejected fetch returns a mailto fallback with email and encoded name", async () => {
    const fetchFn = vi.fn(() => Promise.reject(new Error("net")));
    const res = await submitContact(data, { endpoint: "https://f.test/x", fetchFn: fetchFn as unknown as typeof fetch, email: EMAIL });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.mailto.startsWith(`mailto:${EMAIL}?`)).toBe(true);
      expect(res.mailto).toContain(encodeURIComponent("Ana Pérez"));
      expect(res.mailto).toContain(encodeURIComponent("Hola & gracias"));
    }
  });

  it("500 returns ok:false", async () => {
    const fetchFn = vi.fn(() => Promise.resolve(new Response("", { status: 500 })));
    const res = await submitContact(data, { endpoint: "https://f.test/x", fetchFn: fetchFn as unknown as typeof fetch, email: EMAIL });
    expect(res.ok).toBe(false);
  });

  it("no endpoint returns ok:false and never fetches", async () => {
    const fetchFn = vi.fn(ok);
    const res = await submitContact(data, { fetchFn: fetchFn as unknown as typeof fetch, email: EMAIL });
    expect(res.ok).toBe(false);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("filled honeypot returns ok without fetching", async () => {
    const fetchFn = vi.fn(ok);
    const res = await submitContact({ ...data, website: "http://spam" }, { endpoint: "https://f.test/x", fetchFn: fetchFn as unknown as typeof fetch, email: EMAIL });
    expect(res).toEqual({ ok: true });
    expect(fetchFn).not.toHaveBeenCalled();
  });
});

function setup(endpoint = "https://f.test/x") {
  document.body.innerHTML = `
    <form novalidate data-endpoint="${endpoint}" data-email="${EMAIL}" data-required="REQ" data-invalid-email="BADMAIL"
      data-sending="Sending" data-success="SUCCESS" data-mail-opened="MAILOPEN" data-error="ERROR" data-subject="SUBJ">
      <label for="f-name">Name</label><input id="f-name" name="name" required>
      <label for="f-company">Company</label><input id="f-company" name="company">
      <label for="f-email">Email</label><input id="f-email" name="email" type="email" required>
      <label for="f-message">Message</label><textarea id="f-message" name="message" required></textarea>
      <input name="website" tabindex="-1">
      <button type="submit" data-submit>Send</button>
      <div data-status aria-live="polite" tabindex="-1"></div>
    </form>`;
  const form = document.querySelector("form")!;
  const set = (n: string, v: string) => ((form.elements.namedItem(n) as HTMLInputElement).value = v);
  const fill = () => {
    set("name", "Ana");
    set("email", "ana@acme.co");
    set("message", "Hi");
  };
  return { form, set, fill, status: form.querySelector<HTMLElement>("[data-status]")!, btn: form.querySelector<HTMLButtonElement>("[data-submit]")! };
}
const submit = (f: HTMLFormElement) => f.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
const flush = () => new Promise((r) => setTimeout(r, 0));

describe("initContactForm", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("shows inline errors, aria-invalid, and focuses the first invalid field", () => {
    const { form } = setup();
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    initContactForm(form);
    const ev = new Event("submit", { cancelable: true, bubbles: true });
    form.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
    const name = form.querySelector<HTMLInputElement>("#f-name")!;
    expect(name.getAttribute("aria-invalid")).toBe("true");
    const err = document.getElementById(name.getAttribute("aria-describedby")!.split(" ")[0])!;
    expect(err.textContent).toBe("REQ");
    expect(form.querySelector("#f-email")!.getAttribute("aria-invalid")).toBe("true");
    expect(form.querySelector("#f-company")!.getAttribute("aria-invalid")).toBeNull();
    expect(document.activeElement).toBe(name);
    expect(f).not.toHaveBeenCalled();
  });

  it("flags an invalid email with its own message", () => {
    const { form, fill, set } = setup();
    initContactForm(form);
    fill();
    set("email", "nope");
    submit(form);
    const email = form.querySelector<HTMLInputElement>("#f-email")!;
    expect(document.getElementById(email.getAttribute("aria-describedby")!)!.textContent).toBe("BADMAIL");
    expect(document.activeElement).toBe(email);
  });

  it("double init does not double-submit; success shows text and re-enables", async () => {
    const { form, fill, status, btn } = setup();
    const f = vi.fn(ok);
    vi.stubGlobal("fetch", f);
    initContactForm(form);
    initContactForm(form);
    fill();
    submit(form);
    expect(btn.disabled).toBe(true);
    await flush();
    expect(f).toHaveBeenCalledTimes(1);
    expect(status.textContent).toContain("SUCCESS");
    expect(btn.disabled).toBe(false);
    expect(document.activeElement).toBe(status);
    expect((form.elements.namedItem("name") as HTMLInputElement).value).toBe("");
  });

  it("failure keeps values and shows a working mailto link", async () => {
    const { form, fill, status, btn } = setup();
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response("", { status: 500 }))));
    initContactForm(form);
    fill();
    submit(form);
    await flush();
    expect(status.textContent).toContain("ERROR");
    const a = status.querySelector<HTMLAnchorElement>('a[href^="mailto:"]')!;
    expect(a.getAttribute("href")).toContain(EMAIL);
    expect(a.getAttribute("href")).toContain("Ana");
    expect((form.elements.namedItem("name") as HTMLInputElement).value).toBe("Ana");
    expect(btn.disabled).toBe(false);
  });

  it("without endpoint never fetches and shows the fallback", async () => {
    const { form, fill, status } = setup("");
    vi.spyOn(console, "error").mockImplementation(() => {}); // jsdom: navigation to mailto: not implemented
    const f = vi.fn(ok);
    vi.stubGlobal("fetch", f);
    initContactForm(form);
    fill();
    submit(form);
    await flush();
    expect(f).not.toHaveBeenCalled();
    expect(status.querySelector('a[href^="mailto:"]')).not.toBeNull();
    expect(status.textContent).toContain("MAILOPEN");
    expect(status.textContent).not.toContain("ERROR");
  });
});

describe("submitContact hardening", () => {
  it("times out a never-resolving request and returns the fallback", async () => {
    vi.useFakeTimers();
    try {
      const fetchFn = vi.fn((_u: string, init: RequestInit) => new Promise<Response>((_res, rej) => {
        init.signal!.addEventListener("abort", () => rej(new DOMException("aborted", "AbortError")));
      }));
      const p = submitContact(data, { endpoint: "https://f.test/x", fetchFn: fetchFn as unknown as typeof fetch, email: EMAIL, timeoutMs: 50 });
      await vi.advanceTimersByTimeAsync(60);
      const res = await p;
      expect(res.ok).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it("encodes #, & and newlines in the mailto", async () => {
    const res = await submitContact({ ...data, name: "A#B&C\nD" }, { email: EMAIL });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.mailto).toContain(encodeURIComponent("A#B&C\nD"));
      expect(res.mailto).toContain("%23");
      expect(res.mailto).toContain("%26");
      expect(res.mailto).toContain("%0A");
      expect(res.mailto.split("?")[1].split("&")).toHaveLength(2);
    }
  });
});

describe("initContactForm behaviour", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("failure never shows the success text", async () => {
    const { form, fill, status } = setup();
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("x"))));
    initContactForm(form);
    fill();
    submit(form);
    await vi.waitFor(() => expect(status.textContent).toContain("ERROR"));
    expect(status.textContent).not.toContain("SUCCESS");
  });

  it("filled honeypot in the DOM skips fetch", async () => {
    const { form, fill, set, status } = setup();
    const f = vi.fn(ok);
    vi.stubGlobal("fetch", f);
    initContactForm(form);
    fill();
    set("website", "spam");
    submit(form);
    await vi.waitFor(() => expect(status.textContent).toContain("SUCCESS"));
    expect(f).not.toHaveBeenCalled();
  });

  it("a second submit while one is in flight sends once", async () => {
    const { form, fill } = setup();
    let release!: (r: Response) => void;
    const f = vi.fn(() => new Promise<Response>((r) => (release = r)));
    vi.stubGlobal("fetch", f);
    initContactForm(form);
    fill();
    submit(form);
    submit(form);
    expect(f).toHaveBeenCalledTimes(1);
    release(new Response("{}", { status: 200 }));
    await vi.waitFor(() => expect(form.querySelector<HTMLButtonElement>("[data-submit]")!.disabled).toBe(false));
  });

  it("typing clears the field error and restores a pre-existing aria-describedby", () => {
    const { form } = setup();
    form.querySelector("#f-name")!.setAttribute("aria-describedby", "hint");
    initContactForm(form);
    submit(form);
    const name = form.querySelector<HTMLInputElement>("#f-name")!;
    expect(name.getAttribute("aria-describedby")).toBe("hint f-name-error");
    name.value = "A";
    name.dispatchEvent(new Event("input", { bubbles: true }));
    expect(name.getAttribute("aria-invalid")).toBeNull();
    expect(name.getAttribute("aria-describedby")).toBe("hint");
    expect(document.getElementById("f-name-error")).toBeNull();
  });
});

describe("prefill from the calculator", () => {
  const form = (message = "") => {
    document.body.innerHTML = `<form data-contact-form><textarea name="message">${message}</textarea><div data-status></div><button data-submit>s</button></form>`;
    return document.querySelector<HTMLFormElement>("form")!;
  };
  beforeEach(() => sessionStorage.clear());

  it("fills an empty message once and clears the stored summary", () => {
    sessionStorage.setItem(CALC_SUMMARY_KEY, "SUM numbers");
    const f = form();
    initContactForm(f);
    expect((f.elements.namedItem("message") as HTMLTextAreaElement).value).toBe("SUM numbers");
    expect(sessionStorage.getItem(CALC_SUMMARY_KEY)).toBeNull();
  });

  it("never overwrites what the visitor already typed", () => {
    sessionStorage.setItem(CALC_SUMMARY_KEY, "SUM numbers");
    const f = form("my own words");
    initContactForm(f);
    expect((f.elements.namedItem("message") as HTMLTextAreaElement).value).toBe("my own words");
  });

  it("ignores blocked storage", () => {
    const spy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => initContactForm(form())).not.toThrow();
    spy.mockRestore();
  });
});
