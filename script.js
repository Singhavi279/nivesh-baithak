/* ── Header scroll state ── */
(function () {
  const header = document.getElementById("site-header");
  if (!header) return;
  const toggle = () => header.classList.toggle("is-scrolled", window.scrollY > 56);
  window.addEventListener("scroll", toggle, { passive: true });
  toggle();
})();

/* ── Scroll reveal ── */
(function () {
  const items = document.querySelectorAll("[data-reveal]");
  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
  );

  items.forEach((el) => obs.observe(el));
})();




/* ── Hero background carousel ── */
(function () {
  const carousel = document.getElementById("hero-carousel");
  if (!carousel) return;
  const slides = carousel.querySelectorAll(".hero-carousel-slide");
  const dots = document.querySelectorAll(".hero-slider-dots .slider-dot");
  if (slides.length < 2) return;

  let index = 0;
  let timer = null;

  function goTo(next) {
    slides[index].classList.remove("is-active");
    dots[index]?.setAttribute("aria-selected", "false");
    dots[index]?.classList.remove("is-active");

    index = (next + slides.length) % slides.length;

    slides[index].classList.add("is-active");
    dots[index]?.setAttribute("aria-selected", "true");
    dots[index]?.classList.add("is-active");
  }

  function startAutoplay() {
    clearInterval(timer);
    timer = setInterval(() => goTo(index + 1), 5000);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      goTo(i);
      startAutoplay();
    });
  });

  startAutoplay();
})();

/* ── Hero Countdown ── */
(function () {
  const el = document.getElementById("hero-countdown");
  if (!el) return;
  const target = new Date(el.dataset.countdownTarget).getTime();

  const elMonths = document.getElementById("cd-months");
  const elDays   = document.getElementById("cd-days");
  const elHours  = document.getElementById("cd-hours");
  const elMins   = document.getElementById("cd-mins");

  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) {
      [elMonths, elDays, elHours, elMins].forEach((el) => (el.textContent = "00"));
      return;
    }
    const totalDays = Math.floor(diff / 86400000);
    const months    = Math.floor(totalDays / 30);
    const days      = totalDays % 30;
    const hours     = Math.floor((diff % 86400000) / 3600000);
    const mins      = Math.floor((diff % 3600000) / 60000);

    elMonths.textContent = String(months).padStart(2, "0");
    elDays.textContent   = String(days).padStart(2, "0");
    elHours.textContent  = String(hours).padStart(2, "0");
    elMins.textContent   = String(mins).padStart(2, "0");
  }

  tick();
  setInterval(tick, 30000);
})();

/* ── Early Bird Countdown ── */
(function () {
  const ebDays  = document.getElementById("eb-days");
  const ebHours = document.getElementById("eb-hours");
  const ebMins  = document.getElementById("eb-mins");
  if (!ebDays) return;

  const ebEnd = new Date("2026-08-28T23:59:59").getTime();

  function tickEb() {
    const diff = ebEnd - Date.now();
    if (diff <= 0) {
      [ebDays, ebHours, ebMins].forEach((el) => (el.textContent = "00"));
      return;
    }
    ebDays.textContent  = String(Math.floor(diff / 86400000)).padStart(2, "0");
    ebHours.textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, "0");
    ebMins.textContent  = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
  }

  tickEb();
  setInterval(tickEb, 30000);
})();

/* ── FAQ Category Filter ── */
(function () {
  const tabs   = [...document.querySelectorAll(".faq-tab")];
  const groups = [...document.querySelectorAll(".faq-group")];
  if (!tabs.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const cat = tab.dataset.faqCat;

      tabs.forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");

      groups.forEach((group) => {
        const match = cat === "all" || group.dataset.faqCat === cat;
        group.classList.toggle("is-hidden", !match);
      });
    });
  });
})();

/* ── Modals ── */
const modalBackdrops       = [...document.querySelectorAll("[data-modal]")];
const modalByName          = new Map(modalBackdrops.map((b) => [b.dataset.modal, b]));
const openModalButtons     = document.querySelectorAll("[data-open-modal]");
const closeModalButtons    = document.querySelectorAll("[data-close-modal]");
let activeBackdrop         = null;
let activeElementBeforeModal = null;

const focusableSelector = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function getFocusableElements(scope) {
  return [...scope.querySelectorAll(focusableSelector)].filter(
    (el) => el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement
  );
}

function resetFormState(scope) {
  scope.querySelectorAll("[data-demo-form]").forEach((f) => f.reset());
  scope.querySelectorAll("[data-form-error]").forEach((e) => {
    e.hidden = true;
    e.textContent = "";
  });
  scope.querySelectorAll("[data-form-success]").forEach((s) => (s.hidden = true));
}

function openModal(name) {
  const next = modalByName.get(name);
  if (!next) return;

  if (activeBackdrop && activeBackdrop !== next) {
    activeBackdrop.hidden = true;
    resetFormState(activeBackdrop);
  }

  activeElementBeforeModal = document.activeElement;
  activeBackdrop = next;
  resetFormState(activeBackdrop);
  activeBackdrop.hidden = false;
  document.body.classList.add("modal-open");

  const modal = activeBackdrop.querySelector(".modal");
  const first = getFocusableElements(modal)[0] || modal;
  window.setTimeout(() => first.focus(), 0);
}

function closeModal() {
  if (!activeBackdrop) return;
  const closing = activeBackdrop;
  closing.hidden = true;
  resetFormState(closing);
  activeBackdrop = null;
  document.body.classList.remove("modal-open");
  if (activeElementBeforeModal && typeof activeElementBeforeModal.focus === "function") {
    activeElementBeforeModal.focus();
  }
}

function getFieldLabel(field) {
  const label = field.closest("label");
  return label?.querySelector("span")?.textContent?.trim() || "This field";
}

function showFormError(form, message, field) {
  const error   = form.querySelector("[data-form-error]");
  const success = form.querySelector("[data-form-success]");
  if (success) success.hidden = true;
  if (error) {
    error.textContent = message;
    error.hidden = false;
  }
  if (field && typeof field.focus === "function") field.focus();
}

function handleFormSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const required = [...form.querySelectorAll("[required]")];
  const invalid  = required.find((f) => !f.validity.valid);
  const error    = form.querySelector("[data-form-error]");
  const success  = form.querySelector("[data-form-success]");

  if (invalid) {
    showFormError(form, `${getFieldLabel(invalid)} is required or has an invalid value.`, invalid);
    return;
  }

  if (error) { error.hidden = true; error.textContent = ""; }

  if (success) {
    success.hidden = false;
    success.setAttribute("tabindex", "-1");
    success.focus({ preventScroll: true });
  }

  form.reset();
}

function handleModalKeydown(event) {
  if (!activeBackdrop || activeBackdrop.hidden) return;

  if (event.key === "Escape") {
    closeModal();
    return;
  }

  if (event.key !== "Tab") return;

  const modal    = activeBackdrop.querySelector(".modal");
  const focusable = getFocusableElements(modal);
  const first    = focusable[0];
  const last     = focusable[focusable.length - 1];

  if (!first || !last) { event.preventDefault(); return; }

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

openModalButtons.forEach((btn)     => btn.addEventListener("click", () => openModal(btn.dataset.openModal)));
closeModalButtons.forEach((btn)    => btn.addEventListener("click", closeModal));
modalBackdrops.forEach((backdrop)  => backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeModal(); }));
document.addEventListener("keydown", handleModalKeydown);
document.querySelectorAll("[data-demo-form]").forEach((form) => form.addEventListener("submit", handleFormSubmit));

/* ── Sticky CTA bar ── */
(function () {
  const bar = document.getElementById("sticky-cta");
  if (!bar) return;

  const hero = document.querySelector(".hero");
  const footer = document.querySelector(".site-footer");

  // Hide the bar once the footer/disclaimer comes into view so it never
  // covers the closing CTAs; show it through the scrollable middle.
  let footerVisible = false;
  if ("IntersectionObserver" in window && footer) {
    new IntersectionObserver(
      (entries) => { footerVisible = entries[0].isIntersecting; update(); },
      { rootMargin: "0px 0px 0px 0px" }
    ).observe(footer);
  }

  function update() {
    const past = window.scrollY > (hero ? hero.offsetHeight * 0.7 : 600);
    bar.classList.toggle("is-visible", past && !footerVisible);
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  update();
})();

/* ── Exit-intent / drop-off prompt ── */
(function () {
  if (!modalByName.has("intent")) return;

  const SEEN_KEY = "nb-intent-seen";
  let armed = false;

  function alreadySeen() {
    try { return sessionStorage.getItem(SEEN_KEY) === "1"; }
    catch (e) { return false; }
  }
  function markSeen() {
    try { sessionStorage.setItem(SEEN_KEY, "1"); } catch (e) {}
  }

  function trigger() {
    if (!armed || alreadySeen() || activeBackdrop) return;
    markSeen();
    openModal("intent");
  }

  // Arm only after the visitor has engaged a little, so it never fires
  // on an immediate accidental cursor flick.
  window.setTimeout(() => { armed = true; }, 6000);

  // Desktop: cursor leaving through the top of the viewport.
  document.addEventListener("mouseout", (e) => {
    if (e.clientY <= 0 && !e.relatedTarget) trigger();
  });

  // Mobile / fallback: fire after sustained dwell with no conversion.
  window.setTimeout(() => { armed = true; trigger(); }, 50000);
})();
