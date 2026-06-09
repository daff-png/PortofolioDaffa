

var TimelineModule = (function () {
  'use strict';

  
  function init() {
    initLine();
    initItems();
  }

  

  function initLine() {
    var line = document.querySelector('.timeline__line');
    var container = document.querySelector('.timeline');

    if (!line || !container) return;

    
    if (!('IntersectionObserver' in window)) {
      line.classList.add('is-visible');
      return;
    }

    var lineObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          line.classList.add('is-visible');
          lineObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    lineObserver.observe(container);
  }

  

  function initItems() {
    var items = document.querySelectorAll('.timeline__item');
    if (!items.length) return;

    items.forEach(function (item, index) {
      
      
      var direction = item.classList.contains('timeline__item--left')
        ? 'fade-right'
        : 'fade-left';
      item.setAttribute('data-reveal', direction);

      
      if (!item.hasAttribute('data-delay')) {
        item.setAttribute('data-delay', String(index * 200));
      }
    });
  }

  return { init: init };
})();
