/* ============================================================
   RISHI SINGLA — PORTFOLIO MAIN INTERACTIONS
   Scroll reveals, navigation, typing effect, counters, cursor
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* ------------------------------------------------------------
     1. PRELOADER
     ------------------------------------------------------------ */
  const preloader = document.getElementById('preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        preloader.classList.add('loaded');
      }, 500);
    });
    // Fallback if load already fired or takes too long
    setTimeout(() => {
      if (!preloader.classList.contains('loaded')) {
        preloader.classList.add('loaded');
      }
    }, 2000);
  }

  /* ------------------------------------------------------------
     2. CUSTOM CURSOR
     ------------------------------------------------------------ */
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');

  if (cursorDot && cursorRing && window.matchMedia('(pointer: fine)').matches) {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;

      // Update CSS variables for mouse glow background
      document.body.style.setProperty('--mouse-x', `${mouseX}px`);
      document.body.style.setProperty('--mouse-y', `${mouseY}px`);
    });

    // Smooth ring animation
    function animateCursor() {
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover effect on interactive elements
    const hoverTargets = document.querySelectorAll('a, button, .project-card, .skills__category, .timeline__card, .contact__card, .about__stat');
    hoverTargets.forEach(target => {
      target.addEventListener('mouseenter', () => cursorRing.classList.add('hovering'));
      target.addEventListener('mouseleave', () => cursorRing.classList.remove('hovering'));
    });
  }

  /* ------------------------------------------------------------
     3. NAVIGATION & MOBILE MENU
     ------------------------------------------------------------ */
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');

  // Sticky navbar shadow on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });

  // Mobile menu toggle
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('open');
      navLinks.classList.toggle('open');
    });

    // Close menu when clicking a link
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
  }

  // Active section nav highlighting
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav__link[data-section]');

  if (sections.length > 0 && navItems.length > 0) {
    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -70% 0px',
      threshold: 0
    };

    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const currentId = entry.target.getAttribute('id');
          navItems.forEach(item => {
            if (item.getAttribute('data-section') === currentId) {
              item.classList.add('active');
            } else {
              item.classList.remove('active');
            }
          });
        }
      });
    }, observerOptions);

    sections.forEach(section => sectionObserver.observe(section));
  }

  /* ------------------------------------------------------------
     4. HERO TYPED TEXT EFFECT
     ------------------------------------------------------------ */
  const typedEl = document.getElementById('typed-text');
  if (typedEl) {
    const phrases = [
      'UX/UI Researcher & Designer',
      'Full-Stack Software Developer',
      'Computer Science Student @ uOttawa',
      'Accessibility & WCAG Advocate'
    ];
    let phraseIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let typeSpeed = 80;

    function type() {
      const currentPhrase = phrases[phraseIdx];
      
      if (isDeleting) {
        typedEl.textContent = currentPhrase.substring(0, charIdx - 1);
        charIdx--;
        typeSpeed = 40;
      } else {
        typedEl.textContent = currentPhrase.substring(0, charIdx + 1);
        charIdx++;
        typeSpeed = 80;
      }

      if (!isDeleting && charIdx === currentPhrase.length) {
        isDeleting = true;
        typeSpeed = 2000; // Pause at end of word
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        typeSpeed = 500; // Pause before new word
      }

      setTimeout(type, typeSpeed);
    }

    setTimeout(type, 1000);
  }

  /* ------------------------------------------------------------
     5. SCROLL REVEAL ANIMATION
     ------------------------------------------------------------ */
  const revealElements = document.querySelectorAll('.reveal, .stagger-children');
  
  if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, {
      root: null,
      threshold: 0.15
    });

    revealElements.forEach(el => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------
     6. STAT COUNTER ANIMATION
     ------------------------------------------------------------ */
  const statNumbers = document.querySelectorAll('.about__stat-number');
  
  if (statNumbers.length > 0) {
    let counted = false;

    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !counted) {
          counted = true;
          statNumbers.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-count'), 10);
            let count = 0;
            const duration = 1500;
            const step = Math.ceil(target / (duration / 20));

            const timer = setInterval(() => {
              count += step;
              if (count >= target) {
                stat.textContent = target + '+';
                clearInterval(timer);
              } else {
                stat.textContent = count + '+';
              }
            }, 20);
          });
        }
      });
    }, { threshold: 0.5 });

    const statsSection = document.querySelector('.about__stats');
    if (statsSection) counterObserver.observe(statsSection);
  }

  /* ------------------------------------------------------------
     7. 3D TILT EFFECT FOR PROJECT CARDS
     ------------------------------------------------------------ */
  const projectCards = document.querySelectorAll('.project-card');
  
  projectCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = (y - centerY) / 20;
      const rotateY = (centerX - x) / 20;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  });
});
