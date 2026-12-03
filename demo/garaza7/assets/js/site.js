/* Garaža 7 — demo interactions. No network calls, no storage of personal data. */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.getElementById("siteHeader");
  var hero = document.querySelector(".hero");
  var heroImg = document.querySelector(".hero-image-wrap img");

  /* ---------- header state ---------- */
  function onHeaderScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", onHeaderScroll, { passive: true });
  onHeaderScroll();

  /* ---------- hero entrance ---------- */
  function readyHero() {
    if (hero) hero.classList.add("is-ready");
  }
  if (document.readyState === "complete") {
    setTimeout(readyHero, 80);
  } else {
    window.addEventListener("load", function () { setTimeout(readyHero, 80); });
  }
  setTimeout(readyHero, 900);

  /* ---------- subtle hero parallax ---------- */
  if (heroImg && !reduceMotion && window.matchMedia("(min-width: 961px)").matches) {
    var parallaxTicking = false;
    window.addEventListener("scroll", function () {
      if (parallaxTicking) return;
      parallaxTicking = true;
      window.requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, 680);
        heroImg.style.setProperty("--parallax", (y * 0.035).toFixed(2) + "px");
        parallaxTicking = false;
      });
    }, { passive: true });
  }

  /* ---------- reveal on scroll ---------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  if (revealItems.length) {
    if ("IntersectionObserver" in window && !reduceMotion) {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -7% 0px" });

      revealItems.forEach(function (el, i) {
        el.style.setProperty("--d", ((i % 4) * 0.055).toFixed(3) + "s");
        revealObserver.observe(el);
      });
    } else {
      revealItems.forEach(function (el) { el.classList.add("is-visible"); });
    }
  }

  /* ---------- sticky process ---------- */
  var steps = Array.prototype.slice.call(document.querySelectorAll(".process-step"));
  var progress = document.querySelector(".process-progress span");
  if (steps.length && "IntersectionObserver" in window) {
    var stepObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        steps.forEach(function (step) { step.classList.remove("is-active"); });
        entry.target.classList.add("is-active");
        var index = steps.indexOf(entry.target);
        if (progress && index > -1) {
          progress.style.width = (((index + 1) / steps.length) * 100).toFixed(1) + "%";
        }
      });
    }, { rootMargin: "-32% 0px -48% 0px", threshold: 0 });
    steps.forEach(function (step) { stepObserver.observe(step); });
  }

  /* ---------- mobile menu ---------- */
  var menuToggle = document.querySelector(".menu-toggle");
  var mobileMenu = document.getElementById("mobileMenu");

  function setMenu(open) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Zapri meni" : "Odpri meni");
    document.body.classList.toggle("menu-open", open);
    if (open) {
      mobileMenu.hidden = false;
      mobileMenu.classList.add("is-open");
    } else {
      mobileMenu.classList.remove("is-open");
      mobileMenu.hidden = true;
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
    });
    mobileMenu.querySelectorAll("a, button").forEach(function (el) {
      el.addEventListener("click", function () { setMenu(false); });
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 960) setMenu(false);
    });
  }

  /* ---------- gallery rail ---------- */
  var rail = document.getElementById("galleryRail");
  var prev = document.getElementById("galleryPrev");
  var next = document.getElementById("galleryNext");
  var current = document.getElementById("galleryCurrent");
  var cards = rail ? Array.prototype.slice.call(rail.querySelectorAll(".gallery-card")) : [];

  function cardStep() {
    if (!cards.length) return 0;
    var styles = window.getComputedStyle(rail);
    var gap = parseFloat(styles.columnGap || styles.gap || 16) || 16;
    return cards[0].getBoundingClientRect().width + gap;
  }

  function updateGalleryCount() {
    if (!rail || !current || !cards.length) return;
    var step = cardStep();
    var index = step ? Math.round(rail.scrollLeft / step) : 0;
    index = Math.max(0, Math.min(cards.length - 1, index));
    current.textContent = String(index + 1).padStart(2, "0");
  }

  if (rail && prev && next) {
    prev.addEventListener("click", function () {
      rail.scrollBy({ left: -cardStep(), behavior: reduceMotion ? "auto" : "smooth" });
    });
    next.addEventListener("click", function () {
      rail.scrollBy({ left: cardStep(), behavior: reduceMotion ? "auto" : "smooth" });
    });

    var galleryTicking = false;
    rail.addEventListener("scroll", function () {
      if (galleryTicking) return;
      galleryTicking = true;
      window.requestAnimationFrame(function () {
        updateGalleryCount();
        galleryTicking = false;
      });
    }, { passive: true });

    rail.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        rail.scrollBy({ left: cardStep(), behavior: reduceMotion ? "auto" : "smooth" });
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        rail.scrollBy({ left: -cardStep(), behavior: reduceMotion ? "auto" : "smooth" });
      }
    });

    window.addEventListener("resize", updateGalleryCount);
    updateGalleryCount();
  }

  /* ---------- booking modal ---------- */
  var modal = document.getElementById("bookingModal");
  var form = document.getElementById("bookingForm");
  var success = document.getElementById("bookingSuccess");
  var reset = document.getElementById("bookingReset");
  var dateInput = document.getElementById("bookingDate");
  var serviceInput = document.getElementById("bookingService");
  var lastFocus = null;

  function localISO(date) {
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, "0");
    var d = String(date.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function initDate() {
    if (!dateInput) return;
    var today = new Date();
    var tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.min = localISO(today);
    if (!dateInput.value) dateInput.value = localISO(tomorrow);
  }

  function focusable(container) {
    return Array.prototype.slice.call(container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(function (el) { return el.offsetParent !== null; });
  }

  function openModal() {
    if (!modal) return;
    lastFocus = document.activeElement;
    initDate();
    modal.hidden = false;
    document.body.classList.add("modal-open");
    if (form) form.hidden = false;
    if (success) success.hidden = true;
    window.setTimeout(function () {
      var first = focusable(modal)[0];
      if (first) first.focus();
    }, 40);
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    if (form) {
      form.reset();
      form.hidden = false;
    }
    if (success) success.hidden = true;
  }

  document.querySelectorAll("[data-open-booking]").forEach(function (button) {
    button.addEventListener("click", function (event) {
      event.preventDefault();
      openModal();
    });
  });

  if (modal) {
    modal.querySelectorAll("[data-close-booking]").forEach(function (el) {
      el.addEventListener("click", closeModal);
    });

    modal.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeModal();
        return;
      }
      if (event.key !== "Tab") return;
      var items = focusable(modal);
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      form.hidden = true;
      if (success) {
        success.hidden = false;
        success.setAttribute("tabindex", "-1");
        success.focus();
      }
    });
  }

  if (reset) {
    reset.addEventListener("click", function () {
      if (form) {
        form.reset();
        form.hidden = false;
      }
      if (success) success.hidden = true;
      if (serviceInput) serviceInput.focus();
      initDate();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      setMenu(false);
      if (modal && !modal.hidden) closeModal();
    }
  });

  /* ---------- footer year ---------- */
  var yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
