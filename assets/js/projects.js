


function calculateTilt(mouseX, mouseY, maxDeg) {
  maxDeg = maxDeg || 15;
  return {
    rotateX: Math.max(-maxDeg, Math.min(maxDeg, -mouseY * maxDeg)),
    rotateY: Math.max(-maxDeg, Math.min(maxDeg, mouseX * maxDeg))
  };
}

var ProjectsModule = (function () {
  'use strict';

  
  var _lastFocusedCard = null;

  
  var FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

  

  
  function _getProjectDataFromCard(card) {
    var overlay = card.querySelector('.project-card__overlay');
    var title = overlay ? (overlay.querySelector('.project-card__title') || {}).textContent || '' : '';
    var description = overlay ? (overlay.querySelector('.project-card__description') || {}).textContent || '' : '';

    var links = overlay ? overlay.querySelectorAll('.project-card__link') : [];
    var liveUrl = links[0] ? links[0].getAttribute('href') : '#';
    var githubUrl = links[1] ? links[1].getAttribute('href') : '#';

    var tagEls = card.querySelectorAll('.project-card__tag');
    var tags = [];
    for (var i = 0; i < tagEls.length; i++) {
      tags.push(tagEls[i].textContent.trim());
    }

    var img = card.querySelector('.project-card__image');
    var image = img ? img.getAttribute('src') : '';
    var imageAlt = img ? img.getAttribute('alt') : '';

    return {
      id: card.getAttribute('data-project-id') || '',
      title: title.trim(),
      description: description.trim(),
      tags: tags,
      liveUrl: liveUrl,
      githubUrl: githubUrl,
      image: image,
      imageAlt: imageAlt
    };
  }

  
  function _buildModalHTML(data) {
    var tagsHTML = data.tags.map(function (tag) {
      return '<li class="project-card__tag">' + _escapeHTML(tag) + '</li>';
    }).join('');

    var imageHTML = data.image
      ? '<img src="' + _escapeHTML(data.image) + '" alt="' + _escapeHTML(data.imageAlt) + '" class="modal__image" style="width:100%;border-radius:2px;margin-bottom:1.5rem;aspect-ratio:16/9;object-fit:cover;">'
      : '';

    return (
      imageHTML +
      '<h2 id="modal-title" class="modal__title" style="font-family:var(--font-serif);font-size:1.75rem;font-weight:700;margin-bottom:0.75rem;">' +
        _escapeHTML(data.title) +
      '</h2>' +
      '<p class="modal__description" style="font-size:0.9375rem;color:rgba(245,245,245,0.75);line-height:1.65;margin-bottom:1.5rem;">' +
        _escapeHTML(data.description) +
      '</p>' +
      '<ul class="project-card__tags" role="list" aria-label="Teknologi yang digunakan" style="margin-bottom:1.5rem;">' +
        tagsHTML +
      '</ul>' +
      '<div class="project-card__links">' +
        '<a href="' + _escapeHTML(data.liveUrl) + '" class="project-card__link" target="_blank" rel="noopener noreferrer" aria-label="Lihat live demo ' + _escapeHTML(data.title) + '">Live Demo</a>' +
        '<a href="' + _escapeHTML(data.githubUrl) + '" class="project-card__link" target="_blank" rel="noopener noreferrer" aria-label="Lihat kode sumber ' + _escapeHTML(data.title) + ' di GitHub">GitHub</a>' +
      '</div>'
    );
  }

  
  function _escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Trap keyboard focus inside the modal.
   * @param {KeyboardEvent} e
   */
  function _trapFocus(e) {
    var modal = document.getElementById('project-modal');
    if (!modal || modal.getAttribute('aria-hidden') === 'true') return;

    var focusable = modal.querySelectorAll(FOCUSABLE);
    var first = focusable[0];
    var last = focusable[focusable.length - 1];

    if (e.key === 'Tab') {
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    if (e.key === 'Escape') {
      closeModal();
    }
  }

  // ─── 3D Tilt ──────────────────────────────────────────────────────────────

  /**
   * Attach 3D tilt listeners to a single project card.
   * @param {HTMLElement} card
   */
  function _attachTilt(card) {
    card.addEventListener('mousemove', function (e) {
      var rect = card.getBoundingClientRect();
      // Normalize cursor position to [-1, 1] relative to card center
      var normX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      var normY = ((e.clientY - rect.top) / rect.height) * 2 - 1;

      var tilt = calculateTilt(normX, normY, 15);
      card.style.transform = 'perspective(1000px) rotateX(' + tilt.rotateX + 'deg) rotateY(' + tilt.rotateY + 'deg)';
    });

    card.addEventListener('mouseleave', function () {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    });
  }

  // ─── Public API ───────────────────────────────────────────────────────────

  /**
   * Open the project modal for a given project card.
   * @param {string} projectId - value of data-project-id attribute
   */
  function openModal(projectId) {
    var modal = document.getElementById('project-modal');
    var modalBody = document.getElementById('modal-body');
    if (!modal || !modalBody) return;

    var card = document.querySelector('[data-project-id="' + projectId + '"]');
    if (!card) return;

    _lastFocusedCard = card;

    var data = _getProjectDataFromCard(card);
    modalBody.innerHTML = _buildModalHTML(data);

    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Move focus to the close button
    var closeBtn = modal.querySelector('.modal__close');
    if (closeBtn) {
      // Wait for CSS transition to start before focusing
      requestAnimationFrame(function () {
        closeBtn.focus();
      });
    }

    document.addEventListener('keydown', _trapFocus);
  }

  /**
   * Close the project modal and restore focus to the triggering card.
   */
  function closeModal() {
    var modal = document.getElementById('project-modal');
    if (!modal) return;

    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    document.removeEventListener('keydown', _trapFocus);

    if (_lastFocusedCard) {
      _lastFocusedCard.focus();
      _lastFocusedCard = null;
    }
  }

  /**
   * Initialize the projects module.
   * Binds tilt, card click, modal close, backdrop click, and Escape key.
   */
  function init() {
    var cards = document.querySelectorAll('.project-card');

    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        // 3D tilt
        _attachTilt(card);

        // Open modal on card click (but not on link clicks inside the overlay)
        card.addEventListener('click', function (e) {
          // Allow overlay links to navigate normally
          if (e.target.closest && e.target.closest('.project-card__link')) return;
          var projectId = card.getAttribute('data-project-id');
          if (projectId) openModal(projectId);
        });

        // Keyboard: open modal on Enter/Space
        card.setAttribute('tabindex', '0');
        card.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            var projectId = card.getAttribute('data-project-id');
            if (projectId) openModal(projectId);
          }
        });
      })(cards[i]);
    }

    // Close button
    var modal = document.getElementById('project-modal');
    if (modal) {
      var closeBtn = modal.querySelector('.modal__close');
      if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
      }

      // Backdrop click
      var backdrop = modal.querySelector('.modal__backdrop');
      if (backdrop) {
        backdrop.addEventListener('click', closeModal);
      }
    }
  }

  return {
    init: init,
    openModal: openModal,
    closeModal: closeModal,
    calculateTilt: calculateTilt
  };
})();
