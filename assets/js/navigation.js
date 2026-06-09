

const NavigationModule = (function () {
  'use strict';

  

  
  function easeInOutQuart(t) {
    return t < 0.5
      ? 8 * t * t * t * t
      : 1 - Math.pow(-2 * t + 2, 4) / 2;
  }

  

  
  function smoothScrollTo(targetY) {
    var startY = window.scrollY || window.pageYOffset;
    var distance = targetY - startY;
    var duration = 100;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var elapsed = timestamp - startTime;
      var progress = Math.min(elapsed / duration, 1);
      var eased = easeInOutQuart(progress);

      window.scrollTo(0, startY + distance * eased);

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  

  
  function updateActiveSection(sectionId) {
    var links = document.querySelectorAll('.nav__link');
    links.forEach(function (link) {
      link.classList.remove('is-active');
    });

    var activeLink = document.querySelector('.nav__link[href="#' + sectionId + '"]');
    if (activeLink) {
      activeLink.classList.add('is-active');
    }
  }

  

  
  function initHamburger() {
    var hamburger = document.querySelector('.nav__hamburger');
    var overlay = document.getElementById('nav-overlay');
    var overlayLinks = document.querySelectorAll('.nav-overlay__link');

    if (!hamburger || !overlay) return;

    function openMenu() {
      overlay.classList.add('is-open');
      overlay.setAttribute('aria-hidden', 'false');
      hamburger.setAttribute('aria-expanded', 'true');
      hamburger.setAttribute('aria-label', 'Tutup menu navigasi');

      var lines = hamburger.querySelectorAll('.nav__hamburger-line');
      if (lines.length >= 3) {
        lines[0].style.transform = 'translateY(6.5px) rotate(45deg)';
        lines[1].style.opacity = '0';
        lines[2].style.transform = 'translateY(-6.5px) rotate(-45deg)';
      }
    }

    function closeMenu() {
      overlay.classList.remove('is-open');
      overlay.setAttribute('aria-hidden', 'true');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.setAttribute('aria-label', 'Buka menu navigasi');

      var lines = hamburger.querySelectorAll('.nav__hamburger-line');
      if (lines.length >= 3) {
        lines[0].style.transform = '';
        lines[1].style.opacity = '';
        lines[2].style.transform = '';
      }
    }

    hamburger.addEventListener('click', function () {
      var isOpen = overlay.classList.contains('is-open');
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    
    overlayLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        closeMenu();
      });
    });
  }

  

  
  function initSmoothScroll() {
    var allNavLinks = document.querySelectorAll('.nav__link, .nav-overlay__link');

    allNavLinks.forEach(function (link) {
      link.addEventListener('click', function (e) {
        var href = link.getAttribute('href');
        if (!href || href.charAt(0) !== '#') return;

        var targetId = href.slice(1);
        var targetEl = document.getElementById(targetId);
        if (!targetEl) return;

        e.preventDefault();

        var targetY = targetEl.getBoundingClientRect().top + (window.scrollY || window.pageYOffset);
        smoothScrollTo(targetY);
      });
    });
  }

  

  
  function initHeaderVisibility() {
    var header = document.getElementById('site-header');
    var hero = document.getElementById('hero');

    if (!header || !hero) return;

    if (!('IntersectionObserver' in window)) {
      
      header.classList.add('is-visible');
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          
          header.classList.remove('is-visible');
        } else {
          
          header.classList.add('is-visible');
        }
      });
    }, {
      threshold: 0
    });

    observer.observe(hero);
  }

  

  
  function initActiveSectionTracking() {
    var sections = document.querySelectorAll('section[id]');

    if (!('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          updateActiveSection(entry.target.id);
        }
      });
    }, {
      threshold: 0.4
    });

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  

  
  function init() {
    initHeaderVisibility();
    initActiveSectionTracking();
    initSmoothScroll();
    initHamburger();
  }

  return {
    init: init,
    updateActiveSection: updateActiveSection
  };
})();
