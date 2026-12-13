(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.body;
  var going = false, faded = false, hold = false;
  var bTop = document.querySelector('.bar.top'), bBot = document.querySelector('.bar.bot');
  function bars(h, secs){
    [bTop, bBot].forEach(function(b){ if (!b) return; b.style.transition = secs ? 'height ' + secs + 's cubic-bezier(.7,0,.3,1)' : 'none'; b.style.height = h; });
  }
  var clamp = function(v,a,b){ return Math.min(b, Math.max(a, v)); };
  var ease = function(t){ return t<.5 ? 2*t*t : 1 - Math.pow(-2*t+2,2)/2; };

  /* the content fades; the gold glitter behind it never stops */
  function fadeEls(){ return [document.querySelector('main'), document.querySelector('footer')].filter(Boolean); }
  function setFade(o, secs){
    fadeEls().forEach(function(el){ el.style.transition = secs ? 'opacity ' + secs + 's ease' : 'none'; el.style.opacity = o; });
  }
  function leave(url){
    try { sessionStorage.setItem('cut','1'); } catch(e) {}
    if (window.__saveGlitter) window.__saveGlitter();
    location.href = url;
  }

  var arrived = false, back = false;
  try { arrived = sessionStorage.getItem('cut') === '1'; sessionStorage.removeItem('cut'); } catch(e) {}
  try { back = sessionStorage.getItem('back') === '1'; sessionStorage.removeItem('back'); } catch(e) {}
  if (back) {
    var nx = document.querySelector('.next');
    var y = nx ? nx.offsetTop - innerHeight : document.documentElement.scrollHeight;
    document.documentElement.style.scrollBehavior = 'auto';
    scrollTo(0, Math.max(0, y));
    setTimeout(function(){ document.documentElement.style.scrollBehavior = ''; }, 50);
  }
  if (arrived && !reduce) {
    setFade(0, 0); bars('50vh', 0); hold = true;
    requestAnimationFrame(function(){ requestAnimationFrame(function(){
      bars(document.querySelector('.stage') && scrollY < 10 ? '11vh' : '0vh', .8);
      setTimeout(function(){ setFade(1, .9); }, 250);
      setTimeout(function(){ hold = false; frame(); }, 850);
    }); });
  }

  /* opening title sequence, home page only, once per visit */
  var opener = document.getElementById('opener');
  if (opener) {
    var seen = false;
    try { seen = sessionStorage.getItem('introSeen') === '1'; } catch(e) {}
    var endIntro = function(){ opener.classList.add('done'); try { sessionStorage.setItem('introSeen','1'); } catch(e) {} };
    if (reduce || seen || arrived) opener.classList.add('done');
    else {
      var lines = opener.querySelectorAll('p'), i = 0;
      (function nextLine(){
        if (opener.classList.contains('done')) return;
        if (i < lines.length) { lines[i].classList.add('on'); i++; setTimeout(nextLine, 1450); }
        else endIntro();
      })();
      document.getElementById('skip').addEventListener('click', endIntro);
      addEventListener('keydown', function(e){ if (e.key === 'Escape') endIntro(); });
    }
  }

  var stage = document.querySelector('.stage');
  var sInner = stage && stage.querySelector('.inner');
  var next = document.querySelector('.next');
  var href = next && next.getAttribute('data-href');

  function go(already){
    if (going || !href) return;
    going = true;
    hold = true;
    if (already || reduce) { setFade(0, 0); bars('50vh', 0); setTimeout(function(){ leave(href); }, 80); }
    else { setFade(0, .45); bars('50vh', .6); setTimeout(function(){ leave(href); }, 640); }
  }
  if (next) next.querySelector('.go').addEventListener('click', function(e){ e.preventDefault(); go(); });

  function frame(){
    if (reduce) return;
    var vh = innerHeight, bar = 0;
    if (stage) {
      var r = stage.getBoundingClientRect();
      var p = clamp(-r.top / (r.height - vh), 0, 1);
      var sc = 1, op = 1, bl = 0;
      if (p > .45) { var b = ease((p-.45)/.55); sc = 1 + b*1.6; op = 1 - b; bl = b*10; }
      sInner.style.transform = 'scale(' + sc.toFixed(3) + ')';
      sInner.style.opacity = op.toFixed(3);
      sInner.style.filter = 'blur(' + bl.toFixed(1) + 'px)';
      if (r.bottom > 0) bar = (p > .45 ? 1 - ease((p-.45)/.55) : 1) * 11;
    }
    if (next && !going) {
      var n = next.getBoundingClientRect();
      var e = clamp((vh - n.top) / (n.height || vh), 0, 1);
      if (e > 0) { setFade((1 - ease(Math.min(1, e / .7))).toFixed(3), 0); faded = true; bar = Math.max(bar, ease(clamp((e - .3) / .67, 0, 1)) * 50); }
      else if (faded) { setFade(1, 0); faded = false; }
      if (e > .97) { if (!hold) bars('50vh', 0); go(true); return; }
    }
    if (!hold) bars(bar.toFixed(2) + 'vh', 0);
  }
  var ticking = false;
  function onScroll(){ if (!ticking) { ticking = true; requestAnimationFrame(function(){ ticking = false; frame(); }); } }
  addEventListener('scroll', onScroll, {passive:true});
  addEventListener('resize', onScroll);
  addEventListener('pageshow', function(e){ if (e.persisted) { going = false; hold = false; setFade(1, 0); } frame(); });
  frame();

  /* gold glitter drifting in the background */
  (function(){
    var c = document.createElement('canvas'); c.id = 'glitter'; c.setAttribute('aria-hidden','true');
    document.body.insertBefore(c, document.body.firstChild);
    var x = c.getContext('2d'), W, H, D = Math.min(2, devicePixelRatio || 1), P = [];
    function size(){ W = innerWidth; H = innerHeight; c.width = W*D; c.height = H*D; x.setTransform(D,0,0,D,0,0); }
    size(); addEventListener('resize', size);
    var N = Math.round(Math.min(260, W*H/4500));
    try {
      var sv = JSON.parse(sessionStorage.getItem('glitter') || 'null');
      if (sv && sv.P && sv.P.length) {
        var fx = W / sv.W, fy = H / sv.H;
        P = sv.P.map(function(q){ return {x:q[0]*fx, y:q[1]*fy, r:q[2], s:q[3], d:q[4], t:q[5], w:q[6], b:!!q[7]}; });
      }
    } catch(e) {}
    while (P.length < N) P.push({x:Math.random()*W, y:Math.random()*H, r:Math.random()*1.4+.3, s:Math.random()*.25+.05, d:(Math.random()-.5)*.15, t:Math.random()*6.28, w:Math.random()*.03+.01, b:Math.random() < .14});
    if (P.length > N) P.length = N;
    window.__saveGlitter = function(){
      try { sessionStorage.setItem('glitter', JSON.stringify({W:W, H:H, P:P.map(function(p){ return [Math.round(p.x), Math.round(p.y), +p.r.toFixed(2), +p.s.toFixed(3), +p.d.toFixed(3), +p.t.toFixed(2), +p.w.toFixed(3), p.b ? 1 : 0]; })})); } catch(e) {}
    };
    addEventListener('pagehide', window.__saveGlitter);
    function draw(){
      x.clearRect(0,0,W,H);
      for (var i = 0; i < P.length; i++) {
        var p = P[i]; p.t += p.w; p.y -= p.s; p.x += p.d;
        if (p.y < -5) { p.y = H + 5; p.x = Math.random()*W; }
        if (p.x < -5) p.x = W + 5; if (p.x > W + 5) p.x = -5;
        var a = (Math.sin(p.t)*.5 + .5) * (p.b ? .9 : .45);
        x.globalAlpha = a; x.fillStyle = p.b ? '#F4DFA3' : '#C9A24B';
        x.beginPath(); x.arc(p.x, p.y, p.b ? p.r + .6 : p.r, 0, 6.283); x.fill();
        if (p.b && a > .6) { x.globalAlpha = a*.35; x.fillRect(p.x-4, p.y-.4, 8, .8); x.fillRect(p.x-.4, p.y-4, .8, 8); }
      }
      x.globalAlpha = 1;
    }
    if (reduce) { draw(); return; }
    (function loop(){ if (!document.hidden) draw(); requestAnimationFrame(loop); })();
  })();

  /* open outside links in a new tab, and remember the reading position before leaving for a detail page */
  var MAIN = ['index.html','about.html','journey.html','projects.html','vision.html','contact.html',''];
  var here = location.pathname.split('/').pop();
  document.querySelectorAll('a[href]').forEach(function(a){
    var h = a.getAttribute('href');
    if (/^https?:/.test(h)) { a.target = '_blank'; a.rel = 'noopener'; return; }
    var file = h.split('#')[0];
    if (file && MAIN.indexOf(file) > -1 && file !== here && !a.closest('.next') && !reduce) a.addEventListener('click', function(ev){
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
      ev.preventDefault(); going = true; hold = true; setFade(0, .45); bars('50vh', .6);
      setTimeout(function(){ leave(h); }, 640);
    });
    if (MAIN.indexOf(here) > -1 && file && MAIN.indexOf(file) < 0 && a.target !== '_blank') a.addEventListener('click', function(){
      try { sessionStorage.setItem('returnTo', JSON.stringify({page: here || 'index.html', y: scrollY})); } catch(e) {}
    });
  });
  /* back on a main page: restore where the reader was */
  try {
    var rp = JSON.parse(sessionStorage.getItem('restore') || 'null');
    if (rp && rp.page === (here || 'index.html')) {
      sessionStorage.removeItem('restore');
      document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, rp.y);
      setTimeout(function(){ document.documentElement.style.scrollBehavior = ''; frame(); }, 50);
    }
  } catch(e) {}

  /* floating cards that tilt towards the pointer and catch the light */
  if (!reduce && matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.tilt').forEach(function(c){
      c.addEventListener('pointermove', function(e){
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.classList.add('on');
        c.style.setProperty('--ry', ((x - .5) * 14).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((.5 - y) * 12).toFixed(2) + 'deg');
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
      c.addEventListener('pointerleave', function(){
        c.classList.remove('on'); c.style.setProperty('--rx','0deg'); c.style.setProperty('--ry','0deg');
      });
    });
  } else if (!reduce) {
    /* touch screens: cards lean and catch the light as they scroll through the screen, and follow a finger that rests on them */
    var tcards = [].slice.call(document.querySelectorAll('.tilt')), tq = false;
    function tiltScroll(){
      tq = false;
      tcards.forEach(function(c){
        if (c.dataset.touch) return;
        var r = c.getBoundingClientRect(), mid = (r.top + r.height / 2) / innerHeight;
        if (r.bottom < 0 || r.top > innerHeight) { c.classList.remove('on'); return; }
        var d = clamp((mid - .5) * 2, -1, 1);
        c.classList.toggle('on', Math.abs(d) < .85);
        c.style.setProperty('--rx', (d * 8).toFixed(2) + 'deg');
        c.style.setProperty('--ry', (d * -3).toFixed(2) + 'deg');
        c.style.setProperty('--mx', (50 - d * 30).toFixed(1) + '%');
        c.style.setProperty('--my', (50 + d * 40).toFixed(1) + '%');
      });
    }
    addEventListener('scroll', function(){ if (!tq) { tq = true; requestAnimationFrame(tiltScroll); } }, {passive:true});
    tcards.forEach(function(c){
      c.addEventListener('touchstart', function(e){
        c.dataset.touch = '1'; var r = c.getBoundingClientRect(), t = e.touches[0], x = (t.clientX - r.left) / r.width, y = (t.clientY - r.top) / r.height;
        c.classList.add('on');
        c.style.setProperty('--ry', ((x - .5) * 12).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 10).toFixed(2) + 'deg');
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      }, {passive:true});
      c.addEventListener('touchend', function(){ delete c.dataset.touch; tiltScroll(); }, {passive:true});
    });
    tiltScroll();
  }

  /* scrolling up past the top goes back to the previous page */
  var prev = body.getAttribute('data-prev'), pull = 0, pullT, tY = null;
  function goBack(){
    if (going || !prev) return;
    going = true;
    try { sessionStorage.setItem('back','1'); } catch(e) {}
    hold = true; setFade(0, reduce ? 0 : .45); if (!reduce) bars('50vh', .6);
    setTimeout(function(){ leave(prev); }, reduce ? 0 : 640);
  }
  if (prev) {
    addEventListener('wheel', function(e){
      if (scrollY > 2 || e.deltaY >= 0) { pull = 0; return; }
      pull += -e.deltaY; clearTimeout(pullT); pullT = setTimeout(function(){ pull = 0; }, 500);
      if (pull > 260) goBack();
    }, {passive:true});
    addEventListener('touchstart', function(e){ tY = scrollY <= 2 ? e.touches[0].clientY : null; }, {passive:true});
    addEventListener('touchmove', function(e){ if (tY !== null && e.touches[0].clientY - tY > 120) goBack(); }, {passive:true});
    addEventListener('keydown', function(e){ if ((e.key === 'PageUp' || e.key === 'ArrowUp') && scrollY <= 2) { pull += 130; if (pull > 260) goBack(); } });
  }

  /* small screens: a menu button opens the full page list */
  var mb = document.querySelector('.menubtn'), nav = document.querySelector('.nav');
  if (mb && nav) {
    mb.addEventListener('click', function(){
      var open = nav.classList.toggle('open');
      mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('.links a').forEach(function(a){ a.addEventListener('click', function(){ nav.classList.remove('open'); mb.setAttribute('aria-expanded','false'); }); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); mb.setAttribute('aria-expanded','false'); mb.focus(); } });
  }
})();
