/**
 * Nossa Trajetória — Bianca ❤️
 * Interactive Luxury Story Experience:
 * - Scroll progress indicator & IntersectionObserver chapter reveals
 * - Multi-photo chapter galleries with smooth transitions & captions
 * - Full-screen photo lightbox viewer
 * - Romantic finale celebration overlay with floating hearts canvas
 */

(function () {
  "use strict";

  /* ==========================================================================
     1. Reading Progress Bar
     ========================================================================== */

  const readingProgressBar = document.getElementById("readingProgressBar");

  function updateReadingProgress() {
    if (!readingProgressBar) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    readingProgressBar.style.width = progress.toFixed(2) + "%";
  }

  window.addEventListener("scroll", updateReadingProgress, { passive: true });
  window.addEventListener("resize", updateReadingProgress);
  updateReadingProgress();

  /* ==========================================================================
     2. Scroll Reveal for Timeline Chapters
     ========================================================================== */

  const revealTargets = document.querySelectorAll(".scroll-reveal");

  if ("IntersectionObserver" in window && revealTargets.length > 0) {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    revealTargets.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealTargets.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ==========================================================================
     3. Multi-Photo Chapter Galleries
     ========================================================================== */

  const galleries = document.querySelectorAll(".gallery-frame");

  galleries.forEach(function (gallery) {
    const frame = gallery.querySelector(".photo-frame");
    const imgs = Array.from(gallery.querySelectorAll(".gallery-img"));
    const dots = Array.from(gallery.querySelectorAll(".gallery-dot"));
    const prevBtn = gallery.querySelector(".gallery-prev");
    const nextBtn = gallery.querySelector(".gallery-next");
    const captionEl = gallery.querySelector(".gallery-caption");

    if (imgs.length === 0) return;
    let currentIndex = 0;

    function setSlide(index) {
      currentIndex = (index + imgs.length) % imgs.length;

      imgs.forEach(function (img, i) {
        img.classList.toggle("is-active", i === currentIndex);
      });

      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === currentIndex);
      });

      const activeImg = imgs[currentIndex];
      const nextCaption = activeImg.getAttribute("data-caption") || "";

      if (captionEl && nextCaption) {
        captionEl.textContent = "“" + nextCaption + "”";
      }

      if (frame) {
        frame.setAttribute("data-lightbox", activeImg.getAttribute("src") || "");
        frame.setAttribute("data-caption", nextCaption);
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        setSlide(currentIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        setSlide(currentIndex + 1);
      });
    }

    dots.forEach(function (dot, idx) {
      dot.addEventListener("click", function (e) {
        e.stopPropagation();
        setSlide(idx);
      });
    });
  });

  /* ==========================================================================
     4. Photo Lightbox Modal
     ========================================================================== */

  const lightboxOverlay = document.getElementById("lightboxOverlay");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const photoFrames = document.querySelectorAll(".photo-frame[data-lightbox]");

  function openLightbox(src, caption) {
    if (!lightboxOverlay || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || "Foto do casal";
    if (lightboxCaption) {
      lightboxCaption.textContent = caption || "";
    }
    lightboxOverlay.classList.add("is-active");
    lightboxOverlay.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    if (!lightboxOverlay) return;
    lightboxOverlay.classList.remove("is-active");
    lightboxOverlay.setAttribute("aria-hidden", "true");
  }

  photoFrames.forEach(function (frame) {
    frame.addEventListener("click", function (e) {
      if (e.target.closest(".gallery-controls")) return;
      const src = frame.getAttribute("data-lightbox");
      const caption = frame.getAttribute("data-caption");
      if (src) openLightbox(src, caption);
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightboxOverlay) {
    lightboxOverlay.addEventListener("click", function (e) {
      if (e.target === lightboxOverlay) closeLightbox();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && lightboxOverlay && lightboxOverlay.classList.contains("is-active")) {
      closeLightbox();
    }
  });

  /* ==========================================================================
     5. Finale Celebration Overlay & Floating Hearts Canvas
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

  if (btnCelebrate) {
    btnCelebrate.addEventListener("click", function () {
      if (storyContent) storyContent.classList.add("is-hidden");
      if (confirmationOverlay) {
        confirmationOverlay.classList.add("is-active");
        confirmationOverlay.setAttribute("aria-hidden", "false");
      }
      startHeartsAnimation();
    });
  }

  if (btnBack) {
    btnBack.addEventListener("click", function () {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      if (confirmationOverlay) {
        confirmationOverlay.classList.remove("is-active");
        confirmationOverlay.setAttribute("aria-hidden", "true");
      }
      if (storyContent) storyContent.classList.remove("is-hidden");
    });
  }
})();
