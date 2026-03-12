/* ─────────────────────────────────────────────────
   Portfolio Script — Rishabh Mishra (Moncy Design)
───────────────────────────────────────────────── */

/* ── 1. CUSTOM CURSOR ── */
const cursor    = document.getElementById('cursor');
const cursorDot = document.getElementById('cursor-dot');
let mouseX = 0, mouseY = 0;
let cursorX = 0, cursorY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  // Dot follows instantly
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top  = mouseY + 'px';
});

// Cursor ring follows with lag
function animateCursor() {
  cursorX += (mouseX - cursorX) * 0.12;
  cursorY += (mouseY - cursorY) * 0.12;
  cursor.style.left = cursorX + 'px';
  cursor.style.top  = cursorY + 'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();

/* ── 2. AVATAR PARALLAX ── */
const avatar = document.getElementById('avatar');
document.addEventListener('mousemove', e => {
  if (!avatar) return;
  const cx = window.innerWidth  / 2;
  const cy = window.innerHeight / 2;
  const dx = (e.clientX - cx) / cx;
  const dy = (e.clientY - cy) / cy;
  avatar.style.transform = `translate(calc(-50% + ${dx * 18}px), calc(-50% + ${dy * 12}px))`;
});

/* ── 3. WHATIDO ACCORDION ── */
function toggleWhatIDo(id) {
  const item = document.getElementById(id);
  const isOpen = item.classList.contains('open');
  // Close all
  document.querySelectorAll('.whatido-item').forEach(el => el.classList.remove('open'));
  // Toggle clicked
  if (!isOpen) item.classList.add('open');
}

/* ── 4. SCROLL REVEAL ── */
const revealEls = document.querySelectorAll('.reveal-up');
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      revealObs.unobserve(e.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
revealEls.forEach(el => revealObs.observe(el));

/* ── 5. NAVBAR: transparent → solid on scroll ── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.style.background = 'rgba(11,8,12,0.9)';
    navbar.style.backdropFilter = 'blur(16px)';
    navbar.style.WebkitBackdropFilter = 'blur(16px)';
    navbar.style.borderBottom = '1px solid rgba(255,255,255,0.06)';
  } else {
    navbar.style.background = 'transparent';
    navbar.style.backdropFilter = 'none';
    navbar.style.borderBottom = 'none';
  }
}, { passive: true });

/* ── 6. SMOOTH SCROLL ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ── 7. TECH SPHERE MOUSE INTERACTION ── */
const spheres = document.querySelectorAll('.sphere');
const spheresContainer = document.getElementById('spheresContainer');
if (spheresContainer) {
  spheresContainer.addEventListener('mousemove', e => {
    const rect = spheresContainer.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top  + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width  / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    spheres.forEach((sphere, i) => {
      const depth  = 0.5 + (i % 3) * 0.25;
      const shiftX = dx * 14 * depth;
      const shiftY = dy * 10 * depth;
      sphere.style.transform = `translate(${shiftX}px, ${shiftY}px)`;
    });
  });
  spheresContainer.addEventListener('mouseleave', () => {
    spheres.forEach(sphere => {
      sphere.style.transform = '';
    });
  });
}

/* ── 8. LANDING HERO TEXT STAGGER ── */
window.addEventListener('DOMContentLoaded', () => {
  const hello = document.querySelector('.landing-hello');
  const nameLines = document.querySelectorAll('.landing-name .split-line');
  const bottom    = document.querySelector('.landing-bottom');

  // Already visible — just animate in
  [hello, ...nameLines, bottom].forEach((el, i) => {
    if (!el) return;
    el.style.opacity  = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = `opacity 0.8s ease ${i * 0.12}s, transform 0.8s ease ${i * 0.12}s`;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.opacity   = '1';
        el.style.transform = 'translateY(0)';
      });
    });
  });
});
