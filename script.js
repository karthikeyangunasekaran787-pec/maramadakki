const sections = Array.from(document.querySelectorAll('.site-section'));
const navLinks = Array.from(document.querySelectorAll('.main-nav a, .footer-nav a'));
const exploreBtn = document.querySelector('.explore-btn');

const logoEl = document.querySelector('.logo');
if (logoEl) {
  logoEl.style.cursor = 'pointer';
  logoEl.addEventListener('click', () => {
    setActiveSection('home');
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

navLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const targetId = link.dataset.target || link.getAttribute('href')?.substring(1);
    if (targetId) {
      setActiveSection(targetId);
    }
  });
});

const heroActionBtns = Array.from(document.querySelectorAll('.hero-action-btn'));
heroActionBtns.forEach((btn) => {
  btn.addEventListener('click', (event) => {
    event.preventDefault();
    const targetId = btn.dataset.target || btn.getAttribute('href')?.substring(1);
    if (targetId) {
      setActiveSection(targetId);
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
    const firstLink = mainNav.querySelector('a');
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

  // Allow Escape to close the menu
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
  exploreBtn.addEventListener('click', () => setActiveSection(exploreBtn.dataset.target || 'news'));
}

// show main content as soon as DOM is ready (faster than waiting for all resources)
document.addEventListener('DOMContentLoaded', () => {
  setActiveSection('home');
});

// keep adding a `loaded` class after full load for subtle fade-in effects
window.addEventListener('load', () => {
  setTimeout(() => {
    document.body.classList.add('loaded');
  }, 200);
});

// Bus Search Functionality
const busSearch = document.getElementById('busSearch');
const busDestinationGroups = document.querySelectorAll('.bus-destination-group');
const busRows = document.querySelectorAll('.bus-destination-group tbody tr');

if (busSearch) {
  busSearch.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase().trim();
    
    if (searchTerm === '') {
      // Show all groups and rows when search is empty
      busDestinationGroups.forEach((group) => {
        group.classList.remove('hidden');
      });
      busRows.forEach((row) => {
        row.classList.remove('hidden');
      });
      return;
    }

    // Search by destination or bus name
    busDestinationGroups.forEach((group) => {
      const destination = group.dataset.destination;
      const destinationTitle = group.querySelector('.destination-title').textContent.toLowerCase();
      let hasVisibleRows = false;

      // Check if search matches destination
      const matchesDestination = destination.includes(searchTerm) || 
                                 destinationTitle.includes(searchTerm);

      // Filter rows within this group
      const rowsInGroup = group.querySelectorAll('tbody tr');
      rowsInGroup.forEach((row) => {
        const busName = row.dataset.busName.toLowerCase();
        const rowText = row.textContent.toLowerCase();
        
        const matchesBusName = busName.includes(searchTerm);
        const matchesRow = rowText.includes(searchTerm);

        if (matchesDestination || matchesBusName || matchesRow) {
          row.classList.remove('hidden');
          hasVisibleRows = true;
        } else {
          row.classList.add('hidden');
        }
      });

      // Show/hide the entire destination group
      if (hasVisibleRows || matchesDestination) {
        group.classList.remove('hidden');
      } else {
        group.classList.add('hidden');
      }
    });
  });
}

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



/* Language support for the primary navigation and key page headings. */
(() => {
  const toggle = document.getElementById('languageToggle');
  if (!toggle) return;
  const translations = [
    ['.logo-text','MARAMADAKKI','மரமடக்கி'],
    ['.main-nav a[data-target="home"]','🏠 Home','🏠 முகப்பு'],
    ['.main-nav a[data-target="news"]','📰 News','📰 செய்திகள்'],
    ['.main-nav a[data-target="about"]','ℹ️ About','ℹ️ அறிமுகம்'],
    ['.main-nav a[data-target="bus"]','🕒 Bus Timings','🕒 பேருந்து நேரம்'],
    ['.main-nav a[data-target="services"]','🏢 Public Services','🏢 பொது சேவைகள்'],
    ['.main-nav a[data-target="ads"]','📣 Advertisements','📣 விளம்பரங்கள்'],
    ['.main-nav a[data-target="video"]','🎥 Village Video','🎥 கிராம வீடியோ'],
    ['.main-nav a[data-target="gallery"]','🖼️ Gallery','🖼️ புகைப்படங்கள்'],
    ['.main-nav a[data-target="contact"]','📧 Contact','📧 தொடர்பு'],
    ['#news .section-heading h2','Village News & Updates','கிராமச் செய்திகள் மற்றும் அறிவிப்புகள்'],
    ['#about .section-heading h2','About Maramadakki','மரமடக்கி பற்றி'],
    ['#bus .section-heading h2','Bus Timings','பேருந்து நேரங்கள்'],
    ['#services .section-heading h2','Public Services','பொது சேவைகள்'],
    ['#gallery .section-heading h2','Gallery','புகைப்படத் தொகுப்பு'],
    ['#contact .section-heading h2','Contact','தொடர்பு']
  ];
  let language='en';
  const apply=()=>{
    translations.forEach(([selector,en,ta])=>{
      const node=document.querySelector(selector);
      if(node) node.textContent=language==='ta'?ta:en;
    });
    toggle.textContent=language==='ta'?'English':'தமிழ்';
    toggle.setAttribute('aria-label',language==='ta'?'Switch to English':'தமிழுக்கு மாற்றவும்');
    document.documentElement.lang=language;
  };
  toggle.addEventListener('click',()=>{language=language==='en'?'ta':'en';apply();});
})();

/* Keep section navigation shareable and restore the selected section on reload. */
(() => {
  const originalSetActive=window.setActiveSection;
  const links=Array.from(document.querySelectorAll('.main-nav a[data-target],.footer-nav a[data-target]'));
  const show=(id)=>{
    const target=document.getElementById(id);
    if(!target||!target.classList.contains('site-section')) return;
    document.querySelectorAll('.site-section').forEach(s=>s.classList.toggle('active',s.id===id));
    links.forEach(a=>a.classList.toggle('active-link',a.dataset.target===id));
  };
  links.forEach(a=>a.addEventListener('click',()=>{const id=a.dataset.target;if(id){history.replaceState(null,'','#'+id);show(id);}}));
  const initial=location.hash.slice(1);
  if(initial&&document.getElementById(initial)?.classList.contains('site-section')) show(initial);
})();

/* Register the lightweight offline shell. Dynamic/live data is never cached as current. */
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}
