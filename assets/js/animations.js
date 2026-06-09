

var AnimationsModule = (function () {
  'use strict';

  
  function init() {
    initReveal();
    initParallax();
  }

  

  function initReveal() {
    var elements = document.querySelectorAll('[data-reveal]');
    if (!elements.length) return;

    
    if (!('IntersectionObserver' in window)) {
      elements.forEach(function (el) {
        el.classList.add('revealed');
      });
      return;
    }

    
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;

          
          var delay = parseInt(el.getAttribute('data-delay') || '0', 10);
          el.style.transitionDelay = delay + 'ms';

          
          el.classList.add('revealed');

          
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.15 });

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  

  function initParallax() {
    
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var parallaxEls = document.querySelectorAll('[data-parallax]');
    if (!parallaxEls.length) return;

    var ticking = false;

    function updateParallax() {
      var scrollY = window.scrollY || window.pageYOffset;
      parallaxEls.forEach(function (el) {
        var speed = parseFloat(el.getAttribute('data-parallax') || '0.5');
        var offset = scrollY * speed;
        el.style.transform = 'translateY(' + offset + 'px) translateZ(0)';
      });
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(updateParallax);
        ticking = true;
      }
    }, { passive: true });
  }

  return { init: init };
})();
