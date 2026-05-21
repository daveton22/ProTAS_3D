/* ═══════════════════════════════════════════════
   ProTAS — Main JavaScript (3D Interactive)
   Enhanced with parallax, 3D mouse tracking,
   scroll reveal, and all original features
═══════════════════════════════════════════════ */

'use strict';

/* ── NAVBAR SCROLL ── */
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

/* ── MOBILE MENU ── */
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileClose = document.getElementById('mobileClose');

hamburger?.addEventListener('click', () => {
  mobileMenu.classList.add('open');
  document.body.style.overflow = 'hidden';
  mobileMenu.querySelectorAll('a').forEach((el, i) => {
    el.style.animationDelay = `${i * 0.08}s`;
  });
});

function closeMobileMenu() {
  mobileMenu?.classList.remove('open');
  document.body.style.overflow = '';
}

mobileClose?.addEventListener('click', closeMobileMenu);
mobileMenu?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMobileMenu));

/* ── SCROLL REVEAL ── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
  revealObserver.observe(el);
});

/* ── ROLE TABS ── */
const roleTabs = document.querySelectorAll('.role-tab');
const roleContents = document.querySelectorAll('.role-content');

roleTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.role;
    roleTabs.forEach(t => t.classList.remove('active'));
    roleContents.forEach(c => c.classList.remove('active'));
    tab.classList.add('active');
    document.querySelector(`.role-content[data-role="${target}"]`)?.classList.add('active');
  });
});

/* ── ANIMATED COUNTER ── */
function animateCounter(el, target, duration = 1800) {
  let start = 0;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(ease * target).toLocaleString('id-ID') + (el.dataset.suffix || '');
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target, parseInt(entry.target.dataset.target), 1800);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.counter').forEach(el => counterObserver.observe(el));

/* ── PROGRESS CARD ANIMATION ── */
const progressCard = document.getElementById('progressCard');
const donutFill = document.getElementById('donutFill');
const donutPct = document.getElementById('donutPct');
const progressPct = document.getElementById('progressPct');
const circumference = 2 * Math.PI * 54; // 339.3

const progressObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // Animate bars
      entry.target.querySelectorAll('.chapter-bar').forEach(bar => {
        bar.style.width = (bar.dataset.width || '0') + '%';
      });

      // Animate donut
      const target = 88;
      const offset = circumference - (target / 100) * circumference;
      if (donutFill) donutFill.style.strokeDashoffset = offset;

      // Animate percentage text
      let current = 0;
      const interval = setInterval(() => {
        current++;
        if (donutPct) donutPct.textContent = current + '%';
        if (progressPct) progressPct.textContent = current + '%';
        if (current >= target) clearInterval(interval);
      }, 18);

      progressObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

if (progressCard) progressObserver.observe(progressCard);

/* ── SMOOTH ANCHOR SCROLL ── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const href = a.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ── 3D PARALLAX MOUSE TRACKING ── */
const phoneGroup = document.getElementById('phoneGroup');
const heroGlow = document.getElementById('heroGlow');
const heroSection = document.querySelector('.hero');

let targetRotX = 0, targetRotY = 0;
let currentRotX = 4, currentRotY = -8;
let animFrame;

function lerp(a, b, t) { return a + (b - a) * t; }

function animatePhoneGroup() {
  currentRotX = lerp(currentRotX, targetRotX, 0.06);
  currentRotY = lerp(currentRotY, targetRotY, 0.06);

  if (phoneGroup) {
    phoneGroup.style.transform = `rotateX(${currentRotX}deg) rotateY(${currentRotY}deg)`;
  }

  animFrame = requestAnimationFrame(animatePhoneGroup);
}

animatePhoneGroup();

window.addEventListener('mousemove', (e) => {
  // Only activate parallax in hero section on desktop
  if (window.innerWidth < 768) return;

  const heroRect = heroSection?.getBoundingClientRect();
  if (!heroRect || e.clientY > heroRect.bottom + 100) return;

  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;

  // Normalized values -1 to 1
  const nx = (e.clientX - cx) / cx;
  const ny = (e.clientY - cy) / cy;

  // Target rotation — gentle range ±8deg X, ±12deg Y
  targetRotX = 4 + ny * -6;
  targetRotY = -8 + nx * 10;

  // Move hero glow subtly
  if (heroGlow) {
    heroGlow.style.transform = `translateY(-50%) translateX(${nx * 30}px)`;
  }
}, { passive: true });

// Reset when mouse leaves window
document.addEventListener('mouseleave', () => {
  targetRotX = 4;
  targetRotY = -8;
});

/* ── PHONE HOVER — PAUSE FLOATING ANIMATION ── */
document.querySelectorAll('.phone-3d').forEach(phone => {
  phone.addEventListener('mouseenter', () => {
    phone.style.animationPlayState = 'paused';
  });
  phone.addEventListener('mouseleave', () => {
    phone.style.animationPlayState = 'running';
  });
});

/* ── FLOAT CARD HOVER ── */
document.querySelectorAll('.float-card').forEach(card => {
  card.addEventListener('mouseenter', () => {
    card.style.animationPlayState = 'paused';
  });
  card.addEventListener('mouseleave', () => {
    card.style.animationPlayState = 'running';
  });
});

/* ── FAQ ACCORDION ── */
document.querySelectorAll('.faq-item').forEach(item => {
  const question = item.querySelector('.faq-question');
  question?.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

/* ── CTA BUTTON RIPPLE ── */
document.querySelectorAll('.btn-primary').forEach(btn => {
  btn.addEventListener('click', function(e) {
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    const rect = this.getBoundingClientRect();
    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top = `${e.clientY - rect.top}px`;
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});

/* ── FEATURE CARD TILT ── */
document.querySelectorAll('.feature-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(600px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-6px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'all 0.5s ease';
  });
});

/* ── SCROLL TO TOP ── */
const scrollTopBtn = document.getElementById('scroll-top');
window.addEventListener('scroll', () => {
  scrollTopBtn?.classList.toggle('show', window.scrollY > 500);
}, { passive: true });
scrollTopBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ── ACTIVE NAV ON SCROLL ── */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 140) current = sec.id;
  });
  navLinks.forEach(a => {
    a.classList.remove('active');
    if (a.getAttribute('href') === '#' + current) a.classList.add('active');
  });
}, { passive: true });

/* ── TOAST NOTIFICATION DEMO ── */
function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icons = { success: '✓', info: '🔔', warning: '⚠' };
  toast.innerHTML = `<span class="toast-icon">${icons[type] || '🔔'}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// Demo toasts
setTimeout(() => showToast('Dosen memberi catatan revisi BAB 5', 'info'), 2500);
setTimeout(() => showToast('Jadwal bimbingan dikonfirmasi: Senin 14:00', 'success'), 6500);
setTimeout(() => showToast('Progress BAB 4 berhasil diperbarui!', 'success'), 11000);

/* ── NAVBAR HAMBURGER ANIMATION ── */
hamburger?.addEventListener('click', function() {
  this.classList.toggle('active');
});
mobileClose?.addEventListener('click', () => hamburger?.classList.remove('active'));

/* ── PERFORMANCE: PAUSE ANIMATIONS WHEN NOT VISIBLE ── */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(animFrame);
  } else {
    animatePhoneGroup();
  }
});

/* ── LOAD COMPLETE ── */
window.addEventListener('load', () => {
  document.body.classList.add('loaded');
});
