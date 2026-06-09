

(function () {
  'use strict';

  
  function isTouchDevice() {
    return window.matchMedia('(pointer: coarse)').matches;
  }

  
  function isCanvasSupported() {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext && canvas.getContext('2d'));
  }

  
  function onLoaderComplete() {
    
    if (!isTouchDevice() && typeof CursorModule !== 'undefined') {
      CursorModule.init();
    }

    
    if (typeof HeroModule !== 'undefined') {
      HeroModule.init();
    }

    
    if (isCanvasSupported() && typeof ParticleSystem !== 'undefined') {
      const canvasEl = document.getElementById('particles-canvas');
      if (canvasEl) {
        ParticleSystem.init(canvasEl);
      }
    }

    
    if (typeof AnimationsModule !== 'undefined') {
      AnimationsModule.init();
    }

    
    if (typeof NavigationModule !== 'undefined') {
      NavigationModule.init();
    }

    
    if (typeof SkillsModule !== 'undefined') {
      SkillsModule.init();
    }

    
    if (typeof ProjectsModule !== 'undefined') {
      ProjectsModule.init();
    }

    
    if (typeof TimelineModule !== 'undefined') {
      TimelineModule.init();
    }

    
    if (typeof ContactModule !== 'undefined') {
      ContactModule.init();
    }

    
    var sections = document.querySelectorAll('section[id]');
    var sectionColors = {
      'hero':     'rgba(201, 168, 76, 0.15)',
      'about':    'rgba(201, 168, 76, 0.1)',
      'skills':   'rgba(79, 195, 247, 0.08)',
      'projects': 'rgba(179, 157, 219, 0.08)',
      'timeline': 'rgba(201, 168, 76, 0.1)',
      'contact':  'rgba(79, 195, 247, 0.06)'
    };
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.addEventListener('scroll', function() {
        var scrollY = window.scrollY;
        sections.forEach(function(section) {
          var rect = section.getBoundingClientRect();
          if (rect.top <= window.innerHeight / 2 && rect.bottom >= window.innerHeight / 2) {
            var color = sectionColors[section.id] || 'rgba(201, 168, 76, 0.1)';
            document.documentElement.style.setProperty('--color-accent-current', color);
          }
        });
      }, { passive: true });
    }
  }

  
  function init() {
    
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.documentElement.classList.add('reduced-motion');
    }

    
    if (typeof LoaderModule !== 'undefined') {
      LoaderModule.init(function () {
        
        requestAnimationFrame(onLoaderComplete);
      });
    } else {
      
      requestAnimationFrame(onLoaderComplete);
    }
  }

  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
