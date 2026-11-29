/** Disclosure-pattern mobile menu. Without JS the list is never hidden. */
export function initMenu(root: ParentNode): void {
  const btn = root.querySelector<HTMLButtonElement>("[data-menu-toggle]");
  const list = root.querySelector<HTMLElement>("[data-menu-list]");
  if (!btn || !list || btn.dataset.menuBound !== undefined) return;
  btn.dataset.menuBound = "";

  const set = (open: boolean) => {
    btn.setAttribute("aria-expanded", String(open));
    list.hidden = !open;
  };

  set(false);
  list.dataset.ready = "";

  btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));

  list.addEventListener("click", (e) => {
    if ((e.target as Element).closest("a")) set(false);
  });

  (root as unknown as EventTarget).addEventListener("keydown", (e) => {
    if ((e as KeyboardEvent).key === "Escape" && btn.getAttribute("aria-expanded") === "true") {
      set(false);
      btn.focus();
    }
  });
}
