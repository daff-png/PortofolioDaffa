

const CursorModule = (function () {
  'use strict';

  

  
  function lerp(current, target, factor) {
    return current + (target - current) * factor;
  }

  

  var LERP_FACTOR = 0.1;

  var _cursorEl = null;
  var _dotEl    = null;
  var _mouseX   = -200;   
  var _mouseY   = -200;
  var _curX     = -200;
  var _curY     = -200;
  var _rafId    = null;
  var _visible  = false;
  var _state    = 'default'; 

  

  function _tick() {
    _curX = lerp(_curX, _mouseX, LERP_FACTOR);
    _curY = lerp(_curY, _mouseY, LERP_FACTOR);

    if (_cursorEl) {
      _cursorEl.style.transform =
        'translate3d(' + _curX + 'px, ' + _curY + 'px, 0) translate(-50%, -50%)';
    }

    _rafId = requestAnimationFrame(_tick);
  }

  

  function _onMouseMove(e) {
    _mouseX = e.clientX;
    _mouseY = e.clientY;

    if (!_visible && _cursorEl) {
      _cursorEl.style.opacity = '1';
      _visible = true;
    }
  }

  function _onMouseLeave() {
    if (_cursorEl) _cursorEl.style.opacity = '0';
    _visible = false;
  }

  function _onMouseEnter() {
    if (_cursorEl && _visible) _cursorEl.style.opacity = '1';
  }

  

  var HOVER_SELECTORS =
    'a, button, [role="button"], .project-card, .skill-card, ' +
    '.social-links__link, .nav__hamburger, .modal__close, .btn';
  var TEXT_SELECTORS = 'p, h1, h2, h3, h4, h5, h6, span, li';

  function _bindInteractiveElements() {
    
    document.querySelectorAll(HOVER_SELECTORS).forEach(function (el) {
      el.addEventListener('mouseenter', function () { setHoverState('hover'); });
      el.addEventListener('mouseleave', function () { setHoverState('default'); });
    });

    
    document.querySelectorAll(TEXT_SELECTORS).forEach(function (el) {
      if (el.closest('a, button, [role="button"]')) return;
      el.addEventListener('mouseenter', function () {
        if (_state !== 'hover') setHoverState('text');
      });
      el.addEventListener('mouseleave', function () {
        if (_state === 'text') setHoverState('default');
      });
    });
  }

  

  
  function setHoverState(type) {
    if (!_cursorEl) return;
    _state = type;
    _cursorEl.classList.remove('cursor--hover', 'cursor--text');
    if (type === 'hover') _cursorEl.classList.add('cursor--hover');
    if (type === 'text')  _cursorEl.classList.add('cursor--text');
  }

  
  function init() {
    
    if (window.matchMedia('(pointer: coarse)').matches) return;

    _cursorEl = document.getElementById('cursor');
    _dotEl    = _cursorEl && _cursorEl.querySelector('.cursor__dot');

    if (!_cursorEl) return;

    
    document.body.classList.add('custom-cursor-active');

    
    document.addEventListener('mousemove',  _onMouseMove,  { passive: true });
    document.addEventListener('mouseleave', _onMouseLeave);
    document.addEventListener('mouseenter', _onMouseEnter);

    
    _bindInteractiveElements();

    
    _rafId = requestAnimationFrame(_tick);
  }

  return {
    init:          init,
    setHoverState: setHoverState,
    lerp:          lerp,   
  };
})();
