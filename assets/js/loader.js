

const LoaderModule = (function () {
  'use strict';

  const TIMEOUT_MS = 10000;
  const MIN_DISPLAY_MS = 2000; 

  let _onComplete = null;
  let _completed = false;
  let _startTime = 0;

  

  function _getElements() {
    return {
      screen:      document.getElementById('loading-screen'),
      progressBar: document.querySelector('.loading-screen__progress-bar'),
      progressEl:  document.querySelector('.loading-screen__progress'),
      initials:    document.querySelector('.loading-screen__initials'),
      curtainTop:  document.querySelector('.loading-screen__curtain--top'),
      curtainBot:  document.querySelector('.loading-screen__curtain--bottom'),
      particles:   document.querySelector('.loading-screen__particles'),
    };
  }

  

  
  function _spawnParticles(container) {
    if (!container) return;

    const COUNT = 30;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < COUNT; i++) {
      const dot = document.createElement('span');
      dot.className = 'loading-screen__particle';

      const size    = Math.random() * 3 + 1;          
      const x       = Math.random() * 100;             
      const y       = Math.random() * 100;             
      const delay   = Math.random() * 4;               
      const dur     = Math.random() * 4 + 3;           
      const opacity = Math.random() * 0.5 + 0.1;      

      dot.style.cssText = [
        'width:'            + size + 'px',
        'height:'           + size + 'px',
        'left:'             + x    + '%',
        'top:'              + y    + '%',
        'opacity:'          + opacity,
        'animation: particle-float ' + dur + 's ' + delay + 's ease-in-out infinite',
      ].join(';');

      fragment.appendChild(dot);
    }

    container.appendChild(fragment);
  }

  

  
  function _animateProgress(bar, duration, onDone) {
    if (!bar) { onDone && onDone(); return; }

    const start = performance.now();

    function step(now) {
      const elapsed = now - start;
      const pct = Math.min((elapsed / duration) * 100, 100);

      bar.style.width = pct + '%';

      const progressEl = bar.closest('[role="progressbar"]');
      if (progressEl) progressEl.setAttribute('aria-valuenow', Math.round(pct));

      if (pct < 100) {
        requestAnimationFrame(step);
      } else {
        onDone && onDone();
      }
    }

    requestAnimationFrame(step);
  }

  

  
  function _curtainReveal(els, onDone) {
    var screen     = els.screen;
    var curtainTop = els.curtainTop;
    var curtainBot = els.curtainBot;
    var logo       = els.initials && els.initials.closest('.loading-screen__logo');
    var progress   = els.progressEl;

    if (!curtainTop || !curtainBot) {
      
      if (screen) {
        screen.classList.add('loading-screen--exit');
        screen.addEventListener('transitionend', function handler() {
          screen.removeEventListener('transitionend', handler);
          screen.style.display = 'none';
          onDone && onDone();
        }, { once: true });
        
        setTimeout(function () {
          if (screen) screen.style.display = 'none';
          onDone && onDone();
        }, 700);
      } else {
        onDone && onDone();
      }
      return;
    }

    
    if (logo)     { logo.style.transition     = 'opacity 300ms ease'; logo.style.opacity     = '0'; }
    if (progress) { progress.style.transition = 'opacity 300ms ease'; progress.style.opacity = '0'; }

    
    setTimeout(function () {
      curtainTop.classList.add('loading-screen__curtain--reveal');
      curtainBot.classList.add('loading-screen__curtain--reveal');

      
      
      
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        if (screen) screen.style.display = 'none';
        onDone && onDone();
      }

      curtainTop.addEventListener('transitionend', finish, { once: true });
      
      setTimeout(finish, 950);
    }, 300);
  }

  

  function _complete() {
    if (_completed) return;
    _completed = true;

    const els = _getElements();
    const elapsed = performance.now() - _startTime;
    const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);

    setTimeout(function () {
      _curtainReveal(els, function () {
        if (typeof _onComplete === 'function') _onComplete();
      });
    }, remaining);
  }

  

  
  function init(onComplete) {
    _onComplete = onComplete;
    _completed  = false;
    _startTime  = performance.now();

    const els = _getElements();

    
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (els.screen) els.screen.style.display = 'none';
      if (typeof _onComplete === 'function') _onComplete();
      return;
    }

    
    _spawnParticles(els.particles);

    
    _animateProgress(els.progressBar, 1800, function () {
      
    });

    
    const timeoutId = setTimeout(_complete, TIMEOUT_MS);

    
    if (document.readyState === 'complete') {
      clearTimeout(timeoutId);
      _complete();
    } else {
      window.addEventListener('load', function handler() {
        window.removeEventListener('load', handler);
        clearTimeout(timeoutId);
        _complete();
      });
    }
  }

  return { init };
})();
