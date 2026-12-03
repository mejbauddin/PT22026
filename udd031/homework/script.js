/* ============================================================
   Ayaan Rahman — Curriculum Vitae
   script.js — bars, rings, chart, reveal, scrollspy
   ============================================================ */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------ */
  var revealTargets = document.querySelectorAll(
    '.section__head, .timeline__item, .project, .card, .edu, .contact-card'
  );

  revealTargets.forEach(function (el) { el.classList.add('reveal'); });

  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealTargets.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ------------------------------------------------------------
     Skill bars
     ------------------------------------------------------------ */
  function animateBars(container) {
    container.classList.add('is-ready');

    container.querySelectorAll('.bar').forEach(function (bar, index) {
      var fill = bar.querySelector('.bar__fill');
      var value = bar.querySelector('.bar__value');
      var target = parseInt(bar.style.getPropertyValue('--v'), 10) || 0;

      fill.style.width = '0%';

      window.setTimeout(function () {
        fill.style.width = target + '%';
        bumpNumber(value, target, 900);
      }, reduceMotion ? 0 : 90 + index * 70);
    });
  }

  /* ------------------------------------------------------------
     Number counter
     ------------------------------------------------------------ */
  function bumpNumber(el, target, duration) {
    if (!el || reduceMotion) {
      if (el) el.textContent = target;
      return;
    }

    var start = performance.now();
    var from = 0;

    function step(now) {
      var t = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(from + (target - from) * eased);
      if (t < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  /* ------------------------------------------------------------
     Progress rings
     ------------------------------------------------------------ */
  function setRing(ring) {
    var percent = parseInt(ring.getAttribute('data-percent'), 10) || 0;
    var dial = ring.querySelector('.ring__dial');
    var num = ring.querySelector('.ring__num');

    window.setTimeout(function () {
      if (dial) {
        var color = dial.style.getPropertyValue('--ring-color').trim() || '#2563eb';
        dial.style.background =
          'conic-gradient(from -90deg, ' + color + ' ' + percent + '%, #eaf0fb 0)';
      }

      if (!num) return;

      if (reduceMotion) {
        num.textContent = percent + '%';
        return;
      }

      var start = performance.now();
      var duration = 1100;

      function step(now) {
        var t = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - t, 3);
        num.textContent = Math.round(percent * eased) + '%';
        if (t < 1) requestAnimationFrame(step);
      }

      requestAnimationFrame(step);
    }, reduceMotion ? 0 : 140);
  }

  /* ------------------------------------------------------------
     Language dots
     ------------------------------------------------------------ */
  document.querySelectorAll('.dots[data-level]').forEach(function (dots) {
    var level = parseInt(dots.getAttribute('data-level'), 10) || 0;
    for (var i = 0; i < 5; i++) {
      var dot = document.createElement('i');
      if (i < level) dot.className = 'on';
      dots.appendChild(dot);
    }
  });

  /* ------------------------------------------------------------
     Progression chart
     ------------------------------------------------------------ */
  var canvas = document.getElementById('growthChart');

  function drawChart() {
    if (!canvas) return;

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var wrap = canvas.parentElement;
    var cssWidth = wrap.clientWidth;
    var cssHeight = wrap.clientHeight;
    var dpr = window.devicePixelRatio || 1;

    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    canvas.style.width = cssWidth + 'px';
    canvas.style.height = cssHeight + 'px';

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    var pad = { top: 18, right: 18, bottom: 30, left: 34 };
    var w = cssWidth - pad.left - pad.right;
    var h = cssHeight - pad.top - pad.bottom;

    var labels = ['2021', '2022', '2023', '2024', '2025', '2026'];
    var ml = [38, 47, 58, 71, 83, 90];
    var be = [30, 41, 54, 66, 79, 86];

    var x = function (i) { return pad.left + (w * i) / (labels.length - 1); };
    var y = function (v) { return pad.top + h - (h * v) / 100; };

    /* grid */
    ctx.font = '11px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    [0, 25, 50, 75, 100].forEach(function (v) {
      var gy = y(v);
      ctx.beginPath();
      ctx.strokeStyle = v === 0 ? '#cbd5e1' : '#eef2f7';
      ctx.lineWidth = 1;
      ctx.moveTo(pad.left, gy);
      ctx.lineTo(pad.left + w, gy);
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.fillText(String(v), pad.left - 10, gy);
    });

    /* x labels */
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    labels.forEach(function (label, i) {
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(label, x(i), pad.top + h + 10);
    });

    /* annotation: production role */
    var idx = 3;
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = '#c7d2fe';
    ctx.beginPath();
    ctx.moveTo(x(idx), pad.top);
    ctx.lineTo(x(idx), pad.top + h);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#818cf8';
    ctx.font = '10px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('production role', x(idx) + 6, pad.top + 2);

    /* area under ML */
    var grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + h);
    grad.addColorStop(0, 'rgba(37, 99, 235, 0.18)');
    grad.addColorStop(1, 'rgba(37, 99, 235, 0)');

    ctx.beginPath();
    ctx.moveTo(x(0), y(ml[0]));
    ml.forEach(function (v, i) { if (i) ctx.lineTo(x(i), y(v)); });
    ctx.lineTo(x(ml.length - 1), pad.top + h);
    ctx.lineTo(x(0), pad.top + h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    /* lines */
    function series(values, color) {
      ctx.beginPath();
      values.forEach(function (v, i) {
        if (i === 0) ctx.moveTo(x(i), y(v));
        else ctx.lineTo(x(i), y(v));
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();

      values.forEach(function (v, i) {
        ctx.beginPath();
        ctx.arc(x(i), y(v), 4, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = color;
        ctx.stroke();
      });
    }

    series(be, '#0ea5e9');
    series(ml, '#2563eb');
  }

  /* ------------------------------------------------------------
     Start everything when in view
     ------------------------------------------------------------ */
  var skillCard = document.querySelector('.bars');
  var rings = document.querySelectorAll('.ring');

  if ('IntersectionObserver' in window) {
    var barObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateBars(entry.target);
          barObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    if (skillCard) barObserver.observe(skillCard);

    var ringObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setRing(entry.target);
          ringObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    rings.forEach(function (ring) { ringObserver.observe(ring); });
  } else {
    if (skillCard) animateBars(skillCard);
    rings.forEach(setRing);
  }

  /* chart draw + redraw */
  drawChart();
  var resizeTimer;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(drawChart, 150);
  });

  /* ------------------------------------------------------------
     Scrollspy
     ------------------------------------------------------------ */
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc a'));
  var sections = tocLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        tocLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });

    sections.forEach(function (section) { spy.observe(section); });
  }
})();