/* Garaža 7 — Phase 2 page interactions.
   All demo functions are client-side. No network, CRM, payments or storage of personal data. */
(function () {
  "use strict";

  var STORAGE_KEY = "g7_calc";

  function safeStorageGet(key) {
    try { return window.sessionStorage.getItem(key); } catch (e) { return null; }
  }
  function safeStorageSet(key, value) {
    try { window.sessionStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }
  function safeStorageRemove(key) {
    try { window.sessionStorage.removeItem(key); } catch (e) { /* ignore */ }
  }

  function slCount(n, one, two, few, many) {
    if (n === 1) return "1 " + one;
    if (n === 2) return "2 " + two;
    if (n === 3 || n === 4) return n + " " + few;
    return n + " " + many;
  }

  function formatDate(value) {
    if (!value) return "";
    var d = new Date(value + "T12:00:00");
    if (isNaN(d.getTime())) return value;
    try {
      return d.toLocaleDateString("sl-SI", { day: "numeric", month: "long", year: "numeric" });
    } catch (e) {
      return value;
    }
  }

  function localISO(date) {
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, "0");
    var d = String(date.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function nextWeekday() {
    var d = new Date();
    d.setDate(d.getDate() + 1);
    while (d.getDay() === 0) d.setDate(d.getDate() + 1);
    return d;
  }

  /* ---------- catalog filters ---------- */
  function initCatalogFilters() {
    var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
    var cards = Array.prototype.slice.call(document.querySelectorAll("#catalogGrid .catalog-card"));
    var count = document.getElementById("catalogCount");
    if (!buttons.length || !cards.length) return;

    function apply(filter) {
      var visible = 0;
      cards.forEach(function (card) {
        var show = filter === "vse" || card.getAttribute("data-category") === filter;
        card.classList.toggle("is-hidden", !show);
        if (show) visible += 1;
      });
      if (count) count.textContent = slCount(visible, "storitev", "storitvi", "storitve", "storitev");
    }

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        buttons.forEach(function (b) { b.classList.toggle("is-active", b === button); });
        apply(button.getAttribute("data-filter") || "vse");
      });
    });
  }

  /* ---------- calculator ---------- */
  function initCalculator() {
    var vehicleGroup = document.getElementById("calcVehicle");
    var checkWrap = document.getElementById("calcChecks");
    var mobilePanel = document.getElementById("calcMobile");
    var zoneSelect = document.getElementById("calcZone");
    var totalEl = document.getElementById("calcTotal");
    var hintEl = document.getElementById("calcHint");
    var bookLink = document.getElementById("calcBook");
    var resetBtn = document.getElementById("calcReset");
    if (!vehicleGroup || !checkWrap || !totalEl) return;

    var vehicle = "os";
    var multiplier = 1;
    var checks = Array.prototype.slice.call(checkWrap.querySelectorAll("input[type=checkbox]"));

    function readState() {
      var selected = checks.filter(function (c) { return c.checked; });
      var min = 0, max = 0, duration = 0;
      selected.forEach(function (c) {
        min += parseInt(c.getAttribute("data-min"), 10) || 0;
        max += parseInt(c.getAttribute("data-max"), 10) || 0;
        duration += parseInt(c.getAttribute("data-duration"), 10) || 0;
      });
      var hasMobile = selected.some(function (c) { return c.value === "mobilni"; });
      if (mobilePanel) mobilePanel.hidden = !hasMobile;
      var zoneExtra = hasMobile && zoneSelect ? parseInt(zoneSelect.options[zoneSelect.selectedIndex].getAttribute("data-extra"), 10) || 0 : 0;
      min = Math.round(min * multiplier) + zoneExtra;
      max = Math.round(max * multiplier) + zoneExtra;
      return { selected: selected, min: min, max: max, duration: duration, hasMobile: hasMobile, zoneExtra: zoneExtra };
    }

    function update() {
      var state = readState();
      checks.forEach(function (c) {
        var label = c.closest(".calc-check");
        if (label) label.classList.toggle("is-checked", c.checked);
      });
      if (!state.selected.length) {
        totalEl.textContent = "0 €";
        if (hintEl) hintEl.textContent = "Izberite vsaj eno storitev.";
      } else {
        totalEl.textContent = state.min + "–" + state.max + " €";
        if (hintEl) hintEl.textContent = "Orientacijski razpon za izbrano vozilo. Končna cena se potrdi po pregledu.";
      }
      if (bookLink) bookLink.href = "rezervacija.html?from=calculator";
      var payload = {
        services: state.selected.map(function (c) { return c.value; }),
        vehicle: vehicle,
        zone: zoneSelect ? zoneSelect.value : "0"
      };
      if (state.selected.length) safeStorageSet(STORAGE_KEY, JSON.stringify(payload));
      else safeStorageRemove(STORAGE_KEY);
    }

    vehicleGroup.querySelectorAll("button[data-vehicle]").forEach(function (button) {
      button.addEventListener("click", function () {
        vehicle = button.getAttribute("data-vehicle") || "os";
        multiplier = parseFloat(button.getAttribute("data-multiplier")) || 1;
        vehicleGroup.querySelectorAll("button").forEach(function (b) { b.classList.toggle("is-active", b === button); });
        update();
      });
    });

    checks.forEach(function (c) {
      c.addEventListener("change", function () {
        if (c.value === "mobilni" && c.checked && mobilePanel) {
          mobilePanel.hidden = false;
        }
        update();
      });
    });

    if (zoneSelect) zoneSelect.addEventListener("change", update);
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        checks.forEach(function (c) { c.checked = false; });
        vehicle = "os";
        multiplier = 1;
        vehicleGroup.querySelectorAll("button").forEach(function (b) {
          b.classList.toggle("is-active", b.getAttribute("data-vehicle") === "os");
        });
        if (zoneSelect) zoneSelect.value = "0";
        if (mobilePanel) mobilePanel.hidden = true;
        safeStorageRemove(STORAGE_KEY);
        update();
      });
    }

    document.querySelectorAll(".js-add-service").forEach(function (button) {
      button.addEventListener("click", function () {
        var value = button.getAttribute("data-service");
        var target = checks.filter(function (c) { return c.value === value; })[0];
        if (!target) return;
        target.checked = true;
        target.dispatchEvent(new Event("change", { bubbles: true }));
        var calc = document.getElementById("kalkulator");
        if (calc) calc.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    // Restore a previous calculator selection from this browser session only.
    var saved = safeStorageGet(STORAGE_KEY);
    if (saved) {
      try {
        var data = JSON.parse(saved);
        if (data && Array.isArray(data.services)) {
          checks.forEach(function (c) { c.checked = data.services.indexOf(c.value) > -1; });
          if (data.vehicle) {
            vehicle = data.vehicle;
            vehicleGroup.querySelectorAll("button").forEach(function (b) {
              var match = b.getAttribute("data-vehicle") === vehicle;
              b.classList.toggle("is-active", match);
              if (match) multiplier = parseFloat(b.getAttribute("data-multiplier")) || 1;
            });
          }
          if (zoneSelect && data.zone) zoneSelect.value = data.zone;
        }
      } catch (e) { /* ignore malformed session data */ }
    }

    update();
  }

  /* ---------- mobile service zone ---------- */
  function initMobileZone() {
    var select = document.getElementById("mobileZoneSelect");
    var cta = document.getElementById("mobileZoneCta");
    if (!select || !cta) return;
    function update() {
      cta.href = "rezervacija.html?service=mobilni&zone=" + encodeURIComponent(select.value);
    }
    select.addEventListener("change", update);
    update();
  }

  /* ---------- gallery ---------- */
  function initGallery() {
    var grid = document.getElementById("galleryGrid");
    var filterButtons = Array.prototype.slice.call(document.querySelectorAll("[data-gallery-filter]"));
    var countEl = document.getElementById("galleryCount");
    var emptyEl = document.getElementById("galleryEmpty");
    var items = grid ? Array.prototype.slice.call(grid.querySelectorAll(".gallery-item")) : [];
    if (!grid || !items.length) return;

    var lightbox = document.getElementById("lightbox");
    var lightboxImage = document.getElementById("lightboxImage");
    var lightboxTitle = document.getElementById("lightboxTitle");
    var lightboxMeta = document.getElementById("lightboxMeta");
    var lightboxCaption = document.getElementById("lightboxCaption");
    var lightboxCount = document.getElementById("lightboxCount");
    var prevBtn = document.getElementById("lightboxPrev");
    var nextBtn = document.getElementById("lightboxNext");
    var lastFocus = null;
    var activeItems = items.slice();
    var activeIndex = 0;

    function visibleItems() {
      return items.filter(function (item) { return !item.classList.contains("is-hidden"); });
    }

    function updateCount(visible) {
      if (countEl) countEl.textContent = slCount(visible, "posnetek", "posnetka", "posnetki", "posnetkov");
    }

    function applyFilter(filter) {
      var visible = 0;
      items.forEach(function (item) {
        var show = filter === "vse" || item.getAttribute("data-category") === filter;
        item.classList.toggle("is-hidden", !show);
        if (show) visible += 1;
      });
      updateCount(visible);
      if (emptyEl) emptyEl.classList.toggle("is-visible", visible === 0);
      activeItems = visibleItems();
      if (lightbox && !lightbox.hidden) closeLightbox();
    }

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        filterButtons.forEach(function (b) { b.classList.toggle("is-active", b === button); });
        applyFilter(button.getAttribute("data-gallery-filter") || "vse");
      });
    });

    function fillLightbox(item) {
      if (!item) return;
      var img = item.querySelector("img");
      lightboxImage.src = item.getAttribute("data-full") || (img ? img.src : "");
      lightboxImage.alt = img ? img.alt : "";
      lightboxTitle.textContent = item.getAttribute("data-title") || "";
      lightboxMeta.textContent = item.getAttribute("data-meta") || "";
      lightboxCaption.textContent = item.getAttribute("data-caption") || "";
      if (lightboxCount) lightboxCount.textContent = (activeIndex + 1) + " / " + activeItems.length;
    }

    function openLightbox(item) {
      if (!lightbox) return;
      activeItems = visibleItems();
      activeIndex = activeItems.indexOf(item);
      if (activeIndex < 0) activeIndex = 0;
      lastFocus = document.activeElement;
      fillLightbox(activeItems[activeIndex]);
      lightbox.hidden = false;
      document.body.classList.add("modal-open");
      var close = lightbox.querySelector(".lightbox-close");
      if (close) window.setTimeout(function () { close.focus(); }, 30);
    }

    function closeLightbox() {
      if (!lightbox) return;
      lightbox.hidden = true;
      document.body.classList.remove("modal-open");
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    }

    function move(direction) {
      if (!activeItems.length) return;
      activeIndex = (activeIndex + direction + activeItems.length) % activeItems.length;
      fillLightbox(activeItems[activeIndex]);
    }

    items.forEach(function (item) {
      item.addEventListener("click", function () { openLightbox(item); });
    });

    if (lightbox) {
      lightbox.querySelectorAll("[data-lightbox-close]").forEach(function (el) {
        el.addEventListener("click", closeLightbox);
      });
      if (prevBtn) prevBtn.addEventListener("click", function () { move(-1); });
      if (nextBtn) nextBtn.addEventListener("click", function () { move(1); });
      lightbox.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeLightbox();
        if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
        if (event.key === "ArrowRight") { event.preventDefault(); move(1); }
      });
    }

    updateCount(items.length);
  }

  /* ---------- booking ---------- */
  function initBooking() {
    var form = document.getElementById("bookingFlow");
    if (!form) return;

    var panels = Array.prototype.slice.call(form.querySelectorAll(".booking-panel"));
    var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-step-tab]"));
    var serviceInputs = Array.prototype.slice.call(form.querySelectorAll("#bookingServices input[type=checkbox]"));
    var typeInputs = Array.prototype.slice.call(form.querySelectorAll("#vehicleTypeGrid input[type=radio]"));
    var fuelInputs = Array.prototype.slice.call(form.querySelectorAll("#fuelGrid input[type=radio]"));
    var yearInput = document.getElementById("vehicleYear");
    var modelInput = document.getElementById("vehicleModel");
    var mobileZonePanel = document.getElementById("bookingMobileZone");
    var zoneSelect = document.getElementById("bookingZone");
    var dateInput = document.getElementById("bookingDate");
    var timeInput = document.getElementById("bookingTime");
    var timeLabel = document.getElementById("bookingTimeLabel");
    var timeGrid = document.getElementById("timeGrid");
    var nameInput = document.getElementById("bookingName");
    var phoneInput = document.getElementById("bookingPhone");
    var emailInput = document.getElementById("bookingEmail");
    var noteInput = document.getElementById("bookingNote");
    var consentInput = document.getElementById("bookingConsent");
    var summaryServices = document.getElementById("summaryServices");
    var summaryTotal = document.getElementById("summaryTotal");
    var summaryVehicle = document.getElementById("summaryVehicle");
    var summaryDate = document.getElementById("summaryDate");
    var summaryZone = document.getElementById("summaryZone");
    var summaryDuration = document.getElementById("summaryDuration");
    var summaryStatus = document.getElementById("summaryStatus");
    var confirm = document.getElementById("bookingConfirm");
    var confirmRef = document.getElementById("confirmRef");
    var confirmSummary = document.getElementById("confirmSummary");
    var newBookingBtn = document.getElementById("newBooking");
    var resetBtn = document.getElementById("bookingReset");
    var errors = {
      1: document.getElementById("step1Error"),
      2: document.getElementById("step2Error"),
      3: document.getElementById("step3Error"),
      4: document.getElementById("step4Error")
    };
    var state = { step: 1 };
    var zoneLabels = {};
    if (zoneSelect) {
      Array.prototype.forEach.call(zoneSelect.options, function (option) {
        zoneLabels[option.value] = option.textContent;
      });
    }

    function selectedServices() {
      return serviceInputs.filter(function (input) { return input.checked; }).map(function (input) {
        return {
          value: input.value,
          label: input.getAttribute("data-label"),
          min: parseInt(input.getAttribute("data-min"), 10) || 0,
          max: parseInt(input.getAttribute("data-max"), 10) || 0,
          duration: parseInt(input.getAttribute("data-duration"), 10) || 0
        };
      });
    }

    function vehicleMultiplier() {
      var type = (form.querySelector("input[name=vehicleType]:checked") || {}).value || "Osebno";
      if (type === "SUV") return 1.15;
      if (type === "Kombi") return 1.3;
      return 1;
    }

    function zoneExtra() {
      if (!zoneSelect) return 0;
      var option = zoneSelect.options[zoneSelect.selectedIndex];
      return option ? parseInt(option.getAttribute("data-extra"), 10) || parseInt(option.value, 10) || 0 : 0;
    }

    function totals() {
      var services = selectedServices();
      var min = 0, max = 0, duration = 0;
      services.forEach(function (s) {
        min += s.min;
        max += s.max;
        duration += s.duration;
      });
      var hasMobile = services.some(function (s) { return s.value === "mobilni"; });
      var extra = hasMobile ? zoneExtra() : 0;
      var mult = vehicleMultiplier();
      min = Math.round(min * mult) + extra;
      max = Math.round(max * mult) + extra;
      return { services: services, min: min, max: max, duration: duration, hasMobile: hasMobile };
    }

    function syncChoiceStyles() {
      form.querySelectorAll(".choice").forEach(function (label) {
        var input = label.querySelector("input");
        label.classList.toggle("is-checked", !!(input && input.checked));
      });
    }

    function syncMobilePanel() {
      var hasMobile = serviceInputs.some(function (input) { return input.value === "mobilni" && input.checked; });
      if (mobileZonePanel) mobileZonePanel.hidden = !hasMobile;
    }

    function updateSummary() {
      var data = totals();
      if (summaryServices) {
        if (!data.services.length) {
          summaryServices.innerHTML = '<p class="summary-empty">Še ni izbrane storitve.</p>';
        } else {
          summaryServices.innerHTML = data.services.map(function (s) {
            return '<div class="summary-service"><span>' + s.label + '<small>' + s.duration + ' min</small></span><b>od ' + s.min + ' €</b></div>';
          }).join("");
        }
      }
      if (summaryTotal) {
        summaryTotal.textContent = data.services.length ? data.min + "–" + data.max + " €" : "—";
      }
      if (summaryDuration) {
        if (!data.services.length) summaryDuration.textContent = "—";
        else if (data.duration >= 60) summaryDuration.textContent = (Math.round(data.duration / 15) / 4).toString().replace(".", ",") + " h";
        else summaryDuration.textContent = data.duration + " min";
      }
      if (summaryVehicle) {
        var type = (form.querySelector("input[name=vehicleType]:checked") || {}).value || "";
        var fuel = (form.querySelector("input[name=fuel]:checked") || {}).value || "";
        var year = yearInput ? yearInput.value : "";
        summaryVehicle.textContent = type ? type + (fuel ? " · " + fuel : "") + (year ? " · " + year : "") : "Ni izbrano";
      }
      if (summaryDate) {
        summaryDate.textContent = dateInput && dateInput.value && timeInput && timeInput.value
          ? formatDate(dateInput.value) + " · " + timeInput.value
          : "Ni izbran";
      }
      if (summaryZone) {
        summaryZone.textContent = data.hasMobile && zoneSelect ? (zoneLabels[zoneSelect.value] || "—") : "—";
      }
      if (summaryStatus) summaryStatus.textContent = "Korak " + state.step + " / 4";
      return data;
    }

    function showError(step, show) {
      var el = errors[step];
      if (el) el.classList.toggle("is-visible", !!show);
    }

    function validateStep(step) {
      if (step === 1) {
        var ok = selectedServices().length > 0;
        showError(1, !ok);
        return ok;
      }
      if (step === 2) {
        var ok2 = !!yearInput && !!yearInput.value;
        showError(2, !ok2);
        return ok2;
      }
      if (step === 3) {
        var dateOk = !!dateInput && !!dateInput.value;
        var timeOk = !!timeInput && !!timeInput.value;
        var sunday = false;
        if (dateOk) {
          var d = new Date(dateInput.value + "T12:00:00");
          sunday = d.getDay() === 0;
        }
        var ok3 = dateOk && timeOk && !sunday;
        showError(3, !ok3);
        return ok3;
      }
      if (step === 4) {
        var ok4 = !!nameInput && !!nameInput.value.trim() && !!phoneInput && !!phoneInput.value.trim() && !!consentInput && consentInput.checked;
        if (emailInput && emailInput.value.trim()) {
          ok4 = ok4 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim());
        }
        showError(4, !ok4);
        return ok4;
      }
      return true;
    }

    function setStep(step, shouldScroll) {
      state.step = step;
      panels.forEach(function (panel) {
        panel.classList.toggle("is-active", parseInt(panel.getAttribute("data-step"), 10) === step);
      });
      tabs.forEach(function (tab) {
        var n = parseInt(tab.getAttribute("data-step-tab"), 10);
        tab.classList.toggle("is-active", n === step);
        tab.classList.toggle("is-done", n < step);
        if (n === step) tab.setAttribute("aria-current", "step");
        else tab.removeAttribute("aria-current");
      });
      updateSummary();
      if (shouldScroll !== false) {
        var section = document.querySelector(".booking-section");
        if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    form.querySelectorAll("[data-next]").forEach(function (button) {
      button.addEventListener("click", function () {
        var current = state.step;
        if (!validateStep(current)) return;
        setStep(parseInt(button.getAttribute("data-next"), 10));
      });
    });

    form.querySelectorAll("[data-back]").forEach(function (button) {
      button.addEventListener("click", function () {
        setStep(parseInt(button.getAttribute("data-back"), 10));
      });
    });

    serviceInputs.forEach(function (input) {
      input.addEventListener("change", function () {
        syncChoiceStyles();
        syncMobilePanel();
        updateSummary();
        showError(1, false);
      });
    });
    typeInputs.concat(fuelInputs).forEach(function (input) {
      input.addEventListener("change", function () {
        syncChoiceStyles();
        updateSummary();
      });
    });
    if (yearInput) yearInput.addEventListener("change", function () { updateSummary(); showError(2, false); });
    if (zoneSelect) zoneSelect.addEventListener("change", updateSummary);

    if (timeGrid) {
      timeGrid.querySelectorAll(".time-slot").forEach(function (button) {
        button.addEventListener("click", function () {
          if (button.disabled) return;
          timeGrid.querySelectorAll(".time-slot").forEach(function (b) { b.classList.remove("is-selected"); });
          button.classList.add("is-selected");
          if (timeInput) timeInput.value = button.getAttribute("data-time");
          if (timeLabel) timeLabel.value = button.getAttribute("data-time");
          updateSummary();
          showError(3, false);
        });
      });
    }

    if (dateInput) {
      dateInput.addEventListener("change", function () {
        updateSummary();
        showError(3, false);
      });
    }

    function resetBooking() {
      form.reset();
      state.step = 1;
      if (timeGrid) timeGrid.querySelectorAll(".time-slot").forEach(function (b) { b.classList.remove("is-selected"); });
      if (timeInput) timeInput.value = "";
      if (timeLabel) timeLabel.value = "Ni izbrana";
      if (zoneSelect) zoneSelect.value = "0";
      if (mobileZonePanel) mobileZonePanel.hidden = true;
      Object.keys(errors).forEach(function (key) { showError(key, false); });
      if (confirm) {
        confirm.hidden = true;
        confirm.classList.remove("is-active");
      }
      form.hidden = false;
      syncChoiceStyles();
      initBookingDate();
      updateSummary();
      setStep(1, true);
      safeStorageRemove(STORAGE_KEY);
    }

    function initBookingDate() {
      if (!dateInput) return;
      var tomorrow = nextWeekday();
      var max = new Date();
      max.setDate(max.getDate() + 60);
      dateInput.min = localISO(new Date());
      dateInput.max = localISO(max);
      if (!dateInput.value) dateInput.value = localISO(tomorrow);
    }

    function fillConfirmation(data) {
      if (confirmRef) {
        var suffix = String(Date.now()).slice(-4);
        confirmRef.textContent = "G7-DEMO-" + suffix;
      }
      if (!confirmSummary) return;
      var type = (form.querySelector("input[name=vehicleType]:checked") || {}).value || "";
      var fuel = (form.querySelector("input[name=fuel]:checked") || {}).value || "";
      var year = yearInput ? yearInput.value : "";
      var vehicleText = [type, fuel, year].filter(Boolean).join(" · ");
      var dateText = dateInput && dateInput.value && timeInput && timeInput.value ? formatDate(dateInput.value) + " · " + timeInput.value : "—";
      var zoneText = data.hasMobile && zoneSelect ? (zoneLabels[zoneSelect.value] || "—") : "—";
      var rows = [
        ["Storitve", data.services.map(function (s) { return s.label; }).join(", ")],
        ["Vozilo", vehicleText || "—"],
        ["Termin", dateText],
        ["Območje", zoneText],
        ["Orientacijsko", data.min + "–" + data.max + " €"],
        ["Trajanje", summaryDuration ? summaryDuration.textContent : "—"]
      ];
      confirmSummary.innerHTML = rows.map(function (row) {
        return '<div class="summary-row"><span>' + row[0] + '</span><span>' + row[1] + '</span></div>';
      }).join("");
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!validateStep(4)) return;
      var data = totals();
      fillConfirmation(data);
      form.hidden = true;
      if (confirm) {
        confirm.hidden = false;
        confirm.classList.add("is-active");
        confirm.setAttribute("tabindex", "-1");
        confirm.focus();
      }
      tabs.forEach(function (tab) { tab.classList.remove("is-active"); tab.classList.add("is-done"); });
      if (summaryStatus) summaryStatus.textContent = "Demo povzetek";
    });

    if (newBookingBtn) newBookingBtn.addEventListener("click", resetBooking);
    if (resetBtn) resetBtn.addEventListener("click", resetBooking);

    // Read the service selected on the Storitve page.
    var params = new URLSearchParams(window.location.search);
    var requestedService = params.get("service");
    var requestedZone = params.get("zone");
    var savedCalc = safeStorageGet(STORAGE_KEY);

    if (params.get("from") === "calculator" && savedCalc) {
      try {
        var parsed = JSON.parse(savedCalc);
        if (parsed && Array.isArray(parsed.services)) {
          serviceInputs.forEach(function (input) { input.checked = parsed.services.indexOf(input.value) > -1; });
          if (parsed.vehicle) {
            var map = { os: "Osebno", suv: "SUV", kombi: "Kombi" };
            var wanted = map[parsed.vehicle] || "Osebno";
            typeInputs.forEach(function (input) { input.checked = input.value === wanted; });
          }
          if (parsed.zone && zoneSelect) zoneSelect.value = parsed.zone;
        }
      } catch (e) { /* ignore */ }
    } else if (requestedService) {
      serviceInputs.forEach(function (input) { input.checked = input.value === requestedService; });
    }

    if (requestedZone && zoneSelect) zoneSelect.value = requestedZone;
    if (zoneSelect && requestedZone) {
      var zoneOption = Array.prototype.filter.call(zoneSelect.options, function (o) { return o.value === requestedZone; })[0];
      if (!zoneOption) zoneSelect.value = "0";
    }

    initBookingDate();
    syncChoiceStyles();
    syncMobilePanel();
    updateSummary();
    setStep(1, false);
  }

  initCatalogFilters();
  initCalculator();
  initMobileZone();
  initGallery();
  initBooking();
})();
