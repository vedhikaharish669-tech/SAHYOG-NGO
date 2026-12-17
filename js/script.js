/* SAHYOG Foundation - script.js
   All behaviour is guarded so pages without a given element never throw errors. */
$(document).ready(function () {
  'use strict';

  /* ---------- Helpers ---------- */
  function setError($group, message) {
    $group.removeClass('valid').addClass('invalid');
    $group.find('.error-msg').text(message);
  }
  function setValid($group) {
    $group.removeClass('invalid').addClass('valid');
    $group.find('.error-msg').text('');
  }
  function formatINR(n) {
    return '\u20B9' + Number(n).toLocaleString('en-IN');
  }
  function isValidEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v);
  }
  function isValidPhone(v) {
    // Indian mobile: optional +91 / 0 prefix, then 10 digits starting 6-9
    var cleaned = v.replace(/[\s-]/g, '').replace(/^(\+91|91|0)/, '');
    return /^[6-9]\d{9}$/.test(cleaned);
  }
  function checkRequired($input, message) {
    var $g = $input.closest('.form-group');
    if ($.trim($input.val()) === '') { setError($g, message); return false; }
    setValid($g); return true;
  }
  function checkName($input) {
    var $g = $input.closest('.form-group'), v = $.trim($input.val());
    if (v === '') { setError($g, 'Please enter your full name.'); return false; }
    if (v.length < 2 || !/^[A-Za-z][A-Za-z .'-]*$/.test(v)) { setError($g, 'Use letters only (at least 2 characters).'); return false; }
    setValid($g); return true;
  }
  function checkEmail($input) {
    var $g = $input.closest('.form-group'), v = $.trim($input.val());
    if (v === '') { setError($g, 'Please enter your email address.'); return false; }
    if (!isValidEmail(v)) { setError($g, 'Enter a valid email, for example name@example.com.'); return false; }
    setValid($g); return true;
  }
  function checkPhone($input) {
    var $g = $input.closest('.form-group'), v = $.trim($input.val());
    if (v === '') { setError($g, 'Please enter your phone number.'); return false; }
    if (!isValidPhone(v)) { setError($g, 'Enter a valid 10-digit Indian mobile number (starts with 6-9).'); return false; }
    setValid($g); return true;
  }
  function checkTerms($input) {
    var $g = $input.closest('.form-group');
    if (!$input.is(':checked')) { setError($g, 'You must accept the terms to continue.'); return false; }
    setValid($g); return true;
  }

  /* ---------- 1. Mobile navigation ---------- */
  function initMobileNav() {
    var $toggle = $('.menu-toggle'), $links = $('.nav-links');
    if (!$toggle.length) return;
    $toggle.on('click', function () {
      var open = $links.toggleClass('open').hasClass('open');
      $toggle.toggleClass('open', open).attr('aria-expanded', open);
    });
    $links.find('a').on('click', function () {
      $links.removeClass('open'); $toggle.removeClass('open').attr('aria-expanded', false);
    });
  }

  /* ---------- 2. Active link detection ---------- */
  function initActiveNav() {
    var page = window.location.pathname.split('/').pop() || 'index.html';
    if (page === '') page = 'index.html';
    $('.nav-links a').not('.btn').each(function () {
      var href = $(this).attr('href');
      if (href === page) $(this).addClass('active').attr('aria-current', 'page');
    });
    if (page === 'donate.html') $('.nav-links a.btn').attr('aria-current', 'page');
  }

  /* ---------- 3. Live date and time ---------- */
  function initDateTime() {
    var $el = $('#liveDateTime');
    if (!$el.length) return;
    function tick() {
      var now = new Date();
      $el.text(now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) +
        ' | ' + now.toLocaleTimeString('en-IN'));
    }
    tick(); setInterval(tick, 1000);
  }

  /* ---------- 8. Smooth scroll ---------- */
  function initSmoothScroll() {
    $('a[href^="#"]').on('click', function (e) {
      var target = $(this.getAttribute('href'));
      if (target.length) {
        e.preventDefault();
        $('html, body').animate({ scrollTop: target.offset().top - 80 }, 600);
      }
    });
  }

  /* ---------- 9. Counter animation with jQuery animate() ---------- */
  function initCounters() {
    var $counters = $('.counter');
    if (!$counters.length) return;
    var started = false;
    function run() {
      if (started) return; started = true;
      $counters.each(function () {
        var $c = $(this), target = parseInt($c.data('target'), 10) || 0;
        $({ n: 0 }).animate({ n: target }, {
          duration: 2200, easing: 'swing',
          step: function () { $c.text(Math.floor(this.n).toLocaleString('en-IN')); },
          complete: function () { $c.text(target.toLocaleString('en-IN') + ($c.data('suffix') || '')); }
        });
      });
    }
    function check() {
      var top = $counters.first().offset().top, view = $(window).scrollTop() + $(window).height();
      if (view > top + 40) { run(); $(window).off('scroll.counter'); }
    }
    $(window).on('scroll.counter', check); check();
  }

  /* ---------- 10. FAQ with slideToggle() ---------- */
  function initFaq() {
    $('.faq-q').on('click', function () {
      var $q = $(this), $a = $q.next('.faq-a');
      $('.faq-q').not($q).removeClass('open').attr('aria-expanded', false).next('.faq-a').slideUp(250);
      $a.slideToggle(300);
      $q.toggleClass('open');
      $q.attr('aria-expanded', $q.hasClass('open'));
    });
  }

  /* ---------- 11. Fade-in with fadeIn() ---------- */
  function initFadeIn() {
    $('.fade-target').each(function (i) { $(this).delay(i * 120).fadeIn(700); });
  }

  /* ---------- Progress bars (causes page) ---------- */
  function initProgressBars() {
    $('.progress-bar').each(function () {
      var $b = $(this);
      setTimeout(function () { $b.css('width', $b.data('width') + '%'); }, 300);
    });
  }

  /* ---------- 6. Donation amount selection + 4. validation ---------- */
  function initDonationForm() {
    var $form = $('#donateForm');
    if (!$form.length) return;
    var $custom = $('#customAmount'), MAX = 100000;

    $('.amount-btn').on('click', function () {
      $('.amount-btn').removeClass('selected').attr('aria-pressed', false);
      $(this).addClass('selected').attr('aria-pressed', true);
      $custom.val($(this).data('amount'));
      checkAmount(); updateSummary();
    });
    $custom.on('input', function () {
      var v = $.trim($custom.val());
      $('.amount-btn').removeClass('selected').filter(function () { return String($(this).data('amount')) === v; }).addClass('selected');
      updateSummary();
    });
    $form.find('input[name="frequency"]').on('change', function () {
      setValid($('#frequencyGroup')); updateSummary();
    });

    function checkAmount() {
      var $g = $custom.closest('.form-group'), raw = $.trim($custom.val().replace(/,/g, ''));
      if (raw === '') { setError($g, 'Choose a preset amount or enter your own.'); return false; }
      if (isNaN(raw) || !/^\d+(\.\d{1,2})?$/.test(raw)) { setError($g, 'Amount must be a number.'); return false; }
      var n = parseFloat(raw);
      if (n <= 0) { setError($g, 'Amount must be greater than \u20B90.'); return false; }
      if (n > MAX) { setError($g, 'For this demonstration, amount cannot exceed \u20B91,00,000.'); return false; }
      setValid($g); return true;
    }
    function checkFrequency() {
      var $g = $('#frequencyGroup');
      if (!$form.find('input[name="frequency"]:checked').length) { setError($g, 'Please select one-time or monthly.'); return false; }
      setValid($g); return true;
    }
    function updateSummary() {
      var n = parseFloat($custom.val().replace(/,/g, '')), $s = $('#impactSummary');
      if (!$s.length) return;
      if (isNaN(n) || n <= 0) { $s.text('Choose an amount to see an illustrative impact.'); return; }
      var f = $form.find('input[name="frequency"]:checked').val();
      $s.text('Illustration only: ' + formatINR(n) + (f === 'Monthly' ? ' every month' : '') +
        ' could notionally provide about ' + Math.max(1, Math.floor(n / 25)) + ' meals in this demonstration.');
    }

    $('#donorName').on('blur', function () { checkName($(this)); });
    $('#donorEmail').on('blur', function () { checkEmail($(this)); });
    $('#donorPhone').on('blur', function () { checkPhone($(this)); });
    $custom.on('blur', checkAmount);

    $form.on('submit', function (e) {
      e.preventDefault();
      var ok = [checkName($('#donorName')), checkEmail($('#donorEmail')), checkPhone($('#donorPhone')),
        checkFrequency(), checkAmount(), checkTerms($('#donorTerms'))];
      if (ok.indexOf(false) !== -1) {
        $form.find('.invalid').first().find('input,select').first().trigger('focus');
        return;
      }
      var amount = parseFloat($custom.val().replace(/,/g, ''));
      $('#successName').text($.trim($('#donorName').val()));
      $('#successAmount').text(formatINR(amount));
      $form.slideUp(400);
      $('#donateSuccess').fadeIn(600);
    });
    $('#donateReset').on('click', function () {
      $form[0].reset(); $form.find('.form-group').removeClass('valid invalid');
      $('.amount-btn').removeClass('selected');
      $('#donateSuccess').hide(); $form.slideDown(400); updateSummary();
    });
  }

  /* ---------- 5. Volunteer validation ---------- */
  function initVolunteerForm() {
    var $form = $('#volunteerForm');
    if (!$form.length) return;
    function checkSelect($el, msg) { return checkRequired($el, msg); }
    function checkIntro($el) {
      var $g = $el.closest('.form-group'), v = $.trim($el.val());
      if (v.length < 20) { setError($g, 'Please write at least 20 characters about yourself.'); return false; }
      setValid($g); return true;
    }
    $('#vName').on('blur', function () { checkName($(this)); });
    $('#vEmail').on('blur', function () { checkEmail($(this)); });
    $('#vPhone').on('blur', function () { checkPhone($(this)); });

    $form.on('submit', function (e) {
      e.preventDefault();
      var ok = [checkName($('#vName')), checkEmail($('#vEmail')), checkPhone($('#vPhone')),
        checkSelect($('#vInterest'), 'Please choose an area of interest.'),
        checkSelect($('#vAvailability'), 'Please choose your availability.'),
        checkIntro($('#vIntro')), checkTerms($('#vTerms'))];
      if (ok.indexOf(false) !== -1) {
        $form.find('.invalid').first().find('input,select,textarea').first().trigger('focus');
        return;
      }
      $('#volSuccessName').text($.trim($('#vName').val()).split(' ')[0]);
      $form.slideUp(400);
      $('#volunteerSuccess').fadeIn(600);
    });
    $('#volunteerReset').on('click', function () {
      $form[0].reset(); $form.find('.form-group').removeClass('valid invalid');
      $('#volunteerSuccess').hide(); $form.slideDown(400);
    });
  }

  /* ---------- Footer year ---------- */
  $('#year').text(new Date().getFullYear());

  /* ---------- Init ---------- */
  initMobileNav(); initActiveNav(); initDateTime(); initSmoothScroll();
  initCounters(); initFaq(); initFadeIn(); initProgressBars();
  initDonationForm(); initVolunteerForm();
});
