const sections = Array.from(document.querySelectorAll('.site-section'));
const navLinks = Array.from(document.querySelectorAll('.main-nav a, .footer-nav a'));
const featureLinks = Array.from(document.querySelectorAll('.feature-slide a'));
const exploreBtn = document.querySelector('.explore-btn');

const logoEl = document.querySelector('.logo');
if (logoEl) {
  logoEl.style.cursor = 'pointer';
  logoEl.setAttribute('role', 'link');
  logoEl.setAttribute('tabindex', '0');
  logoEl.setAttribute('aria-label', 'Maramadakki home');
  const goHome = () => navigateToSection('home');
  logoEl.addEventListener('click', goHome);
  logoEl.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      goHome();
    }
  });
}

const setActiveSection = (targetId) => {
  sections.forEach((section) => {
    section.classList.toggle('active', section.id === targetId);
  });

  navLinks.forEach((link) => {
    link.classList.toggle(
      'active-link',
      link.dataset.target === targetId
    );
  });
};

const navigateToSection = (targetId) => {
  if (!sections.some((section) => section.id === targetId)) return;
  setActiveSection(targetId);
  if (window.location.hash !== `#${targetId}`) {
    window.history.pushState(null, '', `#${targetId}`);
  }
};

navLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    const href = link.getAttribute('href') || '';
    const targetId = link.dataset.target || (href.startsWith('#') ? href.slice(1) : '');
    // Only intercept in-page navigation. Keep normal links such as admin.html working.
    if (!targetId || !document.getElementById(targetId)) return;
    event.preventDefault();
    setActiveSection(targetId);
    if (window.location.hash !== `#${targetId}`) {
      window.history.pushState(null, '', `#${targetId}`);
    }
    const activeLink = document.querySelector(`.main-nav a[data-target="${targetId}"]`);
    activeLink?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  });
});

// Feature carousel: only the currently visible slide is interactive.
featureLinks.forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    const targetId = link.dataset.target || link.getAttribute('href')?.slice(1);
    if (targetId) navigateToSection(targetId);
  });
});

const heroActionBtns = Array.from(document.querySelectorAll('.hero-action-btn'));
heroActionBtns.forEach((btn) => {
  btn.addEventListener('click', (event) => {
    event.preventDefault();
    const targetId = btn.dataset.target || btn.getAttribute('href')?.substring(1);
    if (targetId) {
      navigateToSection(targetId);
    }
  });
});

// Mobile menu toggle behaviour
const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');

function createNavBackdrop() {
  let backdrop = document.querySelector('.nav-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'nav-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.appendChild(backdrop);
  }
  return backdrop;
}

if (menuToggle && mainNav) {
  const backdrop = createNavBackdrop();

  const openMenu = () => {
    menuToggle.setAttribute('aria-expanded', 'true');
    mainNav.classList.add('open');
    backdrop.classList.add('visible');
    document.body.style.overflow = 'hidden'; // prevent background scroll
    // move focus to first link for accessibility
    const firstLink = mainNav.querySelector('a[href]');
    if (firstLink) firstLink.focus();
  };

  const closeMenu = () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    mainNav.classList.remove('open');
    backdrop.classList.remove('visible');
    document.body.style.overflow = ''; // restore scroll
    menuToggle.focus();
  };

  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    if (expanded) closeMenu(); else openMenu();
  });

  // Close menu when a nav link is clicked (mobile or resized state)
  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.stopPropagation(); // prevent the backdrop from also handling the click
      if (mainNav.classList.contains('open')) {
        closeMenu();
      }
    });
  });

  // Clicking the backdrop closes the menu
  backdrop.addEventListener('click', () => {
    if (mainNav.classList.contains('open')) closeMenu();
  });

  // Keep keyboard focus inside the open mobile navigation.
  mainNav.addEventListener('keydown', event => {
    if (event.key !== 'Tab' || !mainNav.classList.contains('open')) return;
    const focusable = Array.from(mainNav.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      .filter(node => !node.hidden && node.getClientRects().length);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === mainNav)) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  });

  // Allow Escape to close the menu.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mainNav.classList.contains('open')) {
      closeMenu();
    }
  });

  // Close menu if viewport is resized larger than mobile
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && mainNav.classList.contains('open')) {
      closeMenu();
    }
  });
}

if (exploreBtn) {
  exploreBtn.addEventListener('click', () => navigateToSection(exploreBtn.dataset.target || 'news'));
}

// Deterministic feature carousel: never let hidden slides intercept taps.
(() => {
  const slider = document.querySelector('.feature-slider');
  if (!slider) return;
  const slides = Array.from(slider.querySelectorAll('.feature-slide'));
  if (!slides.length) return;
  let activeIndex = 0;
  let timer = null;
  let paused = false;
  const show = index => {
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === activeIndex;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
      slide.querySelectorAll('a').forEach(link => {
        if (active) {
          link.removeAttribute('tabindex');
          link.style.pointerEvents = 'auto';
        } else {
          link.setAttribute('tabindex', '-1');
          link.style.pointerEvents = 'none';
        }
      });
    });
  };
  const stop = () => { if (timer) window.clearInterval(timer); timer = null; };
  const start = () => {
    stop();
    if (paused || document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer = window.setInterval(() => show(activeIndex + 1), 6500);
  };
  slider.addEventListener('mouseenter', () => { paused = true; stop(); });
  slider.addEventListener('mouseleave', () => { paused = false; start(); });
  slider.addEventListener('focusin', () => { paused = true; stop(); });
  slider.addEventListener('focusout', event => {
    if (!slider.contains(event.relatedTarget)) { paused = false; start(); }
  });
  document.addEventListener('visibilitychange', start);
  show(0);
  start();
})();

// show main content as soon as DOM is ready (faster than waiting for all resources)
function showSectionFromLocation() {
  const requestedId = window.location.hash.replace(/^#/, '');
  const targetId = requestedId && sections.some(section => section.id === requestedId)
    ? requestedId
    : 'home';
  setActiveSection(targetId);
}

document.addEventListener('DOMContentLoaded', showSectionFromLocation);
window.addEventListener('popstate', showSectionFromLocation);
window.addEventListener('hashchange', showSectionFromLocation);

// keep adding a `loaded` class after full load for subtle fade-in effects
window.addEventListener('load', () => {
  setTimeout(() => {
    document.body.classList.add('loaded');
  }, 200);
});

// Bus timetable filters: work with both the legacy timetable and database-backed routes.
function sortBusRowsByDeparture(group) {
  const body = group.querySelector('tbody');
  if (!body) return;
  const rows = Array.from(body.querySelectorAll('tr'));
  const parseTime = row => {
    const raw = (row.cells?.[1]?.textContent || '').trim();
    const match = raw.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) return Number.POSITIVE_INFINITY;
    let hour = Number(match[1]) % 12;
    if (match[3].toUpperCase() === 'PM') hour += 12;
    return hour * 60 + Number(match[2]);
  };
  rows.sort((a, b) => parseTime(a) - parseTime(b));
  rows.forEach(row => body.appendChild(row));
}
const busSearch = document.getElementById('busSearch');
const busFilterButtons = Array.from(document.querySelectorAll('[data-bus-filter]'));
let activeBusDestination = 'all';
function applyBusFilters() {
  const term = (busSearch?.value || '').trim().toLocaleLowerCase();
  const groups = Array.from(document.querySelectorAll('.bus-destination-group'));
  let visibleGroups = 0;
  let visibleServices = 0;
  const databaseHost = document.getElementById('databaseBusSchedules');
  const databaseHasRoutes = Boolean(databaseHost && !databaseHost.hidden && databaseHost.querySelector('.database-route-group'));
  groups.forEach(group => {
    const isLegacyFallback = !group.classList.contains('database-route-group');
    if (databaseHasRoutes && isLegacyFallback) {
      group.hidden = true;
      group.classList.add('hidden');
      return;
    }
    const destination = (group.dataset.destination || '').trim().toLocaleUpperCase();
    const title = (group.querySelector('.destination-title')?.textContent || '').toLocaleLowerCase();
    const destinationMatches = activeBusDestination === 'all' || destination === activeBusDestination;
    let rowsVisible = 0;
    group.querySelectorAll('tbody tr').forEach(row => {
      const searchable = [row.dataset.busName || '', row.textContent || ''].join(' ').toLocaleLowerCase();
      const matches = !term || title.includes(term) || destination.toLocaleLowerCase().includes(term) || searchable.includes(term);
      row.hidden = !matches;
      row.classList.toggle('hidden', !matches);
      if (matches) rowsVisible++;
    });
    const hasRows = group.querySelectorAll('tbody tr').length > 0;
    const matches = destinationMatches && (!term || title.includes(term) || rowsVisible > 0 || !hasRows);
    group.hidden = !matches;
    group.classList.toggle('hidden', !matches);
    if (matches) visibleGroups++;
    visibleServices += matches ? rowsVisible : 0;
  });
  const routeCount = document.getElementById('busRouteCount');
  const serviceCount = document.getElementById('busServiceCount');
  if (routeCount) routeCount.textContent = String(visibleGroups);
  if (serviceCount) serviceCount.textContent = String(visibleServices);
  busFilterButtons.forEach(button => {
    const selected = button.dataset.busFilter === activeBusDestination;
    button.classList.toggle('is-active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  let empty = document.getElementById('busNoResults');
  if (!visibleGroups && groups.length) {
    if (!empty) {
      empty = document.createElement('p');
      empty.id = 'busNoResults';
      empty.className = 'bus-no-results';
      empty.setAttribute('role', 'status');
      document.getElementById('databaseBusSchedules')?.after(empty);
    }
    if (empty) empty.textContent = document.documentElement.lang === 'ta' ? 'இந்தத் தேடலுக்கு பேருந்துகள் கிடைக்கவில்லை.' : 'No buses match this search. Try another destination or bus number.';
  } else if (empty) empty.remove();
}
busSearch?.addEventListener('input', applyBusFilters);
busFilterButtons.forEach(button => button.addEventListener('click', () => {
  activeBusDestination = button.dataset.busFilter || 'all';
  applyBusFilters();
}));
window.addEventListener('maramadakki:language-change', applyBusFilters);
window.addEventListener('maramadakki:supabase-ready', () => setTimeout(applyBusFilters, 500));
window.addEventListener('maramadakki:bus-schedules-updated', applyBusFilters);
document.addEventListener('DOMContentLoaded', applyBusFilters);


// Contact form -> open email client with prefilled details
const contactForm = document.getElementById('contactForm');

if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('contactName');
    const emailInput = document.getElementById('contactEmail');
    const messageInput = document.getElementById('contactMessage');

    const name = nameInput ? nameInput.value.trim() : '';
    const fromEmail = emailInput ? emailInput.value.trim() : '';
    const message = messageInput ? messageInput.value.trim() : '';

    const toEmail = 'hopefullhero07@gmail.com';
    const subject = encodeURIComponent(
      `Message from ${name || 'Maramadakki website visitor'}`
    );

    const bodyLines = [];
    if (message) bodyLines.push(message);
    if (fromEmail) {
      bodyLines.push('', `From: ${fromEmail}`);
    }

    const body = encodeURIComponent(bodyLines.join('\n'));

    window.location.href = `mailto:${toEmail}?subject=${subject}&body=${body}`;
  });
}

  /* Poster carousel: simple, accessible, mobile-first. Update poster images by editing the <figure class="poster-slide"> elements in the HTML. */
  function initPosterCarousels() {
    const carousels = Array.from(document.querySelectorAll('.poster-carousel'));

    carousels.forEach((carousel) => {
      const track = carousel.querySelector('.poster-track');
      const slides = Array.from(carousel.querySelectorAll('.poster-slide'));
      const prevBtn = carousel.querySelector('.poster-prev');
      const nextBtn = carousel.querySelector('.poster-next');
      const dotsContainer = carousel.querySelector('.poster-dots');
      if (!track || slides.length === 0) return;

      let index = 0;
      let autoplay = true;
      let intervalId = null;

      function goTo(i, instantly = false) {
        index = (i + slides.length) % slides.length;
        const offset = -index * carousel.clientWidth;
        if (instantly) track.style.transition = 'none'; else track.style.transition = '';
        track.style.transform = `translateX(${offset}px)`;
        updateDots();
        // restore transition after instant jump
        if (instantly) requestAnimationFrame(() => { requestAnimationFrame(() => { track.style.transition = ''; }); });
      }

      function next() { goTo(index + 1); }
      function prev() { goTo(index - 1); }

      function startAutoplay() {
        if (intervalId) clearInterval(intervalId);
        if (!autoplay) return;
        intervalId = setInterval(next, 4500);
      }

      function stopAutoplay() { if (intervalId) { clearInterval(intervalId); intervalId = null; } }

      // build dots
      dotsContainer.innerHTML = '';
      slides.forEach((s, i) => {
        const btn = document.createElement('button');
        btn.setAttribute('aria-label', `Show poster ${i + 1}`);
        btn.addEventListener('click', () => { goTo(i); stopAutoplay(); });
        dotsContainer.appendChild(btn);
      });

      function updateDots() {
        const dots = Array.from(dotsContainer.children);
        dots.forEach((d, i) => d.classList.toggle('active', i === index));
      }

      // attach controls
      if (nextBtn) nextBtn.addEventListener('click', () => { next(); stopAutoplay(); });
      if (prevBtn) prevBtn.addEventListener('click', () => { prev(); stopAutoplay(); });

      // touch support
      let startX = null;
      let moved = false;
      track.addEventListener('touchstart', (e) => {
        stopAutoplay();
        startX = e.touches[0].clientX;
        moved = false;
      }, { passive: true });

      track.addEventListener('touchmove', (e) => {
        if (startX === null) return;
        const dx = e.touches[0].clientX - startX;
        if (Math.abs(dx) > 10) moved = true;
      }, { passive: true });

      track.addEventListener('touchend', (e) => {
        if (!moved) { startAutoplay(); startX = null; return; }
        const endX = (e.changedTouches && e.changedTouches[0]) ? e.changedTouches[0].clientX : null;
        if (endX === null || startX === null) { startAutoplay(); startX = null; return; }
        const dx = endX - startX;
        if (dx < -40) next(); else if (dx > 40) prev();
        startX = null; moved = false; startAutoplay();
      });

      // update on resize to keep alignment
      window.addEventListener('resize', () => goTo(index, true));

      // initialize
      goTo(0, true);
      updateDots();
      startAutoplay();

      // pause on focus for accessibility
      carousel.addEventListener('focusin', stopAutoplay);
      carousel.addEventListener('focusout', startAutoplay);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPosterCarousels();
  });



/* Register the lightweight offline shell. Dynamic/live data is never cached as current. */
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}


/* Hidden administrator entry: open admin after three quick logo taps. */
(() => {
  const installHiddenAdminEntry = () => {
    const logo = document.getElementById('villageLogo');
    if (!logo || logo.dataset.adminGestureReady === 'true') return;
    logo.dataset.adminGestureReady = 'true';
    let taps = 0;
    let resetTimer;
    const registerTap = () => {
      taps += 1;
      if (resetTimer) clearTimeout(resetTimer);
      if (taps >= 3) {
        taps = 0;
        window.location.assign(new URL('admin.html', window.location.href).href);
        return;
      }
      resetTimer = setTimeout(() => { taps = 0; }, 1400);
    };
    logo.addEventListener('click', registerTap);
    logo.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        registerTap();
      }
    });
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installHiddenAdminEntry, { once: true });
  } else {
    installHiddenAdminEntry();
  }
})();

/* Dismiss the branded launch screen after the page has completed loading. */
(() => {
 const dismiss=()=>{const screen=document.getElementById('appLoading');if(!screen||screen.classList.contains('is-hidden'))return;screen.classList.add('is-hidden');window.setTimeout(()=>screen.remove(),600);};
 if(document.readyState==='complete')window.setTimeout(dismiss,250);
 else window.addEventListener('load',()=>window.setTimeout(dismiss,250),{once:true});
 window.setTimeout(dismiss,8000);
})();
