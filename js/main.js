/**
 * Main Portfolio Interactions:
 * - WebP Feature Detection
 * - Scrollspy Active Nav Highlighting (RAF-throttled)
 * - Smooth Scrolling with Header Offset
 * - Scroll-Triggered Reveal Animations (IntersectionObserver)
 * - Mobile Navigation Menu Toggle
 * - Profile Image Error Handling
 */

document.addEventListener('DOMContentLoaded', () => {
  // WebP feature detection for CSS background fallback
  const checkWebP = () => {
    const canvas = document.createElement('canvas');
    if (canvas.getContext && canvas.getContext('2d')) {
      const isWebP = canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
      if (!isWebP) {
        document.documentElement.classList.add('no-webp');
      }
    }
  };
  checkWebP();

  // Update footer year dynamically
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Profile image error handling (replaces inline onerror)
  const profileImg = document.getElementById('profile-img');
  const photoPlaceholder = document.getElementById('photo-placeholder');
  if (profileImg && photoPlaceholder) {
    profileImg.addEventListener('error', () => {
      profileImg.parentElement.style.display = 'none'; // hide <picture>
      photoPlaceholder.style.display = 'flex';
    });
  }

  // Mobile Menu Toggle
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileBackdrop = document.getElementById('mobile-backdrop');
  const mainHeader = document.getElementById('main-header');

  if (mobileBtn && mobileDrawer) {
    const toggleMenu = (open) => {
      const isOpen = typeof open === 'boolean' ? open : !mobileDrawer.classList.contains('open');
      mobileDrawer.classList.toggle('open', isOpen);
      mobileBtn.classList.toggle('active', isOpen);
      if (mainHeader) mainHeader.classList.toggle('drawer-open', isOpen);
      if (mobileBackdrop) mobileBackdrop.classList.toggle('open', isOpen);
      document.body.classList.toggle('menu-open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    mobileBtn.addEventListener('click', () => toggleMenu());

    if (mobileBackdrop) {
      mobileBackdrop.addEventListener('click', () => toggleMenu(false));
    }

    // Close mobile drawer when clicking any nav link
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => toggleMenu(false));
    });
  }

  // Smooth Scroll with Header Offset for Desktop & Mobile Links
  const navLinks = document.querySelectorAll('a[href^="#"]');
  navLinks.forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '') return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        const headerHeight = document.getElementById('main-header')?.offsetHeight || 72;
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - headerHeight + 10;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // IntersectionObserver for Scroll-Triggered Fade-In Elements
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          // Unobserve once revealed for performance
          observer.unobserve(entry.target);
        }
      });
    },
    {
      root: null,
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    }
  );

  revealElements.forEach(el => revealObserver.observe(el));

  // Scrollspy: Highlight Active Nav Link on Scroll (RAF-throttled)
  const sections = document.querySelectorAll('section[id]');
  const desktopNavItems = document.querySelectorAll('.nav-links .nav-link');
  const mobileNavItems = document.querySelectorAll('.mobile-nav-links .mobile-nav-link');

  let scrollTicking = false;

  function updateActiveNav() {
    const scrollPosition = window.scrollY;
    const headerHeight = document.getElementById('main-header')?.offsetHeight || 72;

    let currentSectionId = '';

    sections.forEach(section => {
      const sectionTop = section.offsetTop - headerHeight - 60;
      const sectionHeight = section.offsetHeight;
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        currentSectionId = section.getAttribute('id');
      }
    });

    // Update desktop nav
    desktopNavItems.forEach(link => {
      const sectionAttr = link.getAttribute('data-section');
      if (sectionAttr === currentSectionId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Update mobile nav
    mobileNavItems.forEach(link => {
      const sectionAttr = link.getAttribute('data-section');
      if (sectionAttr === currentSectionId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    scrollTicking = false;
  }

  function onScroll() {
    if (!scrollTicking) {
      requestAnimationFrame(updateActiveNav);
      scrollTicking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  updateActiveNav();
});
