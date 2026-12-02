/* ==========================================================================
   WATCH STORE — Core Vanilla ES6+ Interactivity
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initStickyHeader();
  initNavigation();
  initImageFallbacks();
  initScrollReveal();
  initSpecShowcase();
  initFaqAccordion();
  initGalleryAndLightbox();
  initWatchDetailPage();
  initEnquiryForm();
});

/* 1. Sticky Navbar scroll elevation */
function initStickyHeader() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 24) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* 2. Mobile Navigation Drawer & Dropdown Menus */
function initNavigation() {
  const toggle = document.querySelector(".nav-toggle");
  const navMenu = document.querySelector(".nav-menu");
  const backdrop = document.querySelector(".mobile-nav-backdrop");
  const dropdownItems = document.querySelectorAll(".nav-item.has-dropdown");

  const setMenuOpen = (isOpen) => {
    if (!navMenu || !toggle) return;
    navMenu.classList.toggle("is-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    if (backdrop) backdrop.classList.toggle("is-open", isOpen);
    document.body.style.overflow = isOpen ? "hidden" : "";
  };

  const closeMenu = () => {
    setMenuOpen(false);
    dropdownItems.forEach((item) => {
      item.classList.remove("is-open");
      const link = item.querySelector(".nav-link");
      if (link) link.setAttribute("aria-expanded", "false");
    });
  };

  if (toggle && navMenu) {
    toggle.addEventListener("click", () => {
      if (navMenu.classList.contains("is-open")) {
        closeMenu();
      } else {
        setMenuOpen(true);
      }
    });
  }

  if (backdrop) {
    backdrop.addEventListener("click", closeMenu);
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const menuWasOpen = navMenu && navMenu.classList.contains("is-open");
      closeMenu();
      if (menuWasOpen && toggle) toggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1240) closeMenu();
  });

  // Mobile/touch dropdown toggle via chevron or first tap on mobile
  dropdownItems.forEach((item) => {
    const link = item.querySelector(".nav-link");
    if (!link) return;
    link.setAttribute("aria-expanded", "false");

    link.addEventListener("click", (e) => {
      if (window.innerWidth <= 1240) {
        if (!item.classList.contains("is-open")) {
          e.preventDefault();
          dropdownItems.forEach((other) => {
            if (other !== item) {
              other.classList.remove("is-open");
              const otherLink = other.querySelector(".nav-link");
              if (otherLink) otherLink.setAttribute("aria-expanded", "false");
            }
          });
          item.classList.add("is-open");
          link.setAttribute("aria-expanded", "true");
        }
      }
    });
  });

  if (navMenu) {
    navMenu.addEventListener("click", (e) => {
      if (window.innerWidth <= 1240 && e.target.closest("a") && !e.defaultPrevented) {
        closeMenu();
      }
    });
  }

  // Highlight active link matching current page
  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-menu a").forEach((anchor) => {
    const href = anchor.getAttribute("href");
    if (href === currentPath) {
      anchor.classList.add("is-active");
      const parentItem = anchor.closest(".nav-item.has-dropdown");
      if (parentItem) {
        const topLink = parentItem.querySelector(":scope > .nav-link");
        if (topLink) topLink.classList.add("is-active");
      }
    }
  });
}

/* 3. Graceful CSS Fallback if an Image Fails to Load */
function initImageFallbacks() {
  document.querySelectorAll("img").forEach((img) => {
    const applyFallback = () => {
      const frame = img.closest(".media-frame");
      if (frame) {
        frame.classList.add("is-fallback");
        if (!frame.getAttribute("data-fallback-label")) {
          frame.setAttribute("data-fallback-label", img.alt || "Watch Store Timepiece");
        }
      }
      img.style.display = "none";
    };

    if (img.complete && img.naturalWidth === 0) {
      applyFallback();
    } else {
      img.addEventListener("error", applyFallback, { once: true });
    }
  });
}

/* 4. Smooth Scroll Reveal via IntersectionObserver */
function initScrollReveal() {
  const nodes = document.querySelectorAll("[data-reveal]");
  if (!nodes.length) return;

  const vh = window.innerHeight || 900;
  nodes.forEach((node) => {
    const rect = node.getBoundingClientRect();
    if (rect.top < vh * 0.96) {
      node.style.transition = "none";
      node.classList.add("is-revealed");
      requestAnimationFrame(() => {
        node.style.transition = "";
      });
    }
  });

  if (!("IntersectionObserver" in window)) {
    nodes.forEach((n) => n.classList.add("is-revealed"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
  );

  nodes.forEach((node) => {
    if (!node.classList.contains("is-revealed")) {
      observer.observe(node);
    }
  });
}

/* 5. Homepage Section 7 — Interactive Featured Watch Details Tabs */
function initSpecShowcase() {
  const root = document.querySelector("[data-spec-showcase]");
  if (!root || !window.WATCH_STORE_DATA) return;

  const buttons = root.querySelectorAll(".spec-tab-btn");
  const imgEl = root.querySelector("[data-spec-img]");
  const titleEl = root.querySelector("[data-spec-title]");
  const catEl = root.querySelector("[data-spec-category]");
  const storyEl = root.querySelector("[data-spec-story]");
  const linkEl = root.querySelector("[data-spec-link]");
  const fields = {
    caseDesign: root.querySelector("[data-spec='caseDesign']"),
    dialDesign: root.querySelector("[data-spec='dialDesign']"),
    strapMaterial: root.querySelector("[data-spec='strapMaterial']"),
    displayType: root.querySelector("[data-spec='displayType']"),
    movementStyle: root.querySelector("[data-spec='movementStyle']")
  };

  const renderPiece = (id) => {
    const piece =
      window.WATCH_STORE_DATA.timepieces.find((w) => w.id === id) ||
      window.WATCH_STORE_DATA.timepieces[0];
    if (!piece) return;

    if (imgEl) {
      imgEl.style.display = "block";
      const frame = imgEl.closest(".media-frame");
      if (frame) frame.classList.remove("is-fallback");
      imgEl.src = piece.image;
      imgEl.alt = `${piece.name} — ${piece.collection}`;
    }
    if (titleEl) titleEl.textContent = piece.name;
    if (catEl) catEl.textContent = piece.collection;
    if (storyEl) storyEl.textContent = piece.editorialStory;
    if (linkEl) linkEl.href = `watch-details.html?watch=${encodeURIComponent(piece.id)}`;

    Object.entries(fields).forEach(([key, el]) => {
      if (el && piece.specs[key]) {
        el.textContent = piece.specs[key];
      }
    });
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      renderPiece(btn.getAttribute("data-watch-id"));
    });
  });
}

/* 6. FAQ Accordion */
function initFaqAccordion() {
  const items = document.querySelectorAll(".faq-item");
  if (!items.length) return;

  items.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");
      items.forEach((other) => {
        other.classList.remove("is-open");
        const otherBtn = other.querySelector(".faq-trigger");
        if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });
}

/* 7. Gallery Category Navigation & Lightbox (Prev/Next/Keyboard) */
function initGalleryAndLightbox() {
  const filterButtons = document.querySelectorAll(".filter-pill");
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));

  if (filterButtons.length && galleryItems.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const category = btn.getAttribute("data-filter");
        filterButtons.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");

        galleryItems.forEach((item) => {
          const itemCat = item.getAttribute("data-category");
          if (category === "all" || itemCat === category) {
            item.classList.remove("is-hidden");
          } else {
            item.classList.add("is-hidden");
          }
        });
      });
    });
  }

  const lightbox = document.getElementById("watch-lightbox");
  if (!lightbox || !galleryItems.length) return;

  const lbImg = lightbox.querySelector(".lightbox-img");
  const lbCat = lightbox.querySelector(".lightbox-category");
  const lbTitle = lightbox.querySelector(".lightbox-title");
  const lbDesc = lightbox.querySelector(".lightbox-desc");
  const btnClose = lightbox.querySelector(".lightbox-close");
  const btnPrev = lightbox.querySelector(".lightbox-prev");
  const btnNext = lightbox.querySelector(".lightbox-next");

  let activeIndex = 0;

  const visibleItems = () =>
    galleryItems.filter((item) => !item.classList.contains("is-hidden"));

  const showAt = (index) => {
    const list = visibleItems();
    if (!list.length) return;
    activeIndex = (index + list.length) % list.length;
    const item = list[activeIndex];
    const img = item.querySelector("img");
    if (lbImg && img) {
      lbImg.src = img.getAttribute("src");
      lbImg.alt = img.getAttribute("alt") || "";
    }
    if (lbCat) lbCat.textContent = item.getAttribute("data-label") || "";
    if (lbTitle) lbTitle.textContent = item.getAttribute("data-title") || "";
    if (lbDesc) lbDesc.textContent = item.getAttribute("data-desc") || "";
  };

  const openLightbox = (item) => {
    const list = visibleItems();
    const idx = list.indexOf(item);
    showAt(idx >= 0 ? idx : 0);
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
  };

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => openLightbox(item));
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(item);
      }
    });
  });

  if (btnClose) btnClose.addEventListener("click", closeLightbox);
  if (btnPrev) btnPrev.addEventListener("click", () => showAt(activeIndex - 1));
  if (btnNext) btnNext.addEventListener("click", () => showAt(activeIndex + 1));

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showAt(activeIndex - 1);
    if (e.key === "ArrowRight") showAt(activeIndex + 1);
  });
}

/* 8. Watch Details Page Dynamic Selector (?watch=slug) */
function initWatchDetailPage() {
  const container = document.querySelector("[data-watch-detail-page]");
  if (!container || !window.WATCH_STORE_DATA) return;

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get("watch") || "obsidian-reserve";
  const pieces = window.WATCH_STORE_DATA.timepieces;

  const selectorWrap = container.querySelector("[data-watch-selector]");
  const imgMain = container.querySelector("[data-detail-img]");
  const imgSecondary = container.querySelector("[data-detail-img-secondary]");
  const nameEl = container.querySelector("[data-detail-name]");
  const catEl = container.querySelector("[data-detail-category]");
  const storyEl = container.querySelector("[data-detail-story]");
  const collectionLink = container.querySelector("[data-detail-collection-link]");
  const specFields = {
    caseDesign: container.querySelector("[data-detail-spec='caseDesign']"),
    dialDesign: container.querySelector("[data-detail-spec='dialDesign']"),
    strapMaterial: container.querySelector("[data-detail-spec='strapMaterial']"),
    displayType: container.querySelector("[data-detail-spec='displayType']"),
    movementStyle: container.querySelector("[data-detail-spec='movementStyle']")
  };

  const renderDetail = (id) => {
    const piece = pieces.find((p) => p.id === id) || pieces[0];
    if (!piece) return;

    if (imgMain) {
      imgMain.style.display = "block";
      imgMain.src = piece.image;
      imgMain.alt = piece.name;
    }
    if (imgSecondary) {
      imgSecondary.style.display = "block";
      imgSecondary.src = piece.galleryImage || piece.image;
      imgSecondary.alt = `${piece.name} close-up study`;
    }
    if (nameEl) nameEl.textContent = piece.name;
    if (catEl) catEl.textContent = piece.collection;
    if (storyEl) storyEl.textContent = piece.editorialStory;
    if (collectionLink) {
      collectionLink.href = piece.collectionPage;
      collectionLink.textContent = `Explore ${piece.collection}`;
    }

    Object.entries(specFields).forEach(([k, el]) => {
      if (el && piece.specs[k]) el.textContent = piece.specs[k];
    });

    if (selectorWrap) {
      selectorWrap.querySelectorAll(".spec-tab-btn").forEach((btn) => {
        btn.classList.toggle("is-active", btn.getAttribute("data-watch-id") === piece.id);
      });
    }
  };

  if (selectorWrap) {
    selectorWrap.innerHTML = pieces
      .map(
        (p) =>
          `<button type="button" class="spec-tab-btn" data-watch-id="${p.id}">${p.name}</button>`
      )
      .join("");
    selectorWrap.querySelectorAll(".spec-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-watch-id");
        renderDetail(id);
        const url = new URL(window.location.href);
        url.searchParams.set("watch", id);
        window.history.replaceState({}, "", url.toString());
      });
    });
  }

  renderDetail(requestedId);
}

/* 9. Showroom Enquiry Form Validation & Demo Submission Feedback */
function initEnquiryForm() {
  const forms = document.querySelectorAll("[data-enquiry-form]");
  if (!forms.length) return;

  forms.forEach((form) => {
    const dateInput = form.querySelector("input[name='visitDate']");
    if (dateInput) {
      const today = new Date().toISOString().split("T")[0];
      dateInput.setAttribute("min", today);
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let isValid = true;

      const setError = (name, message) => {
        const input = form.querySelector(`[name='${name}']`);
        const err = form.querySelector(`[data-error-for='${name}']`);
        if (input) input.classList.toggle("is-invalid", Boolean(message));
        if (err) err.textContent = message;
        if (message) isValid = false;
      };

      const fullName = (form.fullName?.value || "").trim();
      const email = (form.email?.value || "").trim();
      const phone = (form.phone?.value || "").trim();
      const collection = (form.collection?.value || "").trim();
      const visitDate = (form.visitDate?.value || "").trim();
      const visitTime = (form.visitTime?.value || "").trim();
      const message = (form.message?.value || "").trim();

      setError("fullName", fullName.length < 2 ? "Please enter your full name." : "");
      setError(
        "email",
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
          ? ""
          : "Please provide a valid email address."
      );
      setError(
        "phone",
        /^[+\d\s()-]{8,18}$/.test(phone)
          ? ""
          : "Please enter a valid contact number."
      );
      setError("collection", collection ? "" : "Please select a watch collection.");
      setError("visitDate", visitDate ? "" : "Please select a preferred visit date.");
      setError("visitTime", visitTime ? "" : "Please select a preferred time slot.");
      setError(
        "message",
        message.length < 5
          ? "Please share a brief note about your showroom visit."
          : ""
      );

      if (!isValid) return;

      const feedback = form.parentElement.querySelector(".form-feedback");
      if (feedback) {
        const summary = feedback.querySelector("[data-feedback-summary]");
        if (summary) {
          summary.textContent = `Thank you, ${fullName}. Your demo private showroom request for the ${collection} collection on ${visitDate} (${visitTime}) has been recorded. A Watch Store concierge would confirm your private salon appointment via ${email} or ${phone}.`;
        }
        feedback.classList.add("is-visible");
        feedback.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      form.reset();
    });
  });
}
