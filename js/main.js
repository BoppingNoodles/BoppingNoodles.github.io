/**
 * Main Portfolio Interactions:
 * - Scrollspy Active Nav Highlighting
 * - Smooth Scrolling with Header Offset
 * - Scroll-Triggered Reveal Animations (IntersectionObserver)
 * - Mobile Navigation Menu Toggle
 */

document.addEventListener('DOMContentLoaded', () => {
  // Update footer year dynamically
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Mobile Menu Toggle
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');

  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      mobileBtn.classList.toggle('active', isOpen);
    });

    // Close mobile drawer when clicking any nav link
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        mobileBtn.classList.remove('active');
      });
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
        const offsetPosition = elementPosition + window.pageYOffset - headerHeight + 10;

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
          // Optionally unobserve once revealed for performance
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

  // Scrollspy: Highlight Active Nav Link on Scroll
  const sections = document.querySelectorAll('section[id]');
  const desktopNavItems = document.querySelectorAll('.nav-links .nav-link');
  const mobileNavItems = document.querySelectorAll('.mobile-nav-links .mobile-nav-link');

  function updateActiveNav() {
    const scrollPosition = window.pageYOffset;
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
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();
});
