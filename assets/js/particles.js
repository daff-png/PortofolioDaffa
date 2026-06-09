

const ParticleSystem = (function () {
  'use strict';

  
  var PARTICLE_COUNT = 150;
  var MOUSE_RADIUS   = 100;   
  var LERP_FACTOR    = 0.05;  
  var MAX_SPEED      = 0.6;   
  var GOLD           = 'rgba(201, 168, 76,';

  
  var canvas, ctx;
  var particles = [];
  var mouse = { x: -9999, y: -9999 };
  var rafId = null;
  var isRunning = false;

  
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  
  function createParticle(w, h) {
    var x = rand(0, w);
    var y = rand(0, h);
    return {
      x:      x,
      y:      y,
      baseX:  x,
      baseY:  y,
      vx:     rand(-MAX_SPEED, MAX_SPEED),
      vy:     rand(-MAX_SPEED, MAX_SPEED),
      size:   rand(1, 2.5),
      opacity: rand(0.15, 0.6)
    };
  }

  
  function resize() {
    if (!canvas) return;
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    var w = canvas.width;
    var h = canvas.height;
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.baseX = rand(0, w);
      p.baseY = rand(0, h);
      p.x = p.baseX;
      p.y = p.baseY;
    }
  }

  
  function tick() {
    if (!isRunning) return;
    rafId = requestAnimationFrame(tick);

    var w = canvas.width;
    var h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];

      
      var dx = p.x - mouse.x;
      var dy = p.y - mouse.y;
      var dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < MOUSE_RADIUS && dist > 0) {
        var force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS;
        p.vx += (dx / dist) * force * 2;
        p.vy += (dy / dist) * force * 2;
      }

      
      p.vx += (p.baseX - p.x) * LERP_FACTOR * 0.1;
      p.vy += (p.baseY - p.y) * LERP_FACTOR * 0.1;

      
      p.vx *= 0.92;
      p.vy *= 0.92;

      
      var speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      if (speed > MAX_SPEED * 4) {
        p.vx = (p.vx / speed) * MAX_SPEED * 4;
        p.vy = (p.vy / speed) * MAX_SPEED * 4;
      }

      p.x += p.vx;
      p.y += p.vy;

      
      if (p.x < -10) { p.x = w + 10; p.baseX = rand(0, w); }
      if (p.x > w + 10) { p.x = -10; p.baseX = rand(0, w); }
      if (p.y < -10) { p.y = h + 10; p.baseY = rand(0, h); }
      if (p.y > h + 10) { p.y = -10; p.baseY = rand(0, h); }

      
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = GOLD + p.opacity + ')';
      ctx.fill();
    }
  }

  

  
  function init(canvasEl) {
    
    if (!canvasEl || !canvasEl.getContext) return;

    canvas = canvasEl;
    ctx    = canvas.getContext('2d');

    
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    
    particles = [];
    for (var i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(createParticle(canvas.width, canvas.height));
    }

    
    window.addEventListener('resize', resize);

    
    
    var heroSection = canvas.parentElement;
    if (heroSection) {
      heroSection.addEventListener('mousemove', function (e) {
        var rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
      });
      heroSection.addEventListener('mouseleave', function () {
        mouse.x = -9999;
        mouse.y = -9999;
      });
    }

    
    isRunning = true;
    tick();
  }

  
  function updateMousePosition(x, y) {
    mouse.x = x;
    mouse.y = y;
  }

  
  function getParticleCount() {
    return particles.length;
  }

  return {
    init:                init,
    updateMousePosition: updateMousePosition,
    getParticleCount:    getParticleCount
  };
})();
