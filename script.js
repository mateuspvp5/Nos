/**
 * Convite Especial para Bianca ❤️
 * Interactive Luxury Experience:
 * - Natural couple photo loader with fallbacks & instant preview selector
 * - Playful, smooth, boundary-safe & collision-free "NÃO 🙈" button
 * - Elegant confirmation screen with bespoke floating hearts animation
 */

(function () {
  "use strict";

  // Elements
  const couplePhoto = document.getElementById("couplePhoto");
  const photoPlaceholder = document.getElementById("photoPlaceholder");
  const selectPhotoBtn = document.getElementById("selectPhotoBtn");
  const photoInput = document.getElementById("photoInput");

  const invitationContent = document.getElementById("invitationContent");
  const btnYes = document.getElementById("btnYes");
  const btnNo = document.getElementById("btnNo");
  const btnNoSlot = document.getElementById("btnNoSlot");

  const confirmationOverlay = document.getElementById("confirmationOverlay");
  const heartsCanvas = document.getElementById("heartsCanvas");

  /* ==========================================================================
     1. Smart Couple Photo Loader (Natural, Zero Face Alteration)
     ========================================================================== */

  const candidatePhotoNames = [
    "nos.png",
    "nos.jpg",
    "foto.jpg",
    "foto.jpeg",
    "foto.png",
    "foto.webp",
    "casal.jpg",
    "casal.jpeg",
    "casal.png",
    "bianca.jpg",
    "bianca.png"
  ];
  let candidateIndex = 0;
  const STORAGE_KEY = "convite_bianca_custom_photo";

  function showPhoto(src) {
    if (!couplePhoto) return;
    couplePhoto.src = src;
    couplePhoto.classList.remove("is-missing");
    if (photoPlaceholder) photoPlaceholder.classList.remove("is-visible");
  }

  function showPlaceholder() {
    if (couplePhoto) couplePhoto.classList.add("is-missing");
    if (photoPlaceholder) photoPlaceholder.classList.add("is-visible");
  }

  if (couplePhoto) {
    couplePhoto.addEventListener("load", function () {
      couplePhoto.classList.remove("is-missing");
      if (photoPlaceholder) photoPlaceholder.classList.remove("is-visible");
    });

    couplePhoto.addEventListener("error", function () {
      candidateIndex += 1;
      if (candidateIndex < candidatePhotoNames.length) {
        couplePhoto.src = candidatePhotoNames[candidateIndex];
        return;
      }

      try {
        const savedPhoto = localStorage.getItem(STORAGE_KEY);
        if (savedPhoto && couplePhoto.src !== savedPhoto) {
          showPhoto(savedPhoto);
          return;
        }
      } catch (_) {}

      showPlaceholder();
    });
  }

  function handlePhotoFileSelect(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = function (e) {
      const dataUrl = e.target.result;
      showPhoto(dataUrl);
      try {
        localStorage.setItem(STORAGE_KEY, dataUrl);
      } catch (_) {
        // Storage quota exceeded or private browsing; photo still displays in session
      }
    };
    reader.readAsDataURL(file);
  }

  if (selectPhotoBtn && photoInput) {
    selectPhotoBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      photoInput.click();
    });

    photoPlaceholder.addEventListener("click", function () {
      photoInput.click();
    });

    photoInput.addEventListener("change", function (e) {
      const file = e.target.files && e.target.files[0];
      handlePhotoFileSelect(file);
    });
  }

  /* ==========================================================================
     2. Runaway "NÃO 🙈" Button (Smooth, In-Bounds, Never Overlaps SIM)
     ========================================================================== */

  let isEscaping = false;
  let isConfirmed = false;
  let lastEscapeTime = 0;

  function getViewportSize() {
    const clientW = document.documentElement.clientWidth || window.innerWidth;
    const clientH = document.documentElement.clientHeight || window.innerHeight;
    const vw = window.visualViewport
      ? Math.min(clientW, window.visualViewport.width)
      : clientW;
    const vh = window.visualViewport
      ? Math.min(clientH, window.visualViewport.height)
      : clientH;
    return { vw, vh };
  }

  function rectsOverlap(r1, r2) {
    return !(
      r1.right <= r2.left ||
      r1.left >= r2.right ||
      r1.bottom <= r2.top ||
      r1.top >= r2.bottom
    );
  }

  function activateEscapeMode() {
    if (isEscaping) return;
    const rect = btnNo.getBoundingClientRect();

    // Lock slot dimensions so the SIM button remains completely stable
    btnNoSlot.style.width = rect.width + "px";
    btnNoSlot.style.height = rect.height + "px";

    // Move btnNo to body so fixed positioning is strictly relative to viewport
    document.body.appendChild(btnNo);
    btnNo.classList.add("is-escaping");
    btnNo.style.width = rect.width + "px";
    btnNo.style.height = rect.height + "px";
    btnNo.style.left = rect.left + "px";
    btnNo.style.top = rect.top + "px";

    // Force layout flush before applying target coordinates
    void btnNo.offsetWidth;
    isEscaping = true;
  }

  function computeSafePosition(pointerX, pointerY) {
    const { vw, vh } = getViewportSize();
    const btnRect = btnNo.getBoundingClientRect();
    const yesRect = btnYes.getBoundingClientRect();

    const btnW = btnRect.width || 128;
    const btnH = btnRect.height || 52;

    // Strict screen margin so it never touches or crosses the viewport edge
    const edgeMargin = 20;
    const minX = edgeMargin;
    const maxX = Math.max(edgeMargin, vw - btnW - edgeMargin);
    const minY = edgeMargin;
    const maxY = Math.max(edgeMargin, vh - btnH - edgeMargin);

    // Expanded forbidden zone around the SIM button
    const yesBuffer = 28;
    const forbiddenYesRect = {
      left: yesRect.left - yesBuffer,
      top: yesRect.top - yesBuffer,
      right: yesRect.right + yesBuffer,
      bottom: yesRect.bottom + yesBuffer
    };

    // Preferred vertical band around the interactive area so the button stays visibly playful
    const preferredMinY = Math.max(minY, Math.min(maxY, yesRect.top - 220));
    const preferredMaxY = Math.min(maxY, Math.max(minY, yesRect.bottom + 140));

    let bestCandidate = null;
    let bestScore = -Infinity;

    const totalAttempts = 80;
    for (let i = 0; i < totalAttempts; i++) {
      // First 55 attempts try the preferred vertical band; remaining use full safe viewport
      const usePreferredBand = i < 55 && preferredMaxY - preferredMinY > btnH;
      const bandMinY = usePreferredBand ? preferredMinY : minY;
      const bandMaxY = usePreferredBand ? preferredMaxY : maxY;

      const candX = minX + Math.random() * Math.max(0, maxX - minX);
      const candY = bandMinY + Math.random() * Math.max(0, bandMaxY - bandMinY);

      const candRect = {
        left: candX,
        top: candY,
        right: candX + btnW,
        bottom: candY + btnH
      };

      // Must NEVER overlap the SIM button
      if (rectsOverlap(candRect, forbiddenYesRect)) {
        continue;
      }

      const candCenterX = candX + btnW / 2;
      const candCenterY = candY + btnH / 2;

      // Distance from current button position
      const distFromCurrent = Math.hypot(
        candX - btnRect.left,
        candY - btnRect.top
      );

      // Distance from pointer/touch if provided
      let distFromPointer = 999;
      if (typeof pointerX === "number" && typeof pointerY === "number") {
        distFromPointer = Math.hypot(
          candCenterX - pointerX,
          candCenterY - pointerY
        );
      }

      // Skip if too close to pointer or barely moved
      if (distFromPointer < 105 || distFromCurrent < 75) {
        continue;
      }

      // Score favors comfortable distance from pointer and moderate jump distance
      const score = Math.min(distFromPointer, 260) + Math.min(distFromCurrent, 220);
      if (score > bestScore) {
        bestScore = score;
        bestCandidate = { x: candX, y: candY };
      }
    }

    // Fallback if screen is very small: deterministically place above or below SIM button
    if (!bestCandidate) {
      const aboveY = Math.max(minY, forbiddenYesRect.top - btnH - 12);
      const belowY = Math.min(maxY, forbiddenYesRect.bottom + 12);
      const safeY =
         forbiddenYesRect.top - minY >= btnH + 16 ? aboveY : belowY;
      const safeX = minX + Math.random() * Math.max(0, maxX - minX);
      bestCandidate = { x: safeX, y: safeY };
    }

    // Final hard clamp to guarantee it never leaves screen bounds
    const finalX = Math.min(maxX, Math.max(minX, Math.round(bestCandidate.x)));
    const finalY = Math.min(maxY, Math.max(minY, Math.round(bestCandidate.y)));

    return { x: finalX, y: finalY };
  }

  function fleeNoButton(pointerX, pointerY) {
    if (isConfirmed) return;

    const now = performance.now();
    if (now - lastEscapeTime < 90) return;
    lastEscapeTime = now;

    activateEscapeMode();

    const nextPos = computeSafePosition(pointerX, pointerY);
    btnNo.style.left = nextPos.x + "px";
    btnNo.style.top = nextPos.y + "px";
  }

  // Desktop hover & pointer proximity
  btnNo.addEventListener("mouseenter", function (e) {
    fleeNoButton(e.clientX, e.clientY);
  });

  btnNo.addEventListener("mouseover", function (e) {
    fleeNoButton(e.clientX, e.clientY);
  });

  // Mobile touch evasion
  btnNo.addEventListener(
    "touchstart",
    function (e) {
      e.preventDefault();
      e.stopPropagation();
      const touch = e.touches && e.touches[0];
      const tx = touch ? touch.clientX : undefined;
      const ty = touch ? touch.clientY : undefined;
      fleeNoButton(tx, ty);
    },
    { passive: false }
  );

  btnNo.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "touch" || e.pointerType === "pen") {
      e.preventDefault();
      fleeNoButton(e.clientX, e.clientY);
    }
  });

  // Also evade if clicked via keyboard or ultra-fast click
  btnNo.addEventListener("click", function (e) {
    e.preventDefault();
    fleeNoButton(e.clientX, e.clientY);
  });

  // Keep button inside viewport and off SIM button during scroll or resize
  function enforceSafetyOnViewportChange() {
    if (!isEscaping || isConfirmed) return;
    const { vw, vh } = getViewportSize();
    const btnRect = btnNo.getBoundingClientRect();
    const yesRect = btnYes.getBoundingClientRect();
    const edgeMargin = 20;

    const outOfBounds =
      btnRect.left < edgeMargin ||
      btnRect.top < edgeMargin ||
      btnRect.right > vw - edgeMargin ||
      btnRect.bottom > vh - edgeMargin;

    const forbiddenYesRect = {
      left: yesRect.left - 24,
      top: yesRect.top - 24,
      right: yesRect.right + 24,
      bottom: yesRect.bottom + 24
    };

    if (outOfBounds || rectsOverlap(btnRect, forbiddenYesRect)) {
      const safePos = computeSafePosition(undefined, undefined);
      btnNo.style.left = safePos.x + "px";
      btnNo.style.top = safePos.y + "px";
    }
  }

  window.addEventListener("resize", enforceSafetyOnViewportChange, { passive: true });
  window.addEventListener("scroll", enforceSafetyOnViewportChange, { passive: true });

  /* ==========================================================================
     3. Confirmation Experience & Luxury Floating Hearts Canvas
     ========================================================================== */

  let animationFrameId = null;
  const hearts = [];

  function resizeCanvas() {
    if (!heartsCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    heartsCanvas.width = width * dpr;
    heartsCanvas.height = height * dpr;
    const ctx = heartsCanvas.getContext("2d");
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function createHeart(spawnAtBottom) {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const palette = [
      "rgba(212, 58, 82, ",
      "rgba(180, 34, 56, ",
      "rgba(235, 95, 115, ",
      "rgba(242, 185, 194, ",
      "rgba(145, 22, 42, "
    ];
    return {
      x: Math.random() * width,
      y: spawnAtBottom ? height + 20 + Math.random() * 80 : Math.random() * height,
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
    for (let i = 0; i < count; i++) {
      hearts.push(createHeart(false));
    }

    const ctx = heartsCanvas.getContext("2d");

    function renderFrame() {
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);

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

        const fill = h.colorPrefix + h.alpha.toFixed(2) + ")";
        drawHeartShape(ctx, h.x, h.y, h.size, h.rotation, fill);
      }

      animationFrameId = requestAnimationFrame(renderFrame);
    }

    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    animationFrameId = requestAnimationFrame(renderFrame);
  }

  btnYes.addEventListener("click", function () {
    if (isConfirmed) return;
    isConfirmed = true;

    // Hide escaping NÃO button cleanly
    btnNo.style.opacity = "0";
    btnNo.style.pointerEvents = "none";

    // Transition main content and reveal confirmation screen
    invitationContent.classList.add("is-hidden");
    confirmationOverlay.classList.add("is-active");
    confirmationOverlay.setAttribute("aria-hidden", "false");

    startHeartsAnimation();
  });

  // Back button to return from confirmation screen to the invitation
  const btnBack = document.getElementById("btnBack");
  if (btnBack) {
    btnBack.addEventListener("click", function () {
      isConfirmed = false;

      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }

      confirmationOverlay.classList.remove("is-active");
      confirmationOverlay.setAttribute("aria-hidden", "true");
      invitationContent.classList.remove("is-hidden");

      // Reset NÃO button cleanly back into its side-by-side slot
      if (isEscaping && btnNoSlot) {
        isEscaping = false;
        btnNo.classList.remove("is-escaping");
        btnNo.style.left = "";
        btnNo.style.top = "";
        btnNo.style.width = "";
        btnNo.style.height = "";
        btnNoSlot.style.width = "";
        btnNoSlot.style.height = "";
        btnNoSlot.appendChild(btnNo);
      }

      btnNo.style.opacity = "1";
      btnNo.style.pointerEvents = "auto";
    });
  }

  /* ==========================================================================
     4. Live Countdown Timer to 07/11/2026 at 20:00
     ========================================================================== */

  const cdDays = document.getElementById("cdDays");
  const cdHours = document.getElementById("cdHours");
  const cdMinutes = document.getElementById("cdMinutes");
  const cdSeconds = document.getElementById("cdSeconds");

  // Target: November 7, 2026 at 20:00:00 local time (Month index 10 = November)
  const targetDate = new Date(2026, 10, 7, 20, 0, 0).getTime();

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function updateCountdown() {
    if (!cdDays || !cdHours || !cdMinutes || !cdSeconds) return;

    const now = Date.now();
    const diff = Math.max(0, targetDate - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    cdDays.textContent = pad2(days);
    cdHours.textContent = pad2(hours);
    cdMinutes.textContent = pad2(minutes);
    cdSeconds.textContent = pad2(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
})();

