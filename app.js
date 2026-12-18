// Kesar & Kadhai — Interactive Journal Engine

(function () {
  "use strict";

  const STORAGE_KEY = "kesar_kadhai_saved_v1";
  const entries = window.JOURNAL_ENTRIES || [];
  const pantry = window.PANTRY_STAPLES || [];

  const state = {
    season: "all",
    type: "all",
    activeEntryId: null,
    activeServings: 4,
    cookMode: false,
    cookStep: 0,
    activePantryId: pantry[0]?.id || null,
    savedIds: loadSaved()
  };

  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function persistSaved() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.savedIds));
    } catch {
      // Ignore storage quota issues
    }
  }

  function isSaved(id) {
    return state.savedIds.includes(id);
  }

  function toggleSave(id) {
    if (isSaved(id)) {
      state.savedIds = state.savedIds.filter((item) => item !== id);
    } else {
      state.savedIds.unshift(id);
    }
    persistSaved();
    updateSavedBadge();
    renderCards();
    renderSavedDrawer();
    syncReaderSaveButton();
  }

  function formatQty(num) {
    if (typeof num !== "number" || Number.isNaN(num)) return "";
    const rounded = Math.round(num * 4) / 4;
    const whole = Math.floor(rounded);
    const frac = rounded - whole;
    const fracMap = { 0.25: "¼", 0.5: "½", 0.75: "¾" };
    if (frac === 0) return String(whole);
    if (whole === 0) return fracMap[frac] || String(rounded);
    return `${whole} ${fracMap[frac] || ""}`.trim();
  }

  // DOM References
  const grid = document.getElementById("entries-grid");
  const resultsCount = document.getElementById("results-count");
  const savedCountEl = document.getElementById("saved-count");
  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  const readerModal = document.getElementById("reader-modal");
  const readerContent = document.getElementById("reader-content");
  const readerTopbarMeta = document.getElementById("reader-topbar-meta");
  const readerSaveBtn = document.getElementById("reader-save-btn");
  const readerSaveLabel = document.getElementById("reader-save-label");
  const readerCookModeBtn = document.getElementById("reader-cook-mode-btn");
  const readerPrintBtn = document.getElementById("reader-print-btn");

  const searchModal = document.getElementById("search-modal");
  const searchInput = document.getElementById("search-input");
  const searchResults = document.getElementById("search-results");

  const savedModal = document.getElementById("saved-modal");
  const savedList = document.getElementById("saved-list");

  const pantryList = document.getElementById("pantry-list");
  const pantryDetail = document.getElementById("pantry-detail");

  const newsletterForm = document.getElementById("newsletter-form");
  const newsletterEmail = document.getElementById("newsletter-email");
  const newsletterFeedback = document.getElementById("newsletter-feedback");

  // Sticky Header Shadow
  window.addEventListener("scroll", () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 24);
  }, { passive: true });

  // Mobile Menu
  menuToggle?.addEventListener("click", () => {
    const isHidden = mobileNav.hasAttribute("hidden");
    if (isHidden) {
      mobileNav.removeAttribute("hidden");
      menuToggle.setAttribute("aria-expanded", "true");
    } else {
      mobileNav.setAttribute("hidden", "");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });

  mobileNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileNav.setAttribute("hidden", "");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  // Update Saved Count
  function updateSavedBadge() {
    if (savedCountEl) {
      savedCountEl.textContent = String(state.savedIds.length);
    }
  }

  // Render Seasonal Cards
  function getFilteredEntries() {
    return entries.filter((entry) => {
      const seasonOk = state.season === "all" || entry.season === state.season;
      const typeOk = state.type === "all" || entry.type === state.type;
      return seasonOk && typeOk;
    });
  }

  function renderCards() {
    if (!grid) return;
    const list = getFilteredEntries();
    const label = state.season === "all" ? "all seasons" : `${state.season.toLowerCase()} season`;
    if (resultsCount) {
      resultsCount.textContent = `Showing ${list.length} ${list.length === 1 ? "feature" : "features"} from ${label}`;
    }

    if (list.length === 0) {
      grid.classList.remove("card-grid--editorial", "card-grid--two");
      grid.innerHTML = `
        <div class="empty-state">
          <p class="eyebrow">Nothing in this chapter yet</p>
          <p>Try switching back to All Seasons or viewing both Stories &amp; Recipes.</p>
          <button class="btn btn--ghost" id="reset-filters-btn" type="button">Reset Filters</button>
        </div>
      `;
      document.getElementById("reset-filters-btn")?.addEventListener("click", () => {
        state.season = "all";
        state.type = "all";
        syncFilterUI();
        renderCards();
      });
      return;
    }

    grid.classList.toggle("card-grid--editorial", list.length === 10);
    grid.classList.toggle("card-grid--two", list.length === 2);

    grid.innerHTML = list.map((entry) => {
      const saved = isSaved(entry.id);
      const badgeText = entry.type === "story" ? "Editorial Story" : `${entry.prepTime} prep`;
      return `
        <article class="entry-card">
          <div class="entry-card__media">
            <button class="entry-card__img-btn" data-open-entry="${entry.id}" aria-label="Open ${entry.title}">
              <img src="${entry.image}" alt="${entry.imageAlt}" loading="lazy" />
            </button>
            <button class="card-save-btn ${saved ? "is-saved" : ""}" data-save-entry="${entry.id}" aria-label="${saved ? "Remove from saved" : "Save"} ${entry.title}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
            </button>
            <span class="entry-card__badge">${badgeText}</span>
          </div>
          <div class="entry-card__body">
            <p class="entry-card__eyebrow">${entry.season} &middot; ${entry.region}</p>
            <h3 class="entry-card__title">
              <button data-open-entry="${entry.id}">${entry.title}</button>
            </h3>
            <p class="entry-card__excerpt">${entry.excerpt}</p>
            <div class="entry-card__footer">
              <span>${entry.readTime}</span>
              <button class="entry-card__open" data-open-entry="${entry.id}">
                ${entry.type === "story" ? "Read Story" : "View Recipe"} &rarr;
              </button>
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  function syncFilterUI() {
    document.querySelectorAll(".filter-pill").forEach((btn) => {
      const active = btn.dataset.season === state.season;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".type-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.type === state.type);
    });
  }

  // Filter Event Listeners
  document.querySelectorAll(".filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.season = btn.dataset.season;
      syncFilterUI();
      renderCards();
    });
  });

  document.querySelectorAll(".type-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.type = btn.dataset.type;
      syncFilterUI();
      renderCards();
    });
  });

  document.querySelectorAll("[data-jump-season]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.season = btn.dataset.jumpSeason;
      state.type = "all";
      syncFilterUI();
      renderCards();
      document.getElementById("seasonal-archive")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  // Pantry Interactive Glossary
  function renderPantry() {
    if (!pantryList || !pantryDetail) return;
    pantryList.innerHTML = pantry.map((item) => {
      const active = item.id === state.activePantryId;
      return `
        <button class="pantry-tab ${active ? "is-active" : ""}" data-pantry-id="${item.id}" role="tab" aria-selected="${active}">
          <span class="pantry-tab__name">${item.name}</span>
          <span class="pantry-tab__hindi">${item.localName}</span>
        </button>
      `;
    }).join("");

    const current = pantry.find((item) => item.id === state.activePantryId) || pantry[0];
    if (!current) return;

    pantryDetail.innerHTML = `
      <p class="pantry-detail__kicker">${current.origin}</p>
      <h3 class="pantry-detail__title">${current.name}</h3>
      <p class="pantry-detail__subtitle">${current.localName}</p>
      <p class="pantry-detail__desc">${current.notes}</p>
      <div class="pantry-meta-grid">
        <div>
          <span class="pantry-meta-label">How to Bloom</span>
          <span class="pantry-meta-val">${current.bloom}</span>
        </div>
        <div>
          <span class="pantry-meta-label">Classic Pairings</span>
          <span class="pantry-meta-val">${current.pairings}</span>
        </div>
      </div>
    `;
  }

  pantryList?.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-pantry-id]");
    if (!tab) return;
    state.activePantryId = tab.dataset.pantryId;
    renderPantry();
  });

  // Global Delegated Clicks for Opening/Saving Entries
  document.addEventListener("click", (e) => {
    const openBtn = e.target.closest("[data-open-entry]");
    if (openBtn) {
      openReader(openBtn.dataset.openEntry);
      return;
    }
    const saveBtn = e.target.closest("[data-save-entry]");
    if (saveBtn) {
      e.stopPropagation();
      toggleSave(saveBtn.dataset.saveEntry);
    }
  });

  // Reader Modal
  function openModal(el) {
    el.removeAttribute("hidden");
    document.body.classList.add("modal-open");
  }

  function closeModal(el) {
    el.setAttribute("hidden", "");
    const anyOpen = [readerModal, searchModal, savedModal].some((m) => m && !m.hasAttribute("hidden"));
    if (!anyOpen) {
      document.body.classList.remove("modal-open");
    }
  }

  function openReader(id) {
    const entry = entries.find((item) => item.id === id);
    if (!entry) return;
    closeModal(searchModal);
    closeModal(savedModal);
    state.activeEntryId = id;
    state.activeServings = entry.baseServings || 4;
    state.cookMode = false;
    state.cookStep = 0;

    renderReader(entry);
    openModal(readerModal);
    readerContent.scrollTop = 0;
  }

  function syncReaderSaveButton() {
    if (!state.activeEntryId || !readerSaveBtn) return;
    const saved = isSaved(state.activeEntryId);
    readerSaveBtn.classList.toggle("is-saved", saved);
    if (readerSaveLabel) {
      readerSaveLabel.textContent = saved ? "Saved" : "Save";
    }
  }

  function renderReader(entry) {
    readerTopbarMeta.textContent = `${entry.season} · ${entry.category}`;
    syncReaderSaveButton();

    const hasRecipe = Array.isArray(entry.ingredients) && entry.ingredients.length > 0 && Array.isArray(entry.steps) && entry.steps.length > 0;
    const cookLabel = readerCookModeBtn.querySelector("span");
    if (hasRecipe) {
      readerCookModeBtn.removeAttribute("hidden");
      readerCookModeBtn.classList.toggle("is-active", state.cookMode);
      if (cookLabel) cookLabel.textContent = state.cookMode ? "Full View" : "Cook Mode";
    } else {
      readerCookModeBtn.setAttribute("hidden", "");
    }

    if (state.cookMode && hasRecipe) {
      const total = entry.steps.length;
      const pct = ((state.cookStep + 1) / total) * 100;
      readerContent.innerHTML = `
        <div class="cook-mode-view">
          <p class="eyebrow">Step-by-Step Cook Mode &middot; ${entry.title}</p>
          <div class="cook-mode-progress"><div class="cook-mode-progress__bar" style="width:${pct}%"></div></div>
          <p class="cook-mode-step-label">Step ${String(state.cookStep + 1).padStart(2, "0")} of ${String(total).padStart(2, "0")}</p>
          <p class="cook-mode-text">${entry.steps[state.cookStep]}</p>
          <div class="cook-mode-nav">
            <button class="btn btn--ghost" id="cook-prev" type="button" ${state.cookStep === 0 ? "disabled" : ""}>&larr; Previous</button>
            <button class="btn btn--secondary" id="cook-exit" type="button">Full Recipe</button>
            <button class="btn btn--primary" id="cook-next" type="button">
              ${state.cookStep === total - 1 ? "Done Cooking" : "Next Step →"}
            </button>
          </div>
        </div>
      `;
      document.getElementById("cook-prev")?.addEventListener("click", () => {
        if (state.cookStep > 0) { state.cookStep -= 1; renderReader(entry); }
      });
      document.getElementById("cook-next")?.addEventListener("click", () => {
        if (state.cookStep < total - 1) { state.cookStep += 1; renderReader(entry); }
        else { state.cookMode = false; renderReader(entry); }
      });
      document.getElementById("cook-exit")?.addEventListener("click", () => {
        state.cookMode = false;
        renderReader(entry);
      });
      return;
    }

    const scale = state.activeServings / (entry.baseServings || 4);
    const servingOptions = [2, 4, 6, 8];

    const statsHtml = entry.type === "recipe" ? `
      <div class="recipe-stats">
        <div><span class="recipe-stat__label">Prep Time</span><span class="recipe-stat__val">${entry.prepTime}</span></div>
        <div><span class="recipe-stat__label">Cook Time</span><span class="recipe-stat__val">${entry.cookTime}</span></div>
        <div><span class="recipe-stat__label">Servings</span><span class="recipe-stat__val">${state.activeServings}</span></div>
        <div><span class="recipe-stat__label">Level</span><span class="recipe-stat__val">${entry.difficulty}</span></div>
      </div>
    ` : "";

    const ingredientsHtml = hasRecipe ? entry.ingredients.map((ing, idx) => {
      const scaledQty = typeof ing.qty === "number" ? formatQty(ing.qty * scale) : "";
      const text = [scaledQty, ing.unit, ing.item].filter(Boolean).join(" ");
      return `
        <li class="ingredient-item">
          <label for="ing-${idx}">
            <input type="checkbox" id="ing-${idx}" />
            <span>${text}</span>
          </label>
        </li>
      `;
    }).join("") : "";

    const recipeSectionHtml = hasRecipe ? `
      <div class="recipe-grid">
        <div>
          <h3 class="recipe-block-title">${entry.type === "story" ? "Accompanying Ritual" : "Ingredients"}</h3>
          <div class="servings-bar">
            <span>Adjust servings:</span>
            <div class="servings-controls" role="group" aria-label="Scale servings">
              ${servingOptions.map((n) => `
                <button class="serving-btn ${n === state.activeServings ? "is-active" : ""}" data-scale-servings="${n}" type="button">${n}</button>
              `).join("")}
            </div>
          </div>
          <ul class="ingredient-list">${ingredientsHtml}</ul>
        </div>
        <div>
          <h3 class="recipe-block-title">${entry.type === "story" ? "Notes from the Kitchen" : "Method"}</h3>
          <ol class="steps-list">
            ${entry.steps.map((step) => `<li>${step}</li>`).join("")}
          </ol>
          ${entry.chefNote ? `<div class="chef-note"><strong>Kitchen Note</strong><p>${entry.chefNote}</p></div>` : ""}
        </div>
      </div>
    ` : "";

    readerContent.innerHTML = `
      <div class="reader-hero">
        <p class="eyebrow">${entry.season} &middot; ${entry.region}</p>
        <h2 class="reader-title" id="reader-title">${entry.title}</h2>
        <p class="reader-subtitle">${entry.excerpt}</p>
        <div class="reader-byline">
          <span>By ${entry.author}</span>
          <span>${entry.readTime}</span>
          <span>${entry.type === "story" ? "Editorial Essay" : "Tested Recipe"}</span>
        </div>
      </div>
      <img class="reader-image" src="${entry.image}" alt="${entry.imageAlt}" />
      <div class="reader-prose">
        ${entry.intro.map((p, i) => `<p class="${i === 0 ? "drop-cap" : ""}">${p}</p>`).join("")}
        ${entry.pullQuote ? `<blockquote class="pull-quote">&ldquo;${entry.pullQuote}&rdquo;</blockquote>` : ""}
      </div>
      ${statsHtml}
      ${recipeSectionHtml}
    `;

    // Bind interactive checkboxes and serving scaler
    readerContent.querySelectorAll(".ingredient-item input").forEach((box) => {
      box.addEventListener("change", () => {
        box.closest(".ingredient-item")?.classList.toggle("is-checked", box.checked);
      });
    });

    readerContent.querySelectorAll("[data-scale-servings]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeServings = Number(btn.dataset.scaleServings);
        renderReader(entry);
      });
    });
  }

  readerSaveBtn?.addEventListener("click", () => {
    if (state.activeEntryId) toggleSave(state.activeEntryId);
  });

  readerCookModeBtn?.addEventListener("click", () => {
    const entry = entries.find((item) => item.id === state.activeEntryId);
    if (!entry) return;
    state.cookMode = !state.cookMode;
    renderReader(entry);
  });

  readerPrintBtn?.addEventListener("click", () => window.print());

  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", () => closeModal(readerModal));
  });

  // Search Modal
  function renderSearch(query) {
    const q = (query || "").trim().toLowerCase();
    const matches = q
      ? entries.filter((item) => {
          const haystack = [
            item.title,
            item.excerpt,
            item.region,
            item.season,
            item.category,
            item.author,
            ...(item.ingredients || []).map((i) => i.item)
          ].join(" ").toLowerCase();
          return haystack.includes(q);
        })
      : entries;

    if (matches.length === 0) {
      searchResults.innerHTML = `<p style="padding:1.5rem 0;color:#6C5F53;text-align:center;">No stories or recipes matched &ldquo;${query}&rdquo;. Try searching for cardamom, dal, or winter.</p>`;
      return;
    }

    searchResults.innerHTML = matches.map((entry) => `
      <button class="search-item" data-open-entry="${entry.id}" type="button">
        <img src="${entry.image}" alt="${entry.imageAlt}" />
        <span>
          <span class="search-item__title">${entry.title}</span>
          <span class="search-item__meta">${entry.type} &middot; ${entry.season} &middot; ${entry.region}</span>
        </span>
      </button>
    `).join("");
  }

  document.getElementById("search-open-btn")?.addEventListener("click", () => {
    openModal(searchModal);
    renderSearch(searchInput.value);
    setTimeout(() => searchInput.focus(), 50);
  });

  document.querySelectorAll("[data-close-search]").forEach((el) => {
    el.addEventListener("click", () => closeModal(searchModal));
  });

  searchInput?.addEventListener("input", () => renderSearch(searchInput.value));

  document.querySelectorAll("[data-search-term]").forEach((chip) => {
    chip.addEventListener("click", () => {
      searchInput.value = chip.dataset.searchTerm;
      renderSearch(searchInput.value);
      searchInput.focus();
    });
  });

  // Saved Drawer
  function renderSavedDrawer() {
    if (!savedList) return;
    if (state.savedIds.length === 0) {
      savedList.innerHTML = `
        <p style="color:#6C5F53;margin-top:1.5rem;">Your notebook is empty for now. Tap the bookmark ribbon on any story or recipe to keep it close for your next Sunday cook.</p>
      `;
      return;
    }
    savedList.innerHTML = state.savedIds.map((id) => {
      const entry = entries.find((item) => item.id === id);
      if (!entry) return "";
      return `
        <div class="saved-item">
          <img src="${entry.image}" alt="${entry.imageAlt}" />
          <div class="saved-item__info">
            <button class="saved-item__title" data-open-entry="${entry.id}" type="button">${entry.title}</button>
            <span class="saved-item__meta">${entry.season} &middot; ${entry.readTime}</span>
          </div>
          <button class="saved-remove" data-save-entry="${entry.id}" aria-label="Remove ${entry.title}">&times;</button>
        </div>
      `;
    }).join("");
  }

  document.getElementById("saved-open-btn")?.addEventListener("click", () => {
    renderSavedDrawer();
    openModal(savedModal);
  });

  document.querySelectorAll("[data-close-saved]").forEach((el) => {
    el.addEventListener("click", () => closeModal(savedModal));
  });

  // Keyboard Shortcuts (Escape & Cmd/Ctrl+K)
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal(readerModal);
      closeModal(searchModal);
      closeModal(savedModal);
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openModal(searchModal);
      renderSearch(searchInput.value);
      setTimeout(() => searchInput.focus(), 50);
    }
  });

  // Newsletter Form
  newsletterForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = newsletterEmail.value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    newsletterFeedback.classList.remove("is-success", "is-error");
    if (!valid) {
      newsletterFeedback.textContent = "Please enter a valid email address to receive the Sunday Letter.";
      newsletterFeedback.classList.add("is-error");
      newsletterEmail.focus();
      return;
    }
    newsletterFeedback.textContent = `Welcome to the table, ${email}. Your first seasonal dispatch arrives this Sunday morning.`;
    newsletterFeedback.classList.add("is-success");
    newsletterForm.reset();
  });

  // Initial Render
  updateSavedBadge();
  renderCards();
  renderPantry();
})();
