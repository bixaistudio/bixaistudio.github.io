import { beforeEach, describe, expect, it } from "vitest";
import { initMenu } from "../../../src/scripts/menu";

function setup() {
  document.body.innerHTML = `
    <nav>
      <button type="button" data-menu-toggle aria-expanded="false" aria-controls="m">Menu</button>
      <ul id="m" data-menu-list><li><a href="#x" id="link">X</a></li></ul>
    </nav>`;
  initMenu(document.body);
  return {
    btn: document.querySelector<HTMLButtonElement>("[data-menu-toggle]")!,
    list: document.querySelector<HTMLElement>("[data-menu-list]")!,
    link: document.getElementById("link")!,
  };
}

beforeEach(() => {
  document.body.innerHTML = "";
});

describe("initMenu", () => {
  it("starts collapsed", () => {
    const { btn, list } = setup();
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    expect(list.hidden).toBe(true);
  });

  it("click toggles aria-expanded and hidden", () => {
    const { btn, list } = setup();
    btn.click();
    expect(btn.getAttribute("aria-expanded")).toBe("true");
    expect(list.hidden).toBe(false);
    btn.click();
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    expect(list.hidden).toBe(true);
  });

  it("Escape closes and returns focus to the button", () => {
    const { btn, list, link } = setup();
    btn.click();
    link.focus();
    link.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    expect(list.hidden).toBe(true);
    expect(document.activeElement).toBe(btn);
  });

  it("clicking a link closes the menu", () => {
    const { btn, list, link } = setup();
    btn.click();
    link.addEventListener("click", (e) => e.preventDefault());
    link.click();
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    expect(list.hidden).toBe(true);
  });

  it("is idempotent: a second init does not double-bind", () => {
    const { btn, list } = setup();
    initMenu(document.body);
    btn.click();
    expect(btn.getAttribute("aria-expanded")).toBe("true");
    expect(list.hidden).toBe(false);
  });
});
