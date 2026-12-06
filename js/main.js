/**
 * Caden Luu — Personal Website Interaction Script
 * Clean, lightweight, reliable.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Update copyright year dynamically
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Mobile navigation drawer toggle
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');

  if (mobileBtn && mobileDrawer) {
    const toggleMenu = (open) => {
      const isOpen = typeof open === 'boolean' ? open : !mobileDrawer.classList.contains('open');
      mobileDrawer.classList.toggle('open', isOpen);
      mobileBtn.setAttribute('aria-expanded', String(isOpen));
      mobileBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    mobileBtn.addEventListener('click', () => toggleMenu());

    // Close menu when clicking any mobile nav link
    const mobileLinks = mobileDrawer.querySelectorAll('a');
    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => toggleMenu(false));
    });
  }

  // Scrollspy: update active nav link on scroll
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  let lockedTargetId = null;
  let scrollUnlockTimer = null;

  const unlockScrollspy = () => {
    lockedTargetId = null;
    clearTimeout(scrollUnlockTimer);
    scrollUnlockTimer = null;
  };

  const lockScrollspyFor = (id) => {
    lockedTargetId = id;
    clearTimeout(scrollUnlockTimer);
    scrollUnlockTimer = setTimeout(unlockScrollspy, 150);
  };

  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
    });
  };

  document.querySelectorAll('.nav-link, .btn-primary, .btn-secondary, .back-to-top-link').forEach((link) => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href') || '';
      if (!href.startsWith('#') || href.length < 2) return;
      const targetId = href.slice(1);
      setActiveNav(targetId);
      lockScrollspyFor(targetId);
    });
  });

  const onScroll = () => {
    if (lockedTargetId) {
      clearTimeout(scrollUnlockTimer);
      scrollUnlockTimer = setTimeout(unlockScrollspy, 150);
      return;
    }

    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom && sections.length > 0) {
      setActiveNav(sections[sections.length - 1].getAttribute('id'));
      return;
    }

    const scrollPos = window.scrollY + 140;

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        setActiveNav(id);
      }
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Google Analytics 4 custom engagement tracking
  const trackEvent = (eventName, params = {}) => {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    }
  };

  const clickTrackers = [
    {
      selector: '.nav-link, .mobile-nav-link, .back-to-top-link',
      eventName: 'nav_click',
      getParams: (el) => ({
        link_text: el.textContent.trim(),
        target_section: el.getAttribute('href') || '',
      }),
    },
    {
      selector: '.btn-primary, .btn-secondary',
      eventName: 'cta_click',
      getParams: (el) => ({
        button_text: el.textContent.trim(),
        target_section: el.getAttribute('href') || '',
      }),
    },
    {
      selector: '.nav-resume-link, .mobile-resume-link',
      eventName: 'resume_click',
      getParams: (el) => ({
        link_location: el.classList.contains('mobile-resume-link') ? 'mobile_drawer' : 'header',
      }),
    },
    {
      selector: '.project-try-link, .project-code-link',
      eventName: 'project_link_click',
      getParams: (el) => {
        const card = el.closest('.project-item');
        const title = card ? card.querySelector('.project-title')?.textContent.trim() : '';
        return {
          project_title: title || 'unknown',
          link_type: el.classList.contains('project-try-link') ? 'try_it' : 'github',
          link_url: el.getAttribute('href') || '',
        };
      },
    },
    {
      selector: '.contact-email-link, .contact-social-link',
      eventName: 'contact_click',
      getParams: (el) => ({
        contact_method: el.getAttribute('href')?.startsWith('mailto:')
          ? 'email'
          : el.textContent.trim().toLowerCase(),
        link_url: el.getAttribute('href') || '',
      }),
    },
  ];

  clickTrackers.forEach(({ selector, eventName, getParams }) => {
    document.querySelectorAll(selector).forEach((el) => {
      el.addEventListener('click', () => trackEvent(eventName, getParams(el)));
    });
  });

  if ('IntersectionObserver' in window) {
    const seenSections = new Set();
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.getAttribute('id');
          if (entry.isIntersecting && id && !seenSections.has(id)) {
            seenSections.add(id);
            trackEvent('section_view', { section_id: id });
          }
        });
      },
      { threshold: 0.35 }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }
});
