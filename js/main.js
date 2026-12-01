/* ==========================================================================
   DesignBlendArt / BlendArt — Moteur interactif complet
- Chargement dynamique depuis assets/projects/projects.json
- Domaines & Savoir-faire interactifs + Carte Phare asymétrique + Scanner Wireframe
- Scène topographique vivante & persistante + Inertie de scroll (Lerp)
- Ruban topographique continu + Rail de navigation rapide
- Workflow horizontal & cube évolutif + Modale d'inspection (3D Studio, Nav, URL) & QR Code
   ========================================================================== */

import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const FALLBACK_PROJECTS = [
  {
    id: "cute-low-poly-carrots",
    title: "Cute Low Poly Carrots 🥕",
    category: "stylized",
    categoryLabel: "Low Poly & Stylized",
    year: "2025",
    engine: "Cycles X",
    image: "assets/projects/cute-low-poly-carrots/CuteCarrot.png",
    compareImage: "assets/projects/cute-low-poly-carrots/LowPolyCarrotWireframe.png",
    compareLabel: "Wireframe / Topologie",
    model: "",
    video: "",
    summary: "Une exploration ludique de la modélisation low-poly avec une touche kawaii adorable.",
    description:
      "Ces carottes 3D stylisées associent une géométrie minimaliste à des dégradés vibrants et un ombrage doux pour créer des assets charmants et prêts pour le jeu.",
    techNotes:
      "Glisse le curseur dans la modale pour comparer le rendu final et le maillage filaire.",
    tools: ["Blender", "Cycles X", "Low Poly", "Game-Ready"]
  },
  {
    id: "cute-low-poly-bananas",
    title: "Cute Low Poly Bananas 🍌",
    category: "stylized",
    categoryLabel: "Low Poly & Stylized",
    year: "2025",
    engine: "Cycles X",
    image: "assets/projects/cute-low-poly-bananas/CuteBanana.png",
    compareImage: "assets/projects/cute-low-poly-bananas/CuteBananaWireframe.png",
    compareLabel: "Wireframe / Topologie",
    model: "",
    video: "",
    summary: "Étude low poly de trois bananes sur fond chaud avec comparateur Rendu final vs Wireframe.",
    description:
      "Collection stylisée de bananes en basses polygones aux dégradés doux, mettant en valeur les courbes organiques et le contraste entre rendu coloré et maillage filaire.",
    techNotes:
      "Glisse le curseur dans la modale pour comparer directement le rendu final et le réseau d'arêtes filaires.",
    tools: ["Blender", "Cycles X", "Low Poly", "Wireframe"]
  },
  {
    id: "scifi-animation",
    title: "SciFi Animation - Etude de Mouvement",
    category: "motion",
    categoryLabel: "Motion & Procedural",
    year: "2025",
    engine: "Blender / Cycles & Eevee",
    image: "",
    compareImage: "",
    compareLabel: "",
    model: "",
    video: "assets/projects/SciFi-Animation_Compress.mp4",
    summary: "Animation 3D de science-fiction compressée pour aperçu fluide dans le portfolio.",
    description:
      "Essai d'animation et de mise en scène orienté science-fiction pour tester l'intégration de séquences vidéo dans la vitrine DesignBlendArt.",
    techNotes:
      "Survole la carte pour lancer la boucle muette, ou clique pour ouvrir le lecteur complet dans la fenêtre.",
    tools: ["Blender", "Animation", "MP4 Loop", "Sci-Fi"]
  },
  {
    id: "keyboard-render",
    title: "Clavier Mécanique - Étude Produit",
    category: "product",
    categoryLabel: "Product & Brand Viz",
    year: "2025",
    engine: "Cycles X",
    image: "assets/projects/RenderKeyBoard.png",
    compareImage: "",
    compareLabel: "Wireframe",
    model: "",
    video: "",
    summary: "Modélisation hard-surface et mise en lumière studio d'un clavier sous Blender.",
    description:
      "Travail de précision sur les touches, le châssis, les chanfreins et la lecture des reflets en rendu produit.",
    techNotes:
      "Éclairage dirigé pour souligner les arêtes et matières contrastées entre touches mates et châssis.",
    tools: ["Blender 4.x", "Cycles", "Hard-Surface", "Studio Lighting"]
  }
];

const DOMAIN_META = {
  all: {
    code: "00 · PANORAMA",
    label: "Vue Globale",
    skill: "Pipeline 3D Complet",
    description:
      "Ensemble des études DesignBlendArt : modélisation produit hard-surface, univers stylisés, boucles animées et recherche identitaire."
  },
  product: {
    code: "01 · HARD-SURFACE",
    label: "Product & Brand Viz",
    skill: "Modélisation Précise & Studio Light",
    description:
      "Conception d'objets techniques et produits : chanfreins propres, matériaux contrastés et éclairage studio orienté lisibilité."
  },
  stylized: {
    code: "02 · STYLIZED & TOPO",
    label: "Low Poly & Stylized",
    skill: "Topologie Légère & Shaders Doux",
    description:
      "Création d'assets stylisés et game-ready : contrôle strict du maillage filaire, dégradés maîtrisés et silhouettes expressives."
  },
  motion: {
    code: "03 · MOTION & FX",
    label: "Motion & Procedural",
    skill: "Animation, Rythme & Geometry Nodes",
    description:
      "Mise en mouvement, caméras dynamiques et systèmes procéduraux optimisés pour des boucles visuelles fluides."
  },
  environment: {
    code: "04 · ENVIRONMENTS",
    label: "Environments & Sci-Fi",
    skill: "Atmosphère, Volume & Composition",
    description:
      "Construction de scènes architecturales et ambiances science-fiction jouant sur la profondeur et la lumière volumétrique."
  },
  logos: {
    code: "05 · IDENTITÉ 3D",
    label: "Logo & Brand Studies",
    skill: "Volumes Graphiques & Courbes",
    description:
      "Transposition d'identités graphiques en volumes 3D, exploration de courbes topographiques et finitions métalliques ou mates."
  }
};

let PROJECTS = [...FALLBACK_PROJECTS];
let dataSourceLabel = "FALLBACK";

function normalizeTools(rawTools) {
  if (Array.isArray(rawTools)) {
    return rawTools.map((t) => String(t).trim()).filter(Boolean);
  }
  if (typeof rawTools === "string" && rawTools.trim()) {
    return rawTools
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return ["Blender", "Cycles"];
}

function resolveProjectModel(project) {
  if (project && typeof project.model === "string" && project.model.trim()) {
    return project.model.trim();
  }
  if (project && typeof project.model3d === "string" && project.model3d.trim()) {
    return project.model3d.trim();
  }
  return "";
}

function normalizeProject(raw, index = 0) {
  const video = String(raw.video || raw.videoSrc || "").trim();
  const image = String(raw.image || raw.renderImage || raw.thumbnail || "").trim();
  const compareImage = String(raw.compareImage || raw.wireframeImage || "").trim();
  const rawSlug = String(raw.categorySlug || raw.category || "projet")
    .toLowerCase()
    .trim();
  const category = rawSlug.replace(/[^a-z0-9-]+/g, "-") || "projet";
  const categoryLabel = String(raw.categoryLabel || raw.category || "Projet 3D").trim();

  let compareLabel = String(raw.compareLabel || "Wireframe").trim();
  if (compareLabel.includes("\\") || compareLabel.includes("/assets/")) {
    compareLabel = "Wireframe / Topologie";
  }

  return {
    id: String(raw.id || `projet-${index + 1}`),
    title: String(raw.title || `Projet ${index + 1}`),
    category,
    categoryLabel,
    year: String(raw.year || "2026"),
    engine: String(raw.engine || "Blender"),
    image,
    compareImage,
    compareLabel,
    model: resolveProjectModel(raw),
    video,
    summary: String(raw.summary || ""),
    description: String(raw.description || raw.summary || ""),
    techNotes: String(raw.techNotes || ""),
    tools: normalizeTools(raw.tools)
  };
}

function getFilteredProjects() {
  return currentFilter === "all"
    ? PROJECTS
    : PROJECTS.filter((project) => project.category === currentFilter);
}

function syncProjectQueryParam(projectId) {
  try {
    const url = new URL(window.location.href);
    if (projectId) {
      url.searchParams.set("projet", projectId);
    } else {
      url.searchParams.delete("projet");
    }
    window.history.replaceState({}, "", url.toString());
  } catch {
    // Ignore history API errors in restricted contexts
  }
}

/* =========================================================================
   A. DOMAINES / SAVOIR-FAIRE, TÉLÉMÉTRIE & VITRINE ASYMÉTRIQUE
   ========================================================================= */
const projectsGrid = document.getElementById("projectsGrid");
const filterBar = document.getElementById("filterButtons");
const telemetryPill = document.getElementById("telemetryPill");
const activeDomainTag = document.getElementById("activeDomainTag");
const activeDomainDesc = document.getElementById("activeDomainDesc");
const activeDomainSkill = document.getElementById("activeDomainSkill");

let currentFilter = "all";

function updateTelemetry(visibleCount) {
  if (!telemetryPill) return;
  const total = PROJECTS.length;
  const modeText =
    currentFilter === "all"
      ? `ALL ${visibleCount}/${total}`
      : `${currentFilter.toUpperCase()} ${visibleCount}/${total}`;
  telemetryPill.textContent = `SYS · ${dataSourceLabel} · ${modeText}`;
}

function updateActiveDomainBanner() {
  const meta = DOMAIN_META[currentFilter] || {
    code: currentFilter.toUpperCase(),
    label: currentFilter,
    skill: "Savoir-Faire 3D",
    description: "Sélection de réalisations et études techniques dans cette discipline."
  };

  if (activeDomainTag) activeDomainTag.textContent = `${meta.code} · ${meta.label.toUpperCase()}`;
  if (activeDomainDesc) activeDomainDesc.textContent = meta.description;
  if (activeDomainSkill) activeDomainSkill.textContent = meta.skill.toUpperCase();
}

function getCategories() {
  const orderedIds = ["all", "product", "stylized", "motion", "environment", "logos"];
  const counts = { all: PROJECTS.length };

  PROJECTS.forEach((p) => {
    counts[p.category] = (counts[p.category] || 0) + 1;
  });

  const result = [];
  orderedIds.forEach((id) => {
    if (id === "all" || counts[id] > 0) {
      const meta = DOMAIN_META[id];
      result.push({
        id,
        code: meta ? meta.code : id.toUpperCase(),
        label: meta ? meta.label : id,
        skill: meta ? meta.skill : "Études & Rendus 3D",
        count: counts[id] || 0
      });
    }
  });

  const knownIds = new Set(result.map((c) => c.id));
  PROJECTS.forEach((p) => {
    if (p.category && !knownIds.has(p.category)) {
      knownIds.add(p.category);
      result.push({
        id: p.category,
        code: `DOM · ${p.category.toUpperCase()}`,
        label: p.categoryLabel || p.category,
        skill: "Modélisation & Rendu",
        count: counts[p.category] || 1
      });
    }
  });

  return result;
}

function renderFilterButtons() {
  if (!filterBar) return;

  const categories = getCategories();

  filterBar.innerHTML = categories
    .map(
      (cat) => `
      <button
        type="button"
        class="domain-card-btn ${cat.id === currentFilter ? "is-active" : ""}"
        data-filter="${cat.id}"
      >
        <div class="domain-card-top">
          <span>${cat.code}</span>
          <span class="domain-card-count">${String(cat.count).padStart(2, "0")}</span>
        </div>
        <span class="domain-card-title">${cat.label}</span>
        <span class="domain-card-skill">${cat.skill}</span>
      </button>
    `
    )
    .join("");

  filterBar.querySelectorAll(".domain-card-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextFilter = btn.dataset.filter;
      if (nextFilter === currentFilter) return;

      currentFilter = nextFilter;
      renderFilterButtons();
      updateActiveDomainBanner();

      if (projectsGrid) {
        projectsGrid.classList.add("is-switching");
        setTimeout(() => {
          renderProjects();
          projectsGrid.classList.remove("is-switching");
        }, 160);
      } else {
        renderProjects();
      }
    });
  });
}

function renderProjects() {
  if (!projectsGrid) return;

  const filtered = getFilteredProjects();

  updateTelemetry(filtered.length);
  updateActiveDomainBanner();
  projectsGrid.innerHTML = "";
  projectsGrid.classList.remove("has-hovered-card");

  filtered.forEach((project, index) => {
    const isFeatured = index === 0;
    const card = document.createElement("article");
    card.className = `project-card${isFeatured ? " is-featured" : ""}`;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.style.animationDelay = `${Math.min(index * 75, 450)}ms`;

    const hasVideo = Boolean(project.video);
    const hasCompare = Boolean(project.compareImage && project.image && !hasVideo);
    const has3D = Boolean(resolveProjectModel(project));

    const posterAttr = project.image ? ` poster="${project.image}"` : "";
    const videoSrc = project.video.includes("#") ? project.video : `${project.video}#t=0.1`;
    const mediaHtml = hasVideo
      ? `<video src="${videoSrc}"${posterAttr} muted loop playsinline preload="metadata"></video>`
      : `<img src="${project.image}" alt="${project.title}" loading="lazy" />`;

    const scannerHtml = hasCompare
      ? `
        <div class="wireframe-scanner-layer" aria-hidden="true">
          <img src="${project.compareImage}" alt="" loading="lazy" />
        </div>
        <div class="wireframe-scanner-ring" aria-hidden="true"></div>
      `
      : "";

    const topRightBadge = hasVideo
      ? '<span class="card-badge-video">▶ VIDÉO</span>'
      : has3D
        ? '<span class="card-badge-3d">◈ 3D .GLB</span>'
        : "";

    const featuredBadge = isFeatured
      ? '<span class="card-badge-featured">★ ÉTUDE PHARE</span>'
      : "";

    const actionBadge = has3D
      ? "Inspecter + 3D ↗"
      : hasVideo
        ? "Lire la vidéo ↗"
        : hasCompare
          ? "Scanner Wireframe / Slider ↗"
          : "Inspecter le projet ↗";

    const footerRightLabel = has3D ? "3D + Rendu →" : "Ouvrir →";

    const toolsPreviewHtml =
      isFeatured && Array.isArray(project.tools) && project.tools.length > 0
        ? `<div class="card-tools-row">${project.tools
            .slice(0, 4)
            .map((t) => `<span>${t}</span>`)
            .join("")}</div>`
        : "";

    card.innerHTML = `
      <div class="card-media${hasCompare ? " has-wireframe-scanner" : ""}">
        ${mediaHtml}
        ${scannerHtml}
        <span class="card-badge-top">${project.categoryLabel}</span>
        ${topRightBadge}
        ${featuredBadge}
        <span class="card-badge-hover">${actionBadge}</span>
      </div>
      <div class="card-body">
        <div>
          <div class="card-meta-top">
            <span>${project.engine}</span>
            <span>${project.year}</span>
          </div>
          <h3>${project.title}</h3>
          <p class="card-summary">${project.summary}</p>
          ${toolsPreviewHtml}
        </div>
        <div class="card-footer">
          <span>${
            has3D
              ? "Maquette 3D incluse"
              : hasCompare
                ? "Scanner Wireframe actif"
                : hasVideo
                  ? "Boucle vidéo"
                  : "Rendu HD"
          }</span>
          <span class="text-orange">${footerRightLabel}</span>
        </div>
      </div>
    `;

    const mediaEl = card.querySelector(".card-media");

    card.addEventListener("mouseenter", () => {
      projectsGrid.classList.add("has-hovered-card");
    });

    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const relX = event.clientX - rect.left;
      const relY = event.clientY - rect.top;

      card.style.setProperty("--mouse-x", `${relX}px`);
      card.style.setProperty("--mouse-y", `${relY}px`);

      if (hasCompare && mediaEl) {
        const mRect = mediaEl.getBoundingClientRect();
        const scanX = Math.max(0, Math.min(mRect.width, event.clientX - mRect.left));
        const scanY = Math.max(0, Math.min(mRect.height, event.clientY - mRect.top));
        mediaEl.style.setProperty("--scan-x", `${scanX.toFixed(1)}px`);
        mediaEl.style.setProperty("--scan-y", `${scanY.toFixed(1)}px`);
      }

      const normX = relX / rect.width - 0.5;
      const normY = relY / rect.height - 0.5;
      const tiltStrength = isFeatured ? 3.5 : 6.5;
      const rotateY = normX * tiltStrength;
      const rotateX = -normY * tiltStrength;
      const baseOffsetY = !isFeatured && index % 2 === 0 ? 14 : -4;

      card.style.transform = `translateY(${baseOffsetY}px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    });

    card.addEventListener("mouseleave", () => {
      projectsGrid.classList.remove("has-hovered-card");
      card.style.transform = "";
    });

    if (hasVideo) {
      const videoEl = card.querySelector("video");
      card.addEventListener("mouseenter", () => videoEl && videoEl.play().catch(() => {}));
      card.addEventListener("mouseleave", () => {
        if (videoEl) {
          videoEl.pause();
          videoEl.currentTime = 0;
        }
      });
    }

    const openAction = () => openProjectModal(project, filtered);
    card.addEventListener("click", openAction);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openAction();
      }
    });

    projectsGrid.appendChild(card);
  });
}

function tryOpenProjectFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const targetId = params.get("projet");
    if (!targetId) return;
    const match = PROJECTS.find((p) => p.id === targetId);
    if (match) {
      openProjectModal(match, PROJECTS);
    }
  } catch {
    // Ignore URLSearchParams errors
  }
}

async function initPortfolioData() {
  try {
    const response = await fetch("assets/projects/projects.json", { cache: "no-store" });
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        PROJECTS = data.filter((item) => item && item.title).map(normalizeProject);
        dataSourceLabel = "JSON LIVE";
      } else {
        PROJECTS = FALLBACK_PROJECTS.map(normalizeProject);
        dataSourceLabel = "FALLBACK";
      }
    } else {
      PROJECTS = FALLBACK_PROJECTS.map(normalizeProject);
      dataSourceLabel = "FALLBACK";
    }
  } catch {
    PROJECTS = FALLBACK_PROJECTS.map(normalizeProject);
    dataSourceLabel = "FALLBACK";
  }
  renderFilterButtons();
  renderProjects();
  tryOpenProjectFromUrl();
}

/* =========================================================================
   B. MODALE SALLE DE PROJECTION / LABO + VISIONNEUSE 3D STUDIO + NAV + URL
   ========================================================================= */
const modal = document.getElementById("projectModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalPrevBtn = document.getElementById("modalPrevBtn");
const modalNextBtn = document.getElementById("modalNextBtn");
const modalProjectCounter = document.getElementById("modalProjectCounter");
const modalMediaSection = document.getElementById("modalMediaSection");
const modalViewSwitcher = document.getElementById("modalViewSwitcher");

let activeModalViewerCleanup = null;
let resizeSliderHandler = null;
let modalNavigationList = [];
let modalCurrentIndex = -1;

function destroyModalViewer() {
  if (typeof activeModalViewerCleanup === "function") {
    activeModalViewerCleanup();
    activeModalViewerCleanup = null;
  }
  if (resizeSliderHandler) {
    window.removeEventListener("resize", resizeSliderHandler);
    resizeSliderHandler = null;
  }
}

function updateModalNavigationControls() {
  const total = modalNavigationList.length;
  if (modalProjectCounter) {
    if (total > 0 && modalCurrentIndex >= 0) {
      const cur = String(modalCurrentIndex + 1).padStart(2, "0");
      const tot = String(total).padStart(2, "0");
      modalProjectCounter.textContent = `${cur} / ${tot}`;
    } else {
      modalProjectCounter.textContent = "01 / 01";
    }
  }
  if (modalPrevBtn) {
    modalPrevBtn.disabled = total <= 1 || modalCurrentIndex <= 0;
  }
  if (modalNextBtn) {
    modalNextBtn.disabled = total <= 1 || modalCurrentIndex >= total - 1;
  }
}

function stepProjectModal(delta) {
  if (!modal || modal.classList.contains("hidden")) return;
  if (!modalNavigationList.length) return;
  const nextIdx = modalCurrentIndex + delta;
  if (nextIdx < 0 || nextIdx >= modalNavigationList.length) return;
  openProjectModal(modalNavigationList[nextIdx], modalNavigationList);
}

function renderMediaTabContent(project, tabKey) {
  destroyModalViewer();

  if (tabKey === "3d") {
    const modelUrl = resolveProjectModel(project);
    modalMediaSection.innerHTML = `
      <div class="modal-3d-shell">
        <div class="modal-3d-toolbar">
          <div class="modal-3d-group" role="group" aria-label="Modes d'affichage 3D">
            <span class="modal-3d-label">Affichage</span>
            <button type="button" class="modal-3d-btn is-active" data-m3d-mode="shaded">Rendu</button>
            <button type="button" class="modal-3d-btn" data-m3d-mode="wireframe">Filaire</button>
            <button type="button" class="modal-3d-btn" data-m3d-mode="xray">Rayons X</button>
          </div>
          <div class="modal-3d-group" role="group" aria-label="Caméras 3D">
            <span class="modal-3d-label">Caméra</span>
            <button type="button" class="modal-3d-btn is-active" data-m3d-cam="overview">Ensemble</button>
            <button type="button" class="modal-3d-btn" data-m3d-cam="closeup">Détail</button>
            <button type="button" class="modal-3d-btn" data-m3d-cam="lowangle">Vue rasante</button>
            <button type="button" class="modal-3d-btn" id="m3dResetBtn">Reset ↺</button>
          </div>
          <div class="modal-3d-group" role="group" aria-label="Exposition studio">
            <label for="m3dExposureInput" class="modal-3d-label">Expo</label>
            <input
              id="m3dExposureInput"
              class="modal-3d-exposure-input"
              type="range"
              min="0.6"
              max="1.8"
              step="0.05"
              value="1.15"
            />
            <span id="m3dExposureValue" class="modal-3d-label">1.15</span>
          </div>
        </div>
        <div id="modal3dStage" class="modal-3d-stage">
          <canvas id="modal3dCanvas"></canvas>
          <div class="modal-3d-hud">
            <span id="modal3dStatus">Chargement : ${modelUrl}</span>
            <span id="modal3dModeBadge" class="text-orange">MODE : RENDU</span>
          </div>
        </div>
      </div>
    `;
    activeModalViewerCleanup = mountModalThreeViewer(modelUrl);
    return;
  }

  if (tabKey === "compare" && project.compareImage && project.image) {
    const secondLabel = project.compareLabel || "Comparaison";
    modalMediaSection.innerHTML = `
      <div>
        <div class="compare-bar">
          <span>Glissez le curseur : <strong style="color:#fff">Rendu Principal</strong> vs <strong style="color:#38bdf8">${secondLabel}</strong></span>
          <span id="comparePercent">50%</span>
        </div>
        <div id="compareStage" class="compare-stage">
          <img src="${project.compareImage}" alt="${project.title} — ${secondLabel}" class="compare-base-img" />
          <span class="compare-tag right">${secondLabel.toUpperCase()}</span>

          <div id="compareOverlay" class="compare-overlay" style="width: 50%;">
            <img id="compareFrontImg" src="${project.image}" alt="${project.title}" />
            <span class="compare-tag left">RENDU PRINCIPAL</span>
          </div>

          <div id="compareHandle" class="compare-handle" style="left: 50%;">
            <div class="compare-knob">↔</div>
          </div>
        </div>
      </div>
    `;
    initCompareSlider();
    return;
  }

  if (tabKey === "video" && project.video) {
    const posterAttr = project.image ? ` poster="${project.image}"` : "";
    modalMediaSection.innerHTML = `
      <div class="modal-single-media">
        <video src="${project.video}"${posterAttr} controls autoplay loop playsinline></video>
      </div>
    `;
    return;
  }

  if (tabKey === "image" && project.image) {
    modalMediaSection.innerHTML = `
      <div class="modal-single-media">
        <img src="${project.image}" alt="${project.title}" />
      </div>
    `;
    return;
  }

  if (project.video) {
    const posterAttr = project.image ? ` poster="${project.image}"` : "";
    modalMediaSection.innerHTML = `
      <div class="modal-single-media">
        <video src="${project.video}"${posterAttr} controls autoplay loop playsinline></video>
      </div>
    `;
    return;
  }

  modalMediaSection.innerHTML = `
    <div class="modal-single-media">
      <img src="${project.image}" alt="${project.title}" />
    </div>
  `;
}

function openProjectModal(project, listContext = null) {
  if (!modal || !project) return;

  const sourceList = Array.isArray(listContext) && listContext.length > 0
    ? listContext
    : getFilteredProjects();
  modalNavigationList = sourceList;
  const foundIndex = modalNavigationList.findIndex((item) => item.id === project.id);
  modalCurrentIndex = foundIndex >= 0 ? foundIndex : 0;
  updateModalNavigationControls();
  syncProjectQueryParam(project.id);

  document.getElementById("modalCategory").textContent = project.categoryLabel;
  document.getElementById("modalTitle").textContent = project.title;
  document.getElementById("modalDescription").textContent = project.description;
  document.getElementById("modalTechNotes").textContent = project.techNotes;
  document.getElementById("modalEngine").textContent = project.engine;
  document.getElementById("modalCatDetail").textContent = project.categoryLabel;
  document.getElementById("modalYear").textContent = project.year;

  document.getElementById("modalTools").innerHTML = normalizeTools(project.tools)
    .map((tool) => `<span>${tool}</span>`)
    .join("");

  const hasVideo = Boolean(project.video);
  const hasImage = Boolean(project.image);
  const hasCompare = Boolean(project.compareImage && project.image);
  const has3D = Boolean(resolveProjectModel(project));

  const tabs = [];
  if (hasVideo) {
    tabs.push({ key: "video", label: "▶ Vidéo" });
  }
  if (hasCompare) {
    tabs.push({ key: "compare", label: "↔ Comparateur" });
  }
  if (hasImage) {
    tabs.push({ key: "image", label: "Rendu HD" });
  }
  if (has3D) {
    tabs.push({ key: "3d", label: "◈ Vue 3D (.GLB)" });
  }

  if (modalViewSwitcher) {
    if (tabs.length > 1) {
      modalViewSwitcher.innerHTML = tabs
        .map(
          (t, idx) => `
          <button type="button" class="modal-tab-btn ${idx === 0 ? "is-active" : ""}" data-modal-tab="${t.key}">
            ${t.label}
          </button>
        `
        )
        .join("");

      modalViewSwitcher.querySelectorAll("[data-modal-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          modalViewSwitcher
            .querySelectorAll("[data-modal-tab]")
            .forEach((b) => b.classList.remove("is-active"));
          btn.classList.add("is-active");
          renderMediaTabContent(project, btn.dataset.modalTab);
        });
      });
    } else {
      modalViewSwitcher.innerHTML = "";
    }
  }

  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";

  const defaultTab = tabs.length > 0 ? tabs[0].key : "image";
  requestAnimationFrame(() => {
    renderMediaTabContent(project, defaultTab);
  });
}

function initCompareSlider() {
  const stage = document.getElementById("compareStage");
  const overlay = document.getElementById("compareOverlay");
  const frontImg = document.getElementById("compareFrontImg");
  const handle = document.getElementById("compareHandle");
  const percentLabel = document.getElementById("comparePercent");

  if (!stage || !overlay || !frontImg || !handle) return;

  const syncFrontImageWidth = () => {
    const w = stage.clientWidth || stage.offsetWidth;
    const h = stage.clientHeight || stage.offsetHeight;
    if (w > 0 && h > 0) {
      frontImg.style.width = `${w}px`;
      frontImg.style.height = `${h}px`;
      frontImg.style.maxWidth = "none";
      frontImg.style.objectFit = "cover";
    }
  };
  syncFrontImageWidth();
  requestAnimationFrame(syncFrontImageWidth);
  frontImg.addEventListener("load", syncFrontImageWidth);

  resizeSliderHandler = syncFrontImageWidth;
  window.addEventListener("resize", resizeSliderHandler);

  const setSliderPosition = (clientX) => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(4, Math.min(96, rawPct));
    overlay.style.width = `${clamped}%`;
    handle.style.left = `${clamped}%`;
    if (percentLabel) percentLabel.textContent = `${Math.round(clamped)}%`;
  };

  let dragging = false;
  stage.addEventListener("mousedown", (e) => {
    dragging = true;
    setSliderPosition(e.clientX);
  });
  window.addEventListener("mouseup", () => {
    dragging = false;
  });
  window.addEventListener("mousemove", (e) => {
    if (dragging) setSliderPosition(e.clientX);
  });

  stage.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches && e.touches[0]) setSliderPosition(e.touches[0].clientX);
    },
    { passive: true }
  );
  stage.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches && e.touches[0]) setSliderPosition(e.touches[0].clientX);
    },
    { passive: true }
  );
}

function mountModalThreeViewer(modelUrl) {
  const stage = document.getElementById("modal3dStage");
  const canvas = document.getElementById("modal3dCanvas");
  if (!stage || !canvas) return null;

  const statusEl = document.getElementById("modal3dStatus");
  const modeBadge = document.getElementById("modal3dModeBadge");
  const resetBtn = document.getElementById("m3dResetBtn");
  const exposureInput = document.getElementById("m3dExposureInput");
  const exposureValue = document.getElementById("m3dExposureValue");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    40,
    Math.max(1, stage.clientWidth) / Math.max(1, stage.clientHeight),
    0.05,
    100
  );

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  // Environnement studio réfléchissant (RoomEnvironment + PMREM) pour matériaux PBR Blender
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.72;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.0;

  const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x1a1822, 0.95);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff3e0, 2.35);
  keyLight.position.set(4, 6, 4);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.35);
  rimLight.position.set(-4, 2, -4);
  scene.add(rimLight);

  const grid = new THREE.GridHelper(5, 16, 0xf97316, 0x242432);
  scene.add(grid);

  const modelRoot = new THREE.Group();
  scene.add(modelRoot);

  const originalMaterials = new Map();
  const tempMaterials = new Set();
  let currentMode = "shaded";
  let defaultTarget = new THREE.Vector3(0, 0, 0);
  let defaultCamPos = new THREE.Vector3(1.8, 1.0, 2.8);
  let desiredCamPos = null;
  let desiredTarget = null;
  let disposed = false;
  let rafId = null;

  function disposeTempMaterials() {
    tempMaterials.forEach((mat) => mat.dispose());
    tempMaterials.clear();
  }

  function applyMode(mode) {
    currentMode = mode;
    if (modeBadge) {
      const labels = {
        shaded: "MODE : RENDU STUDIO",
        wireframe: "MODE : FILAIRE",
        xray: "MODE : RAYONS X"
      };
      modeBadge.textContent = labels[mode] || "MODE : RENDU STUDIO";
    }

    disposeTempMaterials();

    modelRoot.traverse((child) => {
      if (!child.isMesh) return;
      if (!originalMaterials.has(child.uuid)) {
        originalMaterials.set(child.uuid, child.material);
      }
      const baseMat = originalMaterials.get(child.uuid);
      if (mode === "shaded") {
        child.material = baseMat;
      } else if (mode === "wireframe") {
        const wireMat = new THREE.MeshBasicMaterial({ color: 0xf97316, wireframe: true });
        tempMaterials.add(wireMat);
        child.material = wireMat;
      } else if (mode === "xray") {
        const xrayMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          roughness: 0.25,
          metalness: 0.1,
          transparent: true,
          opacity: 0.28,
          depthWrite: false
        });
        tempMaterials.add(xrayMat);
        child.material = xrayMat;
      }
    });
  }

  function fitToView(obj) {
    const box = new THREE.Box3().setFromObject(obj);
    if (box.isEmpty()) return;

    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scaleFactor = 2.0 / maxDim;

    obj.scale.multiplyScalar(scaleFactor);
    obj.position.sub(center.multiplyScalar(scaleFactor));

    const updatedBox = new THREE.Box3().setFromObject(obj);
    grid.position.y = updatedBox.min.y - 0.04;

    defaultTarget = new THREE.Vector3(0, updatedBox.getCenter(new THREE.Vector3()).y, 0);
    defaultCamPos = new THREE.Vector3(
      defaultTarget.x + 1.7,
      defaultTarget.y + 0.85,
      defaultTarget.z + 2.7
    );

    controls.target.copy(defaultTarget);
    camera.position.copy(defaultCamPos);
    controls.update();
  }

  const loader = new GLTFLoader();
  loader.load(
    modelUrl,
    (gltf) => {
      if (disposed) return;
      modelRoot.clear();
      originalMaterials.clear();
      modelRoot.add(gltf.scene);
      fitToView(modelRoot);
      applyMode(currentMode);
      if (statusEl) statusEl.textContent = `3D actif : ${modelUrl}`;
    },
    undefined,
    () => {
      if (disposed) return;
      if (statusEl) statusEl.textContent = `Fichier introuvable : ${modelUrl}`;
    }
  );

  const modeBtns = Array.from(stage.parentElement.querySelectorAll("[data-m3d-mode]"));
  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      modeBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      applyMode(btn.dataset.m3dMode);
    });
  });

  const camBtns = Array.from(stage.parentElement.querySelectorAll("[data-m3d-cam]"));
  camBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      camBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const preset = btn.dataset.m3dCam;
      if (preset === "closeup") {
        desiredTarget = defaultTarget.clone();
        desiredCamPos = defaultTarget.clone().add(new THREE.Vector3(0.6, 0.3, 1.2));
      } else if (preset === "lowangle") {
        desiredTarget = defaultTarget.clone().add(new THREE.Vector3(0, 0.2, 0));
        desiredCamPos = defaultTarget.clone().add(new THREE.Vector3(-1.35, -0.35, 1.85));
      } else {
        desiredTarget = defaultTarget.clone();
        desiredCamPos = defaultCamPos.clone();
      }
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      camBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.m3dCam === "overview"));
      renderer.toneMappingExposure = 1.15;
      if (exposureInput) exposureInput.value = "1.15";
      if (exposureValue) exposureValue.textContent = "1.15";
      desiredTarget = defaultTarget.clone();
      desiredCamPos = defaultCamPos.clone();
    });
  }

  if (exposureInput) {
    exposureInput.addEventListener("input", () => {
      const val = parseFloat(exposureInput.value);
      if (!Number.isNaN(val)) {
        renderer.toneMappingExposure = val;
        if (exposureValue) exposureValue.textContent = val.toFixed(2);
      }
    });
  }

  controls.addEventListener("start", () => {
    desiredCamPos = null;
    desiredTarget = null;
  });

  const onResize = () => {
    if (disposed) return;
    const w = Math.max(1, stage.clientWidth);
    const h = Math.max(1, stage.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  window.addEventListener("resize", onResize);

  function animate() {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);

    if (desiredCamPos && desiredTarget) {
      camera.position.lerp(desiredCamPos, 0.08);
      controls.target.lerp(desiredTarget, 0.08);
      if (
        camera.position.distanceTo(desiredCamPos) < 0.02 &&
        controls.target.distanceTo(desiredTarget) < 0.02
      ) {
        desiredCamPos = null;
        desiredTarget = null;
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  return () => {
    disposed = true;
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener("resize", onResize);
    disposeTempMaterials();
    envTarget.dispose();
    roomEnv.dispose();
    pmremGenerator.dispose();
    controls.dispose();
    renderer.dispose();
  };
}

function closeProjectModal() {
  destroyModalViewer();
  modalNavigationList = [];
  modalCurrentIndex = -1;
  syncProjectQueryParam(null);
  modal.classList.add("hidden");
  modalMediaSection.innerHTML = "";
  if (modalViewSwitcher) modalViewSwitcher.innerHTML = "";
  document.body.style.overflow = "";
}

if (modalPrevBtn) {
  modalPrevBtn.addEventListener("click", () => stepProjectModal(-1));
}
if (modalNextBtn) {
  modalNextBtn.addEventListener("click", () => stepProjectModal(1));
}
if (closeModalBtn) closeModalBtn.addEventListener("click", closeProjectModal);
if (modal) {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeProjectModal();
  });
}
document.addEventListener("keydown", (event) => {
  if (!modal || modal.classList.contains("hidden")) return;
  const tag = event.target && event.target.tagName ? event.target.tagName.toLowerCase() : "";
  if (tag === "input" || tag === "textarea" || tag === "select") return;

  if (event.key === "Escape") {
    closeProjectModal();
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    stepProjectModal(-1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    stepProjectModal(1);
  }
});

/* =========================================================================
   C. SCÈNE TOPOGRAPHIQUE VIVANTE + INERTIE DE SCROLL (LERP CONTINU)
   Le fond respire en continu et prend le dessus dans les zones de transition
   ========================================================================= */
const ambientCanvas = document.getElementById("ambientTopoCanvas");
const navbar = document.getElementById("navbar");
const heroSection = document.getElementById("top");
const heroContent = document.querySelector(".hero-content");
const laserSlash = document.querySelector(".ambient-laser-slash");
const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
const railDots = Array.from(document.querySelectorAll(".topo-section-rail .rail-dot"));

const allTrackedIds = ["#top", ...navLinks.map((link) => link.getAttribute("href"))];
const trackedSections = Array.from(new Set(allTrackedIds))
  .map((selector) => document.querySelector(selector))
  .filter(Boolean);

const topoCurves = [
  { el: document.getElementById("topoPath1"), speedY: -0.11, shiftX: 48, skew: 2.1 },
  { el: document.getElementById("topoPath2"), speedY: -0.085, shiftX: -40, skew: -1.6 },
  { el: document.getElementById("topoPath3"), speedY: -0.065, shiftX: 52, skew: 1.5 },
  { el: document.getElementById("topoPath4"), speedY: -0.125, shiftX: -36, skew: -2.2 },
  { el: document.getElementById("topoPath5"), speedY: -0.08, shiftX: 34, skew: 1.8 }
].filter((item) => Boolean(item.el));

let progressBar = null;
if (navbar) {
  progressBar = document.createElement("div");
  progressBar.className = "scroll-progress-bar";
  navbar.prepend(progressBar);
}

const scrollState = {
  targetY: window.scrollY || 0,
  smoothY: window.scrollY || 0,
  velocity: 0
};

window.addEventListener(
  "scroll",
  () => {
    scrollState.targetY = window.scrollY || 0;
  },
  { passive: true }
);

function startLivingTopoEngine() {
  const ctx = ambientCanvas ? ambientCanvas.getContext("2d") : null;
  const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

  const resizeCanvas = () => {
    if (!ambientCanvas) return;
    ambientCanvas.width = window.innerWidth;
    ambientCanvas.height = window.innerHeight;
  };
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  window.addEventListener("mousemove", (event) => {
    mouse.targetX = (event.clientX / window.innerWidth - 0.5) * 2;
    mouse.targetY = (event.clientY / window.innerHeight - 0.5) * 2;
  });

  const phi = (1 + Math.sqrt(5)) / 2;
  const vertices = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
  ];
  const edges = [];
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      const dist = Math.hypot(
        vertices[i][0] - vertices[j][0],
        vertices[i][1] - vertices[j][1],
        vertices[i][2] - vertices[j][2]
      );
      if (dist < 2.1) edges.push([i, j]);
    }
  }

  let time = 0;
  let lastActiveId = "";

  function frame() {
    const prevSmooth = scrollState.smoothY;
    scrollState.smoothY += (scrollState.targetY - scrollState.smoothY) * 0.085;
    if (Math.abs(scrollState.targetY - scrollState.smoothY) < 0.05) {
      scrollState.smoothY = scrollState.targetY;
    }
    scrollState.velocity = scrollState.smoothY - prevSmooth;

    const sy = scrollState.smoothY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, sy / maxScroll));

    let boundaryEnergy = 0;
    const viewCenter = sy + window.innerHeight * 0.5;
    trackedSections.forEach((sec) => {
      const distToTop = Math.abs(viewCenter - sec.offsetTop);
      const proximity = Math.max(0, 1 - distToTop / (window.innerHeight * 0.55));
      boundaryEnergy = Math.max(boundaryEnergy, proximity);
    });
    const velocityBoost = Math.min(1, Math.abs(scrollState.velocity) * 0.035);
    const livingPresence = Math.min(1.45, 0.65 + boundaryEnergy * 0.55 + velocityBoost * 0.35);

    if (navbar) {
      navbar.classList.toggle("is-scrolled", sy > 30);
    }

    if (progressBar) {
      progressBar.style.width = `${(ratio * 100).toFixed(1)}%`;
    }

    topoCurves.forEach((curve, idx) => {
      const ty = (sy * curve.speedY) % 360;
      const tx = Math.sin(ratio * Math.PI * 2 + idx) * curve.shiftX;
      const rot = Math.sin(ratio * Math.PI * 1.5 + idx * 0.6) * curve.skew;
      curve.el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      curve.el.style.opacity = String(Math.min(1, 0.55 + boundaryEnergy * 0.45));
    });

    if (laserSlash) {
      const slashShift = Math.sin(ratio * Math.PI) * 35;
      laserSlash.style.transform = `translateX(${slashShift.toFixed(1)}px) rotate(${(15 - ratio * 6).toFixed(2)}deg)`;
      laserSlash.style.opacity = String((0.28 + boundaryEnergy * 0.28).toFixed(2));
    }

    if (heroSection && heroContent) {
      const heroH = Math.max(1, heroSection.offsetHeight);
      if (sy < heroH * 1.2) {
        const heroRatio = Math.min(1, sy / heroH);
        heroContent.style.transform = `translate3d(0, ${(sy * 0.16).toFixed(1)}px, 0)`;
        heroContent.style.opacity = String(Math.max(0.08, 1 - heroRatio * 1.12));
      }
    }

    const probeY = sy + window.innerHeight * 0.38;
    let activeId = "#top";
    trackedSections.forEach((sec) => {
      if (probeY >= sec.offsetTop) {
        activeId = `#${sec.id}`;
      }
    });

    if (activeId !== lastActiveId) {
      lastActiveId = activeId;
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === activeId);
      });
      railDots.forEach((dot) => {
        dot.classList.toggle("is-active", dot.getAttribute("href") === activeId);
      });
    }

    if (ctx && ambientCanvas) {
      const w = ambientCanvas.width;
      const h = ambientCanvas.height;
      ctx.clearRect(0, 0, w, h);

      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;
      time += 0.0095 + velocityBoost * 0.008;

      const glowX = w * (0.72 - ratio * 0.42) + mouse.x * 45;
      const glowY = h * (0.38 + Math.sin(ratio * Math.PI) * 0.25) + mouse.y * 35;
      const bgAura = ctx.createRadialGradient(glowX, glowY, 20, glowX, glowY, Math.max(w, h) * 0.55);
      bgAura.addColorStop(0, `rgba(249, 115, 22, ${(0.075 * livingPresence).toFixed(3)})`);
      bgAura.addColorStop(0.5, `rgba(56, 189, 248, ${(0.035 * livingPresence).toFixed(3)})`);
      bgAura.addColorStop(1, "rgba(9, 9, 11, 0)");
      ctx.fillStyle = bgAura;
      ctx.fillRect(0, 0, w, h);

      const linesCount = 12;
      const scrollPhase = sy * 0.0032;

      for (let l = 0; l < linesCount; l++) {
        ctx.beginPath();
        const normL = l / (linesCount - 1);
        const baseY = h * (0.08 + normL * 0.84);
        const isOrangeCrest = l === 3 || l === 8;
        const isSkyStream = l === 5 || l === 10;

        const ampPrimary = (22 + boundaryEnergy * 24) * (isOrangeCrest ? 1.25 : 0.9);
        const ampSecondary = 12 + boundaryEnergy * 14;

        for (let x = 0; x <= w; x += 24) {
          const smoothFlow =
            Math.sin(x * 0.0038 + time + scrollPhase + l * 0.72) * ampPrimary +
            Math.cos(x * 0.002 - time * 0.6 - scrollPhase * 0.7 + l * 0.4) * ampSecondary;

          const ridgeHarmonic =
            isOrangeCrest || isSkyStream
              ? Math.sin(x * 0.0095 - time * 1.05 + scrollPhase * 1.4 + l) * (7 + boundaryEnergy * 8)
              : 0;

          const y = baseY + smoothFlow + ridgeHarmonic + mouse.y * (14 + l * 2.2);

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        if (isOrangeCrest) {
          ctx.strokeStyle = `rgba(249, 115, 22, ${(0.18 * livingPresence).toFixed(3)})`;
          ctx.lineWidth = 1.65;
        } else if (isSkyStream) {
          ctx.strokeStyle = `rgba(56, 189, 248, ${(0.14 * livingPresence).toFixed(3)})`;
          ctx.lineWidth = 1.25;
        } else {
          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.036 * livingPresence).toFixed(3)})`;
          ctx.lineWidth = 0.8;
        }
        ctx.stroke();
      }

      const rotY = time * 0.3 + ratio * Math.PI * 2.2 + mouse.x * 0.65;
      const rotX = 0.35 + ratio * 1.4 + mouse.y * 0.45;
      const cx = w > 900 ? w * (0.78 - Math.sin(ratio * Math.PI) * 0.56) : w * 0.5;
      const cy = h * (0.48 + Math.cos(ratio * Math.PI * 1.5) * 0.14);
      const baseScale = Math.min(w, h) * (w > 900 ? 0.18 : 0.13);
      const scale = baseScale * (0.78 + boundaryEnergy * 0.28);

      const projected = vertices.map(([vx, vy, vz]) => {
        const x1 = vx * Math.cos(rotY) - vz * Math.sin(rotY);
        const z1 = vx * Math.sin(rotY) + vz * Math.cos(rotY);
        const y2 = vy * Math.cos(rotX) - z1 * Math.sin(rotX);
        const z2 = vy * Math.sin(rotX) + z1 * Math.cos(rotX);
        const fov = 4.2 / (4.2 + z2);
        return {
          x: cx + x1 * scale * fov,
          y: cy + y2 * scale * fov
        };
      });

      const polyAlpha = Math.max(0.05, 0.14 - ratio * 0.05 + boundaryEnergy * 0.08);
      edges.forEach(([i, j]) => {
        ctx.beginPath();
        ctx.moveTo(projected[i].x, projected[i].y);
        ctx.lineTo(projected[j].x, projected[j].y);
        ctx.strokeStyle = `rgba(255, 255, 255, ${polyAlpha.toFixed(3)})`;
        ctx.lineWidth = 1.0;
        ctx.stroke();
      });

      projected.forEach((pt, index) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, index % 3 === 0 ? 2.8 : 1.7, 0, Math.PI * 2);
        ctx.fillStyle =
          index % 3 === 0
            ? `rgba(249, 115, 22, ${(0.55 + boundaryEnergy * 0.35).toFixed(3)})`
            : `rgba(56, 189, 248, ${(0.28 + boundaryEnergy * 0.25).toFixed(3)})`;
        ctx.fill();
      });
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

/* =========================================================================
   D. GÉNÉRATEUR QR CODE VISUEL
   ========================================================================= */
function drawStylizedQR(text) {
  const canvas = document.getElementById("qrCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const size = canvas.width;
  const modules = 25;
  const cell = size / modules;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "#09090b";

  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }

  function drawFinder(ox, oy) {
    ctx.fillRect(ox * cell, oy * cell, 7 * cell, 7 * cell);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect((ox + 1) * cell, (oy + 1) * cell, 5 * cell, 5 * cell);
    ctx.fillStyle = "#09090b";
    ctx.fillRect((ox + 2) * cell, (oy + 2) * cell, 3 * cell, 3 * cell);
  }

  drawFinder(1, 1);
  drawFinder(modules - 8, 1);
  drawFinder(1, modules - 8);

  for (let y = 1; y < modules - 1; y++) {
    for (let x = 1; x < modules - 1; x++) {
      const inTopLeft = x < 9 && y < 9;
      const inTopRight = x > modules - 10 && y < 9;
      const inBottomLeft = x < 9 && y > modules - 10;
      const inCenter = x >= 10 && x <= 14 && y >= 10 && y <= 14;
      if (inTopLeft || inTopRight || inBottomLeft || inCenter) continue;

      const seed = Math.abs(Math.sin(x * 12.9898 + y * 78.233 + hash) * 43758.5453);
      if (seed - Math.floor(seed) > 0.48) {
        ctx.fillRect(x * cell, y * cell, cell * 0.92, cell * 0.92);
      }
    }
  }

  ctx.fillStyle = "#09090b";
  ctx.fillRect(10.5 * cell, 10.5 * cell, 4 * cell, 4 * cell);
  ctx.fillStyle = "#ffffff";
  ctx.font = 'bold 11px "Space Grotesk", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("BA", size / 2, size / 2 + 0.5);
}

const qrSelect = document.getElementById("qrTargetSelect");
const qrLabel = document.getElementById("qrLabel");
if (qrSelect && qrLabel) {
  qrSelect.addEventListener("change", () => {
    const val = qrSelect.value === "current" ? window.location.href : qrSelect.value;
    qrLabel.textContent = val.replace(/^https?:\/\/(www\.)?/, "");
    drawStylizedQR(val);
  });
  drawStylizedQR(qrSelect.value);
}

/* =========================================================================
   E. MENU MOBILE, COPIE EMAIL & OBSERVATEURS D'APPARITION
   ========================================================================= */
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileMenu = document.getElementById("mobileMenu");
if (mobileMenuBtn && mobileMenu) {
  mobileMenuBtn.addEventListener("click", () => {
    const isHidden = mobileMenu.classList.toggle("hidden");
    mobileMenuBtn.setAttribute("aria-expanded", String(!isHidden));
  });
  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.add("hidden");
      mobileMenuBtn.setAttribute("aria-expanded", "false");
    });
  });
}

const copyEmailBtn = document.getElementById("copyEmailBtn");
const copyFeedback = document.getElementById("copyFeedback");
if (copyEmailBtn && copyFeedback) {
  copyEmailBtn.addEventListener("click", async () => {
    const email = "contact@designblendart.com";
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const temp = document.createElement("input");
      temp.value = email;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      document.body.removeChild(temp);
    }
    copyFeedback.textContent = `✓ Adresse copiée : ${email}`;
    setTimeout(() => {
      copyFeedback.textContent = "";
    }, 3500);
  });
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      }
    });
  },
  { threshold: 0.1 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

/* =========================================================================
   G. WORKFLOW HORIZONTAL & CUBE SUPPORT ÉVOLUTIF
   ========================================================================= */
const WORKFLOW_CUBE_PHASES = [
  {
    tag: "PHASE_01 · FILAIRE",
    sub: "Tracé des arêtes & sommets",
    desc: "Étape 1 : le cube se dessine, les arêtes et les sommets posent la structure géométrique."
  },
  {
    tag: "PHASE_02 · VOLUME",
    sub: "Fermeture des faces",
    desc: "Étape 2 : les faces prennent forme pour créer un volume lisible et équilibré."
  },
  {
    tag: "PHASE_03 · COULEUR",
    sub: "Teinte & matière",
    desc: "Étape 3 : on applique la couleur orangée et les nuances de surface sur le cube."
  },
  {
    tag: "PHASE_04 · RENDU",
    sub: "Lumière & contraste final",
    desc: "Étape 4 : éclairage directionnel, ombre portée et mise en valeur finale."
  }
];

function startCubeEvolutionCanvas(canvas, getPhaseIndex) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 440;
  let height = 260;
  let dpr = 1;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(200, canvas.clientWidth || canvas.width || 440);
    height = Math.max(160, canvas.clientHeight || canvas.height || 260);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener("resize", resize);

  const vertices = [
    [-1, -1, -1],
    [1, -1, -1],
    [1, 1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
    [1, -1, 1],
    [1, 1, 1],
    [-1, 1, 1]
  ];

  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7]
  ];

  const faces = [
    { indices: [0, 1, 2, 3], normal: [0, 0, -1] },
    { indices: [4, 5, 6, 7], normal: [0, 0, 1] },
    { indices: [0, 1, 5, 4], normal: [0, -1, 0] },
    { indices: [2, 3, 7, 6], normal: [0, 1, 0] },
    { indices: [1, 2, 6, 5], normal: [1, 0, 0] },
    { indices: [0, 3, 7, 4], normal: [-1, 0, 0] }
  ];

  const rotateVec = ([x, y, z], ax, ay) => {
    const cosY = Math.cos(ay);
    const sinY = Math.sin(ay);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;

    const cosX = Math.cos(ax);
    const sinX = Math.sin(ax);
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    return [x1, y2, z2];
  };

  const anim = {
    drawProgress: 1,
    faceBlend: 0,
    colorBlend: 0,
    lightBlend: 0,
    lastPhase: -1,
    angleY: 0.72,
    angleX: 0.48
  };

  function renderCube() {
    const phase = Math.max(0, Math.min(3, Number(getPhaseIndex()) || 0));

    if (phase !== anim.lastPhase) {
      anim.lastPhase = phase;
      if (phase === 0) {
        anim.drawProgress = 0.08;
      }
    }

    const targetFace = phase >= 1 ? 1 : 0;
    const targetColor = phase >= 2 ? 1 : 0;
    const targetLight = phase >= 3 ? 1 : 0;

    anim.drawProgress = Math.min(1, anim.drawProgress + (phase === 0 ? 0.03 : 0.08));
    anim.faceBlend += (targetFace - anim.faceBlend) * 0.1;
    anim.colorBlend += (targetColor - anim.colorBlend) * 0.1;
    anim.lightBlend += (targetLight - anim.lightBlend) * 0.1;
    anim.angleY += 0.009;

    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.49;
    const scale = Math.min(width, height) * 0.25;
    const fov = 4.2;

    if (anim.lightBlend > 0.02) {
      const aura = ctx.createRadialGradient(
        cx - scale * 0.4,
        cy - scale * 0.5,
        6,
        cx,
        cy,
        scale * 2.25
      );
      aura.addColorStop(0, `rgba(249, 115, 22, ${(0.28 * anim.lightBlend).toFixed(3)})`);
      aura.addColorStop(0.6, `rgba(56, 189, 248, ${(0.09 * anim.lightBlend).toFixed(3)})`);
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      ctx.beginPath();
      ctx.ellipse(cx + 8, cy + scale * 1.35, scale * 1.05, scale * 0.24, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 0, 0, ${(0.55 * anim.lightBlend).toFixed(3)})`;
      ctx.fill();
    }

    const pts = vertices.map((v) => {
      const [rx, ry, rz] = rotateVec(v, anim.angleX, anim.angleY);
      const perspective = fov / (fov + rz);
      return {
        x: cx + rx * scale * perspective,
        y: cy + ry * scale * perspective,
        z: rz
      };
    });

    if (anim.faceBlend > 0.01) {
      const lightVec = [-0.55, -0.72, -0.42];
      const len = Math.hypot(...lightVec);
      const lx = lightVec[0] / len;
      const ly = lightVec[1] / len;
      const lz = lightVec[2] / len;

      const sorted = faces
        .map((f) => {
          const avgZ =
            f.indices.reduce((sum, idx) => sum + pts[idx].z, 0) / f.indices.length;
          const rotNormal = rotateVec(f.normal, anim.angleX, anim.angleY);
          return { ...f, avgZ, rotNormal };
        })
        .sort((a, b) => b.avgZ - a.avgZ);

      sorted.forEach((f) => {
        const [nx, ny, nz] = f.rotNormal;
        const diffuse = Math.max(0.18, nx * lx + ny * ly + nz * lz);
        const shade = 0.48 + diffuse * 0.52;

        const rBase = 52 + anim.colorBlend * 197;
        const gBase = 54 + anim.colorBlend * 61;
        const bBase = 66 - anim.colorBlend * 44;

        const lightFactor = 1 + anim.lightBlend * (diffuse - 0.5) * 0.65;
        const r = Math.min(255, Math.max(20, Math.round(rBase * shade * lightFactor)));
        const g = Math.min(255, Math.max(20, Math.round(gBase * shade * lightFactor)));
        const b = Math.min(255, Math.max(24, Math.round(bBase * shade * lightFactor)));

        ctx.beginPath();
        f.indices.forEach((vIdx, i) => {
          const p = pts[vIdx];
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(0.9 * anim.faceBlend).toFixed(3)})`;
        ctx.fill();
      });
    }

    const totalEdges = edges.length;
    const edgeAlpha = Math.max(0.25, 0.96 - anim.faceBlend * 0.65);

    edges.forEach(([a, b], idx) => {
      const startFrac = idx / totalEdges;
      const endFrac = (idx + 1) / totalEdges;
      if (anim.drawProgress <= startFrac) return;

      const localT = Math.min(1, (anim.drawProgress - startFrac) / Math.max(0.01, endFrac - startFrac));
      const p1 = pts[a];
      const p2 = pts[b];
      const ex = p1.x + (p2.x - p1.x) * localT;
      const ey = p1.y + (p2.y - p1.y) * localT;

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(ex, ey);
      ctx.strokeStyle =
        anim.colorBlend > 0.5
          ? `rgba(255, 226, 200, ${edgeAlpha.toFixed(3)})`
          : `rgba(56, 189, 248, ${edgeAlpha.toFixed(3)})`;
      ctx.lineWidth = phase === 0 ? 1.7 : 1.15;
      ctx.stroke();
    });

    if (anim.faceBlend < 0.75) {
      const dotAlpha = 1 - anim.faceBlend;
      pts.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(249, 115, 22, ${dotAlpha.toFixed(3)})`;
        ctx.fill();
      });
    }

    requestAnimationFrame(renderCube);
  }

  requestAnimationFrame(renderCube);
}

function initWorkflowCubeEvolution() {
  const cubeCanvas = document.getElementById("workflowCubeCanvas");
  const horizontalTrack = document.getElementById("cubeHorizontalTrack");
  const hCards = Array.from(document.querySelectorAll(".cube-h-card"));
  const legacyCards = Array.from(document.querySelectorAll("#workflowSteps .workflow-card"));
  const stepCards = hCards.length ? hCards : legacyCards;

  const prevBtn = document.getElementById("cubePrevBtn");
  const nextBtn = document.getElementById("cubeNextBtn");
  const counterEl = document.getElementById("cubeStepCounter");
  const tagEl = document.getElementById("cubeStageTag");
  const subEl = document.getElementById("cubeStageSub");
  const descEl = document.getElementById("cubeActiveDescription");
  const railFill = document.getElementById("pipelineProgress");

  if (!cubeCanvas && !stepCards.length) return;

  let activePhase = 0;

  function applyPhase(index, scrollTrack = false) {
    const count = WORKFLOW_CUBE_PHASES.length;
    const clamped = Math.max(0, Math.min(count - 1, index));
    activePhase = clamped;

    stepCards.forEach((card, i) => {
      card.classList.toggle("is-active", i === clamped);
      card.classList.toggle("is-focused", i === clamped);
    });

    const info = WORKFLOW_CUBE_PHASES[clamped];
    if (counterEl) counterEl.textContent = `0${clamped + 1} / 0${count}`;
    if (tagEl) tagEl.textContent = info.tag;
    if (subEl) subEl.textContent = info.sub;
    if (descEl) descEl.textContent = info.desc;

    if (scrollTrack && horizontalTrack && hCards[clamped]) {
      const leftPos = hCards[clamped].offsetLeft - horizontalTrack.offsetLeft;
      horizontalTrack.scrollTo({ left: leftPos, behavior: "smooth" });
    }
  }

  stepCards.forEach((card, idx) => {
    const rawAttr = card.getAttribute("data-cube-step");
    const stepIdx = rawAttr !== null ? Number(rawAttr) : idx;
    card.addEventListener("click", () => applyPhase(stepIdx, true));
    card.addEventListener("mouseenter", () => applyPhase(stepIdx, false));
  });

  prevBtn?.addEventListener("click", () => applyPhase(activePhase - 1, true));
  nextBtn?.addEventListener("click", () => applyPhase(activePhase + 1, true));

  if (horizontalTrack) {
    horizontalTrack.addEventListener(
      "wheel",
      (e) => {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          const atStart = horizontalTrack.scrollLeft <= 2 && e.deltaY < 0;
          const atEnd =
            horizontalTrack.scrollLeft + horizontalTrack.clientWidth >=
              horizontalTrack.scrollWidth - 2 && e.deltaY > 0;
          if (!atStart && !atEnd) {
            e.preventDefault();
            horizontalTrack.scrollLeft += e.deltaY;
          }
        }
      },
      { passive: false }
    );

    let ticking = false;
    horizontalTrack.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const maxScroll = Math.max(1, horizontalTrack.scrollWidth - horizontalTrack.clientWidth);
          const ratio = Math.min(1, Math.max(0, horizontalTrack.scrollLeft / maxScroll));
          if (railFill) railFill.style.width = `${(ratio * 100).toFixed(1)}%`;

          const nearest = Math.round(ratio * (WORKFLOW_CUBE_PHASES.length - 1));
          if (nearest !== activePhase) {
            applyPhase(nearest, false);
          }
          ticking = false;
        });
      },
      { passive: true }
    );

    horizontalTrack.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        applyPhase(activePhase + 1, true);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        applyPhase(activePhase - 1, true);
      }
    });
  }

  startCubeEvolutionCanvas(cubeCanvas, () => activePhase);
  applyPhase(0, false);
}

// Initialisation
startLivingTopoEngine();
initPortfolioData();
initWorkflowCubeEvolution();