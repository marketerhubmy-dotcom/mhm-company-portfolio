// MHM CENTER — Bimbingan 1-on-1. Nothing is sent from this page: the form only
// builds a WhatsApp message that the visitor opens and sends themselves.
(function () {
  'use strict';
  var WA_NUMBER = '601111141772';
  document.documentElement.classList.add('js');

  var year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  // Header border + floating CTA
  var top = document.querySelector('.top');
  var floatCta = document.querySelector('.float-cta');
  var book = document.getElementById('tempah');
  var bookVisible = false;
  function onScroll() {
    var y = window.scrollY;
    if (top) top.classList.toggle('scrolled', y > 8);
    var on = y > 520 && !bookVisible;
    if (floatCta) floatCta.classList.toggle('show', on);
    document.body.classList.toggle('float-on', on);
  }
  if ('IntersectionObserver' in window && book) {
    new IntersectionObserver(function (e) { bookVisible = e[0].isIntersecting; onScroll(); }, { rootMargin: '0px 0px -20% 0px' }).observe(book);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Tabs (WAI-ARIA pattern: arrows, Home, End)
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t, false); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') n = tabs[0];
      else if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); select(n, true); }
    });
  });

  // Booking form → WhatsApp message
  var form = document.getElementById('book-form');
  var preview = document.getElementById('preview');
  if (form && preview) {
    var name = form.elements.name, errName = document.getElementById('err-name'), errTopic = document.getElementById('err-topic');
    function data() {
      var topics = Array.prototype.slice.call(form.querySelectorAll('input[name="topic"]:checked')).map(function (i) { return i.value; });
      var level = (form.querySelector('input[name="level"]:checked') || {}).value || '';
      var plan = (form.querySelector('input[name="plan"]:checked') || {}).value || '';
      return { plan: plan, topics: topics, level: level, name: name.value.trim(), biz: form.elements.biz.value.trim(), goal: form.elements.goal.value.trim(), time: form.elements.time.value };
    }
    function message(d) {
      var lines = ['Salam MHM CENTER, saya berminat dengan sesi bimbingan 1-on-1.', ''];
      lines.push('Nama: ' + (d.name || '…'));
      lines.push('Pakej: ' + d.plan);
      if (d.biz) lines.push('Bisnes: ' + d.biz);
      lines.push('Topik: ' + (d.topics.length ? d.topics.join(', ') : '…'));
      lines.push('Tahap: ' + d.level);
      if (d.goal) lines.push('Nak selesaikan: ' + d.goal);
      lines.push('Masa sesuai: ' + d.time);
      lines.push('', /Belum pasti/.test(d.plan) ? 'Boleh cadangkan pakej yang sesuai dan slot yang ada?' : 'Boleh maklumkan slot yang ada?');
      return lines.join('\n');
    }
    function render() { preview.textContent = message(data()); }
    form.addEventListener('input', function (e) {
      render();
      if (e.target === name && name.value.trim()) { errName.hidden = true; name.removeAttribute('aria-invalid'); }
      if (e.target.name === 'topic' && data().topics.length) errTopic.hidden = true;
    });
    form.addEventListener('change', render);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = data(), ok = true;
      if (!d.topics.length) { errTopic.hidden = false; ok = false; }
      if (!d.name) { errName.hidden = false; name.setAttribute('aria-invalid', 'true'); ok = false; }
      if (!ok) {
        (d.topics.length ? name : form.querySelector('input[name="topic"]')).focus();
        return;
      }
      window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(message(d)), '_blank', 'noopener');
    });
    render();
  }

  // Plan buttons preselect the package in the form
  document.querySelectorAll('[data-plan]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (!form) return;
      var r = form.querySelector('input[name="plan"][value="' + a.getAttribute('data-plan') + '"]');
      if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
    });
  });

  // Reveal on scroll
  var els = document.querySelectorAll('.plan, .who-grid p, .steps li, .proof-list li, .faq details, .sec-head, .proof-in > div');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el, i) { el.classList.add('reveal'); el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
  }
})();
