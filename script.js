// Initialize interactive behaviors after DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initPrimaryNavToggle();
  initCarousel();
  initCtaForm();
  initYearStamp();
});

/**
 * Sticky header
 * Appears when scrolling beyond the hero "first fold" and hides again
 * when scrolling back up.
 */
function initStickyHeader() {
  const stickyHeader = document.querySelector('.sticky-header');
  const heroSection = document.querySelector('.hero');

  if (!stickyHeader || !heroSection) return;

  let lastScrollY = window.scrollY;

  const computeThreshold = () => {
    const rect = heroSection.getBoundingClientRect();
    const scrollTop = window.scrollY || window.pageYOffset;
    return rect.top + scrollTop + rect.height * 0.4;
  };

  let threshold = computeThreshold();

  const handleScroll = () => {
    const currentY = window.scrollY || window.pageYOffset;
    const isBeyondFold = currentY > threshold;
    const isScrollingDown = currentY > lastScrollY;

    if (isBeyondFold && isScrollingDown) {
      stickyHeader.classList.add('is-visible');
    } else if (!isBeyondFold || !isScrollingDown) {
      stickyHeader.classList.remove('is-visible');
    }

    lastScrollY = currentY;
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', () => {
    threshold = computeThreshold();
  });
}

/**
 * Mobile navigation toggle
 * Expands/collapses the primary navigation on small screens.
 */
function initPrimaryNavToggle() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.main-nav');

  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  // Close navigation when clicking a link (use event delegation)
  nav.addEventListener('click', (event) => {
    const target = event.target;
    if (target instanceof HTMLElement && target.matches('a')) {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

/**
 * Image carousel with hover zoom
 * - Next / previous controls and dots for navigation
 * - Zoomed preview panel updates based on the hovered slide image
 */
function initCarousel() {
  const track = document.querySelector('.carousel__track');
  const slides = Array.from(document.querySelectorAll('.carousel__slide'));
  const prevButton = document.querySelector('.carousel__control--prev');
  const nextButton = document.querySelector('.carousel__control--next');
  const dots = Array.from(document.querySelectorAll('.carousel__dot'));
  const zoomPanel = document.querySelector('.carousel-zoom');
  const zoomImage = zoomPanel
    ? zoomPanel.querySelector('.carousel-zoom__image')
    : null;

  if (!track || slides.length === 0) return;

  let currentIndex = 0;

  const goToSlide = (index) => {
    const clampedIndex = Math.max(0, Math.min(slides.length - 1, index));
    currentIndex = clampedIndex;

    const offset = -(clampedIndex * 100);
    track.style.transform = `translateX(${offset}%)`;

    slides.forEach((slide, i) => {
      slide.classList.toggle('carousel__slide--active', i === clampedIndex);
    });

    dots.forEach((dot, i) => {
      const isActive = i === clampedIndex;
      dot.classList.toggle('carousel__dot--active', isActive);
      dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    // Update zoom preview to match the currently visible slide
    if (zoomPanel && zoomImage) {
      const activeImage = slides[clampedIndex].querySelector(
        '.carousel-item__image'
      );
      if (activeImage) {
        zoomImage.src = activeImage.src;
        zoomImage.alt = activeImage.alt
          ? `${activeImage.alt} — zoomed preview`
          : 'Zoomed preview';
      }
    }
  };

  // Next / prev controls
  if (prevButton) {
    prevButton.addEventListener('click', () => {
      goToSlide(currentIndex - 1);
    });
  }

  if (nextButton) {
    nextButton.addEventListener('click', () => {
      goToSlide(currentIndex + 1);
    });
  }

  // Dots navigation
  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const index = Number(dot.getAttribute('data-slide-to') || '0');
      goToSlide(index);
    });
  });

  // Hover zoom behavior: show zoom panel when hovering any slide image
  if (zoomPanel && zoomImage) {
    slides.forEach((slide) => {
      const imageWrapper = slide.querySelector('.carousel-item__image-wrapper');
      const image = slide.querySelector('.carousel-item__image');

      if (!imageWrapper || !image) return;

      imageWrapper.addEventListener('mouseenter', () => {
        zoomImage.src = image.src;
        zoomImage.alt = image.alt
          ? `${image.alt} — zoomed preview`
          : 'Zoomed preview';

        zoomPanel.classList.add('is-visible');
        zoomPanel.setAttribute('aria-hidden', 'false');
      });

      imageWrapper.addEventListener('mouseleave', () => {
        zoomPanel.classList.remove('is-visible');
        zoomPanel.setAttribute('aria-hidden', 'true');
      });
    });
  }

  // Optional: basic keyboard support for left/right arrow keys
  document.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
      goToSlide(currentIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      goToSlide(currentIndex - 1);
    }
  });

  // Initialize starting state
  goToSlide(0);
}

/**
 * Basic non-blocking handling of the CTA form; this prevents a page reload
 * and provides minimal feedback while keeping implementation lightweight.
 */
function initCtaForm() {
  const form = document.querySelector('.cta-form');
  const emailInput = document.querySelector('#cta-email');

  if (!form || !emailInput) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const value = emailInput.value.trim();
    if (!value || !value.includes('@')) {
      emailInput.classList.add('is-invalid');
      emailInput.focus();
      return;
    }

    emailInput.classList.remove('is-invalid');
    form.reset();
    // Lightweight feedback through an accessible alert if needed in the future.
  });
}

/**
 * Footer year stamp for convenience.
 */
function initYearStamp() {
  const yearNode = document.querySelector('#js-year');
  if (!yearNode) return;
  yearNode.textContent = String(new Date().getFullYear());
}

