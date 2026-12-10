// 世界各國主力戰車機體資料庫 — 純 JavaScript 單頁應用程式（SPA）核心邏輯

import { TANKS_DATA, REGIONS_META } from "./tanks-data.js";
import { renderFlag } from "./flags.js";
import { renderTankBlueprint } from "./blueprints.js";

const STORAGE_KEYS = {
  theme: "mbt_atlas_theme",
  compare: "mbt_atlas_compare_ids"
};

const MAX_COMPARE = 3;

const state = {
  view: "catalog",
  query: "",
  region: "all",
  generation: "all",
  sort: "default",
  compareIds: [],
  activeModalTankId: null,
  modalVisualMode: "photo",
  theme: "light"
};

const dom = {
  views: {
    catalog: document.getElementById("view-catalog"),
    countries: document.getElementById("view-countries"),
    compare: document.getElementById("view-compare"),
    deploy: document.getElementById("view-deploy")
  },
  navLinks: document.querySelectorAll("[data-nav]"),
  headerCompareBtn: document.getElementById("header-compare-btn"),
  headerCompareCount: document.getElementById("header-compare-count"),
  searchInput: document.getElementById("search-input"),
  sortSelect: document.getElementById("sort-select"),
  themeToggleBtn: document.getElementById("theme-toggle-btn"),
  regionBar: document.getElementById("region-filter-bar"),
  genBar: document.getElementById("gen-filter-bar"),
  resultCounter: document.getElementById("result-counter"),
  tankGrid: document.getElementById("tank-grid"),
  emptyState: document.getElementById("empty-state"),
  resetFiltersBtn: document.getElementById("reset-filters-btn"),
  countriesContainer: document.getElementById("countries-container"),
  compareSelectorBar: document.getElementById("compare-selector-bar"),
  compareBoard: document.getElementById("compare-board"),
  clearCompareBtn: document.getElementById("clear-compare-btn"),
  compareTray: document.getElementById("compare-tray"),
  compareTrayItems: document.getElementById("compare-tray-items"),
  trayClearBtn: document.getElementById("tray-clear-btn"),
  trayOpenBtn: document.getElementById("tray-open-btn"),
  modal: document.getElementById("tank-modal"),
  modalCountryLine: document.getElementById("modal-country-line"),
  modalBody: document.getElementById("modal-body"),
  modalCloseBtn: document.getElementById("modal-close-btn"),
  modalPrevBtn: document.getElementById("modal-prev-btn"),
  modalNextBtn: document.getElementById("modal-next-btn")
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getTankById(id) {
  return TANKS_DATA.find((t) => t.id === id) || null;
}

function loadSavedState() {
  try {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
    if (savedTheme === "dark" || savedTheme === "light") {
      state.theme = savedTheme;
    }
    const savedCompare = JSON.parse(localStorage.getItem(STORAGE_KEYS.compare) || "[]");
    if (Array.isArray(savedCompare)) {
      state.compareIds = savedCompare.filter((id) => Boolean(getTankById(id))).slice(0, MAX_COMPARE);
    }
  } catch {
    state.compareIds = [];
  }
}

function saveCompareIds() {
  try {
    localStorage.setItem(STORAGE_KEYS.compare, JSON.stringify(state.compareIds));
  } catch {
    // 忽略隱私模式儲存限制
  }
}

function applyTheme(theme) {
  state.theme = theme;
  const isDark = theme === "dark";
  document.documentElement.classList.toggle("dark", isDark);
  if (dom.themeToggleBtn) {
    dom.themeToggleBtn.textContent = isDark ? "切換典藏紙本" : "切換夜間藍圖";
    dom.themeToggleBtn.setAttribute("aria-pressed", String(isDark));
  }
  try {
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  } catch {
    // 忽略隱私模式儲存限制
  }
}

function getFilteredTanks() {
  const q = state.query.trim().toLowerCase();
  const filtered = TANKS_DATA.filter((tank) => {
    if (state.region !== "all" && tank.region !== state.region) {
      return false;
    }
    if (state.generation !== "all" && tank.generation !== state.generation) {
      return false;
    }
    if (!q) {
      return true;
    }
    const haystack = [
      tank.name,
      tank.enName,
      tank.country,
      tank.countryCode,
      tank.region,
      tank.mainGun,
      tank.armor,
      tank.aps,
      tank.manufacturer,
      tank.code
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });

  const sorted = [...filtered];
  if (state.sort === "year-desc") {
    sorted.sort((a, b) => b.serviceYear - a.serviceYear);
  } else if (state.sort === "weight-desc") {
    sorted.sort((a, b) => b.weightTons - a.weightTons);
  } else if (state.sort === "speed-desc") {
    sorted.sort((a, b) => b.speedKmh - a.speedKmh);
  } else if (state.sort === "power-desc") {
    sorted.sort((a, b) => b.horsepower - a.horsepower);
  }
  return sorted;
}

function renderMediaBlock(tank, altPrefix = "") {
  if (tank.photo) {
    return `
      <img
        src="${escapeHtml(tank.photo)}"
        alt="${escapeHtml(altPrefix + tank.country + " " + tank.name)}"
        referrerpolicy="no-referrer"
        loading="lazy"
        data-fallback-tank="${escapeHtml(tank.id)}"
      />
      <div class="tank-media-scrim"></div>
      <div class="tank-media-caption">
        <span>${escapeHtml(tank.photoCaption)}</span>
        <span class="mono">${escapeHtml(tank.code)}</span>
      </div>
    `;
  }
  return renderTankBlueprint(tank);
}

function bindImageFallbacks(container) {
  const imgs = container.querySelectorAll("img[data-fallback-tank]");
  imgs.forEach((img) => {
    img.addEventListener("error", () => {
      const tank = getTankById(img.dataset.fallbackTank);
      if (tank && img.parentElement) {
        img.parentElement.innerHTML = renderTankBlueprint(tank);
      }
    });
  });
}

function renderCatalog() {
  const tanks = getFilteredTanks();
  dom.resultCounter.textContent = `顯示 ${tanks.length} / ${TANKS_DATA.length} 款主力戰車`;

  if (tanks.length === 0) {
    dom.tankGrid.innerHTML = "";
    dom.emptyState.hidden = false;
    return;
  }

  dom.emptyState.hidden = true;
  dom.tankGrid.innerHTML = tanks
    .map((tank) => {
      const isCompared = state.compareIds.includes(tank.id);
      return `
        <article class="tank-card" data-tank-card="${escapeHtml(tank.id)}">
          <div class="tank-card-media" data-open-tank="${escapeHtml(tank.id)}" role="button" tabindex="0" aria-label="檢視 ${escapeHtml(tank.name)} 詳細檔案">
            ${renderMediaBlock(tank)}
          </div>
          <div class="tank-card-body">
            <div class="tank-country-row">
              ${renderFlag(tank.countryCode)}
              <span>${escapeHtml(tank.country)}</span>
              <span aria-hidden="true">·</span>
              <span>${escapeHtml(tank.region)}</span>
              <span aria-hidden="true">·</span>
              <span class="mono">${escapeHtml(tank.countryCode)}</span>
            </div>

            <div>
              <h3 class="tank-card-title">${escapeHtml(tank.name)}</h3>
              <p class="tank-card-subtitle">${escapeHtml(tank.enName)}</p>
            </div>

            <div class="tank-meta-line">
              <span>${escapeHtml(tank.generation)}</span>
              <span aria-hidden="true">·</span>
              <span class="tabular-nums">${tank.serviceYear} 年式</span>
              <span aria-hidden="true">·</span>
              <span>${escapeHtml(tank.crew.split("（")[0])}</span>
            </div>

            <div class="tank-spec-mini">
              <div class="spec-pair">
                <span class="spec-k">作戰全重</span>
                <span class="spec-v tabular-nums">${tank.weightTons} 噸</span>
              </div>
              <div class="spec-pair">
                <span class="spec-k">主砲口徑</span>
                <span class="spec-v tabular-nums">${escapeHtml(tank.gunCaliber)}</span>
              </div>
              <div class="spec-pair">
                <span class="spec-k">引擎輸出</span>
                <span class="spec-v tabular-nums">${tank.horsepower.toLocaleString("en-US")} hp</span>
              </div>
              <div class="spec-pair">
                <span class="spec-k">公路極速</span>
                <span class="spec-v tabular-nums">${tank.speedKmh} km/h</span>
              </div>
            </div>

            <div class="tank-card-actions">
              <button type="button" class="btn-solid btn-compact" data-open-tank="${escapeHtml(tank.id)}">
                檢視檔案
              </button>
              <button
                type="button"
                class="btn-outline btn-compact ${isCompared ? "is-selected" : ""}"
                data-toggle-compare="${escapeHtml(tank.id)}"
                aria-pressed="${isCompared}"
              >
                ${isCompared ? "已入對比" : "加入對比"}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  bindImageFallbacks(dom.tankGrid);
}

function renderCountriesView() {
  dom.countriesContainer.innerHTML = REGIONS_META.map((region) => {
    const regionTanks = TANKS_DATA.filter((t) => t.region === region.id);
    const cardsHtml = regionTanks
      .map(
        (tank) => `
        <article class="country-dossier-card">
          <div class="country-dossier-top">
            ${renderFlag(tank.countryCode, true)}
            <div>
              <h4 class="country-dossier-name">${escapeHtml(tank.country)}</h4>
              <span class="country-dossier-code">${escapeHtml(tank.countryCode)} · ${escapeHtml(tank.region)}</span>
            </div>
          </div>
          <p class="country-doctrine">${escapeHtml(tank.doctrine)}</p>
          <div class="country-tank-links">
            <button type="button" class="country-tank-btn" data-open-tank="${escapeHtml(tank.id)}">
              <span>${escapeHtml(tank.name)}</span>
              <span class="mono">${escapeHtml(tank.gunCaliber)} · ${tank.weightTons}t</span>
            </button>
          </div>
        </article>
      `
      )
      .join("");

    return `
      <section aria-label="${escapeHtml(region.title)}">
        <h3 class="region-group-title">${escapeHtml(region.title)}</h3>
        <p class="section-lead" style="margin-bottom: 18px;">${escapeHtml(region.description)}</p>
        <div class="country-cards-grid">${cardsHtml}</div>
      </section>
    `;
  }).join("");
}

function renderCompareView() {
  // 建立 3 個機體下拉選擇器
  const slotHtml = [0, 1, 2]
    .map((slotIndex) => {
      const selectedId = state.compareIds[slotIndex] || "";
      const optionsHtml = TANKS_DATA.map((tank) => {
        const isSelected = tank.id === selectedId;
        const isDisabled = !isSelected && state.compareIds.includes(tank.id);
        return `<option value="${escapeHtml(tank.id)}" ${isSelected ? "selected" : ""} ${isDisabled ? "disabled" : ""}>${escapeHtml(tank.country)} — ${escapeHtml(tank.name)}</option>`;
      }).join("");

      return `
        <div class="compare-slot-box">
          <label class="compare-slot-label" for="compare-slot-${slotIndex}">比較欄位 0${slotIndex + 1}</label>
          <select id="compare-slot-${slotIndex}" class="compare-slot-select" data-compare-slot="${slotIndex}">
            <option value="">— 未選擇機體 —</option>
            ${optionsHtml}
          </select>
        </div>
      `;
    })
    .join("");

  dom.compareSelectorBar.innerHTML = slotHtml;

  const selectedTanks = state.compareIds.map(getTankById).filter(Boolean);
  if (selectedTanks.length === 0) {
    dom.compareBoard.innerHTML = `
      <div class="empty-state">
        <p class="empty-title">尚未選擇要比較的主力戰車</p>
        <p class="empty-desc">請從上方欄位挑選最多 3 款戰車，或點選「美俄德三強對比」、「東亞現代戰車對比」快速載入。</p>
      </div>
    `;
    return;
  }

  const maxWeight = 70;
  const maxPower = 1600;
  const maxSpeed = 80;
  const maxRange = 600;

  const headCols = selectedTanks
    .map(
      (tank) => `
      <td class="compare-head-cell">
        <div class="compare-head-media">${renderMediaBlock(tank)}</div>
        <div class="tank-country-row" style="margin-bottom: 6px;">
          ${renderFlag(tank.countryCode)}
          <strong>${escapeHtml(tank.country)}</strong>
          <span aria-hidden="true">·</span>
          <span class="mono">${escapeHtml(tank.code)}</span>
        </div>
        <div style="font-family: var(--font-display); font-size: 1.15rem; font-weight: 700; margin-bottom: 8px;">
          ${escapeHtml(tank.name)}
        </div>
        <button type="button" class="btn-outline btn-compact" data-open-tank="${escapeHtml(tank.id)}">檢視完整檔案</button>
      </td>
    `
    )
    .join("");

  const makeRow = (label, renderer) => `
    <tr>
      <th scope="row">${escapeHtml(label)}</th>
      ${selectedTanks.map((tank) => `<td>${renderer(tank)}</td>`).join("")}
    </tr>
  `;

  const makeBarRow = (label, valueFn, unit, maxVal) =>
    makeRow(label, (tank) => {
      const val = valueFn(tank);
      const pct = Math.min(100, Math.round((val / maxVal) * 100));
      return `
        <div class="mono">${val.toLocaleString("en-US")} ${escapeHtml(unit)}</div>
        <div class="compare-bar-track" aria-hidden="true">
          <div class="compare-bar-fill" style="width: ${pct}%;"></div>
        </div>
      `;
    });

  dom.compareBoard.innerHTML = `
    <div class="compare-table-wrap">
      <table class="compare-table">
        <tbody>
          <tr>
            <th scope="row">機體影像與國籍</th>
            ${headCols}
          </tr>
          ${makeRow("技術世代 / 年式", (t) => `${escapeHtml(t.generation)} · ${t.serviceYear} 年式`)}
          ${makeRow("研製廠商", (t) => escapeHtml(t.manufacturer))}
          ${makeRow("乘員編制", (t) => escapeHtml(t.crew))}
          ${makeBarRow("作戰全重", (t) => t.weightTons, "噸", maxWeight)}
          ${makeRow("主砲系統", (t) => escapeHtml(t.mainGun))}
          ${makeRow("裝彈與備彈", (t) => escapeHtml(t.autoloader))}
          ${makeRow("裝甲結構", (t) => escapeHtml(t.armor))}
          ${makeRow("主動防禦系統", (t) => escapeHtml(t.aps))}
          ${makeRow("動力裝置", (t) => escapeHtml(t.engine))}
          ${makeBarRow("最大輸出馬力", (t) => t.horsepower, "hp", maxPower)}
          ${makeBarRow("功重比", (t) => t.powerToWeight, "hp/t", 30)}
          ${makeBarRow("公路最高時速", (t) => t.speedKmh, "km/h", maxSpeed)}
          ${makeBarRow("最大作戰航程", (t) => t.rangeKm, "km", maxRange)}
        </tbody>
      </table>
    </div>
  `;

  bindImageFallbacks(dom.compareBoard);
}

function updateCompareUI() {
  const count = state.compareIds.length;
  dom.headerCompareCount.textContent = count > 0 ? `(${count})` : "";

  if (count > 0 && state.view !== "compare") {
    dom.compareTray.hidden = false;
    dom.compareTrayItems.innerHTML = state.compareIds
      .map((id) => {
        const tank = getTankById(id);
        if (!tank) return "";
        return `
          <span class="tray-chip">
            ${renderFlag(tank.countryCode)}
            <span>${escapeHtml(tank.name)}</span>
            <button type="button" class="tray-remove-btn" data-remove-compare="${escapeHtml(tank.id)}" aria-label="從對比欄移除 ${escapeHtml(tank.name)}">✕</button>
          </span>
        `;
      })
      .join("");
  } else {
    dom.compareTray.hidden = true;
  }
}

function toggleCompareTank(tankId) {
  const idx = state.compareIds.indexOf(tankId);
  if (idx >= 0) {
    state.compareIds.splice(idx, 1);
  } else {
    if (state.compareIds.length >= MAX_COMPARE) {
      state.compareIds.shift();
    }
    state.compareIds.push(tankId);
  }
  saveCompareIds();
  updateCompareUI();
  renderCatalog();
  if (state.view === "compare") {
    renderCompareView();
  }
  if (state.activeModalTankId === tankId) {
    renderModalContent(tankId);
  }
}

function setView(viewName, updateHash = true) {
  if (!dom.views[viewName]) {
    viewName = "catalog";
  }
  state.view = viewName;

  Object.entries(dom.views).forEach(([key, el]) => {
    const isActive = key === viewName;
    el.hidden = !isActive;
    el.classList.toggle("is-active", isActive);
  });

  dom.navLinks.forEach((link) => {
    link.classList.toggle("is-active", link.dataset.nav === viewName);
  });

  if (viewName === "countries") {
    renderCountriesView();
  } else if (viewName === "compare") {
    renderCompareView();
  }

  updateCompareUI();

  if (updateHash && window.location.hash !== `#${viewName}`) {
    window.history.replaceState(null, "", `#${viewName}`);
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderModalContent(tankId) {
  const tank = getTankById(tankId);
  if (!tank) return;

  const hasPhoto = Boolean(tank.photo);
  const showPhoto = hasPhoto && state.modalVisualMode === "photo";
  const isCompared = state.compareIds.includes(tank.id);

  dom.modalCountryLine.innerHTML = `
    ${renderFlag(tank.countryCode)}
    <span>${escapeHtml(tank.country)}</span>
    <span aria-hidden="true">·</span>
    <span class="mono">${escapeHtml(tank.code)}</span>
  `;

  const visualContent = showPhoto
    ? `<img src="${escapeHtml(tank.photo)}" alt="${escapeHtml(tank.country + " " + tank.name)}" referrerpolicy="no-referrer" data-fallback-tank="${escapeHtml(tank.id)}" />`
    : renderTankBlueprint(tank);

  const visualSwitchHtml = hasPhoto
    ? `
      <div class="segmented-group" role="tablist" aria-label="視覺檢視模式">
        <button type="button" class="seg-btn ${showPhoto ? "is-active" : ""}" data-modal-visual="photo">實車攝影</button>
        <button type="button" class="seg-btn ${!showPhoto ? "is-active" : ""}" data-modal-visual="blueprint">側面技術藍圖</button>
      </div>
    `
    : `<span style="font-size: 0.8125rem; color: var(--text-muted);">技術側面藍圖模式</span>`;

  dom.modalBody.innerHTML = `
    <div class="modal-hero-grid">
      <div class="modal-media-box">
        <div class="modal-visual-stage">${visualContent}</div>
        <div class="modal-visual-tabs">
          ${visualSwitchHtml}
          <span style="font-size: 0.8125rem; color: var(--text-muted);">${escapeHtml(tank.photoCaption)}</span>
        </div>
      </div>

      <div>
        <h2 id="modal-tank-title" class="modal-title">${escapeHtml(tank.name)}</h2>
        <p class="modal-en-name">${escapeHtml(tank.enName)}</p>
        <p class="modal-summary">${escapeHtml(tank.summary)}</p>

        <dl class="modal-dl">
          <div class="modal-dl-item">
            <dt>所屬國家與地區</dt>
            <dd>${escapeHtml(tank.country)}（${escapeHtml(tank.region)}）</dd>
          </div>
          <div class="modal-dl-item">
            <dt>技術世代與年式</dt>
            <dd class="tabular-nums">${escapeHtml(tank.generation)} · ${tank.serviceYear} 年式</dd>
          </div>
          <div class="modal-dl-item">
            <dt>研製廠商</dt>
            <dd>${escapeHtml(tank.manufacturer)}</dd>
          </div>
          <div class="modal-dl-item">
            <dt>乘員編制</dt>
            <dd>${escapeHtml(tank.crew)}</dd>
          </div>
        </dl>

        <div style="margin-top: 18px; display: flex; flex-wrap: wrap; gap: 10px;">
          <button
            type="button"
            class="btn-solid btn-compact ${isCompared ? "is-selected" : ""}"
            data-toggle-compare="${escapeHtml(tank.id)}"
          >
            ${isCompared ? "已加入規格對比（點擊移除）" : "加入規格對比台"}
          </button>
          <button type="button" class="btn-outline btn-compact" id="modal-go-compare-btn">
            前往對比台 (${state.compareIds.length}/3)
          </button>
        </div>
      </div>
    </div>

    <div class="modal-specs-section">
      <section class="spec-block">
        <h3 class="spec-block-title">火力與武裝配置</h3>
        <ul class="spec-list">
          <li>
            <span class="spec-list-label">主砲系統</span>
            <span class="spec-list-val">${escapeHtml(tank.mainGun)}</span>
          </li>
          <li>
            <span class="spec-list-label">裝彈與彈藥</span>
            <span class="spec-list-val">${escapeHtml(tank.autoloader)}</span>
          </li>
          <li>
            <span class="spec-list-label">輔助武裝</span>
            <span class="spec-list-val">${escapeHtml(tank.secondaryArms)}</span>
          </li>
          <li>
            <span class="spec-list-label">裝甲思想</span>
            <span class="spec-list-val">${escapeHtml(tank.doctrine)}</span>
          </li>
        </ul>
      </section>

      <section class="spec-block">
        <h3 class="spec-block-title">防護裝甲與機動性能</h3>
        <ul class="spec-list">
          <li>
            <span class="spec-list-label">裝甲結構</span>
            <span class="spec-list-val">${escapeHtml(tank.armor)}</span>
          </li>
          <li>
            <span class="spec-list-label">主動防禦</span>
            <span class="spec-list-val">${escapeHtml(tank.aps)}</span>
          </li>
          <li>
            <span class="spec-list-label">動力裝置</span>
            <span class="spec-list-val">${escapeHtml(tank.engine)}</span>
          </li>
          <li>
            <span class="spec-list-label">全重 / 馬力 / 功重比</span>
            <span class="spec-list-val mono">${tank.weightTons}t · ${tank.horsepower}hp · ${tank.powerToWeight} hp/t</span>
          </li>
          <li>
            <span class="spec-list-label">公路極速 / 航程</span>
            <span class="spec-list-val mono">${tank.speedKmh} km/h · ${tank.rangeKm} km</span>
          </li>
        </ul>
      </section>
    </div>
  `;

  bindImageFallbacks(dom.modalBody);
}

function openTankModal(tankId) {
  const tank = getTankById(tankId);
  if (!tank) return;
  state.activeModalTankId = tankId;
  state.modalVisualMode = tank.photo ? "photo" : "blueprint";
  renderModalContent(tankId);
  dom.modal.hidden = false;
  document.body.style.overflow = "hidden";
  dom.modalCloseBtn.focus();
}

function closeTankModal() {
  state.activeModalTankId = null;
  dom.modal.hidden = true;
  document.body.style.overflow = "";
}

function stepModalTank(direction) {
  if (!state.activeModalTankId) return;
  const list = getFilteredTanks();
  const pool = list.length > 0 ? list : TANKS_DATA;
  const idx = pool.findIndex((t) => t.id === state.activeModalTankId);
  const nextIdx = (idx + direction + pool.length) % pool.length;
  openTankModal(pool[nextIdx].id);
}

function handleHashChange() {
  const raw = window.location.hash.replace("#", "").trim();
  if (raw.startsWith("tank/")) {
    const id = raw.slice(5);
    if (getTankById(id)) {
      openTankModal(id);
      return;
    }
  }
  if (raw === "countries" || raw === "compare" || raw === "deploy" || raw === "catalog") {
    setView(raw, false);
  } else if (raw === "tank-grid-section") {
    setView("catalog", false);
  }
}

function bindEvents() {
  // 導覽切換
  dom.navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      closeTankModal();
      setView(link.dataset.nav);
    });
  });

  dom.headerCompareBtn.addEventListener("click", () => {
    closeTankModal();
    setView("compare");
  });

  // 搜尋與排序
  dom.searchInput.addEventListener("input", (e) => {
    state.query = e.target.value;
    renderCatalog();
  });

  dom.sortSelect.addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderCatalog();
  });

  // 主題切換
  dom.themeToggleBtn.addEventListener("click", () => {
    applyTheme(state.theme === "dark" ? "light" : "dark");
  });

  // 地區篩選
  dom.regionBar.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-region]");
    if (!btn) return;
    state.region = btn.dataset.region;
    dom.regionBar.querySelectorAll(".seg-btn").forEach((b) => {
      b.classList.toggle("is-active", b === btn);
    });
    renderCatalog();
  });

  // 世代篩選
  dom.genBar.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-gen]");
    if (!btn) return;
    state.generation = btn.dataset.gen;
    dom.genBar.querySelectorAll(".seg-btn").forEach((b) => {
      b.classList.toggle("is-active", b === btn);
    });
    renderCatalog();
  });

  dom.resetFiltersBtn.addEventListener("click", () => {
    state.query = "";
    state.region = "all";
    state.generation = "all";
    state.sort = "default";
    dom.searchInput.value = "";
    dom.sortSelect.value = "default";
    dom.regionBar.querySelectorAll(".seg-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.region === "all");
    });
    dom.genBar.querySelectorAll(".seg-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.gen === "all");
    });
    renderCatalog();
  });

  // 動態點擊事件代理（開啟檔案、加入對比、切換藍圖、快速對比組）
  document.addEventListener("click", (e) => {
    const openBtn = e.target.closest("[data-open-tank]");
    if (openBtn) {
      openTankModal(openBtn.dataset.openTank);
      return;
    }

    const toggleBtn = e.target.closest("[data-toggle-compare]");
    if (toggleBtn) {
      toggleCompareTank(toggleBtn.dataset.toggleCompare);
      return;
    }

    const removeBtn = e.target.closest("[data-remove-compare]");
    if (removeBtn) {
      toggleCompareTank(removeBtn.dataset.removeCompare);
      return;
    }

    const visualBtn = e.target.closest("[data-modal-visual]");
    if (visualBtn && state.activeModalTankId) {
      state.modalVisualMode = visualBtn.dataset.modalVisual;
      renderModalContent(state.activeModalTankId);
      return;
    }

    if (e.target.id === "modal-go-compare-btn") {
      closeTankModal();
      setView("compare");
      return;
    }

    const presetBtn = e.target.closest("[data-preset]");
    if (presetBtn) {
      if (presetBtn.dataset.preset === "nato-east") {
        state.compareIds = ["m1a2-sepv3", "leopard-2a7v", "t-90m-proryv"];
      } else if (presetBtn.dataset.preset === "east-asia") {
        state.compareIds = ["k2-black-panther", "type-10", "m1a2t-abrams"];
      }
      saveCompareIds();
      updateCompareUI();
      renderCatalog();
      renderCompareView();
    }
  });

  // 鍵盤支援卡片封面 Enter / Space 開啟
  document.addEventListener("keydown", (e) => {
    if (e.target.matches(".tank-card-media[data-open-tank]") && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      openTankModal(e.target.dataset.openTank);
      return;
    }

    if (!dom.modal.hidden) {
      if (e.key === "Escape") {
        closeTankModal();
      } else if (e.key === "ArrowLeft") {
        stepModalTank(-1);
      } else if (e.key === "ArrowRight") {
        stepModalTank(1);
      }
    }
  });

  // 對比頁下拉選單變更
  dom.compareSelectorBar.addEventListener("change", (e) => {
    const select = e.target.closest("[data-compare-slot]");
    if (!select) return;
    const slot = Number(select.dataset.compareSlot);
    const nextIds = [...state.compareIds];
    if (select.value) {
      nextIds[slot] = select.value;
    } else {
      nextIds.splice(slot, 1);
    }
    state.compareIds = [...new Set(nextIds.filter(Boolean))].slice(0, MAX_COMPARE);
    saveCompareIds();
    updateCompareUI();
    renderCatalog();
    renderCompareView();
  });

  const clearAllCompare = () => {
    state.compareIds = [];
    saveCompareIds();
    updateCompareUI();
    renderCatalog();
    if (state.view === "compare") {
      renderCompareView();
    }
  };

  dom.clearCompareBtn.addEventListener("click", clearAllCompare);
  dom.trayClearBtn.addEventListener("click", clearAllCompare);
  dom.trayOpenBtn.addEventListener("click", () => setView("compare"));

  // 彈窗控制
  dom.modalCloseBtn.addEventListener("click", closeTankModal);
  dom.modalPrevBtn.addEventListener("click", () => stepModalTank(-1));
  dom.modalNextBtn.addEventListener("click", () => stepModalTank(1));
  dom.modal.addEventListener("click", (e) => {
    if (e.target === dom.modal) {
      closeTankModal();
    }
  });

  window.addEventListener("hashchange", handleHashChange);
}

function init() {
  loadSavedState();
  applyTheme(state.theme);
  renderCatalog();
  updateCompareUI();
  bindEvents();
  handleHashChange();
}

init();
