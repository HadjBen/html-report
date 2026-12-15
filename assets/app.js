
(function () {
  var reqData = window.__REQ__ || {};
  var taskData = window.__TASK__ || {};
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
    var t = e.target.closest && e.target.closest('.req,.task');
    if (t) { clearTimeout(hideTimer); current = t; show(t); }
  });
  document.addEventListener('mouseout', function (e) {
    var t = e.target.closest && e.target.closest('.req,.task');
    if (!t) return;
    if (e.relatedTarget && (tip.contains(e.relatedTarget) || t.contains(e.relatedTarget))) return;
    schedule();
  });
  tip.addEventListener('mouseenter', function () { clearTimeout(hideTimer); });
  tip.addEventListener('mouseleave', schedule);
  document.addEventListener('focusin', function (e) {
    var t = e.target.closest && e.target.closest('.req,.task'); if (t) { current = t; show(t); }
  });
  document.addEventListener('focusout', schedule);
  window.addEventListener('scroll', function () { if (!tip.matches(':hover')) schedule(); }, {passive:true});

  // collapsible groups
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.tocbtn');
    if (!b) return;
    var g = b.closest('.tocgroup');
    var collapsed = g.classList.toggle('collapsed');
    b.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    b.innerHTML = collapsed ? '&#9656;' : '&#9662;';
  });

  // underline the section the reader is in
  var links = Array.prototype.slice.call(document.querySelectorAll('.tocside a'));
  var heads = links.map(function (a) { return document.getElementById(a.getAttribute('data-sec')); });
  function spy() {
    var y = window.scrollY + 140, cur = 0;
    heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top + window.scrollY <= y) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle('active', i === cur); });
  }
  window.addEventListener('scroll', spy, {passive:true});
  spy();
})();
