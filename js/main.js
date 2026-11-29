/* ==========================================================================
   DesignBlendArt / BlendArt — Moteur interactif
   - Chargement dynamique depuis assets/projects/projects.json
   - Transitions fluides entre sections, télémétrie discrète & cartes 3D
   - Modale salle de projection / labo : Rendu/Vidéo, Slider Avant/Après & 3D .GLB
   - Workflow horizontal + cube support évolutif selon les phases
   ========================================================================== */

import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const FALLBACK_PROJECTS = [
  {
    id: "scifi-animation",
    title: "SciFi Animation - Etude de Mouvement",
    category: "motion",
    categoryLabel: "Motion and Sci-Fi",
    year: "2025",
    engine: "Blender / Cycles & Eevee",
    image: "",
    compareImage: "",
    compareLabel: "",
    model: "",
    video: "assets/projects/SciFi-Animation_Compress.mp4",
    summary: "Animation 3D de science-fiction compressee pour apercu fluide dans le portfolio.",
    description:
      "Essai d'animation et de mise en scene oriente science-fiction pour tester l'integration de sequences video dans la vitrine DesignBlendArt.",
    techNotes:
      "Survole la carte pour lancer la boucle muette, ou clique pour ouvrir le lecteur complet dans la fenetre.",
    tools: ["Blender", "Animation", "MP4 Loop", "Sci-Fi"]
  },
  {
    id: "keyboard-render",
    title: "Clavier Mecanique - Etude Produit",
    category: "product",
    categoryLabel: "Product Design and Viz",
    year: "2025",
    engine: "Cycles X",
    image: "assets/projects/RenderKeyBoard.png",
    compareImage: "",
    compareLabel: "Wireframe",
    model: "",
    video: "",
    summary: "Modelisation hard-surface et mise en lumiere studio d'un clavier sous Blender.",
    description:
      "Travail de precision sur les touches, le chassis, les chanfreins et la lecture des reflets en rendu produit.",
    techNotes:
      "Eclairage dirige pour souligner les aretes et matieres contrastees entre touches mates et chassis.",
    tools: ["Blender 4.x", "Cycles", "Hard-Surface", "Studio Lighting"]
  },
  {
    id: "strawberry-wireframe",
    title: "Strawberry - Low Poly et Maillage Filaire",
    category: "stylized",
    categoryLabel: "LowPoly and Stylized",
    year: "2025",
    engine: "Cycles X",
    image: "assets/projects/StrawBerry.png",
    compareImage: "assets/projects/StrawBerryWireFrame.png",
    compareLabel: "Wireframe / Topologie",
    model: "assets/models/strawberry.glb",
    video: "",
    summary: "Fraise stylisee avec comparateur Rendu vs Wireframe et maquette 3D inspectable.",
    description:
      "Exploration stylisee mettant en evidence la proprete du maillage, la douceur des degrades et la lecture 3D en temps reel.",
    techNotes:
      "Utilise les onglets de la fenetre pour comparer le rendu filaire ou manipuler la maquette 3D (.glb).",
    tools: ["Blender 4.x", "Low Poly", "Wireframe Pass", "GLB 3D"]
  },
  {
    id: "lighting-contrast",
    title: "Etude d'Eclairage - Ambiance Sombre vs Claire",
    category: "lighting",
    categoryLabel: "Lighting and Contrast",
    year: "2025",
    engine: "Cycles X",
    image: "assets/projects/RenderDark.png",
    compareImage: "assets/projects/RenderLight.png",
    compareLabel: "Version Claire (RenderLight)",
    model: "",
    video: "",
    summary: "Comparaison directe entre une ambiance sombre contrastee et un eclairage clair.",
    description:
      "Mise en regard de deux intentions lumineuses (RenderDark et RenderLight) pour analyser la perception des volumes et du relief.",
    techNotes:
      "Utilise le slider interactif pour basculer progressivement entre le rendu sombre et le rendu clair.",
    tools: ["Blender 4.x", "Lighting Study", "Cycles", "Contrast"]
  }
];

let PROJECTS = [...FALLBACK_PROJECTS];
let dataSourceLabel = "FALLBACK";

function resolveProjectModel(project) {
  if (project && typeof project.model === "string" && project.model.trim()) {
    return project.model.trim();
  }
  if (project && project.id === "strawberry-wireframe") {
    return "assets/models/strawberry.glb";
  }
  return "";
}

/* =========================================================================
   A. FILTRES, TÉLÉMÉTRIE & GRILLE DE PROJETS
   ========================================================================= */
const projectsGrid = document.getElementById("projectsGrid");
const filterBar = document.getElementById("filterButtons");
const telemetryPill = document.getElementById("telemetryPill");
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

function getCategories() {
  const base = [
    { id: "all", label: `Tout (${String(PROJECTS.length).padStart(2, "0")})` },
    { id: "motion", label: "Motion and Sci-Fi" },
    { id: "product", label: "Product Design and Viz" },
    { id: "stylized", label: "LowPoly and Stylized" },
    { id: "lighting", label: "Lighting and Contrast" },
    { id: "topo", label: "Topography and Curves" }
  ];

  const activeCategories = new Set(PROJECTS.map((p) => p.category));
  const filteredBase = base.filter((c) => c.id === "all" || activeCategories.has(c.id));

  const knownIds = new Set(filteredBase.map((c) => c.id));
  PROJECTS.forEach((p) => {
    if (p.category && !knownIds.has(p.category)) {
      knownIds.add(p.category);
      filteredBase.push({
        id: p.category,
        label: p.categoryLabel || p.category
      });
    }
  });

  return filteredBase;
}

function renderFilterButtons() {
  if (!filterBar) return;

  const categories = getCategories();

  filterBar.innerHTML = categories
    .map(
      (cat) => `
      <button
        type="button"
        class="filter-btn ${cat.id === currentFilter ? "is-active" : ""}"
        data-filter="${cat.id}"
      >
        ${cat.label}
      </button>
    `
    )
    .join("");

  filterBar.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextFilter = btn.dataset.filter;
      if (nextFilter === currentFilter) return;

      currentFilter = nextFilter;
      renderFilterButtons();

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

  const filtered =
    currentFilter === "all"
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === currentFilter);

  updateTelemetry(filtered.length);
  projectsGrid.innerHTML = "";
  projectsGrid.classList.remove("has-hovered-card");

  filtered.forEach((project, index) => {
    const card = document.createElement("article");
    card.className = "project-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.style.animationDelay = `${Math.min(index * 75, 450)}ms`;

    const hasVideo = Boolean(project.video);
    const hasCompare = Boolean(project.compareImage);
    const has3D = Boolean(resolveProjectModel(project));

    const posterAttr = project.image ? ` poster="${project.image}"` : "";
    const mediaHtml = hasVideo
      ? `<video src="${project.video}"${posterAttr} muted loop playsinline preload="metadata"></video>`
      : `<img src="${project.image}" alt="${project.title}" loading="lazy" />`;

    const topRightBadge = hasVideo
      ? '<span class="card-badge-video">▶ VIDÉO</span>'
      : has3D
        ? '<span class="card-badge-3d">◈ 3D .GLB</span>'
        : "";

    const actionBadge = has3D
      ? "Inspecter + 3D ↗"
      : hasVideo
        ? "Lire la vidéo ↗"
        : hasCompare
          ? "Slider Avant / Après ↗"
          : "Inspecter le projet ↗";

    const footerRightLabel = has3D ? "3D + Rendu →" : "Ouvrir →";

    card.innerHTML = `
      <div class="card-media">
        ${mediaHtml}
        <span class="card-badge-top">${project.categoryLabel}</span>
        ${topRightBadge}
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
        </div>
        <div class="card-footer">
          <span>${
            has3D
              ? "Maquette 3D incluse"
              : hasCompare
                ? "Comparateur inclus"
                : hasVideo
                  ? "Boucle vidéo"
                  : "Rendu HD"
          }</span>
          <span class="text-orange">${footerRightLabel}</span>
        </div>
      </div>
    `;

    card.addEventListener("mouseenter", () => {
      projectsGrid.classList.add("has-hovered-card");
    });

    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const relX = event.clientX - rect.left;
      const relY = event.clientY - rect.top;

      card.style.setProperty("--mouse-x", `${relX}px`);
      card.style.setProperty("--mouse-y", `${relY}px`);

      const normX = relX / rect.width - 0.5;
      const normY = relY / rect.height - 0.5;
      const rotateY = normX * 7;
      const rotateX = -normY * 7;

      card.style.transform = `translateY(-5px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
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

    const openAction = () => openProjectModal(project);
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

async function initPortfolioData() {
  try {
    const response = await fetch("assets/projects/projects.json", { cache: "no-store" });
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        PROJECTS = data;
        dataSourceLabel = "JSON LIVE";
      }
    }
  } catch {
    dataSourceLabel = "FALLBACK";
  }
  renderFilterButtons();
  renderProjects();
}

/* =========================================================================
   B. MODALE SALLE DE PROJECTION / LABO + VISIONNEUSE 3D INTÉGRÉE
   ========================================================================= */
const modal = document.getElementById("projectModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalMediaSection = document.getElementById("modalMediaSection");
const modalViewSwitcher = document.getElementById("modalViewSwitcher");

let activeModalViewerCleanup = null;
let resizeSliderHandler = null;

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

  if (tabKey === "compare" && project.compareImage) {
    modalMediaSection.innerHTML = `
      <div>
        <div class="compare-bar">
          <span>Glissez le curseur : <strong style="color:#fff">Rendu Principal</strong> vs <strong style="color:#38bdf8">${project.compareLabel}</strong></span>
          <span id="comparePercent">50%</span>
        </div>
        <div id="compareStage" class="compare-stage">
          <img src="${project.compareImage}" alt="${project.title} — ${project.compareLabel}" class="compare-base-img" />
          <span class="compare-tag right">${project.compareLabel.toUpperCase()}</span>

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

function openProjectModal(project) {
  document.getElementById("modalCategory").textContent = project.categoryLabel;
  document.getElementById("modalTitle").textContent = project.title;
  document.getElementById("modalDescription").textContent = project.description;
  document.getElementById("modalTechNotes").textContent = project.techNotes;
  document.getElementById("modalEngine").textContent = project.engine;
  document.getElementById("modalCatDetail").textContent = project.categoryLabel;
  document.getElementById("modalYear").textContent = project.year;

  document.getElementById("modalTools").innerHTML = project.tools
    .map((tool) => `<span>${tool}</span>`)
    .join("");

  const hasCompare = Boolean(project.compareImage) && !project.video;
  const has3D = Boolean(resolveProjectModel(project));

  const tabs = [];
  if (project.video) {
    tabs.push({ key: "media", label: "▶ Vidéo" });
  } else if (hasCompare) {
    tabs.push({ key: "compare", label: "↔ Comparateur" });
    tabs.push({ key: "media", label: "Rendu seul" });
  } else if (project.image) {
    tabs.push({ key: "media", label: "Rendu HD" });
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

  const defaultTab = tabs.length > 0 ? tabs[0].key : "media";
  renderMediaTabContent(project, defaultTab);

  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function initCompareSlider() {
  const stage = document.getElementById("compareStage");
  const overlay = document.getElementById("compareOverlay");
  const frontImg = document.getElementById("compareFrontImg");
  const handle = document.getElementById("compareHandle");
  const percentLabel = document.getElementById("comparePercent");

  if (!stage || !overlay || !frontImg || !handle) return;

  const syncFrontImageWidth = () => {
    frontImg.style.width = `${stage.offsetWidth}px`;
    frontImg.style.height = `${stage.offsetHeight}px`;
  };
  syncFrontImageWidth();
  resizeSliderHandler = syncFrontImageWidth;
  window.addEventListener("resize", resizeSliderHandler);

  const setSliderPosition = (clientX) => {
    const rect = stage.getBoundingClientRect();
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
    (e) => setSliderPosition(e.touches[0].clientX),
    { passive: true }
  );
  stage.addEventListener(
    "touchmove",
    (e) => setSliderPosition(e.touches[0].clientX),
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
  renderer.toneMappingExposure = 1.12;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.0;

  scene.add(new THREE.AmbientLight(0xffffff, 0.85));

  const keyLight = new THREE.DirectionalLight(0xfff3e0, 2.25);
  keyLight.position.set(4, 6, 4);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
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
        shaded: "MODE : RENDU",
        wireframe: "MODE : FILAIRE",
        xray: "MODE : RAYONS X"
      };
      modeBadge.textContent = labels[mode] || "MODE : RENDU";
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
      desiredTarget = defaultTarget.clone();
      desiredCamPos = defaultCamPos.clone();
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
    controls.dispose();
    renderer.dispose();
  };
}

function closeProjectModal() {
  destroyModalViewer();
  modal.classList.add("hidden");
  modalMediaSection.innerHTML = "";
  if (modalViewSwitcher) modalViewSwitcher.innerHTML = "";
  document.body.style.overflow = "";
}

if (closeModalBtn) closeModalBtn.addEventListener("click", closeProjectModal);
if (modal) {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeProjectModal();
  });
}
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal && !modal.classList.contains("hidden")) {
    closeProjectModal();
  }
});

/* =========================================================================
   C. HERO CANVAS 3D : MAILLAGE FILAIRE + COURBES TOPOGRAPHIQUES INTERACTIVES
   ========================================================================= */
const heroCanvas = document.getElementById("heroCanvas");
if (heroCanvas) {
  const ctx = heroCanvas.getContext("2d");
  const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

  const resizeCanvas = () => {
    heroCanvas.width = heroCanvas.offsetWidth;
    heroCanvas.height = heroCanvas.offsetHeight;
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
  function animateHero() {
    const w = heroCanvas.width;
    const h = heroCanvas.height;
    ctx.clearRect(0, 0, w, h);

    mouse.x += (mouse.targetX - mouse.x) * 0.05;
    mouse.y += (mouse.targetY - mouse.y) * 0.05;
    time += 0.012;

    const linesCount = 6;
    for (let l = 0; l < linesCount; l++) {
      ctx.beginPath();
      const baseY = h * (0.28 + l * 0.11);
      for (let x = 0; x <= w; x += 28) {
        const wave =
          Math.sin(x * 0.0045 + time + l * 0.85) * 26 +
          Math.cos(x * 0.002 - time * 0.7) * 14 +
          mouse.y * 28;
        const y = baseY + wave;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        l === 2
          ? "rgba(249, 115, 22, 0.22)"
          : "rgba(255, 255, 255, 0.065)";
      ctx.lineWidth = l === 2 ? 1.4 : 1;
      ctx.stroke();
    }

    const rotY = time * 0.35 + mouse.x * 0.7;
    const rotX = 0.35 + mouse.y * 0.5;
    const cx = w > 900 ? w * 0.76 : w * 0.5;
    const cy = h * 0.5;
    const scale = Math.min(w, h) * (w > 900 ? 0.19 : 0.14);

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

    edges.forEach(([i, j]) => {
      ctx.beginPath();
      ctx.moveTo(projected[i].x, projected[i].y);
      ctx.lineTo(projected[j].x, projected[j].y);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
      ctx.lineWidth = 1.1;
      ctx.stroke();
    });

    projected.forEach((pt, index) => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, index % 3 === 0 ? 3 : 2, 0, Math.PI * 2);
      ctx.fillStyle =
        index % 3 === 0
          ? "rgba(249, 115, 22, 0.9)"
          : "rgba(255, 255, 255, 0.45)";
      ctx.fill();
    });

    requestAnimationFrame(animateHero);
  }

  animateHero();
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
   E. TRANSITIONS INTER-SECTIONS, PARALLAXE HERO & NAVIGATION ACTIVE
   ========================================================================= */
const navbar = document.getElementById("navbar");
const heroSection = document.getElementById("top");
const heroContent = document.querySelector(".hero-content");
const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
const trackedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

let progressBar = null;
if (navbar) {
  progressBar = document.createElement("div");
  progressBar.className = "scroll-progress-bar";
  navbar.prepend(progressBar);
}

function handleScrollEffects() {
  const scrollY = window.scrollY;

  if (navbar) {
    navbar.classList.toggle("is-scrolled", scrollY > 30);
  }

  if (progressBar) {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, (scrollY / maxScroll) * 100) : 0;
    progressBar.style.width = `${pct.toFixed(1)}%`;
  }

  if (heroSection && heroContent && scrollY < heroSection.offsetHeight) {
    const ratio = scrollY / heroSection.offsetHeight;
    heroContent.style.transform = `translateY(${(scrollY * 0.22).toFixed(1)}px)`;
    heroContent.style.opacity = String(Math.max(0.15, 1 - ratio * 1.15));
    if (heroCanvas) {
      heroCanvas.style.transform = `translateY(${(scrollY * 0.12).toFixed(1)}px)`;
    }
  }

  const probeY = scrollY + window.innerHeight * 0.35;
  let activeId = "";
  trackedSections.forEach((sec) => {
    if (probeY >= sec.offsetTop) {
      activeId = `#${sec.id}`;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === activeId);
  });
}

window.addEventListener("scroll", handleScrollEffects, { passive: true });
handleScrollEffects();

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
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("section-in-view");
      }
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".section").forEach((sec) => sectionObserver.observe(sec));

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
  let height = 280;
  let dpr = 1;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(200, canvas.clientWidth || canvas.width || 440);
    height = Math.max(160, canvas.clientHeight || canvas.height || 280);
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
initPortfolioData();
initWorkflowCubeEvolution();