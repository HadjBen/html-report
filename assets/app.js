
(function () {
  var data = window.__REQ__ || {};
  var tip = document.getElementById('reqtip');
  if (!tip) { tip = document.createElement('div'); tip.id = 'reqtip'; document.body.appendChild(tip); }
  function esc(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
  function items(key) {
    if (data[key]) return [[key, data[key]]];
    var out = [];
    Object.keys(data).forEach(function (k) { if (k.indexOf(key + '-') === 0) out.push([k, data[k]]); });
    return out;
  }
  function show(el) {
    var key = el.getAttribute('data-req');
    var list = items(key);
    if (!list.length) return;
    var html = '<h6>' + (list.length > 1 ? list.length + ' requirements in ' + esc(key) : esc(list[0][0])) + '</h6>';
    list.forEach(function (p) { html += '<div class="item"><b>' + esc(p[0]) + '</b>' + esc(p[1]) + '</div>'; });
    tip.innerHTML = html;
    tip.style.display = 'block';
    var r = el.getBoundingClientRect();
    var left = Math.min(r.left + window.scrollX, window.scrollX + document.documentElement.clientWidth - 460);
    tip.style.left = Math.max(8, left) + 'px';
    tip.style.top = (r.bottom + window.scrollY + 8) + 'px';
  }
  function hide() { tip.style.display = 'none'; }
  document.addEventListener('mouseover', function (e) { var t = e.target.closest && e.target.closest('.req'); if (t) show(t); });
  document.addEventListener('mouseout', function (e) { var t = e.target.closest && e.target.closest('.req'); if (t) hide(); });
  document.addEventListener('focusin', function (e) { var t = e.target.closest && e.target.closest('.req'); if (t) show(t); });
  document.addEventListener('focusout', hide);
  window.addEventListener('scroll', hide, {passive:true});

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
