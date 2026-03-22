/* ============================================================
   AURUM RESTAURANT — script.js
   All interactive features & animations
   ============================================================ */

'use strict';

// ── DOM READY ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initNavbar();
  initScrollReveal();
  initMenuFilter();
  initGalleryLightbox();
  initTestimonialCarousel();
  initTableFloorPlan();
  initReservationForm();
  initAnimatedCounters();
  initNewsletterForm();
  initHeroParallax();
  setMinDate();
});

// ── 1. LOADING SCREEN ──────────────────────────────────────
function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;

  // Minimum display time so the animation looks intentional
  const minTime = 2000;
  const start   = Date.now();

  window.addEventListener('load', () => {
    const elapsed = Date.now() - start;
    const delay   = Math.max(0, minTime - elapsed);
    setTimeout(() => {
      loader.classList.add('done');
      document.body.style.overflow = 'visible';
    }, delay);
  });

  // Fallback: remove loader after 4s no matter what
  setTimeout(() => loader.classList.add('done'), 4000);
}

// ── 2. STICKY NAVBAR ───────────────────────────────────────
function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  // Scroll → add .scrolled class
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Hamburger toggle (mobile)
  hamburger?.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  // Close mobile nav on link click
  navLinks?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  // Active link highlight on scroll
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-link:not(.nav-cta)');

  const highlightNav = () => {
    const scrollY = window.scrollY + 120;
    sections.forEach(section => {
      const top    = section.offsetTop;
      const height = section.offsetHeight;
      const id     = section.getAttribute('id');
      if (scrollY >= top && scrollY < top + height) {
        links.forEach(l => {
          l.classList.toggle('active', l.getAttribute('href') === '#' + id);
        });
      }
    });
  };
  window.addEventListener('scroll', highlightNav, { passive: true });
}

// ── 3. SCROLL-TRIGGERED REVEAL ANIMATIONS ─────────────────
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal-up');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger sibling elements
        const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal-up'));
        const idx = siblings.indexOf(entry.target);
        const baseDelay = parseFloat(getComputedStyle(entry.target).getPropertyValue('--delay')) || 0;
        const stagger   = baseDelay > 0 ? baseDelay : idx * 0.08;
        entry.target.style.transitionDelay = stagger + 's';
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
}

// ── 4. MENU FILTER ─────────────────────────────────────────
function initMenuFilter() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards   = document.querySelectorAll('.menu-card');
  if (!buttons.length) return;

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active button
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      cards.forEach((card, i) => {
        const match = filter === 'all' || card.dataset.category === filter;

        if (match) {
          card.classList.remove('hidden');
          // Stagger re-entry animation
          card.style.opacity = '0';
          card.style.transform = 'translateY(24px)';
          setTimeout(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity    = '1';
            card.style.transform  = 'translateY(0)';
          }, i * 60);
        } else {
          card.classList.add('hidden');
          card.style.opacity   = '';
          card.style.transform = '';
        }
      });
    });
  });
}

// ── 5. GALLERY LIGHTBOX ────────────────────────────────────
function initGalleryLightbox() {
  const items    = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lbImg    = document.getElementById('lightboxImg');
  const lbClose  = document.getElementById('lightboxClose');
  const lbPrev   = document.getElementById('lightboxPrev');
  const lbNext   = document.getElementById('lightboxNext');
  if (!lightbox) return;

  let currentIdx = 0;
  const srcs = Array.from(items).map(i => i.dataset.src || i.querySelector('img')?.src);

  const openLightbox = (idx) => {
    currentIdx = idx;
    lbImg.src = srcs[currentIdx];
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  };

  const showNext = () => {
    currentIdx = (currentIdx + 1) % srcs.length;
    transitionImage(srcs[currentIdx]);
  };

  const showPrev = () => {
    currentIdx = (currentIdx - 1 + srcs.length) % srcs.length;
    transitionImage(srcs[currentIdx]);
  };

  const transitionImage = (src) => {
    lbImg.style.opacity = '0';
    lbImg.style.transform = 'scale(0.96)';
    setTimeout(() => {
      lbImg.src = src;
      lbImg.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
      lbImg.style.opacity   = '1';
      lbImg.style.transform = 'scale(1)';
    }, 220);
  };

  items.forEach((item, i) => {
    item.addEventListener('click', () => openLightbox(i));
  });

  lbClose?.addEventListener('click', closeLightbox);
  lbNext?.addEventListener('click', showNext);
  lbPrev?.addEventListener('click', showPrev);

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') showNext();
    if (e.key === 'ArrowLeft')  showPrev();
  });

  // Click outside image closes lightbox
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
}

// ── 6. TESTIMONIAL CAROUSEL ────────────────────────────────
function initTestimonialCarousel() {
  const track  = document.getElementById('testimonialTrack');
  const prev   = document.getElementById('carouselPrev');
  const next   = document.getElementById('carouselNext');
  const dotsWrap = document.getElementById('carouselDots');
  if (!track) return;

  const cards = track.querySelectorAll('.testimonial-card');
  let current = 0;
  let autoplay;

  // Create dots
  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Testimonial ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  const dots = dotsWrap.querySelectorAll('.carousel-dot');

  const goTo = (idx) => {
    current = (idx + cards.length) % cards.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  };

  prev?.addEventListener('click', () => { goTo(current - 1); resetAutoplay(); });
  next?.addEventListener('click', () => { goTo(current + 1); resetAutoplay(); });

  // Touch/swipe support
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend',   e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? goTo(current + 1) : goTo(current - 1);
    resetAutoplay();
  });

  // Autoplay
  const startAutoplay = () => {
    autoplay = setInterval(() => goTo(current + 1), 5000);
  };
  const resetAutoplay = () => {
    clearInterval(autoplay);
    startAutoplay();
  };

  startAutoplay();
}

// ── 7. ANIMATED COUNTERS ───────────────────────────────────
function initAnimatedCounters() {
  const nums = document.querySelectorAll('.stat-num[data-target]');
  if (!nums.length) return;

  const animateCounter = (el) => {
    const target   = parseInt(el.dataset.target, 10);
    const duration = 2000;
    const start    = performance.now();

    const tick = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  nums.forEach(num => observer.observe(num));
}

// ── 8. INTERACTIVE TABLE FLOOR PLAN ────────────────────────
function initTableFloorPlan() {
  const floorPlan = document.getElementById('floorPlan');
  const infoText  = document.getElementById('tableInfoText');
  const reserveBtn = document.getElementById('tableReserveBtn');
  if (!floorPlan) return;

  // Define table layout — some pre-reserved for realism
  const tables = [
    { id: 1,  cap: '2',  status: 'reserved' },
    { id: 2,  cap: '2',  status: 'available' },
    { id: 3,  cap: '4',  status: 'available' },
    { id: 4,  cap: '4',  status: 'reserved' },
    { id: 5,  cap: '6',  status: 'available' },
    { id: 6,  cap: '2',  status: 'available' },
    { id: 7,  cap: '2',  status: 'reserved' },
    { id: 8,  cap: '4',  status: 'available' },
    { id: 9,  cap: '4',  status: 'available' },
    { id: 10, cap: '6',  status: 'reserved' },
    { id: 11, cap: '2',  status: 'available' },
    { id: 12, cap: '4',  status: 'reserved' },
    { id: 13, cap: '4',  status: 'available' },
    { id: 14, cap: '2',  status: 'available' },
    { id: 15, cap: '6',  status: 'available' },
    { id: 16, cap: '2',  status: 'reserved' },
    { id: 17, cap: '4',  status: 'available' },
    { id: 18, cap: '4',  status: 'available' },
    { id: 19, cap: '2',  status: 'reserved' },
    { id: 20, cap: '6',  status: 'available' },
  ];

  let selectedTable = null;

  // Render tables
  tables.forEach(table => {
    const cell = document.createElement('div');
    cell.className = `table-cell ${table.status}`;
    cell.dataset.id  = table.id;
    cell.dataset.cap = table.cap;
    cell.dataset.status = table.status;

    cell.innerHTML = `
      <span class="table-num">T${table.id}</span>
      <span class="table-cap">${table.cap} seats</span>
    `;

    cell.addEventListener('click', () => handleTableClick(cell, table));
    floorPlan.appendChild(cell);
  });

  function handleTableClick(cell, table) {
    if (table.status === 'reserved') {
      infoText.textContent = `Table ${table.id} is currently reserved. You may join the waitlist.`;
      infoText.style.color = 'var(--gold)';
      reserveBtn.style.display = 'none';
      return;
    }

    // Deselect previous
    if (selectedTable) {
      const prev = floorPlan.querySelector(`[data-id="${selectedTable}"]`);
      if (prev) {
        prev.classList.remove('selected');
        prev.classList.add('available');
      }
    }

    if (selectedTable === table.id) {
      // Toggle off
      selectedTable = null;
      infoText.textContent = 'Select a table above to continue your reservation';
      infoText.style.color = '';
      reserveBtn.style.display = 'none';
    } else {
      // Select this table
      selectedTable = table.id;
      cell.classList.remove('available');
      cell.classList.add('selected');

      infoText.innerHTML = `<strong style="color:var(--cream)">Table ${table.id}</strong> selected — ${table.cap} seats · Window view`;
      infoText.style.color = '';
      reserveBtn.style.display = 'inline-flex';
    }
  }
}

// ── 9. RESERVATION FORM ────────────────────────────────────
function initReservationForm() {
  const form  = document.getElementById('reservationForm');
  const modal = document.getElementById('confirmModal');
  const closeBtn = document.getElementById('closeModal');
  if (!form) return;

  // Validation rules
  const rules = {
    firstName: { required: true, label: 'First name' },
    lastName:  { required: true, label: 'Last name' },
    email:     { required: true, label: 'Email', type: 'email' },
    phone:     { required: true, label: 'Phone' },
    date:      { required: true, label: 'Date' },
    time:      { required: true, label: 'Time' },
    guests:    { required: true, label: 'Guest count' },
  };

  const validate = () => {
    let valid = true;

    Object.entries(rules).forEach(([id, rule]) => {
      const input = document.getElementById(id);
      const group = input?.closest('.form-group');
      const error = group?.querySelector('.form-error');
      if (!input) return;

      let msg = '';

      if (rule.required && !input.value.trim()) {
        msg = `${rule.label} is required.`;
      } else if (rule.type === 'email' && input.value && !input.value.includes('@')) {
        msg = 'Please enter a valid email address.';
      }

      if (msg) {
        valid = false;
        group?.classList.add('error');
        if (error) error.textContent = msg;
      } else {
        group?.classList.remove('error');
        if (error) error.textContent = '';
      }
    });

    return valid;
  };

  // Live validation on change
  Object.keys(rules).forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => {
      const input = document.getElementById(id);
      const group = input.closest('.form-group');
      const error = group?.querySelector('.form-error');
      if (input.value.trim()) {
        group?.classList.remove('error');
        if (error) error.textContent = '';
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) return;

    // Build confirmation details string
    const fname   = document.getElementById('firstName').value;
    const lname   = document.getElementById('lastName').value;
    const date    = document.getElementById('date').value;
    const time    = document.getElementById('time').value;
    const guests  = document.getElementById('guests').value;
    const occ     = document.getElementById('occasion').value;

    const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString('en-GB', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });

    document.getElementById('confirmDetails').textContent =
      `${fname} ${lname} · ${formattedDate} · ${time} · ${guests} guest${guests > 1 ? 's' : ''}${occ ? ' · ' + occ : ''}`;

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    form.reset();
  });

  closeBtn?.addEventListener('click', () => {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  });

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('open');
      document.body.style.overflow = '';
    }
  });
}

// ── 10. NEWSLETTER FORM ────────────────────────────────────
function initNewsletterForm() {
  const form    = document.getElementById('newsletterForm');
  const success = document.getElementById('newsletterSuccess');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('input[type="email"]');
    if (!input.value || !input.value.includes('@')) {
      input.style.borderColor = '#e57373';
      return;
    }
    form.style.display = 'none';
    success.style.display = 'block';
  });
}

// ── 11. HERO PARALLAX ──────────────────────────────────────
function initHeroParallax() {
  // Subtle parallax on scroll for hero image  
  // (background-attachment:fixed handles the main effect;
  //  this adds a subtle content shift for depth)
  const heroContent = document.querySelector('.hero-content');
  if (!heroContent) return;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (scrollY < window.innerHeight) {
      heroContent.style.transform = `translateY(${scrollY * 0.18}px)`;
      heroContent.style.opacity   = 1 - scrollY / (window.innerHeight * 0.9);
    }
  }, { passive: true });
}

// ── 12. SET MINIMUM DATE ON DATE PICKER ───────────────────
function setMinDate() {
  const dateInput = document.getElementById('date');
  if (!dateInput) return;

  const today = new Date();
  // Min date: tomorrow
  today.setDate(today.getDate() + 1);
  const yyyy = today.getFullYear();
  const mm   = String(today.getMonth() + 1).padStart(2, '0');
  const dd   = String(today.getDate()).padStart(2, '0');
  dateInput.min = `${yyyy}-${mm}-${dd}`;

  // Max date: 3 months out
  const max = new Date();
  max.setMonth(max.getMonth() + 3);
  const my  = max.getFullYear();
  const mmo = String(max.getMonth() + 1).padStart(2, '0');
  const md  = String(max.getDate()).padStart(2, '0');
  dateInput.max = `${my}-${mmo}-${md}`;
}

// ── 13. SUBTLE CURSOR GLOW (DESKTOP ONLY) ────────────────
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const glow = document.createElement('div');
  glow.style.cssText = `
    position:fixed; pointer-events:none; z-index:9999;
    width:300px; height:300px; border-radius:50%;
    background:radial-gradient(circle, rgba(201,168,76,0.04) 0%, transparent 70%);
    transform:translate(-50%,-50%);
    transition:transform 0.1s linear, opacity 0.3s ease;
    top:0; left:0;
  `;
  document.body.appendChild(glow);

  let mx = 0, my = 0;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    glow.style.left = mx + 'px';
    glow.style.top  = my + 'px';
  });
}

// ── 14. MICRO INTERACTION — BUTTON RIPPLE ─────────────────
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  const ripple = document.createElement('span');
  const rect   = btn.getBoundingClientRect();
  const size   = Math.max(rect.width, rect.height);
  ripple.style.cssText = `
    position:absolute; border-radius:50%;
    width:${size}px; height:${size}px;
    left:${e.clientX - rect.left - size/2}px;
    top:${e.clientY - rect.top - size/2}px;
    background:rgba(255,255,255,0.15);
    transform:scale(0); pointer-events:none;
    animation:ripple 0.6s linear forwards;
  `;

  // Inject ripple keyframes once
  if (!document.getElementById('rippleStyle')) {
    const style = document.createElement('style');
    style.id = 'rippleStyle';
    style.textContent = '@keyframes ripple { to { transform:scale(4); opacity:0; } }';
    document.head.appendChild(style);
  }

  btn.style.position = 'relative';
  btn.appendChild(ripple);
  ripple.addEventListener('animationend', () => ripple.remove());
});

// ── 15. SMOOTH SECTION TRANSITIONS ────────────────────────
// Highlight nav links with gold underline on section entry
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + id);
      });
    }
  });
}, { threshold: 0.4 });

document.querySelectorAll('section[id]').forEach(s => sectionObserver.observe(s));