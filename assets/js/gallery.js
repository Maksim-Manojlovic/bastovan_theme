/**
 * Bastovan Tema — gallery.js
 * Galerija: scroll track, split reveal, reviews, projekat filtracija, modal, lightbox
 */

(function () {
  "use strict";

  const scrollMode = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

  // ─── GALLERY SCROLL (dugmad) ─────────────────────────────
  const track   = document.getElementById("gallery-track");
  const btnPrev = document.getElementById("gallery-prev");
  const btnNext = document.getElementById("gallery-next");

  if (track && btnPrev && btnNext) {
    function getCardWidth() {
      const card = track.querySelector(".gallery__card");
      if (!card) return 480;
      return card.offsetWidth + 20;
    }

    function updateBtns() {
      const maxScroll = track.scrollWidth - track.clientWidth;
      btnPrev.disabled = track.scrollLeft <= 2;
      btnNext.disabled = track.scrollLeft >= maxScroll - 2;
      btnPrev.style.opacity = btnPrev.disabled ? "0.3" : "1";
      btnNext.style.opacity = btnNext.disabled ? "0.3" : "1";
    }

    btnNext.addEventListener("click", () => {
      track.scrollBy({ left: getCardWidth(), behavior: scrollMode() });
    });
    btnPrev.addEventListener("click", () => {
      track.scrollBy({ left: -getCardWidth(), behavior: scrollMode() });
    });

    track.addEventListener("scroll", updateBtns, { passive: true });
    updateBtns();
  }

  // ─── GALLERY SPLIT REVEAL ────────────────────────────────
  function initSplits(container) {
    const root = container || document;
    root.querySelectorAll(".gallery__split").forEach((split) => {
      if (split._splitInited) return;
      split._splitInited = true;

      let pos        = 50;
      let isDragging = false;
      let startX     = 0;
      let startPos   = 50;

      function setPos(pct) {
        pos = Math.max(0, Math.min(100, pct));
        split.style.setProperty("--split-pos", pos + "%");
        handle?.setAttribute("aria-valuenow", Math.round(pos));
        handle?.setAttribute("aria-valuetext", `Pre ${Math.round(pos)}%, posle ${Math.round(100 - pos)}%`);
      }

      // Tastatura i čitači ekrana — ručica je slider
      const handle = split.querySelector(".gallery__split-icon");
      if (handle) {
        const opis = split.querySelector(".gallery__layer img")?.alt.replace(/^(Pre|Posle) — /, "");
        handle.removeAttribute("aria-hidden");
        handle.setAttribute("role", "slider");
        handle.setAttribute("tabindex", "0");
        handle.setAttribute("aria-label", "Uporedi pre i posle" + (opis ? " — " + opis : ""));
        handle.setAttribute("aria-valuemin", "0");
        handle.setAttribute("aria-valuemax", "100");
        setPos(pos);

        handle.addEventListener("keydown", (e) => {
          const next = {
            ArrowLeft: pos - 5, ArrowDown: pos - 5,
            ArrowRight: pos + 5, ArrowUp: pos + 5,
            PageDown: pos - 20, PageUp: pos + 20,
            Home: 0, End: 100,
          }[e.key];
          if (next === undefined) return;
          e.preventDefault();
          e.stopPropagation(); // strelice u popupu inače menjaju projekat
          setPos(next);
        });
      }

      // Mouse
      split.addEventListener("mousedown", (e) => {
        isDragging = true;
        startX     = e.clientX;
        startPos   = pos;
        e.preventDefault();
      });
      window.addEventListener("mousemove", (e) => {
        if (!isDragging) return;
        const rect  = split.getBoundingClientRect();
        const delta = ((e.clientX - startX) / rect.width) * 100;
        setPos(startPos + delta);
      });
      window.addEventListener("mouseup", () => { isDragging = false; });

      // Touch — vertikalni pokret preuzima browser (touch-action: pan-y)
      let isSplitDragging = false;
      split.addEventListener("touchstart", (e) => {
        isSplitDragging = true;
        startX   = e.touches[0].clientX;
        startPos = pos;
      }, { passive: true });
      split.addEventListener("touchmove", (e) => {
        if (!isSplitDragging) return;
        const rect  = split.getBoundingClientRect();
        const delta = ((e.touches[0].clientX - startX) / rect.width) * 100;
        setPos(startPos + delta);
      }, { passive: true });
      ["touchend", "touchcancel"].forEach((type) => {
        split.addEventListener(type, () => { isSplitDragging = false; }, { passive: true });
      });
    });
  }

  // Init splits on page load (for gallery section on home/landing)
  initSplits(document);

  // ─── REVIEWS SCROLL ─────────────────────────────────────
  const reviewsTrack = document.getElementById("reviews-track");
  const reviewsPrev  = document.getElementById("reviews-prev");
  const reviewsNext  = document.getElementById("reviews-next");

  if (reviewsTrack && reviewsPrev && reviewsNext) {
    reviewsNext.addEventListener("click", () => {
      reviewsTrack.scrollBy({ left: 380, behavior: scrollMode() });
    });
    reviewsPrev.addEventListener("click", () => {
      reviewsTrack.scrollBy({ left: -380, behavior: scrollMode() });
    });
  }

  // Ostatak fajla (lightbox, popup, filteri) treba samo stranici Galerija
  if (!document.getElementById("pd-modal")) return;

  // Zadrži Tab unutar otvorenog dijaloga
  function trapTab(e, container) {
    const items = Array.from(
      container.querySelectorAll('button:not([disabled]), a[href], [tabindex="0"]')
    ).filter((el) => el.offsetParent !== null);
    if (!items.length) return;

    const first  = items[0];
    const last   = items[items.length - 1];
    const active = document.activeElement;

    if (!container.contains(active)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    } else if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  // ─── LIGHTBOX ────────────────────────────────────────────
  const lb = document.createElement("div");
  lb.id = "lb";
  lb.className = "lb";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.setAttribute("aria-label", "Pregled slike");
  lb.innerHTML = `
    <button class="lb__close" aria-label="Zatvori">
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <line x1="1" y1="1" x2="17" y2="17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        <line x1="17" y1="1" x2="1" y2="17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
    </button>
    <button class="lb__arrow lb__arrow--prev" aria-label="Prethodna slika">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <polyline points="13,3 6,10 13,17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>
    <div class="lb__main">
      <div class="lb__stage">
        <div class="lb__spinner"></div>
        <img class="lb__img" src="" alt="">
      </div>
      <div class="lb__caption">
        <span class="lb__title"></span>
        <span class="lb__counter"></span>
      </div>
      <div class="lb__thumbs-wrap">
        <div class="lb__thumbs"></div>
      </div>
    </div>
    <button class="lb__arrow lb__arrow--next" aria-label="Sledeća slika">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <polyline points="7,3 14,10 7,17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>
  `;
  document.body.appendChild(lb);

  const lbImg     = lb.querySelector(".lb__img");
  const lbSpinner = lb.querySelector(".lb__spinner");
  const lbTitle   = lb.querySelector(".lb__title");
  const lbCounter = lb.querySelector(".lb__counter");
  const lbThumbs  = lb.querySelector(".lb__thumbs");
  const lbPrev    = lb.querySelector(".lb__arrow--prev");
  const lbNext    = lb.querySelector(".lb__arrow--next");
  const lbClose   = lb.querySelector(".lb__close");

  let lbImages  = [];
  let lbCurrent = 0;
  let lbOpener  = null;

  function lbOpen(imgs, idx, opener) {
    lbOpener  = opener || null;
    lbImages  = imgs;
    lbCurrent = idx;
    lbBuildThumbs();
    lbRender("none");
    lb.classList.add("is-open");
    document.body.style.overflow = "hidden";
    lbClose.focus();
  }

  function lbClose_() {
    lb.classList.remove("is-open");
    // Ako je modal projekta otvoren ispod, pozadina ostaje zaključana
    const modalOpen = modal && !modal.hasAttribute("hidden");
    document.body.style.overflow = modalOpen ? "hidden" : "";
    lbOpener?.focus({ preventScroll: true });
    lbOpener = null;
  }

  function lbRender(dir) {
    const item       = lbImages[lbCurrent];
    const enterClass = dir === "next" ? "lb__img--from-right"
                     : dir === "prev" ? "lb__img--from-left"
                     : "lb__img--fade";

    lbImg.className          = "lb__img";
    lbSpinner.style.opacity  = "1";
    lbImg.src                = "";
    void lbImg.offsetWidth;
    lbImg.onload = () => {
      lbSpinner.style.opacity = "0";
      lbImg.classList.add(enterClass);
    };
    lbImg.src = item.src;
    lbImg.alt = item.alt;

    lbTitle.textContent   = item.title || "";
    lbCounter.textContent = (lbCurrent + 1) + " / " + lbImages.length;

    const multi = lbImages.length > 1;
    lbPrev.style.display = multi ? "flex" : "none";
    lbNext.style.display = multi ? "flex" : "none";
    lbUpdateThumbs();
  }

  function lbBuildThumbs() {
    lbThumbs.innerHTML = "";
    const wrap = lbThumbs.closest(".lb__thumbs-wrap");
    if (lbImages.length < 2) { wrap.style.display = "none"; return; }
    wrap.style.display = "flex";

    lbImages.forEach((img, idx) => {
      const btn = document.createElement("button");
      btn.className = "lb__thumb" + (idx === lbCurrent ? " is-active" : "");
      btn.setAttribute("aria-label", "Slika " + (idx + 1));
      const el = document.createElement("img");
      el.src = img.src; el.alt = ""; el.loading = "lazy";
      btn.appendChild(el);
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const d = idx > lbCurrent ? "next" : "prev";
        lbCurrent = idx;
        lbRender(d);
      });
      lbThumbs.appendChild(btn);
    });
  }

  function lbUpdateThumbs() {
    lbThumbs.querySelectorAll(".lb__thumb").forEach((t, i) => {
      t.classList.toggle("is-active", i === lbCurrent);
    });
    const active = lbThumbs.querySelector(".lb__thumb.is-active");
    if (active) active.scrollIntoView({ behavior: scrollMode(), inline: "center", block: "nearest" });
  }

  function lbPrev_() { lbCurrent = (lbCurrent - 1 + lbImages.length) % lbImages.length; lbRender("prev"); }
  function lbNext_() { lbCurrent = (lbCurrent + 1) % lbImages.length; lbRender("next"); }

  lbPrev.addEventListener("click",  (e) => { e.stopPropagation(); lbPrev_(); });
  lbNext.addEventListener("click",  (e) => { e.stopPropagation(); lbNext_(); });
  lbClose.addEventListener("click", lbClose_);
  lb.addEventListener("click", (e) => { if (!e.target.closest("img, button")) lbClose_(); });

  document.addEventListener("keydown", (e) => {
    if (!lb.classList.contains("is-open")) return;
    // Modal projekta sluša iste tastere — ne sme da reaguje dok je lightbox otvoren
    e.stopImmediatePropagation();
    if (e.key === "Tab")        trapTab(e, lb);
    if (e.key === "Escape")     lbClose_();
    if (e.key === "ArrowLeft")  lbPrev_();
    if (e.key === "ArrowRight") lbNext_();
  });

  let lbTouchX = 0;
  lb.addEventListener("touchstart", (e) => { lbTouchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend",   (e) => {
    const dx = e.changedTouches[0].clientX - lbTouchX;
    if (Math.abs(dx) > 50) { dx < 0 ? lbNext_() : lbPrev_(); }
  }, { passive: true });

  // Wire a container's images to the lightbox
  function wireLightboxImages(container, title) {
    const slike = (container || document).querySelectorAll(".pd__slika img");
    if (!slike.length) return;

    const projectTitle = title ||
      container?.closest("[data-id]")?.querySelector(".projekat-card__naslov")?.textContent?.trim() || "";

    const imgs = Array.from(slike).map((img) => ({
      src:   img.src,
      alt:   img.alt || "",
      title: projectTitle,
    }));

    slike.forEach((img, idx) => {
      img.style.cursor = "zoom-in";
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.addEventListener("click", () => lbOpen(imgs, idx, img));
      img.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          lbOpen(imgs, idx, img);
        }
      });
    });
  }

  // ─── PROJECT MODAL ───────────────────────────────────────
  const modal     = document.getElementById("pd-modal");
  const backdrop  = modal?.querySelector(".pd-modal__backdrop");
  const closeBtn  = modal?.querySelector(".pd-modal__close");
  const modalBody = modal?.querySelector(".pd-modal__body");
  const pdPrev    = document.getElementById("pd-prev");
  const pdNext    = document.getElementById("pd-next");
  const pdCounter = document.getElementById("pd-counter");

  if (modal) {
    let visibleCards = [];
    let currentIdx   = 0;
    let modalOpener  = null;

    function getVisibleCards() {
      return Array.from(document.querySelectorAll(".projekat-card:not(.is-hidden):not(.is-hiding)"));
    }

    function loadContent(projekatId) {
      const source = document.getElementById("detail-" + projekatId);
      if (!source) return;

      modalBody.innerHTML = "";
      const clone = source.cloneNode(true);
      clone.removeAttribute("hidden");
      clone.removeAttribute("id");
      modalBody.appendChild(clone);

      initSplits(modal);

      const title = document.querySelector(
        `.projekat-card[data-id="${projekatId}"] .projekat-card__naslov`
      )?.textContent?.trim() || "";
      wireLightboxImages(modal, title);
    }

    function updateNav() {
      if (pdCounter) pdCounter.textContent = (currentIdx + 1) + " / " + visibleCards.length;
      if (pdPrev)    pdPrev.disabled  = currentIdx === 0;
      if (pdNext)    pdNext.disabled  = currentIdx === visibleCards.length - 1;
    }

    function openModal(projekatId) {
      visibleCards = getVisibleCards();
      currentIdx   = visibleCards.findIndex((c) => c.dataset.id === String(projekatId));
      if (currentIdx === -1) currentIdx = 0;

      modal.removeAttribute("hidden");
      document.body.style.overflow = "hidden";
      loadContent(projekatId);
      updateNav();

      modalOpener = document.querySelector(`.projekat-card[data-id="${projekatId}"]`);
      closeBtn?.focus({ preventScroll: true });
    }

    function goTo(idx) {
      if (idx < 0 || idx >= visibleCards.length) return;
      currentIdx = idx;

      modalBody.classList.add("is-transitioning");
      // Scroll dialog to top smoothly
      modal.querySelector(".pd-modal__dialog").scrollTop = 0;

      setTimeout(() => {
        loadContent(visibleCards[currentIdx].dataset.id);
        updateNav();
        modalBody.classList.remove("is-transitioning");
      }, 180);
    }

    function closeModal() {
      modal.setAttribute("hidden", "");
      document.body.style.overflow = "";
      modalBody.innerHTML = "";
      modalOpener?.focus({ preventScroll: true });
      modalOpener = null;
    }

    pdPrev?.addEventListener("click", () => goTo(currentIdx - 1));
    pdNext?.addEventListener("click", () => goTo(currentIdx + 1));

    document.querySelectorAll(".projekat-card").forEach((card) => {
      card.addEventListener("click", () => openModal(card.dataset.id));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openModal(card.dataset.id);
        }
      });
    });

    closeBtn?.addEventListener("click", closeModal);
    backdrop?.addEventListener("click", closeModal);

    document.addEventListener("keydown", (e) => {
      if (modal.hasAttribute("hidden")) return;
      if (e.key === "Tab")        trapTab(e, modal);
      if (e.key === "Escape")     closeModal();
      if (e.key === "ArrowLeft")  goTo(currentIdx - 1);
      if (e.key === "ArrowRight") goTo(currentIdx + 1);
    });
  }

  // ─── GALERIJA FILTRACIJA ─────────────────────────────────
  const filterBtns = document.querySelectorAll(".galerija-filter__btn");
  const subBtns    = document.querySelectorAll(".galerija-filter__sub");
  const cards      = document.querySelectorAll(".projekat-card");
  const subRows    = document.querySelectorAll(".galerija-filter__row--usluge");
  const emptyEl    = document.getElementById("galerija-empty");

  function cardMatches(card, tip, uslugaId) {
    if (tip === "*") return true;
    if (!(card.dataset.tip || "").split(" ").includes(tip)) return false;
    if (uslugaId === "*") return true;
    return (card.dataset.usluge || "").split(",").map((s) => s.trim()).includes(uslugaId);
  }

  // ── 1. Filter count badges ──────────────────────────────
  const countsByTip = {};
  cards.forEach((card) => {
    (card.dataset.tip || "").split(" ").filter(Boolean).forEach((tip) => {
      countsByTip[tip] = (countsByTip[tip] || 0) + 1;
    });
  });

  filterBtns.forEach((btn) => {
    const filter = btn.dataset.filter;
    const count  = filter === "*" ? cards.length : (countsByTip[filter] || 0);
    if (count > 0) {
      const badge = document.createElement("span");
      badge.className   = "filter-count";
      badge.textContent = count;
      btn.appendChild(badge);
    }
  });

  subBtns.forEach((btn) => {
    const count = Array.from(cards).filter((card) =>
      cardMatches(card, btn.dataset.filter, btn.dataset.usluga)
    ).length;

    if (count > 0) {
      const badge = document.createElement("span");
      badge.className   = "filter-count";
      badge.textContent = count;
      btn.appendChild(badge);
    }
  });

  // ── 2. Scroll entrance animations ──────────────────────
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("card--will-animate");
        // Reset delay after entrance so hover is instant
        entry.target.addEventListener("transitionend", () => {
          entry.target.style.transitionDelay = "0ms";
        }, { once: true });
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -32px 0px" });

    cards.forEach((card, i) => {
      card.classList.add("card--will-animate");
      card.style.transitionDelay = (i % 3) * 80 + "ms";
      observer.observe(card);
    });
  }

  // ── 3. Filter logic with empty state ───────────────────
  let filterTimer = null;

  function filterProjects(tip, uslugaId) {
    // Novi klik poništava prethodno filtriranje koje je još u toku
    clearTimeout(filterTimer);

    const all     = Array.from(cards);
    const matched = all.filter((card) => cardMatches(card, tip, uslugaId));
    const leaving = all.filter((card) =>
      !matched.includes(card) && !card.classList.contains("is-hidden")
    );

    matched.forEach((card) => card.classList.remove("is-hiding"));
    leaving.forEach((card) => card.classList.add("is-hiding"));

    // Nove kartice ulaze tek kad stare izađu, da grid ne skače
    filterTimer = setTimeout(() => {
      leaving.forEach((card) => {
        card.classList.add("is-hidden");
        card.classList.remove("is-hiding");
      });

      const entering = matched.filter((card) => card.classList.contains("is-hidden"));
      entering.forEach((card) => {
        card.classList.add("is-hiding");
        card.classList.remove("is-hidden");
      });
      if (entering.length) {
        void entering[0].offsetWidth; // reflow — pokreće fade-in
        entering.forEach((card) => card.classList.remove("is-hiding"));
      }

      if (emptyEl) emptyEl.hidden = matched.length > 0;
    }, leaving.length ? 300 : 0);
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      subRows.forEach((row) => {
        if (filter !== "*" && row.dataset.parent === filter) {
          row.style.display = "flex";
        } else {
          row.style.display = "none";
          row.querySelectorAll(".galerija-filter__sub").forEach((s, i) => {
            s.classList.toggle("is-active", i === 0);
          });
        }
      });

      filterProjects(filter, "*");
    });
  });

  subBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tip    = btn.dataset.filter;
      const usluga = btn.dataset.usluga;

      btn.closest(".galerija-filter__row--usluge")
        .querySelectorAll(".galerija-filter__sub")
        .forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      filterProjects(tip, usluga);
    });
  });

})();
