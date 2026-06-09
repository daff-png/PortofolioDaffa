

var SkillsModule = (function () {
  'use strict';

  var _initialized = false;

  
  function lerp(start, end, factor) {
    return start + (end - start) * factor;
  }

  
  function injectShineElements(cards) {
    cards.forEach(function (card) {
      if (card.querySelector('.skill-card__shine')) return;
      var shine = document.createElement('span');
      shine.className = 'skill-card__shine';
      shine.setAttribute('aria-hidden', 'true');
      card.appendChild(shine);
    });
  }

  
  function animateProgressBars() {
    var bars = document.querySelectorAll('.skill-card__progress-bar');
    bars.forEach(function (bar) {
      var level = parseFloat(bar.getAttribute('data-level')) || 0;
      
      level = Math.min(100, Math.max(0, level));
      bar.style.width = level + '%';
    });
  }

  
  function setupProgressObserver() {
    var section = document.getElementById('skills');
    if (!section) return;

    if (!('IntersectionObserver' in window)) {
      
      animateProgressBars();
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateProgressBars();
          observer.unobserve(entry.target); 
        }
      });
    }, { threshold: 0.2 });

    observer.observe(section);
  }

  
  function setupCardEffects(cards) {
    cards.forEach(function (card) {
      var targetX = 0;
      var targetY = 0;
      var currentX = 0;
      var currentY = 0;
      var rafId = null;
      var isHovered = false;

      var shine = card.querySelector('.skill-card__shine');

      function animate() {
        currentX = lerp(currentX, targetX, 0.12);
        currentY = lerp(currentY, targetY, 0.12);

        card.style.transform = 'translate3d(' + currentX + 'px, ' + currentY + 'px, 0)';

        
        if (isHovered || Math.abs(currentX) > 0.05 || Math.abs(currentY) > 0.05) {
          rafId = requestAnimationFrame(animate);
        } else {
          
          currentX = 0;
          currentY = 0;
          card.style.transform = 'translate3d(0, 0, 0)';
          rafId = null;
        }
      }

      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var centerX = rect.left + rect.width / 2;
        var centerY = rect.top + rect.height / 2;

        
        var offsetX = (e.clientX - centerX) / (rect.width / 2);
        var offsetY = (e.clientY - centerY) / (rect.height / 2);

        
        targetX = offsetX * 30;
        targetY = offsetY * 30;

        
        var shineX = ((e.clientX - rect.left) / rect.width) * 100;
        var shineY = ((e.clientY - rect.top) / rect.height) * 100;

        if (shine) {
          shine.style.background =
            'radial-gradient(circle at ' + shineX + '% ' + shineY + '%, ' +
            'rgba(255,255,255,0.12) 0%, transparent 60%)';
        }

        if (!rafId) {
          rafId = requestAnimationFrame(animate);
        }
      });

      card.addEventListener('mouseenter', function () {
        isHovered = true;
        if (!rafId) {
          rafId = requestAnimationFrame(animate);
        }
      });

      card.addEventListener('mouseleave', function () {
        isHovered = false;
        targetX = 0;
        targetY = 0;

        if (shine) {
          shine.style.background = 'transparent';
        }

        
        if (!rafId) {
          rafId = requestAnimationFrame(animate);
        }
      });
    });
  }

  
  function init() {
    if (_initialized) return;
    _initialized = true;

    var cards = document.querySelectorAll('.skill-card');
    if (!cards.length) return;

    
    injectShineElements(cards);

    
    setupProgressObserver();

    
    setupCardEffects(cards);
  }

  return {
    init: init,
    animateProgressBars: animateProgressBars
  };
})();
