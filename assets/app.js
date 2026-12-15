
(function () {
  var reqData = window.__REQ__ || {};
  var taskData = window.__TASK__ || {};
  var atData = window.__AT__ || {};
  var tip = document.getElementById('reqtip');
  if (!tip) { tip = document.createElement('div'); tip.id = 'reqtip'; document.body.appendChild(tip); }
  var current = null, hideTimer = null;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function listItems(key) {
    if (reqData[key]) return [[key, reqData[key]]];
    var out = [];
    Object.keys(reqData).forEach(function (k) { if (k.indexOf(key + '-') === 0) out.push([k, reqData[k]]); });
    return out;
  }
  function content(el) {
    var req = el.getAttribute('data-req');
    if (req) {
      var list = listItems(req);
      if (!list.length) return '';
      var html = '<h6>' + (list.length > 1 ? list.length + ' requirements in ' + esc(req) : esc(list[0][0])) + '</h6>';
      list.forEach(function (p) { html += '<div class="item"><b>' + esc(p[0]) + '</b>' + esc(p[1]) + '</div>'; });
      return html;
    }
    var task = el.getAttribute('data-task');
    if (task) {
      var d = taskData[task] || '';
      return '<h6>Task ' + esc(task) + '</h6><div class="item">' + esc(d) + '</div>';
    }
    var at = el.getAttribute('data-at');
    if (at) {
      return '<h6>Acceptance test ' + esc(at) + '</h6><div class="item">' + esc(atData[at] || '') + '</div>';
    }
    return '';
  }
  function show(el) {
    var html = content(el);
    if (!html) return;
    tip.innerHTML = html;
    tip.style.display = 'block';
    var r = el.getBoundingClientRect();
    var maxLeft = window.scrollX + document.documentElement.clientWidth - 470;
    tip.style.left = Math.max(window.scrollX + 8, Math.min(r.left + window.scrollX, maxLeft)) + 'px';
    tip.style.top = (r.bottom + window.scrollY + 8) + 'px';
  }
  function hide() { tip.style.display = 'none'; }
  function schedule() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      var overTip = tip.matches(':hover');
      var overEl = current && current.matches(':hover');
      if (!overTip && !overEl) hide();
    }, 300);
  }
  document.addEventListener('mouseover', function (e) {
    var t = e.target.closest && e.target.closest('.req,.task,.at');
    if (t) { clearTimeout(hideTimer); current = t; show(t); }
  });
  document.addEventListener('mouseout', function (e) {
    var t = e.target.closest && e.target.closest('.req,.task,.at');
    if (!t) return;
    if (e.relatedTarget && (tip.contains(e.relatedTarget) || t.contains(e.relatedTarget))) return;
    schedule();
  });
  tip.addEventListener('mouseenter', function () { clearTimeout(hideTimer); });
  tip.addEventListener('mouseleave', schedule);
  document.addEventListener('focusin', function (e) {
    var t = e.target.closest && e.target.closest('.req,.task,.at'); if (t) { current = t; show(t); }
  });
  document.addEventListener('focusout', schedule);
  window.addEventListener('scroll', function () { if (!tip.matches(':hover')) schedule(); }, {passive:true});

  // clicking a section with subsections toggles them; the arrow follows the state
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.tocside a[data-toggle]');
    if (!a) return;
    var g = a.closest('.tocgroup');
    if (g) g.classList.toggle('collapsed');
  });

  // underline the section the reader is in
  var links = Array.prototype.slice.call(document.querySelectorAll('.tocside a'));
  var heads = links.map(function (a) { return document.getElementById(a.getAttribute('data-sec')); });
  function spy() {
    var y = window.scrollY + 140, cur = 0;
    heads.forEach(function (h, i) {
      if (!h || h.offsetParent === null) return;
      if (h.getBoundingClientRect().top + window.scrollY <= y) cur = i;
    });
    if (typeof steps !== 'undefined' && steps.length && typeof idx === 'number') {
      var sec = document.getElementById('5-work-breakdown');
      var nxt = document.getElementById('6-schedule');
      if (sec && nxt && sec.getBoundingClientRect().top <= 140 && nxt.getBoundingClientRect().top > 140) {
        var h3 = steps[idx].querySelector('h3');
        if (h3) {
          var k = links.findIndex(function (a) { return a.getAttribute('data-sec') === h3.id; });
          if (k >= 0) cur = k;
        }
      }
    }
    links.forEach(function (a, i) { a.classList.toggle('active', i === cur); });
  }
  window.addEventListener('scroll', spy, {passive:true});
  spy();

  // one-at-a-time steps (plan section 5)
  var steps = Array.prototype.slice.call(document.querySelectorAll('.stepper .step'));
  if (steps.length) {
    var idx = 0, meta = document.querySelector('.stepmeta');
    var prevB = document.querySelector('.step-prev'), nextB = document.querySelector('.step-next');
    function show(i, scroll) {
      idx = Math.max(0, Math.min(steps.length - 1, i));
      steps.forEach(function (s, k) { s.classList.toggle('on', k === idx); });
      var h = steps[idx].querySelector('h3');
      if (meta) meta.textContent = (h ? h.textContent : '') + ' · ' + (idx + 1) + ' of ' + steps.length;
      if (prevB) prevB.disabled = idx === 0;
      if (nextB) nextB.disabled = idx === steps.length - 1;
      if (typeof spy === 'function') spy();
      if (scroll) {
        var sec = document.getElementById('5-work-breakdown');
        if (sec) window.scrollTo({top: sec.getBoundingClientRect().top + window.scrollY - 72, behavior: 'smooth'});
      }
    }
    if (prevB) prevB.addEventListener('click', function () { show(idx - 1, true); });
    if (nextB) nextB.addEventListener('click', function () { show(idx + 1, true); });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('.tocside a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href').slice(1);
      var t = document.getElementById(id);
      if (t && t.closest('.step')) {
        e.preventDefault();
        history.replaceState(null, '', '#' + id);
        show(steps.indexOf(t.closest('.step')), true);
      }
    });
    function sync() {
      var id = location.hash.slice(1);
      if (!id) return;
      var t = document.getElementById(id);
      if (t && t.closest('.step')) show(steps.indexOf(t.closest('.step')), true);
    }
    window.addEventListener('hashchange', sync);
    show(0, false);
    if (location.hash) sync();
  }
})();
