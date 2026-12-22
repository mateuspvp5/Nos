/**
 * Nossa Trajetória — O Livro de Nós Dois ❤️
 * FlipHTML5-Style Romantic Page-Turning Book powered by StPageFlip
 * Features:
 * - Realistic soft-paper curved page peel & corner-drag physics (StPageFlip)
 * - Rigid hardcover front/back covers + flexible parchment interior pages
 * - Hover corner fold preview & dynamic drop shadows
 * - FlipHTML5 Toolbar: Thumbnails Grid, Chapter Index, Zoom + Pan, Auto-Play,
 *   Synthesized Paper-Turn Sound, Fullscreen, Side Floating Arrows & Keyboard
 * - Multi-photo chapter galleries, Photo Lightbox & Floating Hearts Celebration
 */

(function () {
  "use strict";

  /* ==========================================================================
     1. Ambient Golden Candlelight Dust Motes
     ========================================================================== */

  const ambientParticles = document.getElementById("ambientParticles");
  if (ambientParticles) {
    const moteCount = window.innerWidth < 600 ? 12 : 22;
    for (let i = 0; i < moteCount; i++) {
      const mote = document.createElement("span");
      mote.className = "dust-mote";
      const size = 2 + Math.random() * 4;
      mote.style.width = size + "px";
      mote.style.height = size + "px";
      mote.style.left = Math.random() * 100 + "%";
      mote.style.top = 25 + Math.random() * 75 + "%";
      mote.style.setProperty("--dur", (10 + Math.random() * 12).toFixed(1) + "s");
      mote.style.setProperty("--delay", (-Math.random() * 14).toFixed(1) + "s");
      mote.style.setProperty("--drift", ((Math.random() - 0.5) * 44).toFixed(0) + "px");
      ambientParticles.appendChild(mote);
    }
  }

  /* ==========================================================================
     2. Soft Synthesized Paper-Turn Sound (Web Audio API)
     ========================================================================== */

  let soundEnabled = true;
  let audioCtx = null;
  const btnSound = document.getElementById("btnSound");

  function playPageTurnSound() {
    if (!soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const duration = 0.25;
      const sampleRate = audioCtx.sampleRate;
      const bufferSize = Math.floor(sampleRate * duration);
      const buffer = audioCtx.createBuffer(1, bufferSize, sampleRate);
      const data = buffer.getChannelData(0);

      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const t = i / bufferSize;
        const env = Math.sin(t * Math.PI) * (1 - t * 0.35);
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.08 * white) / 1.08;
        data[i] = lastOut * env * 0.55;
      }

      const source = audioCtx.createBufferSource();
      source.buffer = buffer;

      const filter = audioCtx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1150, audioCtx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(520, audioCtx.currentTime + duration);
      filter.Q.value = 0.9;

      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.22, audioCtx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      source.start();
    } catch (_) {
      // Ignore if audio is blocked before first user gesture
    }
  }

  if (btnSound) {
    btnSound.addEventListener("click", function () {
      soundEnabled = !soundEnabled;
      btnSound.setAttribute("aria-pressed", soundEnabled ? "true" : "false");
      btnSound.textContent = soundEnabled ? "🔊" : "🔇";
    });
  }

  /* ==========================================================================
     2b. Romantic Background Soundtrack (Accidentally In Love — Counting Crows)
     ========================================================================== */

  const bgMusic = document.getElementById("bgMusic");
  const btnMusic = document.getElementById("btnMusic");
  const TARGET_MUSIC_VOLUME = 0.42;
  const MUSIC_START_TIME = 15; // 0:15
  let musicUserPaused = false;
  let musicHasStarted = false;
  let musicFadeTimer = null;

  function seekToStartTime() {
    if (!bgMusic || musicHasStarted) return;
    try {
      if (bgMusic.currentTime < MUSIC_START_TIME) {
        bgMusic.currentTime = MUSIC_START_TIME;
      }
    } catch (_) {
      // Metadata not ready yet; will seek on loadedmetadata
    }
  }

  if (bgMusic) {
    bgMusic.addEventListener("loadedmetadata", seekToStartTime);
  }

  function setMusicButtonState(playing) {
    if (!btnMusic) return;
    btnMusic.classList.toggle("is-playing", playing);
    btnMusic.setAttribute("aria-pressed", playing ? "true" : "false");
    btnMusic.title = playing
      ? "Pausar trilha sonora: Accidentally In Love — Counting Crows"
      : "Tocar trilha sonora: Accidentally In Love — Counting Crows";
  }

  function fadeMusicTo(targetVol, durationMs, onDone) {
    if (!bgMusic) return;
    if (musicFadeTimer) clearInterval(musicFadeTimer);
    const steps = 20;
    const stepMs = Math.max(16, Math.round(durationMs / steps));
    const startVol = bgMusic.volume;
    const delta = (targetVol - startVol) / steps;
    let count = 0;

    musicFadeTimer = setInterval(function () {
      count++;
      const nextVol = Math.max(0, Math.min(1, startVol + delta * count));
      bgMusic.volume = nextVol;
      if (count >= steps) {
        clearInterval(musicFadeTimer);
        musicFadeTimer = null;
        bgMusic.volume = Math.max(0, Math.min(1, targetVol));
        if (onDone) onDone();
      }
    }, stepMs);
  }

  function startBackgroundMusic() {
    if (!bgMusic || musicUserPaused || !bgMusic.paused) return;
    seekToStartTime();
    bgMusic.volume = 0.02;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise.then(function () {
        if (!musicHasStarted) {
          seekToStartTime();
          musicHasStarted = true;
        }
        setMusicButtonState(true);
        fadeMusicTo(TARGET_MUSIC_VOLUME, 1400);
      }).catch(function () {
        setMusicButtonState(false);
      });
    }
  }

  function toggleBackgroundMusic() {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      musicUserPaused = false;
      startBackgroundMusic();
    } else {
      musicUserPaused = true;
      setMusicButtonState(false);
      fadeMusicTo(0, 350, function () {
        bgMusic.pause();
      });
    }
  }

  if (btnMusic) {
    btnMusic.addEventListener("click", function (e) {
      e.stopPropagation();
      toggleBackgroundMusic();
    });
  }

  /* ==========================================================================
     3. Initialize StPageFlip Curved Page-Peel Engine
     ========================================================================== */

  const flipbookEl = document.getElementById("flipbook");
  const pageElements = Array.from(flipbookEl.querySelectorAll(".flip-page"));
  const totalPages = pageElements.length; // 38 pages (0..37)

  // Metadata for Chapter Index & Thumbnails
  const pagesMeta = pageElements.map(function (el, idx) {
    return {
      index: idx,
      label: el.getAttribute("data-thumb-label") || "Pág. " + idx,
      title: el.getAttribute("data-thumb-title") || "Página " + idx,
      img: el.getAttribute("data-thumb-img") || "",
      isCover: el.classList.contains("flip-page--cover")
    };
  });

  // Chapters list for clean Sumário navigation (jumping to each chapter spread)
  const chapterEntries = [
    { page: 0, badge: "Capa", title: "Capa — Bianca, minha história favorita" },
    { page: 1, badge: "Cap. 01–03", title: "Dedicatória, Primeiro Date, Cervisa & Cinema" },
    { page: 3, badge: "Cap. 04", title: "04. Show do Hungria" },
    { page: 5, badge: "Cap. 05–06", title: "05–06. Barça Bar & Barzinho do Seu Bento" },
    { page: 7, badge: "Cap. 07–08", title: "07–08. Casamento de Azul & Viagem para São Pedro" },
    { page: 9, badge: "Cap. 09", title: "09. O Café da Manhã Especial (4 fotos)" },
    { page: 11, badge: "Cap. 10", title: "10. Família, Amigos & A Careta Mais Linda" },
    { page: 13, badge: "Cap. 11", title: "11. Noite das Massinhas" },
    { page: 15, badge: "Cap. 12", title: "12. Noite do Jantar à Luz de Velas" },
    { page: 17, badge: "Cap. 13", title: "13. Dia da Adelaide" },
    { page: 19, badge: "Cap. 14", title: "14. Dia da Cerveja no El Puerto" },
    { page: 21, badge: "Cap. 15", title: "15. A Foto Icônica na Casa do seu Tio" },
    { page: 23, badge: "Cap. 16", title: "16. Andando de Carro (Almoço Primo Rico)" },
    { page: 25, badge: "Cap. 17", title: "17. Confraternização de Fim de Ano" },
    { page: 27, badge: "Cap. 18", title: "18. Aniversário da Amanda" },
    { page: 29, badge: "Cap. 19", title: "19. Dormindo nos Meus Braços" },
    { page: 31, badge: "Cap. 20", title: "20. Pré-Natal na Praça Decorada" },
    { page: 33, badge: "Cap. 21", title: "21. Enfim Namorados — Nossas Alianças" },
    { page: 35, badge: "Epílogo", title: "Declaração & Carta de Amor, Cuidado e Carinho" },
    { page: 37, badge: "Contracapa", title: "Contracapa — Nossa história continua" }
  ];

  // Prevent StPageFlip drag/click handler from swallowing clicks on buttons inside pages
  function shieldInteractiveControls() {
    const interactiveSelectors = [
      "button",
      ".gallery-controls",
      ".photo-zoom-btn",
      ".cover-open-btn",
      ".btn-yes"
    ].join(",");

    flipbookEl.querySelectorAll(interactiveSelectors).forEach(function (el) {
      ["mousedown", "touchstart", "pointerdown"].forEach(function (evtName) {
        el.addEventListener(evtName, function (e) {
          e.stopPropagation();
        });
      });
    });
  }

  shieldInteractiveControls();

  let pageFlip = null;
  let currentPage = 0;
  let isFallbackMode = false;

  function computeBookDimensions() {
    const stage = document.getElementById("readerStage");
    const availW = stage ? stage.clientWidth : window.innerWidth;
    const availH = stage ? stage.clientHeight : window.innerHeight - 150;
    const isPortrait = window.innerWidth < 900;

    // Maintain a classic 3:4 luxury book page aspect ratio
    const maxSingleH = Math.max(420, Math.min(640, availH - 18));
    const maxSingleW = isPortrait
      ? Math.max(290, Math.min(460, availW - 24))
      : Math.max(340, Math.min(480, (availW - 120) / 2));

    let pageW = Math.round(maxSingleH * 0.74);
    let pageH = Math.round(maxSingleH);

    if (pageW > maxSingleW) {
      pageW = Math.round(maxSingleW);
      pageH = Math.min(Math.round(pageW / 0.74), Math.round(maxSingleH));
    }

    return { width: pageW, height: pageH, isPortrait: isPortrait };
  }

  function initFlipEngine() {
    if (window.St && typeof window.St.PageFlip === "function") {
      const dims = computeBookDimensions();
      pageFlip = new window.St.PageFlip(flipbookEl, {
        width: dims.width,
        height: dims.height,
        size: "stretch",
        minWidth: 280,
        maxWidth: dims.width,
        minHeight: 380,
        maxHeight: dims.height,
        drawShadow: true,
        maxShadowOpacity: 0.48,
        flippingTime: 850,
        usePortrait: true,
        startZIndex: 2,
        autoSize: true,
        showCover: true,
        mobileScrollSupport: false,
        clickEventForward: true,
        useMouseEvents: true,
        swipeDistance: 30,
        showPageCorners: true,
        disableFlipByClick: false
      });

      pageFlip.loadFromHTML(pageElements);

      pageFlip.on("flip", function (e) {
        currentPage = e.data;
        if (currentPage > 0 && !musicHasStarted && !musicUserPaused) {
          startBackgroundMusic();
        }
        playPageTurnSound();
        updateUI();
      });

      pageFlip.on("changeOrientation", function () {
        updateUI();
      });
    } else {
      // Offline graceful fallback if CDN couldn't be loaded
      isFallbackMode = true;
      flipbookEl.classList.add("is-fallback");
      renderFallbackPage();
    }

    updateUI();
  }

  function renderFallbackPage() {
    pageElements.forEach(function (el, idx) {
      el.classList.toggle("is-fallback-active", idx === currentPage);
    });
  }

  /* ==========================================================================
     4. Book Navigation API
     ========================================================================== */

  function goNext() {
    if (currentPage >= totalPages - 1) return;
    if (pageFlip) {
      pageFlip.flipNext("bottom");
    } else if (isFallbackMode) {
      currentPage = Math.min(totalPages - 1, currentPage + 1);
      playPageTurnSound();
      renderFallbackPage();
      updateUI();
    }
  }

  function goPrev() {
    if (currentPage <= 0) return;
    if (pageFlip) {
      pageFlip.flipPrev("bottom");
    } else if (isFallbackMode) {
      currentPage = Math.max(0, currentPage - 1);
      playPageTurnSound();
      renderFallbackPage();
      updateUI();
    }
  }

  function goToPage(targetIndex) {
    targetIndex = Math.max(0, Math.min(totalPages - 1, targetIndex));
    if (pageFlip) {
      if (Math.abs(targetIndex - currentPage) <= 2) {
        pageFlip.flip(targetIndex, "bottom");
      } else {
        pageFlip.turnToPage(targetIndex);
        currentPage = pageFlip.getCurrentPageIndex();
        playPageTurnSound();
        updateUI();
      }
    } else if (isFallbackMode) {
      currentPage = targetIndex;
      playPageTurnSound();
      renderFallbackPage();
      updateUI();
    }
  }

  /* ==========================================================================
     5. Toolbar & UI Synchronization
     ========================================================================== */

  const btnFirst = document.getElementById("btnFirst");
  const btnPrev = document.getElementById("btnPrev");
  const btnNext = document.getElementById("btnNext");
  const btnLast = document.getElementById("btnLast");
  const sidePrev = document.getElementById("sidePrev");
  const sideNext = document.getElementById("sideNext");
  const btnGoCover = document.getElementById("btnGoCover");
  const btnOpenBook = document.getElementById("btnOpenBook");
  const btnRestartBook = document.getElementById("btnRestartBook");
  const pageIndicator = document.getElementById("pageIndicator");
  const chapterIndicator = document.getElementById("chapterIndicator");
  const bookProgressFill = document.getElementById("bookProgressFill");

  function updateUI() {
    const isPortrait = pageFlip ? pageFlip.getOrientation() === "portrait" : window.innerWidth < 900;

    if (pageIndicator) {
      if (!isPortrait && currentPage > 0 && currentPage < totalPages - 1) {
        const rightPage = Math.min(totalPages - 1, currentPage + 1);
        pageIndicator.textContent = (currentPage + 1) + "–" + (rightPage + 1) + " / " + totalPages;
      } else {
        pageIndicator.textContent = (currentPage + 1) + " / " + totalPages;
      }
    }

    if (chapterIndicator) {
      const meta = pagesMeta[currentPage] || pagesMeta[0];
      chapterIndicator.textContent = meta.title;
    }

    if (bookProgressFill) {
      const pct = (currentPage / (totalPages - 1)) * 100;
      bookProgressFill.style.width = pct.toFixed(1) + "%";
    }

    const atStart = currentPage === 0;
    const atEnd = currentPage >= totalPages - 1;
    [btnFirst, btnPrev, sidePrev].forEach(function (b) { if (b) b.disabled = atStart; });
    [btnNext, btnLast, sideNext].forEach(function (b) { if (b) b.disabled = atEnd; });

    // Center closed hardcover in landscape mode, reset in portrait/open mode
    if (flipbookEl && !isFallbackMode) {
      flipbookEl.classList.toggle("is-cover-front", !isPortrait && atStart);
      flipbookEl.classList.toggle("is-cover-back", !isPortrait && atEnd);
    }

    updateIndexHighlight();
    updateThumbsHighlight();
  }

  if (btnFirst) btnFirst.addEventListener("click", function () { stopAutoPlay(); goToPage(0); });
  if (btnPrev) btnPrev.addEventListener("click", function () { stopAutoPlay(); goPrev(); });
  if (btnNext) btnNext.addEventListener("click", function () { stopAutoPlay(); goNext(); });
  if (btnLast) btnLast.addEventListener("click", function () { stopAutoPlay(); goToPage(totalPages - 1); });
  if (sidePrev) sidePrev.addEventListener("click", function () { stopAutoPlay(); goPrev(); });
  if (sideNext) sideNext.addEventListener("click", function () { stopAutoPlay(); goNext(); });
  if (btnGoCover) btnGoCover.addEventListener("click", function () { stopAutoPlay(); goToPage(0); });

  if (btnOpenBook) {
    btnOpenBook.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!musicHasStarted && !musicUserPaused) {
        startBackgroundMusic();
      }
      goNext();
    });
  }

  if (btnRestartBook) {
    btnRestartBook.addEventListener("click", function (e) {
      e.stopPropagation();
      stopAutoPlay();
      goToPage(0);
    });
  }

  /* ==========================================================================
     6. Zoom & Drag-Pan (FlipHTML5 Style)
     ========================================================================== */

  const zoomViewport = document.getElementById("zoomViewport");
  const bookZoomLayer = document.getElementById("bookZoomLayer");
  const btnZoomIn = document.getElementById("btnZoomIn");
  const btnZoomOut = document.getElementById("btnZoomOut");
  const btnZoomReset = document.getElementById("btnZoomReset");
  const zoomLabel = document.getElementById("zoomLabel");

  const ZOOM_LEVELS = [1, 1.25, 1.5];
  let zoomIdx = 0;
  let panX = 0;
  let panY = 0;
  let isPanning = false;
  let panStartX = 0;
  let panStartY = 0;

  function applyZoom() {
    const scale = ZOOM_LEVELS[zoomIdx];
    if (scale === 1) {
      panX = 0;
      panY = 0;
    }
    if (bookZoomLayer) {
      bookZoomLayer.style.transform = "translate3d(" + panX + "px, " + panY + "px, 0) scale(" + scale + ")";
    }
    if (zoomViewport) {
      zoomViewport.classList.toggle("is-zoomed", scale > 1);
    }
    if (zoomLabel) zoomLabel.textContent = Math.round(scale * 100) + "%";
    if (btnZoomOut) btnZoomOut.disabled = zoomIdx === 0;
    if (btnZoomIn) btnZoomIn.disabled = zoomIdx === ZOOM_LEVELS.length - 1;
  }

  if (btnZoomIn) {
    btnZoomIn.addEventListener("click", function () {
      if (zoomIdx < ZOOM_LEVELS.length - 1) {
        zoomIdx++;
        applyZoom();
      }
    });
  }

  if (btnZoomOut) {
    btnZoomOut.addEventListener("click", function () {
      if (zoomIdx > 0) {
        zoomIdx--;
        applyZoom();
      }
    });
  }

  if (btnZoomReset) {
    btnZoomReset.addEventListener("click", function () {
      zoomIdx = 0;
      applyZoom();
    });
  }

  if (zoomViewport) {
    zoomViewport.addEventListener("mousedown", function (e) {
      if (ZOOM_LEVELS[zoomIdx] <= 1) return;
      if (e.target.closest("button")) return;
      e.stopPropagation();
      isPanning = true;
      panStartX = e.clientX - panX;
      panStartY = e.clientY - panY;
      zoomViewport.classList.add("is-panning");
      if (bookZoomLayer) bookZoomLayer.classList.add("is-panning");
    }, true);

    window.addEventListener("mousemove", function (e) {
      if (!isPanning) return;
      const limit = ZOOM_LEVELS[zoomIdx] * 180;
      panX = Math.max(-limit, Math.min(limit, e.clientX - panStartX));
      panY = Math.max(-limit, Math.min(limit, e.clientY - panStartY));
      applyZoom();
    });

    window.addEventListener("mouseup", function () {
      if (!isPanning) return;
      isPanning = false;
      zoomViewport.classList.remove("is-panning");
      if (bookZoomLayer) bookZoomLayer.classList.remove("is-panning");
    });
  }

  applyZoom();

  /* ==========================================================================
     7. Auto-Play Slideshow & Fullscreen Toggle (FlipHTML5 Style)
     ========================================================================== */

  const btnAutoPlay = document.getElementById("btnAutoPlay");
  const btnFullscreen = document.getElementById("btnFullscreen");
  let autoPlayTimer = null;

  function stopAutoPlay() {
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
    if (btnAutoPlay) {
      btnAutoPlay.setAttribute("aria-pressed", "false");
      btnAutoPlay.textContent = "▶";
      btnAutoPlay.title = "Folhear automaticamente";
    }
  }

  function startAutoPlay() {
    stopAutoPlay();
    if (currentPage >= totalPages - 1) goToPage(0);
    if (btnAutoPlay) {
      btnAutoPlay.setAttribute("aria-pressed", "true");
      btnAutoPlay.textContent = "⏸";
      btnAutoPlay.title = "Pausar modo automático";
    }
    autoPlayTimer = setInterval(function () {
      if (currentPage >= totalPages - 1) {
        stopAutoPlay();
      } else {
        goNext();
      }
    }, 5200);
  }

  if (btnAutoPlay) {
    btnAutoPlay.addEventListener("click", function () {
      if (autoPlayTimer) stopAutoPlay();
      else startAutoPlay();
    });
  }

  if (btnFullscreen) {
    btnFullscreen.addEventListener("click", function () {
      if (!document.fullscreenElement) {
        const el = document.documentElement;
        if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
      } else if (document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
    });
  }

  /* ==========================================================================
     8. Visual Thumbnails Panel & Chapter Index Drawer
     ========================================================================== */

  const btnThumbs = document.getElementById("btnThumbs");
  const thumbsPanel = document.getElementById("thumbsPanel");
  const thumbsBackdrop = document.getElementById("thumbsBackdrop");
  const thumbsClose = document.getElementById("thumbsClose");
  const thumbsGrid = document.getElementById("thumbsGrid");

  const btnIndex = document.getElementById("btnIndex");
  const btnIndexTop = document.getElementById("btnIndexTop");
  const indexDrawer = document.getElementById("indexDrawer");
  const indexBackdrop = document.getElementById("indexBackdrop");
  const indexClose = document.getElementById("indexClose");
  const indexList = document.getElementById("indexList");

  // Populate Thumbnails Grid (FlipHTML5 visual page browser)
  if (thumbsGrid) {
    pagesMeta.forEach(function (meta) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "thumb-card";
      card.dataset.page = String(meta.index);

      const previewClass = meta.isCover ? "thumb-preview thumb-preview--cover" : "thumb-preview";
      const previewInner = meta.img
        ? '<img src="' + meta.img + '" alt="' + meta.title + '" loading="lazy" decoding="async" />'
        : "<span>" + meta.title + "</span>";

      card.innerHTML =
        '<div class="' + previewClass + '">' + previewInner + "</div>" +
        '<span class="thumb-label">' + meta.label + " • Pág. " + (meta.index + 1) + "</span>" +
        '<span class="thumb-caption">' + meta.title + "</span>";

      card.addEventListener("click", function () {
        closeThumbs();
        stopAutoPlay();
        goToPage(meta.index);
      });

      thumbsGrid.appendChild(card);
    });
  }

  function updateThumbsHighlight() {
    if (!thumbsGrid) return;
    thumbsGrid.querySelectorAll(".thumb-card").forEach(function (card) {
      const p = Number(card.dataset.page);
      card.classList.toggle("is-current", p === currentPage || (currentPage > 0 && p === currentPage + 1 && window.innerWidth >= 900));
    });
  }

  function openThumbs() {
    closeIndex();
    if (!thumbsPanel || !thumbsBackdrop) return;
    thumbsPanel.classList.add("is-active");
    thumbsBackdrop.classList.add("is-active");
    thumbsPanel.setAttribute("aria-hidden", "false");
    thumbsBackdrop.setAttribute("aria-hidden", "false");
  }

  function closeThumbs() {
    if (!thumbsPanel || !thumbsBackdrop) return;
    thumbsPanel.classList.remove("is-active");
    thumbsBackdrop.classList.remove("is-active");
    thumbsPanel.setAttribute("aria-hidden", "true");
    thumbsBackdrop.setAttribute("aria-hidden", "true");
  }

  if (btnThumbs) btnThumbs.addEventListener("click", openThumbs);
  if (thumbsClose) thumbsClose.addEventListener("click", closeThumbs);
  if (thumbsBackdrop) thumbsBackdrop.addEventListener("click", closeThumbs);

  // Populate Chapter Index Drawer
  if (indexList) {
    chapterEntries.forEach(function (entry) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "index-item-btn";
      btn.dataset.page = String(entry.page);
      btn.innerHTML =
        "<span>" + entry.title + "</span>" +
        '<span class="index-item-badge">' + entry.badge + "</span>";
      btn.addEventListener("click", function () {
        closeIndex();
        stopAutoPlay();
        goToPage(entry.page);
      });
      li.appendChild(btn);
      indexList.appendChild(li);
    });
  }

  function updateIndexHighlight() {
    if (!indexList) return;
    let activePage = 0;
    chapterEntries.forEach(function (entry) {
      if (currentPage >= entry.page) activePage = entry.page;
    });
    indexList.querySelectorAll(".index-item-btn").forEach(function (btn) {
      btn.classList.toggle("is-current", Number(btn.dataset.page) === activePage);
    });
  }

  function openIndex() {
    closeThumbs();
    if (!indexDrawer || !indexBackdrop) return;
    indexDrawer.classList.add("is-active");
    indexBackdrop.classList.add("is-active");
    indexDrawer.setAttribute("aria-hidden", "false");
    indexBackdrop.setAttribute("aria-hidden", "false");
  }

  function closeIndex() {
    if (!indexDrawer || !indexBackdrop) return;
    indexDrawer.classList.remove("is-active");
    indexBackdrop.classList.remove("is-active");
    indexDrawer.setAttribute("aria-hidden", "true");
    indexBackdrop.setAttribute("aria-hidden", "true");
  }

  if (btnIndex) btnIndex.addEventListener("click", openIndex);
  if (btnIndexTop) btnIndexTop.addEventListener("click", openIndex);
  if (indexClose) indexClose.addEventListener("click", closeIndex);
  if (indexBackdrop) indexBackdrop.addEventListener("click", closeIndex);

  /* ==========================================================================
     9. Multi-Photo Galleries & Full-Screen Photo Lightbox
     ========================================================================== */

  const lightboxOverlay = document.getElementById("lightboxOverlay");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");

  function openLightbox(src, caption) {
    if (!lightboxOverlay || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || "Foto do casal";
    if (lightboxCaption) lightboxCaption.textContent = caption || "";
    lightboxOverlay.classList.add("is-active");
    lightboxOverlay.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    if (!lightboxOverlay) return;
    lightboxOverlay.classList.remove("is-active");
    lightboxOverlay.setAttribute("aria-hidden", "true");
  }

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxOverlay) {
    lightboxOverlay.addEventListener("click", function (e) {
      if (e.target === lightboxOverlay) closeLightbox();
    });
  }

  // Bind Multi-Photo Galleries
  document.querySelectorAll(".gallery-frame").forEach(function (gallery) {
    const imgs = Array.from(gallery.querySelectorAll(".gallery-img"));
    const dots = Array.from(gallery.querySelectorAll(".gallery-dot"));
    const prevGalleryBtn = gallery.querySelector(".gallery-prev");
    const nextGalleryBtn = gallery.querySelector(".gallery-next");
    const captionEl = gallery.querySelector(".gallery-caption");
    const zoomBtn = gallery.querySelector(".gallery-zoom-btn");

    if (imgs.length === 0) return;
    let slideIdx = 0;

    function setSlide(index) {
      slideIdx = (index + imgs.length) % imgs.length;
      imgs.forEach(function (img, i) { img.classList.toggle("is-active", i === slideIdx); });
      dots.forEach(function (dot, i) { dot.classList.toggle("is-active", i === slideIdx); });

      const activeImg = imgs[slideIdx];
      const nextCaption = activeImg.getAttribute("data-caption") || "";
      if (captionEl && nextCaption) captionEl.textContent = "“" + nextCaption + "”";
      if (zoomBtn) {
        zoomBtn.setAttribute("data-lightbox", activeImg.getAttribute("src") || "");
        zoomBtn.setAttribute("data-caption", nextCaption);
      }
    }

    if (prevGalleryBtn) {
      prevGalleryBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        setSlide(slideIdx - 1);
      });
    }

    if (nextGalleryBtn) {
      nextGalleryBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        setSlide(slideIdx + 1);
      });
    }

    dots.forEach(function (dot, idx) {
      dot.addEventListener("click", function (e) {
        e.stopPropagation();
        setSlide(idx);
      });
    });
  });

  // Bind Photo Zoom Buttons
  document.querySelectorAll(".photo-zoom-btn").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      const src = btn.getAttribute("data-lightbox");
      const caption = btn.getAttribute("data-caption");
      if (src) openLightbox(src, caption);
    });
  });

  /* ==========================================================================
     10. Keyboard Shortcuts
     ========================================================================== */

  document.addEventListener("keydown", function (e) {
    const lightboxOpen = lightboxOverlay && lightboxOverlay.classList.contains("is-active");
    const indexOpen = indexDrawer && indexDrawer.classList.contains("is-active");
    const thumbsOpen = thumbsPanel && thumbsPanel.classList.contains("is-active");
    const celebrationOpen = confirmationOverlay && confirmationOverlay.classList.contains("is-active");

    if (e.key === "Escape") {
      if (lightboxOpen) closeLightbox();
      else if (thumbsOpen) closeThumbs();
      else if (indexOpen) closeIndex();
      else if (celebrationOpen) closeCelebration();
      return;
    }

    if (lightboxOpen || indexOpen || thumbsOpen || celebrationOpen) return;

    if (e.key === "ArrowRight" || e.key === "PageDown") {
      e.preventDefault();
      stopAutoPlay();
      goNext();
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      stopAutoPlay();
      goPrev();
    } else if (e.key === "Home") {
      e.preventDefault();
      stopAutoPlay();
      goToPage(0);
    } else if (e.key === "End") {
      e.preventDefault();
      stopAutoPlay();
      goToPage(totalPages - 1);
    }
  });

  /* ==========================================================================
     11. Finale Celebration Overlay & Floating Hearts Canvas
     ========================================================================== */

  const storyContent = document.getElementById("storyContent");
  const btnCelebrate = document.getElementById("btnCelebrate");
  const btnBack = document.getElementById("btnBack");
  const confirmationOverlay = document.getElementById("confirmationOverlay");
  const heartsCanvas = document.getElementById("heartsCanvas");

  let animationFrameId = null;
  const hearts = [];

  function resizeCanvas() {
    if (!heartsCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    heartsCanvas.width = window.innerWidth * dpr;
    heartsCanvas.height = window.innerHeight * dpr;
    const ctx = heartsCanvas.getContext("2d");
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createHeart(spawnAtBottom) {
    const palette = [
      "rgba(212, 58, 82, ",
      "rgba(180, 34, 56, ",
      "rgba(235, 95, 115, ",
      "rgba(212, 176, 120, ",
      "rgba(242, 185, 194, "
    ];
    return {
      x: Math.random() * window.innerWidth,
      y: spawnAtBottom ? window.innerHeight + 20 + Math.random() * 80 : Math.random() * window.innerHeight,
      size: 10 + Math.random() * 18,
      speedY: 0.65 + Math.random() * 1.35,
      swayAmp: 0.35 + Math.random() * 0.9,
      swayFreq: 0.008 + Math.random() * 0.014,
      phase: Math.random() * Math.PI * 2,
      rotation: (Math.random() - 0.5) * 0.45,
      rotationSpeed: (Math.random() - 0.5) * 0.006,
      alpha: 0.25 + Math.random() * 0.55,
      colorPrefix: palette[Math.floor(Math.random() * palette.length)]
    };
  }

  function drawHeartShape(ctx, x, y, size, rotation, fillStyle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.beginPath();
    const s = size * 0.5;
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(0, -s * 0.35, -s, -s * 0.35, -s, s * 0.2);
    ctx.bezierCurveTo(-s, s * 0.75, 0, s * 1.05, 0, s * 1.35);
    ctx.bezierCurveTo(0, s * 1.05, s, s * 0.75, s, s * 0.2);
    ctx.bezierCurveTo(s, -s * 0.35, 0, -s * 0.35, 0, s * 0.35);
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
    ctx.restore();
  }

  function startHeartsAnimation() {
    if (!heartsCanvas) return;
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    hearts.length = 0;
    const count = window.innerWidth < 600 ? 28 : 44;
    for (let i = 0; i < count; i++) hearts.push(createHeart(false));

    const ctx = heartsCanvas.getContext("2d");

    function renderFrame() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = 0; i < hearts.length; i++) {
        const h = hearts[i];
        h.y -= h.speedY;
        h.phase += h.swayFreq;
        h.x += Math.sin(h.phase) * h.swayAmp;
        h.rotation += h.rotationSpeed;

        if (h.y < -40) {
          hearts[i] = createHeart(true);
          continue;
        }
        drawHeartShape(ctx, h.x, h.y, h.size, h.rotation, h.colorPrefix + h.alpha.toFixed(2) + ")");
      }
      animationFrameId = requestAnimationFrame(renderFrame);
    }

    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    animationFrameId = requestAnimationFrame(renderFrame);
  }

  function openCelebration() {
    stopAutoPlay();
    if (storyContent) storyContent.classList.add("is-hidden");
    if (confirmationOverlay) {
      confirmationOverlay.classList.add("is-active");
      confirmationOverlay.setAttribute("aria-hidden", "false");
    }
    startHeartsAnimation();
  }

  function closeCelebration() {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
    if (confirmationOverlay) {
      confirmationOverlay.classList.remove("is-active");
      confirmationOverlay.setAttribute("aria-hidden", "true");
    }
    if (storyContent) storyContent.classList.remove("is-hidden");
  }

  if (btnCelebrate) {
    btnCelebrate.addEventListener("click", function (e) {
      e.stopPropagation();
      openCelebration();
    });
  }
  if (btnBack) btnBack.addEventListener("click", closeCelebration);

  /* ==========================================================================
     12. Boot Flipbook on DOM Ready
     ========================================================================== */

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFlipEngine);
  } else {
    initFlipEngine();
  }
})();
