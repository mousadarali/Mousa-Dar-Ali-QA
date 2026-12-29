// the six case study pages share this file
(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)'), DRAWER = 'cubic-bezier(.32,.72,0,1)';
  function all(el, q){ return [].slice.call(el.querySelectorAll(q)); }

  // ---------- things that come in once, and stay ----------
  function once(els, margin){
    if (!('IntersectionObserver' in window)){ els.forEach(function(e){ e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function(l){ l.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin:'0px 0px ' + margin + ' 0px' });
    els.forEach(function(e){ io.observe(e); });
  }

  // headings are cut into words that rise out of a mask
  function split(el){
    var i = 0, nodes = [].slice.call(el.childNodes);
    el.textContent = '';
    nodes.forEach(function(n){
      if (n.nodeType === 3){
        n.textContent.split(/(\s+)/).forEach(function(t){
          if (!t) return;
          if (/^\s+$/.test(t)){ el.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
          var x = document.createElement('span'); x.textContent = t; x.style.setProperty('--wi', i++);
          w.appendChild(x); el.appendChild(w);
        });
      } else {
        var w2 = document.createElement('span'); w2.className = 'w';
        if (n.style) n.style.setProperty('--wi', i);
        var x2 = document.createElement('span'); x2.style.setProperty('--wi', i++); x2.appendChild(n); w2.appendChild(x2);
        el.appendChild(document.createTextNode(' ')); el.appendChild(w2);
      }
    });
  }
  var splits = all(document, '[data-split]');
  splits.forEach(function(el){ el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim()); split(el); });

  // short paragraphs light up word by word
  all(document, '[data-lit]').forEach(function(p){
    var t = p.textContent.trim(); p.setAttribute('aria-label', t); p.textContent = '';
    t.split(/\s+/).forEach(function(w, i){ var s = document.createElement('span'); s.className = 'lw'; s.setAttribute('aria-hidden', 'true'); s.style.setProperty('--wi', i); s.textContent = w; p.appendChild(s); p.appendChild(document.createTextNode(' ')); });
  });
  all(document, '.features li').forEach(function(li, i){ li.style.setProperty('--fi', i); });
  all(document, '.sc').forEach(function(s){ all(s, '.chip').forEach(function(c, i){ c.style.setProperty('--ci', i); }); });

  var hero = document.getElementById('hero');
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ hero.classList.add('loaded'); }); });
  setTimeout(function(){ all(hero, '[data-split]').forEach(function(e){ e.classList.add('in'); }); }, 120);
  setTimeout(function(){ hero.classList.add('set'); }, 1500);
  once(splits.filter(function(e){ return !e.closest('#hero'); }).concat(all(document, '.reveal, [data-lit], .features, .next')), '-12%');
  once(all(document, '.sc, .sc-count, .cases'), '-16%');

  // ---------- from one screen to the next, the same as from one app to the next on the main page ----------
  // the picture turns in every time it arrives: from the right edge on the way down, from the left on the way up
  all(document, '.sc-shot').forEach(function(shot){
    var face = shot.querySelector('.sc-face');
    if (!('IntersectionObserver' in window) || !face.animate) return;
    new IntersectionObserver(function(l){
      var r = l[l.length - 1].intersectionRatio;
      if (r === 0){ if (!reduce.matches) face.style.transform = 'rotateY(90deg)'; return; }
      if (r < .28 || !face.style.transform) return;
      face.style.transform = ''; if (reduce.matches) return;
      face.animate([{ transform:'rotateY(' + (shot.getBoundingClientRect().top > 0 ? -90 : 90) + 'deg) scale(.9)' }, { transform:'rotateY(0) scale(1)' }], { duration:820, easing:'cubic-bezier(.23,1,.32,1)' });
    }, { threshold:[0, .28] }).observe(shot);
    if (matchMedia('(hover:hover) and (pointer:fine)').matches){
      shot.addEventListener('pointermove', function(e){ if (reduce.matches) return; var r = shot.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        shot.style.transform = 'perspective(900px) rotateX(' + (-y * 8).toFixed(2) + 'deg) rotateY(' + (x * 8).toFixed(2) + 'deg)'; });
      shot.addEventListener('pointerleave', function(){ shot.style.transform = ''; });
    }
  });
  // the line between two screens fills while the page moves
  (function(){
    var lines = all(document, '.sc-line').map(function(l){ return { box:l, bar:l.firstElementChild, y:0, at:-1 }; }), H = 0, asked = false;
    if (reduce.matches) return;
    function sizes(){ H = innerHeight; lines.forEach(function(l){ l.y = l.box.getBoundingClientRect().top + scrollY; }); draw(); }
    function draw(){ asked = false; var Y = scrollY; lines.forEach(function(l){ var p = Math.max(0, Math.min(1, (H * .92 - (l.y - Y)) / (H * .54))); if (p !== l.at){ l.at = p; l.bar.style.transform = 'scaleX(' + p.toFixed(4) + ')'; } }); }
    addEventListener('scroll', function(){ if (!asked){ asked = true; requestAnimationFrame(draw); } }, { passive:true });
    addEventListener('resize', sizes); if (window.ResizeObserver) new ResizeObserver(sizes).observe(document.body); sizes();
  })();

  // the light under the pointer, in the numbered part
  all(document, '.care-row').forEach(function(row){
    row.addEventListener('pointermove', function(e){ var r = row.getBoundingClientRect(); row.style.setProperty('--mx', (e.clientX - r.left + 24) + 'px'); row.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  });

  // a number in the first part counts up once
  var cnt = document.querySelector('[data-count]');
  if (cnt && !reduce.matches){
    var to = +cnt.dataset.count, t0 = null; cnt.textContent = '0+';
    setTimeout(function(){ requestAnimationFrame(function run(t){ if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - k, 4); cnt.textContent = Math.round(to * e).toLocaleString('en-US') + '+'; if (k < 1) requestAnimationFrame(run); }); }, 650);
  }

  // ---------- the first phone: it swipes from one screen to the next, like the phones on the main page ----------
  (function(){
    var screen = hero.querySelector('.screen'), phone = hero.querySelector('.phone'), list = (screen && screen.dataset.more || '').split(' ').filter(Boolean);
    var imgs = [screen && screen.querySelector('img')], now = 0, busy = false, seen = true, touched = false, beat = 0;
    if (!list.length || !imgs[0].animate) return;
    function get(i){
      if (!imgs[i]){ var m = new Image(600, 1246); m.alt = ''; m.src = list[i - 1]; screen.appendChild(m); imgs[i] = m; }
      return imgs[i];
    }
    function next(){
      if (busy) return; busy = true;
      var a = imgs[now], k = (now + 1) % (list.length + 1), b = get(k);
      (b.decode ? b.decode() : Promise.resolve()).then(function(){
        var o = { duration:850, easing:DRAWER };
        a.style.zIndex = 0; b.style.zIndex = 1; b.classList.add('on');
        a.animate([{ transform:'none' }, { transform:'translateX(-32%)' }], o);
        b.animate([{ transform:'translateX(101%)' }, { transform:'none' }], o).onfinish = function(){ a.classList.remove('on'); now = k; busy = false; get((k + 1) % (list.length + 1)); };
      }, function(){ busy = false; });
    }
    function pace(){
      var go = seen && !document.hidden && !reduce.matches;
      hero.classList.toggle('live', go); clearInterval(beat);
      if (go && !touched) beat = setInterval(next, 2000);
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function(l){ seen = l[l.length - 1].isIntersecting; pace(); }, { threshold:.3 }).observe(phone);
    document.addEventListener('visibilitychange', pace); if (reduce.addEventListener) reduce.addEventListener('change', pace);
    if (matchMedia('(hover:hover) and (pointer:fine)').matches){
      phone.addEventListener('pointerenter', function(){ touched = true; pace(); if (!reduce.matches) next(); });
      phone.addEventListener('pointerleave', function(){ touched = false; pace(); });
    }
    pace();
  })();

  // ---------- the header: it closes into a capsule, and the dot of the name goes to stand under the link while you are among the screens ----------
  (function(){
    var nav = document.getElementById('nav'), logo = nav.querySelector('.logo'), home = logo.querySelector('.dot'), link = nav.querySelector('.nav-links a'), part = document.querySelector('.sc-grid');
    var dot = document.createElement('i'), core = document.createElement('b'), rest = { x:0, y:0 }, x = 0, out = false, closed = false, W = 0, top = 0, end = 0, asked = false;
    dot.className = 'nav-dot'; dot.setAttribute('aria-hidden', 'true'); dot.appendChild(core); nav.appendChild(dot);
    function left(el){ var v = 0; for (; el && el !== nav; el = el.offsetParent) v += el.offsetLeft; return v; }
    // the middle of the dot in the name, in its own font
    function measure(){
      var c = document.createElement('canvas').getContext('2d'), s = getComputedStyle(home), r = home.getBoundingClientRect(); c.font = s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily;
      var m = c.measureText('.'), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent;
      rest = { x:left(home) + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, y:r.top - nav.getBoundingClientRect().top + r.height * a / (a + d) - m.actualBoundingBoxAscent / 2 };
    }
    function place(jump){
      var a = out ? link : null, nx = a ? left(a) + a.offsetWidth / 2 : rest.x + (parseFloat(getComputedStyle(logo).getPropertyValue('--go')) || 0), ny = a ? nav.offsetHeight / 2 + 15 : rest.y;
      dot.style.translate = nx.toFixed(1) + 'px ' + ny.toFixed(1) + 'px'; nav.classList.toggle('away', !!a);
      if (!jump && !reduce.matches && Math.abs(nx - x) > 8 && core.animate) core.animate([{ transform:'none' }, { transform:'scale(' + Math.min(5.5, 1 + Math.abs(nx - x) / 45).toFixed(2) + ',.6)', offset:.2 }, { transform:'none' }], { duration:800, easing:'ease-out' });
      x = nx;
    }
    // where the screens begin and end: measured once, and again only when the page changes its size
    function sizes(){ var r = part.getBoundingClientRect(); top = r.top + scrollY; end = r.bottom + scrollY; }
    function look(){
      asked = false; var Y = scrollY, down = Y > (closed ? 12 : 56), y = Y + innerHeight * .42, now = y >= top && y < end;
      if (down !== closed){ closed = down; nav.classList.toggle('scrolled', down); if (!out && !now) place(true); }
      if (now !== out){ out = now; if (out) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current'); place(); }
    }
    function ask(){ if (!asked){ asked = true; requestAnimationFrame(look); } }
    function settle(){ W = innerWidth; nav.classList.add('quiet'); sizes(); measure(); look(); place(true); requestAnimationFrame(function(){ requestAnimationFrame(function(){ nav.classList.remove('quiet'); }); }); }
    addEventListener('scroll', ask, { passive:true });
    addEventListener('resize', function(){ if (innerWidth !== W) settle(); });
    if (window.ResizeObserver) new ResizeObserver(function(){ sizes(); ask(); }).observe(document.body);
    if (document.fonts) document.fonts.ready.then(settle); settle();
  })();

  // ---------- the names of the screens: the same list as on the main page ----------
  (function(){
    var rail = document.querySelector('.rail'), list = rail.querySelector('ol'), names = all(rail, 'a'), blocks = all(document, '.sc'), cur = -1, held = false, timer = 0, queued = false, small = matchMedia('(max-width:1000px), (max-height:560px)');
    function part(tag, cls, into){ var e = document.createElement(tag); e.className = cls; e.setAttribute('aria-hidden', 'true'); into.appendChild(e); return e; }
    var card = part('li', 'rail-card still', list), track = part('i', 'rail-track', card), ahead = part('b', '', track), light = part('i', 'rail-light', card); card.setAttribute('role', 'presentation');
    var segs = names.slice(0, -1).map(function(a){ return part('b', '', part('i', 'rail-seg', a.parentNode)); });
    // every place is measured once, and again only when something changes its size
    var box = [], spot = [], wide = 0, tall = 0, Y = 0, H = 0, W = 0;
    function sizes(){
      Y = scrollY; H = innerHeight; W = innerWidth; card.style.width = '';
      box = blocks.map(function(b){ var r = b.getBoundingClientRect(); return { t:r.top + Y, b:r.bottom + Y }; });
      spot = names.map(function(a){ var l = a.parentNode; return { x:l.offsetLeft, y:l.offsetTop, w:l.offsetWidth, h:l.offsetHeight }; });
      wide = Math.max(list.scrollWidth, list.clientWidth); tall = list.clientHeight;
    }
    function put(e, v){ if (e.at !== v){ e.at = v; e.style.transform = v; } }
    function mark(k, again){
      var m = spot[k], s = card.style, fresh = k !== cur;
      if (!fresh && !again) return;
      if (fresh){
        card.classList.toggle('up', k < cur); cur = k;
        names.forEach(function(b, i){ if (i === k) b.setAttribute('aria-current', 'location'); else b.removeAttribute('aria-current'); b.classList.toggle('past', i < k); });
      }
      s.width = wide + 'px'; s.setProperty('--t', m.y + 'px'); s.setProperty('--b', (tall - m.y - m.h) + 'px'); s.setProperty('--l', m.x + 'px'); s.setProperty('--r', (wide - m.x - m.w) + 'px');
      if (small.matches){
        if (again){ var from = spot[0].x, last = spot[spot.length - 1]; track.style.left = from + 'px'; track.style.width = (last.x + last.w - from) + 'px'; }
        if (wide > list.clientWidth) list.scrollTo({ left:m.x + m.w / 2 - list.clientWidth / 2, behavior:reduce.matches ? 'instant' : 'smooth' });
      }
    }
    function near(){
      var y = Y + H / 2, best = 0, dist = 1e9;
      box.forEach(function(r, k){ var d = y < r.t ? r.t - y : y > r.b ? y - r.b : 0; if (d < dist){ dist = d; best = k; } });
      return best;
    }
    // the light walks from one name to the next, and arrives when the next screen reaches the middle of the page
    function walk(k){
      var m = spot[k], n = spot[k + 1], p = 0;
      if (n) p = Math.max(0, Math.min(1, (Y + H / 2 - (box[k].t + box[k].b) / 2) / Math.max(1, (box[k + 1].t - (box[k].t + box[k].b) / 2))));
      if (small.matches){
        var x = m.x + m.w / 2 + (n ? (n.x + n.w / 2 - m.x - m.w / 2) * p : 0), from = spot[0].x, last = spot[spot.length - 1];
        put(light, 'translateX(' + x.toFixed(1) + 'px)'); put(ahead, 'scaleX(' + (1 - (x - from) / (last.x + last.w - from)).toFixed(4) + ')'); return;
      }
      var step = n ? n.y - m.y : 0, edge = step ? 9 / step : 0;
      put(light, 'translateY(' + (m.y + step * p).toFixed(1) + 'px)');
      segs.forEach(function(b, i){ put(b, 'scaleY(' + (i < k ? 1 : i > k ? 0 : Math.max(0, Math.min(1, (p - edge) / (1 - 2 * edge))).toFixed(3)) + ')'); });
    }
    function look(again){ var k = near(); if (!held) mark(k, again); else if (again) mark(cur, true); walk(k); }
    function free(){ held = false; look(); }
    function ask(){ if (!queued){ queued = true; requestAnimationFrame(function(){ queued = false; look(); }); } }
    function fit(){ card.classList.add('still'); sizes(); look(true); requestAnimationFrame(function(){ requestAnimationFrame(function(){ card.classList.remove('still'); }); }); }
    addEventListener('scroll', function(){ Y = scrollY; if (held){ clearTimeout(timer); timer = setTimeout(free, 160); } ask(); }, { passive:true });
    addEventListener('resize', function(){ if (innerWidth !== W) fit(); else { H = innerHeight; ask(); } }); document.addEventListener('visibilitychange', ask); fit();
    if (document.fonts) document.fonts.ready.then(fit);
    if (window.ResizeObserver) new ResizeObserver(function(){ sizes(); look(true); }).observe(document.body);
    if (!('IntersectionObserver' in window)) rail.classList.add('in');
    else new IntersectionObserver(function(l, io){ if (l[l.length - 1].isIntersecting){ rail.classList.add('in'); io.disconnect(); } }, { threshold:.2 }).observe(rail);
    names.forEach(function(a, k){ a.addEventListener('click', function(){ held = true; clearTimeout(timer); timer = setTimeout(free, 700); mark(k); }); });
  })();

  // ---------- how far down the page ----------
  var prog = document.getElementById('prog'), queued = false;
  function far(){ queued = false; var max = document.documentElement.scrollHeight - innerHeight; prog.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')'; }
  addEventListener('scroll', function(){ if (!queued){ queued = true; requestAnimationFrame(far); } }, { passive:true });
  addEventListener('resize', far); far();
})();
