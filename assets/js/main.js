// filename: assets/js/main.js

function initNavToggle() {
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("navMenu");
  if (!toggle || !menu) return;
  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
}

function initContactForm() {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const to = form.dataset.contactEmail || "eduardo.toledo@bixaistudio.com";
    const labelName = form.dataset.labelName || "Name";
    const labelCompany = form.dataset.labelCompany || "Company";
    const labelEmail = form.dataset.labelEmail || "Email";
    const labelMessage = form.dataset.labelMessage || "Message";
    const name = form.elements.name.value.trim();
    const company = form.elements.company.value.trim();
    const email = form.elements.email.value.trim();
    const message = form.elements.message.value.trim();
    const subject = encodeURIComponent(`BixAI Studio — ${name || labelName}`);
    const bodyLines = [
      `${labelName}: ${name}`,
      `${labelCompany}: ${company}`,
      `${labelEmail}: ${email}`,
      "",
      `${labelMessage}:`,
      message,
    ];
    const body = encodeURIComponent(bodyLines.join("\n"));
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initNavToggle();
  initContactForm();
});
