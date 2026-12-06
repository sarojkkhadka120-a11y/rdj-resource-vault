const STATE = {
  data: null,
  category: "all",
  query: "",
  activeSlug: null,
  saved: new Set(JSON.parse(localStorage.getItem("rdj_saved_ids") || "[]")),
};

const els = {
  hero: document.getElementById("heroSection"),
  episodesRail: document.getElementById("episodesRail"),
  resourcesGrid: document.getElementById("resourcesGrid"),
  resourcesHeading: document.getElementById("resourcesHeading"),
  epCountPill: document.getElementById("epCountPill"),
  resCountPill: document.getElementById("resCountPill"),
  activeFilterLabel: document.getElementById("activeFilterLabel"),
  emptyState: document.getElementById("emptyState"),
  episodeFocus: document.getElementById("episodeFocus"),
  searchInput: document.getElementById("searchInput"),
  savedCountBadge: document.getElementById("savedCountBadge"),
  latestDropBtn: document.getElementById("latestDropBtn"),
  showAllEpsBtn: document.getElementById("showAllEpsBtn"),
  resetSearchBtn: document.getElementById("resetSearchBtn"),
  brandHomeLink: document.getElementById("brandHomeLink"),
  subscribeCta: document.getElementById("subscribeCta"),
  footerYt: document.getElementById("footerYt"),
  footerIg: document.getElementById("footerIg"),
  footerTt: document.getElementById("footerTt"),
  toast: document.getElementById("toast"),
};

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { els.toast.hidden = true; }, 2200);
}

function saveBookmarks() {
  localStorage.setItem("rdj_saved_ids", JSON.stringify([...STATE.saved]));
  const count = STATE.saved.size;
  els.savedCountBadge.textContent = String(count);
  els.savedCountBadge.hidden = count === 0;
}

function escapeHtml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function getAllResources() {
  const out = [];
  for (const ep of STATE.data.episodes) {
    for (const res of ep.resources) {
      out.push({ ...res, episodeSlug: ep.slug, episodeNumber: ep.number, episodeTitle: ep.shortTitle || ep.title });
    }
  }
  return out;
}

function renderResourceCard(res) {
  const isSaved = STATE.saved.has(res.id);
  return `
    <article class="resource-card">
      <div class="resource-top">
        <div class="resource-icon-wrap">
          <img src="${escapeHtml(res.icon)}" alt="${escapeHtml(res.name)}" loading="lazy" />
        </div>
        <div class="resource-info">
          <div class="resource-header-row">
            <span class="pill-badge">${escapeHtml(res.badge || res.tag)}</span>
            <h3 class="resource-name">${escapeHtml(res.name)}</h3>
            <span class="resource-ep-chip">${escapeHtml(res.episodeNumber)}</span>
          </div>
          <p class="resource-summary">${escapeHtml(res.summary)}</p>
        </div>
      </div>
      <div class="resource-footer">
        <span class="ui-meta">${escapeHtml(res.tag)}</span>
        <div class="resource-actions">
          <button class="save-btn ${isSaved ? "is-saved" : ""}" data-save-id="${escapeHtml(res.id)}" type="button" title="${isSaved ? "Remove bookmark" : "Save link"}">
            <svg viewBox="0 0 24 24" fill="${isSaved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
          </button>
          <a class="button-primary" href="${escapeHtml(res.url)}" target="_blank" rel="noopener noreferrer">Open Link</a>
        </div>
      </div>
    </article>
  `;
}

function renderHero() {
  const featured = STATE.data.episodes.find((e) => e.featured) || STATE.data.episodes[0];
  if (!featured) return;
  const dmUrl = `${window.location.origin}/${featured.slug}`;
  els.hero.innerHTML = `
    <img class="hero-bg" src="${escapeHtml(featured.heroImage)}" alt="${escapeHtml(featured.title)}" />
    <div class="hero-scrim"></div>
    <div class="hero-inner">
      <div class="hero-meta-row">
        <span class="pill-badge is-primary">NEW DROP · ${escapeHtml(featured.number)}</span>
        <span class="pill-badge">${featured.resources.length} Links Inside</span>
      </div>
      <h1 class="hero-display">${escapeHtml(featured.title)}</h1>
      <p class="hero-desc">${escapeHtml(featured.summary)}</p>
      <div class="hero-actions">
        <button class="button-primary" type="button" data-open-ep="${escapeHtml(featured.slug)}">Open ${featured.resources.length} Links</button>
        <button class="button-secondary" type="button" data-copy-url="${escapeHtml(dmUrl)}">Copy Direct Link</button>
      </div>
    </div>
  `;
}

function renderEpisodesRail() {
  const eps = STATE.data.episodes;
  els.epCountPill.textContent = String(eps.length);
  els.episodesRail.innerHTML = eps.map((ep) => `
      <button class="episode-tile ${STATE.activeSlug === ep.slug ? "is-selected" : ""}" type="button" data-open-ep="${escapeHtml(ep.slug)}">
        <img src="${escapeHtml(ep.tileImage)}" alt="${escapeHtml(ep.title)}" loading="lazy" />
        <div class="episode-tile-scrim"></div>
        <div class="episode-tile-top">
          <span class="pill-badge is-primary">${escapeHtml(ep.number)}</span>
          <span class="pill-badge">${ep.resources.length} links</span>
        </div>
        <div class="episode-tile-body">
          <div class="episode-tile-title">${escapeHtml(ep.shortTitle || ep.title)}</div>
          <div class="episode-tile-sub">${escapeHtml(ep.date)}</div>
        </div>
      </button>
    `).join("");
}

function renderEpisodeFocus() {
  if (!STATE.activeSlug) {
    els.episodeFocus.hidden = true;
    els.episodeFocus.innerHTML = "";
    return;
  }
  const ep = STATE.data.episodes.find((e) => e.slug === STATE.activeSlug);
  if (!ep) { els.episodeFocus.hidden = true; return; }
  const shareUrl = `${window.location.origin}/${ep.slug}`;
  const cards = ep.resources.map((r) => renderResourceCard({ ...r, episodeSlug: ep.slug, episodeNumber: ep.number, episodeTitle: ep.shortTitle || ep.title })).join("");
  els.episodeFocus.hidden = false;
  els.episodeFocus.innerHTML = `
    <div class="episode-focus-card">
      <div class="focus-head">
        <div>
          <div class="hero-meta-row">
            <span class="pill-badge is-primary">${escapeHtml(ep.number)}</span>
            <span class="pill-badge">${ep.resources.length} Links</span>
            ${ep.dmKeyword ? `<span class="resource-ep-chip">DM Keyword: ${escapeHtml(ep.dmKeyword)}</span>` : ""}
          </div>
          <h2 class="focus-title">${escapeHtml(ep.title)}</h2>
          <p class="focus-sub">${escapeHtml(ep.summary)}</p>
        </div>
        <div class="focus-actions">
          <button class="button-secondary" type="button" data-copy-url="${escapeHtml(shareUrl)}">Copy Episode Link</button>
          <button class="button-tertiary" type="button" id="closeFocusBtn">All Episodes</button>
        </div>
      </div>
      <div class="resources-grid">${cards}</div>
    </div>
  `;
}

function renderResources() {
  const q = STATE.query.trim().toLowerCase();
  let items = getAllResources();
  if (STATE.category === "saved") {
    items = items.filter((r) => STATE.saved.has(r.id));
    els.resourcesHeading.textContent = "Saved Links";
  } else if (STATE.category !== "all") {
    items = items.filter((r) => r.category === STATE.category);
    const labelMap = { "claude-skills": "Claude Skills", "ai-tools": "AI Tools", "open-source": "Open Source Repos" };
    els.resourcesHeading.textContent = labelMap[STATE.category] || "Resources";
  } else {
    els.resourcesHeading.textContent = "All Resources";
  }
  if (q) {
    items = items.filter((r) => `${r.name} ${r.summary} ${r.tag} ${r.episodeTitle} ${r.episodeNumber}`.toLowerCase().includes(q));
  }
  els.resCountPill.textContent = String(items.length);
  els.activeFilterLabel.textContent = q
    ? `Showing matches for "${STATE.query.trim()}"`
    : `${STATE.data.episodes.length} episode${STATE.data.episodes.length === 1 ? "" : "s"} · 3 drops/week`;
  if (items.length === 0) {
    els.resourcesGrid.innerHTML = "";
    els.emptyState.hidden = false;
  } else {
    els.emptyState.hidden = true;
    els.resourcesGrid.innerHTML = items.map(renderResourceCard).join("");
  }
}

function syncActiveButtons() {
  document.querySelectorAll("[data-nav]").forEach((btn) => btn.classList.toggle("is-active", btn.dataset.nav === STATE.category));
  document.querySelectorAll("[data-cat]").forEach((btn) => btn.classList.toggle("is-active", btn.dataset.cat === STATE.category));
}

function openEpisode(slug, pushHistory = true) {
  STATE.activeSlug = slug;
  if (pushHistory) window.history.pushState({ slug }, "", slug ? `/${slug}` : "/");
  renderEpisodeFocus();
  renderEpisodesRail();
  if (slug) window.scrollTo({ top: 0, behavior: "smooth" });
}

function resolveRouteFromUrl() {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, "");
  if (!path) { STATE.activeSlug = null; return; }
  const match = STATE.data.episodes.find((e) => e.slug.toLowerCase() === path.toLowerCase());
  STATE.activeSlug = match ? match.slug : null;
}

function bindEvents() {
  document.addEventListener("click", async (e) => {
    const epBtn = e.target.closest("[data-open-ep]");
    if (epBtn) { openEpisode(epBtn.dataset.openEp, true); return; }
    const copyBtn = e.target.closest("[data-copy-url]");
    if (copyBtn) {
      try { await navigator.clipboard.writeText(copyBtn.dataset.copyUrl); showToast("Direct link copied to clipboard"); }
      catch { showToast(copyBtn.dataset.copyUrl); }
      return;
    }
    const saveBtn = e.target.closest("[data-save-id]");
    if (saveBtn) {
      const id = saveBtn.dataset.saveId;
      if (STATE.saved.has(id)) { STATE.saved.delete(id); showToast("Removed from Saved"); }
      else { STATE.saved.add(id); showToast("Saved to your bookmarks"); }
      saveBookmarks();
      renderEpisodeFocus();
      renderResources();
      return;
    }
    if (e.target.closest("#closeFocusBtn")) { openEpisode(null, true); return; }
    const navBtn = e.target.closest("[data-nav], [data-cat]");
    if (navBtn) {
      STATE.category = navBtn.dataset.nav || navBtn.dataset.cat;
      syncActiveButtons();
      renderResources();
    }
  });
  els.searchInput.addEventListener("input", (e) => { STATE.query = e.target.value; renderResources(); });
  els.latestDropBtn.addEventListener("click", () => { if (STATE.data?.episodes?.[0]) openEpisode(STATE.data.episodes[0].slug, true); });
  els.showAllEpsBtn.addEventListener("click", () => { openEpisode(null, true); STATE.category = "all"; STATE.query = ""; els.searchInput.value = ""; syncActiveButtons(); renderResources(); });
  els.resetSearchBtn.addEventListener("click", () => { STATE.category = "all"; STATE.query = ""; els.searchInput.value = ""; syncActiveButtons(); renderResources(); });
  els.brandHomeLink.addEventListener("click", (e) => { e.preventDefault(); openEpisode(null, true); });
  window.addEventListener("popstate", () => { resolveRouteFromUrl(); renderEpisodeFocus(); renderEpisodesRail(); });
  window.addEventListener("keydown", (e) => { if (e.key === "/" && document.activeElement !== els.searchInput) { e.preventDefault(); els.searchInput.focus(); } });
}

async function init() {
  const res = await fetch("/data/episodes.json");
  STATE.data = await res.json();
  if (STATE.data.brand) {
    els.subscribeCta.href = STATE.data.brand.subscribeUrl;
    els.footerYt.href = STATE.data.brand.subscribeUrl;
    els.footerIg.href = STATE.data.brand.instagramUrl;
    els.footerTt.href = STATE.data.brand.tiktokUrl;
  }
  saveBookmarks();
  resolveRouteFromUrl();
  renderHero();
  renderEpisodesRail();
  renderEpisodeFocus();
  renderResources();
  syncActiveButtons();
  bindEvents();
}

init();
