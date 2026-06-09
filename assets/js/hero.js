

const HeroModule = (function () {
  'use strict';

  
  var TEXTS        = ['Full Stack Developer', 'Creative Coder', 'UI/UX Enthusiast'];
  var TYPE_SPEED   = 80;   
  var DELETE_SPEED = 40;   
  var PAUSE_MS     = 2000; 

  
  var CONTENT_FACTOR  = 0.02;
  var PARTICLES_FACTOR = 0.01;

  
  var typewriterEl = null;
  var textIndex    = 0;
  var charIndex    = 0;
  var isDeleting   = false;
  var twTimer      = null;
  var reducedMotion = false;

  
  function typewriterTick() {
    var currentText = TEXTS[textIndex];

    if (isDeleting) {
      charIndex--;
      typewriterEl.textContent = currentText.slice(0, charIndex);
      if (charIndex === 0) {
        isDeleting = false;
        textIndex  = (textIndex + 1) % TEXTS.length;
        twTimer = setTimeout(typewriterTick, TYPE_SPEED);
      } else {
        twTimer = setTimeout(typewriterTick, DELETE_SPEED);
      }
    } else {
      charIndex++;
      typewriterEl.textContent = currentText.slice(0, charIndex);
      if (charIndex === currentText.length) {
        isDeleting = true;
        twTimer = setTimeout(typewriterTick, PAUSE_MS);
      } else {
        twTimer = setTimeout(typewriterTick, TYPE_SPEED);
      }
    }
  }

  function startTypewriter() {
    typewriterEl = document.querySelector('.hero__typewriter');
    if (!typewriterEl) return;

    
    if (reducedMotion) {
      typewriterEl.textContent = TEXTS[0];
      return;
    }

    charIndex  = 0;
    textIndex  = 0;
    isDeleting = false;
    twTimer = setTimeout(typewriterTick, TYPE_SPEED);
  }

  
  function initParallax() {
    if (reducedMotion) return;

    var heroSection  = document.getElementById('hero');
    var heroContent  = heroSection && heroSection.querySelector('.hero__content');
    var particlesCvs = document.getElementById('particles-canvas');

    if (!heroSection || !heroContent) return;

    heroSection.addEventListener('mousemove', function (e) {
      var rect   = heroSection.getBoundingClientRect();
      var cx     = rect.width  / 2;
      var cy     = rect.height / 2;
      var dx     = e.clientX - rect.left - cx;
      var dy     = e.clientY - rect.top  - cy;

      var tx = dx * CONTENT_FACTOR;
      var ty = dy * CONTENT_FACTOR;
      heroContent.style.transform = 'translate3d(' + tx + 'px, ' + ty + 'px, 0)';

      if (particlesCvs) {
        var px = dx * PARTICLES_FACTOR;
        var py = dy * PARTICLES_FACTOR;
        particlesCvs.style.transform = 'translate3d(' + px + 'px, ' + py + 'px, 0)';
      }
    });

    heroSection.addEventListener('mouseleave', function () {
      heroContent.style.transform = 'translate3d(0, 0, 0)';
      if (particlesCvs) {
        particlesCvs.style.transform = 'translate3d(0, 0, 0)';
      }
    });
  }

  

  
  function init() {
    reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    startTypewriter();
    initParallax();
  }

  return {
    init: init
  };
})();
