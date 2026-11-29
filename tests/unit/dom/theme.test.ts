import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { applyTheme, getStoredTheme, INLINE_THEME_SNIPPET, toggleTheme } from "../../../src/scripts/theme";

const KEY = "bixai-theme";

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});
afterEach(() => vi.restoreAllMocks());

describe("theme", () => {
  it("toggleTheme flips dataset.theme and persists", () => {
    applyTheme("dark");
    expect(toggleTheme()).toBe("light");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(localStorage.getItem(KEY)).toBe("light");
    expect(toggleTheme()).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem(KEY)).toBe("dark");
  });

  it("toggleTheme treats missing theme as dark", () => {
    expect(toggleTheme()).toBe("light");
  });

  it("getStoredTheme ignores invalid values", () => {
    localStorage.setItem(KEY, "purple");
    expect(getStoredTheme()).toBeNull();
    localStorage.setItem(KEY, "light");
    expect(getStoredTheme()).toBe("light");
  });

  it("survives storage that throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("denied");
    });
    expect(getStoredTheme()).toBeNull();
    expect(() => applyTheme("light")).not.toThrow();
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(() => toggleTheme()).not.toThrow();
  });
});

describe("INLINE_THEME_SNIPPET", () => {
  const run = () => new Function(INLINE_THEME_SNIPPET)();

  it("uses stored theme", () => {
    localStorage.setItem(KEY, "light");
    run();
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("defaults to dark when nothing stored and no light preference", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    run();
    expect(document.documentElement.dataset.theme).toBe("dark");
    vi.unstubAllGlobals();
  });

  it("follows prefers-color-scheme: light when nothing stored", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    run();
    expect(document.documentElement.dataset.theme).toBe("light");
    vi.unstubAllGlobals();
  });

  it("does not throw and falls back to dark when storage and matchMedia throw", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });
    vi.stubGlobal("matchMedia", () => {
      throw new Error("nope");
    });
    expect(run).not.toThrow();
    expect(document.documentElement.dataset.theme).toBe("dark");
    vi.unstubAllGlobals();
  });
});
