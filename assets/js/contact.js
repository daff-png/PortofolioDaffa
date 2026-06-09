

var ContactModule = (function () {
  'use strict';

  

  var form = null;
  var checkmarkInjected = false;
  var statusEl = null;
  var successModalEl = null;
  var successModalTimer = null;

  function closeSuccessModal() {
    if (!successModalEl) return;
    successModalEl.setAttribute('aria-hidden', 'true');
    if (successModalTimer) {
      window.clearTimeout(successModalTimer);
      successModalTimer = null;
    }
  }

  function showSuccess(message) {
    if (!successModalEl) {
      successModalEl = document.getElementById('contact-success-modal');
    }
    if (!successModalEl) return;
    var titleEl = successModalEl.querySelector('.modal__title');
    var messageEl = successModalEl.querySelector('.modal__text');
    if (titleEl) titleEl.textContent = 'Pesan berhasil dikirim';
    if (messageEl) messageEl.textContent = message;
    successModalEl.setAttribute('aria-hidden', 'false');
    if (successModalTimer) window.clearTimeout(successModalTimer);
    successModalTimer = window.setTimeout(closeSuccessModal, 5200);
  }

  function updateStatus(msg, isError) {
    // No UI notifications for EmailJS status.
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  
  function validateField(field) {
    var value = field.value.trim();
    if (value === '') return false;
    if (field.type === 'email') return validateEmail(value);
    return true;
  }

  

  
  function setFieldError(fieldWrapper, message) {
    fieldWrapper.classList.add('form-field--error');
    var errorEl = fieldWrapper.querySelector('.form-field__error');
    if (errorEl) errorEl.textContent = message;
  }

  
  function clearFieldError(fieldWrapper) {
    fieldWrapper.classList.remove('form-field--error');
    var errorEl = fieldWrapper.querySelector('.form-field__error');
    if (errorEl) errorEl.textContent = '';
  }

  

  
  function injectCheckmark() {
    if (checkmarkInjected || !form) return;
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'contact-form__checkmark');
    svg.setAttribute('viewBox', '0 0 52 52');
    svg.setAttribute('aria-hidden', 'true');

    var circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '26');
    circle.setAttribute('cy', '26');
    circle.setAttribute('r', '25');
    circle.setAttribute('fill', 'none');
    circle.setAttribute('stroke', 'var(--color-gold)');
    circle.setAttribute('stroke-width', '2');

    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'var(--color-gold)');
    path.setAttribute('stroke-width', '3');
    path.setAttribute('d', 'M14 27l8 8 16-16');
    path.setAttribute('stroke-dasharray', '100');
    path.setAttribute('stroke-dashoffset', '100');
    path.style.animation = 'draw-check 600ms ease forwards';

    svg.appendChild(circle);
    svg.appendChild(path);

    var submitBtn = form.querySelector('.contact-form__submit');
    if (submitBtn) {
      submitBtn.insertAdjacentElement('afterend', svg);
    } else {
      form.appendChild(svg);
    }
    checkmarkInjected = true;
  }

  

  
  function submitForm(data) {
    if (!form) return;
    injectCheckmark();
    form.classList.add('is-success');
  }

  function loadEmailJs() {
    return new Promise(function (resolve, reject) {
      if (window.emailjs && typeof window.emailjs.send === 'function') {
        return resolve(window.emailjs);
      }

      var src = 'https://cdn.jsdelivr.net/npm/emailjs-com@3/dist/email.min.js';
      var existing = document.querySelector('script[src="' + src + '"]');
      if (existing) {
        existing.addEventListener('load', function () {
          if (window.emailjs && typeof window.emailjs.send === 'function') {
            resolve(window.emailjs);
          } else {
            reject(new Error('EmailJS berhasil dimuat, tapi emailjs.send() tidak tersedia.'));
          }
        });
        existing.addEventListener('error', function () {
          reject(new Error('Gagal memuat skrip EmailJS dari CDN.'));
        });
        return;
      }

      var script = document.createElement('script');
      script.src = src;
      script.onload = function () {
        if (window.emailjs && typeof window.emailjs.send === 'function') {
          resolve(window.emailjs);
        } else {
          reject(new Error('EmailJS dimuat, tetapi objek emailjs tidak tersedia.'));
        }
      };
      script.onerror = function () {
        reject(new Error('Gagal memuat skrip EmailJS dari CDN.'));
      };
      document.head.appendChild(script);
    });
  }

  function handleSubmit(e) {
    e.preventDefault();

    var fields = form.querySelectorAll('.form-field__input');
    var allValid = true;

    fields.forEach(function (field) {
      var wrapper = field.closest('.form-field');
      if (!wrapper) return;

      
      wrapper.classList.remove('form-field--error');

      if (!validateField(field)) {
        allValid = false;
        
        requestAnimationFrame(function () {
          var message = '';
          if (field.value.trim() === '') {
            message = 'Field ini wajib diisi.';
          } else if (field.type === 'email') {
            message = 'Format email tidak valid.';
          }
          setFieldError(wrapper, message);
        });
      } else {
        clearFieldError(wrapper);
      }
    });

    if (!allValid) return;

    var data = {
      name: form.querySelector('[name="name"]').value.trim(),
      email: form.querySelector('[name="email"]').value.trim(),
      message: form.querySelector('[name="message"]').value.trim()
    };

    // Prepare mailto fallback
    var recipient = 'daffataufiqurahman31@gmail.com';
    var subject = 'Portfolio Contact';
    var body = 'Message:\n' + data.message + '\n\nFrom: ' + data.name + ' <' + data.email + '>';
    var mailto = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

    // Try EmailJS if configured on the form via data attributes
    var serviceId = form.dataset.emailjsService;
    var templateId = form.dataset.emailjsTemplate;

    var templateParams = {
      from_name: data.name,
      from_email: data.email,
      message: data.message,
      name: data.name,
      email: data.email
    };

    if (window.emailjs && typeof window.emailjs.send === 'function' && serviceId && templateId && serviceId !== 'YOUR_SERVICE_ID') {
      emailjs.send(serviceId, templateId, templateParams).then(function (response) {
        console.log('EmailJS sent:', response);
        submitForm(data);
        showSuccess('Pesan berhasil dikirim. Terima kasih!');
      }, function (err) {
        console.error('EmailJS error:', err);
        submitForm(data);
        window.location.href = mailto;
      });
    } else {
      submitForm(data);
      window.location.href = mailto;
    }
  }

  

  function handleBlur(e) {
    var field = e.target;
    if (!field.classList.contains('form-field__input')) return;
    var wrapper = field.closest('.form-field');
    if (!wrapper) return;

    if (!validateField(field)) {
      var message = '';
      if (field.value.trim() === '') {
        message = 'Field ini wajib diisi.';
      } else if (field.type === 'email') {
        message = 'Format email tidak valid.';
      }
      setFieldError(wrapper, message);
    } else {
      clearFieldError(wrapper);
    }
  }

  

  
  function applyMagneticEffect(link) {
    var rafId = null;
    var targetX = 0;
    var targetY = 0;

    function onMouseMove(e) {
      var rect = link.getBoundingClientRect();
      var centerX = rect.left + rect.width / 2;
      var centerY = rect.top + rect.height / 2;

      
      var dx = e.clientX - centerX;
      var dy = e.clientY - centerY;
      var maxPull = 8;
      var distance = Math.sqrt(dx * dx + dy * dy);
      var factor = Math.min(1, maxPull / (distance || 1));

      targetX = dx * factor;
      targetY = dy * factor;

      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(function () {
        link.style.transform = 'translate(' + targetX + 'px, ' + targetY + 'px)';
      });
    }

    function onMouseLeave() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(function () {
        link.style.transform = '';
      });
    }

    link.addEventListener('mousemove', onMouseMove);
    link.addEventListener('mouseleave', onMouseLeave);
  }

  

  function init() {
    form = document.getElementById('contact-form');
    if (!form) return;

    // Cek apakah EmailJS SDK tersedia dan form terkonfigurasi
    var serviceId = form.dataset.emailjsService;
    var templateId = form.dataset.emailjsTemplate;
    var userId = form.dataset.emailjsUser;
    var emailjsAvailable = !!window.emailjs;
    var emailjsReady = emailjsAvailable && typeof window.emailjs.send === 'function';

    if (location.protocol === 'file:') {
      updateStatus('Halaman dibuka lewat file:// — gunakan server lokal (http://localhost) agar EmailJS dan jaringan bekerja dengan benar.', true);
    }

    if (emailjsAvailable) {
      updateStatus('EmailJS object tersedia. send() ada: ' + emailjsReady + '. service=' + serviceId + ', template=' + templateId + ', user=' + userId, false);
    } else {
      updateStatus('EmailJS object tidak ditemukan. Memuat skrip EmailJS secara dinamis...', false);
    }

    loadEmailJs().then(function () {
      var dynamicReady = !!(window.emailjs && typeof window.emailjs.send === 'function');
      if (dynamicReady) {
        try {
          if (userId && userId !== 'YOUR_PUBLIC_KEY') {
            emailjs.init(userId);
            console.log('EmailJS initialized with user:', userId);
            updateStatus('EmailJS terinisialisasi (user: ' + userId + '). service=' + serviceId + ', template=' + templateId, false);
          } else {
            updateStatus('Public key EmailJS belum disetel. Isi data-emailjs-user.', true);
          }
        } catch (err) {
          console.warn('EmailJS init failed:', err);
          updateStatus('EmailJS init gagal: ' + (err && err.message ? err.message : err), true);
        }
      } else {
        updateStatus('EmailJS dimuat, tetapi emailjs.send() tidak tersedia.', true);
      }
    }).catch(function (err) {
      console.warn(err);
      updateStatus('Gagal memuat EmailJS: ' + err.message, true);
    });

    form.addEventListener('submit', handleSubmit);
    form.addEventListener('blur', handleBlur, true);

    successModalEl = document.getElementById('contact-success-modal');
    if (successModalEl) {
      var closeButton = successModalEl.querySelector('.modal__close');
      var backdrop = successModalEl.querySelector('.modal__backdrop');
      if (closeButton) {
        closeButton.addEventListener('click', closeSuccessModal);
      }
      if (backdrop) {
        backdrop.addEventListener('click', closeSuccessModal);
      }
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && successModalEl.getAttribute('aria-hidden') === 'false') {
          closeSuccessModal();
        }
      });
    }

    var socialLinks = document.querySelectorAll('.social-links__link');
    socialLinks.forEach(applyMagneticEffect);
  }

  

  return {
    init: init,
    validateField: validateField,
    validateEmail: validateEmail,
    submitForm: submitForm
  };

})();
