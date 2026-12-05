const menuToggle = document.querySelector("#menu-toggle");
const sidebar = document.querySelector("#sidebar");
const sidebarBackdrop = document.querySelector("#sidebar-backdrop");

function setMenuOpen(isOpen) {
  if (!menuToggle || !sidebar || !sidebarBackdrop) return;

  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
  sidebarBackdrop.hidden = !isOpen;
  document.body.classList.toggle("menu-open", isOpen);
}

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  setMenuOpen(!isOpen);
});

sidebarBackdrop?.addEventListener("click", () => setMenuOpen(false));

sidebar?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle?.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

const desktopLayout = window.matchMedia("(min-width: 761px)");
const closeMenuOnDesktop = (event) => {
  if (event.matches) setMenuOpen(false);
};

if (typeof desktopLayout.addEventListener === "function") {
  desktopLayout.addEventListener("change", closeMenuOnDesktop);
} else {
  desktopLayout.addListener(closeMenuOnDesktop);
}
