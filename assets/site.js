const header = document.querySelector(".header");
let lastScrollY = Math.max(0, window.scrollY);
let headerReturnTimer;

window.addEventListener("scroll", () => {
  const scrollY = Math.max(0, window.scrollY);
  if (scrollY === lastScrollY) return;

  const movingDown = scrollY > lastScrollY;
  lastScrollY = scrollY;
  clearTimeout(headerReturnTimer);

  const hideHeader = movingDown && scrollY > header.offsetHeight;
  header.classList.toggle("is-hidden", hideHeader);
  if (hideHeader) {
    headerReturnTimer = setTimeout(() => header.classList.remove("is-hidden"), 180);
  }
}, { passive: true });

const contactLinks = document.querySelectorAll("[data-telegram]");
const telegram = document.querySelector('meta[name="telegram-username"]').content.trim();
const dialog = document.querySelector("#telegram-dialog");

if (/^[a-zA-Z0-9_]{5,32}$/.test(telegram)) {
  const chat = new URL(telegram, "https://t.me/");
  contactLinks.forEach(link => { link.href = chat.href; });
} else if (typeof dialog.showModal === "function") {
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  const isBackdrop = event => {
    if (event.target !== dialog) return false;
    const bounds = dialog.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX >= bounds.right ||
      event.clientY < bounds.top || event.clientY >= bounds.bottom;
  };
  let pressedBackdrop = false;
  dialog.addEventListener("pointerdown", event => { pressedBackdrop = isBackdrop(event); });
  dialog.addEventListener("click", event => {
    if (pressedBackdrop && isBackdrop(event)) dialog.close();
    pressedBackdrop = false;
  });
  contactLinks.forEach(link => {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialog.showModal();
    });
  });
}

const comparison = document.querySelector(".result-compare");
comparison.addEventListener("click", () => {
  const showAfter = comparison.getAttribute("aria-pressed") !== "true";
  comparison.setAttribute("aria-pressed", String(showAfter));
  comparison.toggleAttribute("data-suppress-hover", !showAfter);
});
comparison.addEventListener("pointerleave", () => comparison.removeAttribute("data-suppress-hover"));

document.querySelectorAll(".service").forEach(card => {
  let touchTimer;
  card.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse") card.classList.add("is-hovered");
  });
  card.addEventListener("pointerleave", event => {
    if (event.pointerType === "mouse") card.classList.remove("is-hovered");
  });
  card.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.pointerType === "mouse") return;
    card.classList.remove("is-hovered");
    card.classList.add("is-touched");
    clearTimeout(touchTimer);
    // Let the highlight finish when the browser takes over a swipe.
    touchTimer = setTimeout(() => card.classList.remove("is-touched"), 700);
  }, { passive: true });
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("reveal-active");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.13 });

  document.querySelectorAll("[data-reveal]").forEach(element => observer.observe(element));
}
