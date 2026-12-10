/* Biogreen Environmental Foundation
   preloader · typewriter · floating nav · scroll effects · focus-area tabs */
(function () {
  "use strict";
  var doc = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mq = function (q) { return !!(window.matchMedia && window.matchMedia(q).matches); };
  var reduce = mq("(prefers-reduced-motion: reduce)");
  var finePointer = mq("(hover: hover) and (pointer: fine)");

  /* ---------- typewriter helpers ---------- */
  function split(el) {                       // turn text into word > char spans (layout stays fixed while typing)
    if (el._chars) return el._chars;
    var text = el.textContent.replace(/\s+/g, " ").trim(), chars = [];
    el.textContent = "";
    text.split(" ").forEach(function (word, wi, all) {
      var w = document.createElement("span"); w.className = "w"; w.setAttribute("aria-hidden", "true");
      word.split("").forEach(function (ch) {
        var c = document.createElement("span"); c.className = "c"; c.textContent = ch; w.appendChild(c); chars.push(c);
      });
      el.appendChild(w);
      if (wi < all.length - 1) el.appendChild(document.createTextNode(" "));
    });
    el._chars = chars; return chars;
  }
  function type(chars, speed, done) {
    var i = 0, last = null, stopped = false, timer = null;
    (function step() {
      if (stopped) return;
      if (last) last.classList.remove("cur");
      if (i >= chars.length) { if (done) done(); return; }
      last = chars[i++]; last.classList.add("on", "cur");
      timer = setTimeout(step, speed + Math.random() * speed * 0.7);
    })();
    return { stop: function () { stopped = true; clearTimeout(timer); } };
  }
  function endCaret(chars, ms) { setTimeout(function () { chars.forEach(function (c) { c.classList.remove("cur"); }); }, ms); }
  function showAll(chars) { chars.forEach(function (c) { c.classList.add("on"); }); }

  /* prepare typed text before anything can flash on screen */
  var preWord = $("#preWord"), preChars = [];
  if (preWord) { preWord.parentNode.setAttribute("aria-label", preWord.textContent); preChars = split(preWord); }
  var h1 = $("#hero-title"), heroChars = [];
  if (h1) {
    h1.setAttribute("aria-label", h1.textContent.replace(/\s+/g, " ").trim());
    $$(".ln", h1).forEach(function (l) { heroChars = heroChars.concat(split(l)); });
  }
  var typedHeads = $$("[data-type]").map(function (el) {
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    return { el: el, chars: split(el), fast: el.getAttribute("data-type") === "fast" };
  });
  var scrub = $$("[data-scrub]").map(function (el) {
    var text = el.textContent.replace(/\s+/g, " ").trim(); el.setAttribute("aria-label", text); el.textContent = "";
    var words = text.split(" ").map(function (w, i, all) {
      var s = document.createElement("span"); s.className = "sw"; s.setAttribute("aria-hidden", "true"); s.textContent = w;
      el.appendChild(s); if (i < all.length - 1) el.appendChild(document.createTextNode(" ")); return s;
    });
    return { el: el, words: words };
  });

  if (reduce) { showAll(heroChars); typedHeads.forEach(function (t) { showAll(t.chars); }); scrub.forEach(function (s) { s.words.forEach(function (w) { w.classList.add("on"); }); }); }

  /* ---------- preloader ---------- */
  var seen = false; try { seen = sessionStorage.getItem("bgf-seen") === "1"; } catch (e) {}
  var MIN = seen ? 1500 : 3200;                         // shortest time the preloader stays up (ms); shorter on later pages
  try { sessionStorage.setItem("bgf-seen", "1"); } catch (e) {}
  var pre = $("#preloader"), bar = $("#preBar"), count = $("#preCount");
  var started = Date.now(), loaded = document.readyState === "complete", finished = false;

  if (pre && !reduce) type(preChars, 60, function () { endCaret(preChars, 900); });
  else showAll(preChars);

  function finish() {
    if (finished) return; finished = true;
    if (bar) bar.style.width = "100%"; if (count) count.textContent = "100";
    setTimeout(function () {
      if (pre) pre.classList.add("is-done");
      doc.classList.remove("is-loading"); doc.classList.add("is-ready");
      setTimeout(onReady, 700);
      setTimeout(function () { if (pre) pre.classList.add("is-gone"); }, 1300);
    }, 450);
  }
  function tick() {
    var t = Date.now() - started, p = Math.min(t / MIN, 1) * (loaded ? 1 : 0.92);
    p = 1 - Math.pow(1 - p, 2);                           // ease out
    if (bar) bar.style.width = (p * 100).toFixed(1) + "%";
    if (count) count.textContent = Math.round(p * 100);
    if (finished) return;
    if (loaded && t >= MIN) finish(); else requestAnimationFrame(tick);
  }
  if (!pre) { doc.classList.remove("is-loading"); doc.classList.add("is-ready"); onReady(); }
  else {
    window.addEventListener("load", function () { loaded = true; });
    setTimeout(function () { loaded = true; }, 6000);   // never trap the visitor
    reduce ? finish() : requestAnimationFrame(tick);
  }

  /* ---------- after the preloader opens ---------- */
  function onReady() {
    initReveal();
    initTypedHeads();
    if (!heroChars.length) return;
    if (reduce) { startRotator(true); return; }
    type(heroChars, 42, function () { endCaret(heroChars, 1600); startRotator(false); });
  }

  /* rotating phrase under the headline */
  function startRotator(staticOnly) {
    var el = $("#typed"); if (!el) return;
    var words = ["climate action", "clean energy", "waste and recycling", "clean water", "restored ecosystems", "community livelihoods"];
    if (staticOnly) { el.textContent = words[0]; return; }
    var wi = 0, ci = 0, dir = 1;
    el.textContent = "";
    (function cycle() {
      var w = words[wi];
      if (dir > 0) {
        el.textContent = w.slice(0, ++ci);
        if (ci === w.length) { dir = -1; return setTimeout(cycle, 1900); }
        return setTimeout(cycle, 62 + Math.random() * 40);
      }
      el.textContent = w.slice(0, --ci);
      if (ci === 0) { dir = 1; wi = (wi + 1) % words.length; return setTimeout(cycle, 380); }
      setTimeout(cycle, 28);
    })();
  }

  /* headings (and the founder bio, "fast") type when they come into view */
  function initTypedHeads() {
    if (reduce || !("IntersectionObserver" in window)) { typedHeads.forEach(function (t) { showAll(t.chars); }); return; }
    function watch(group, threshold, speed) {
      if (!group.length) return;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return; io.unobserve(en.target);
          var t = group.filter(function (x) { return x.el === en.target; })[0];
          if (t) type(t.chars, speed, function () { endCaret(t.chars, 1200); });
        });
      }, { threshold: threshold });
      group.forEach(function (t) { io.observe(t.el); });
    }
    watch(typedHeads.filter(function (t) { return !t.fast; }), 0.6, 26);
    watch(typedHeads.filter(function (t) { return t.fast; }), 0.2, 9);
  }

  /* scroll reveals */
  function initReveal() {
    var items = $$("[data-reveal]");
    if (reduce || !("IntersectionObserver" in window)) { items.forEach(function (e) { e.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        (en.target._reveal || [en.target]).forEach(function (e) { e.classList.add("is-in"); });
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (e) {
      // a fully clipped element reports no visible area, so watch its parent instead
      var t = e.getAttribute("data-reveal") === "clip" ? e.parentElement : e;
      (t._reveal = t._reveal || []).push(e);
      io.observe(t);
    });
  }

  /* ---------- floating nav ---------- */
  var header = $("#header"), nav = $("#nav"), ind = $("#navInd"), btn = $("#menuBtn");
  var links = nav ? $$("a:not(.btn)", nav) : [];
  var current = links.filter(function (a) { return a.getAttribute("aria-current") === "page"; })[0] || null;
  function moveInd(a) {
    if (!ind || !a || btn && getComputedStyle(btn).display !== "none") return;
    var nr = nav.getBoundingClientRect(), r = a.getBoundingClientRect();
    ind.style.width = r.width + "px"; ind.style.height = r.height + "px";
    ind.style.transform = "translate(" + (r.left - nr.left) + "px," + (r.top - nr.top) + "px)";
    ind.style.opacity = a === current ? 0.55 : 1;
  }
  function restInd() { if (current) moveInd(current); else if (ind) ind.style.opacity = 0; }
  links.forEach(function (a) {
    a.addEventListener("pointerenter", function () { moveInd(a); });
    a.addEventListener("focus", function () { moveInd(a); });
  });
  if (nav) { nav.addEventListener("pointerleave", restInd); nav.addEventListener("focusout", restInd); }
  window.addEventListener("resize", restInd);
  window.addEventListener("load", restInd);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(restInd);
  restInd();

  if (btn) {
    btn.addEventListener("click", function () {
      var open = header.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open);
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      doc.style.overflow = open ? "hidden" : "";
    });
    $$("#nav a").forEach(function (a) { a.addEventListener("click", function () { if (header.classList.contains("is-open")) btn.click(); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && header.classList.contains("is-open")) { btn.click(); btn.focus(); } });
  }
  header.addEventListener("focusin", function () { header.classList.remove("is-hidden"); });

  /* ---------- scroll-driven effects (one rAF loop) ---------- */
  var progress = $("#progress"), heroImg = $(".hero__media img"), spins = $$(".hero__seal .seal__spin");
  var lastY = window.scrollY, ticking = false;
  function frame() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight, max = Math.max(1, doc.scrollHeight - vh);
    header.classList.toggle("is-solid", y > 40);
    if (!header.classList.contains("is-open")) {
      if (y > lastY + 6 && y > 320) header.classList.add("is-hidden");
      else if (y < lastY - 6 || y < 120) header.classList.remove("is-hidden");
    }
    lastY = y;
    if (progress) progress.style.transform = "scaleX(" + Math.min(1, y / max).toFixed(4) + ")";
    if (!reduce) {
      var heroImgEl = document.querySelector(".hero__media img");
      if (heroImgEl && y < vh * 1.3) heroImgEl.style.translate = "0 " + (y * 0.2).toFixed(1) + "px";
      $$("[data-par]").forEach(function (im) {
        var r = im.parentElement.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh) im.style.translate = "0 " + (((r.top + r.height / 2 - vh / 2) / vh) * -70).toFixed(1) + "px";
      });
      spins.forEach(function (g) { g.setAttribute("transform", "rotate(" + (y * 0.22).toFixed(1) + " 100 100)"); });
    }
    scrub.forEach(function (s) {
      var r = s.el.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (vh * 0.5 + r.height * 0.4)));
      var n = Math.round(p * s.words.length * 1.05);
      s.words.forEach(function (w, i) { w.classList.toggle("on", i < n); });
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  frame();

  /* ---------- magnetic buttons ---------- */
  if (finePointer && !reduce) {
    $$(".btn").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.16).toFixed(1) + "px " + ((e.clientY - r.top - r.height / 2) * 0.22).toFixed(1) + "px";
      });
      b.addEventListener("pointerleave", function () { b.style.translate = ""; });
    });
  }

  /* ---------- focus areas ---------- */
  var IMG = [
    "https://images.unsplash.com/photo-1777239402643-4b55cb061c0f?fm=jpg&q=70&w=1400&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1759681770972-560b9949da0b?fm=jpg&q=70&w=1400&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1708526232513-111d31cf6181?fm=jpg&q=70&w=1400&auto=format&fit=crop",
    "https://plus.unsplash.com/premium_photo-1737073974832-66fd6f8d0f49?fm=jpg&q=70&w=1400&auto=format&fit=crop"
  ];
  var AREAS = [
    ["Environmental education and public awareness", "Seminars, workshops, conferences, publications and campaigns on environmental protection, climate change, sustainable development, renewable energy, waste management, pollution control and biodiversity."],
    ["Waste management and circular economy", "Waste reduction, recycling, upcycling, sanitation improvement, environmental cleanliness and circular-economy initiatives."],
    ["Climate action and resilience", "Climate mitigation and adaptation, community resilience, and responses to pollution, climate impacts, industrial activities and natural disasters."],
    ["Renewable and clean energy", "Promotion and adoption of renewable energy solutions and environmentally friendly technologies for sustainable community development."],
    ["Biodiversity and ecosystem restoration", "Conservation of natural resources, forests, wetlands, wildlife and biodiversity, including afforestation, reforestation and restoration activities."],
    ["Research, policy and advocacy", "Research, studies, surveys and assessments, alongside advocacy for sound environmental governance, responsible resource management and environmental justice."],
    ["Community development and livelihoods", "Programmes that support poverty reduction, public health, social well-being and sustainable livelihoods."],
    ["Water, sanitation and hygiene", "Water-resource conservation, sanitation, hygiene and access to clean water, particularly for underserved and vulnerable communities."],
    ["Capacity building and training", "Training, technical assistance, mentorship and knowledge-sharing for individuals, communities, institutions and organisations."],
    ["Grants, scholarships and support", "Lawful grants, scholarships, awards, sponsorships and other assistance for eligible people and organisations working in environmental conservation and sustainable development."]
  ];
  var ICONS = [
    '<svg viewBox="0 0 64 64"><path d="M8 14c8-3 16-3 24 2 8-5 16-5 24-2v34c-8-3-16-3-24 2-8-5-16-5-24-2z"/><path d="M32 16v34"/></svg>',
    '<svg viewBox="0 0 64 64"><path d="M50 24a20 20 0 0 0-34-6"/><path d="M14 8v11h11"/><path d="M14 40a20 20 0 0 0 34 6"/><path d="M50 56V45H39"/></svg>',
    '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22"/><path d="M10 32h44M32 10c-10 12-10 32 0 44M32 10c10 12 10 32 0 44"/></svg>',
    '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="9"/><path d="M32 6v8M32 50v8M6 32h8M50 32h8M13.6 13.6l5.7 5.7M44.7 44.7l5.7 5.7M13.6 50.4l5.7-5.7M44.7 19.3l5.7-5.7"/></svg>',
    '<svg viewBox="0 0 64 64"><circle cx="32" cy="24" r="16"/><path d="M32 40v18M32 50l8-8M32 46l-7-7"/></svg>',
    '<svg viewBox="0 0 64 64"><circle cx="28" cy="28" r="16"/><path d="M40 40l16 16M20 32v-6M28 32v-12M36 32v-8"/></svg>',
    '<svg viewBox="0 0 64 64"><circle cx="32" cy="20" r="7"/><path d="M18 50c0-9 6-14 14-14s14 5 14 14"/><circle cx="13" cy="26" r="5"/><path d="M4 46c0-7 4-10 9-10"/><circle cx="51" cy="26" r="5"/><path d="M60 46c0-7-4-10-9-10"/></svg>',
    '<svg viewBox="0 0 64 64"><path d="M32 6C22 20 14 29 14 40a18 18 0 0 0 36 0c0-11-8-20-18-34z"/><path d="M24 42a8 8 0 0 0 8 8"/></svg>',
    '<svg viewBox="0 0 64 64"><path d="M4 24l28-14 28 14-28 14z"/><path d="M16 31v14c0 4 8 8 16 8s16-4 16-8V31"/><path d="M60 24v16"/></svg>',
    '<svg viewBox="0 0 64 64"><path d="M32 56S8 40 8 24a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 16-24 32-24 32z"/></svg>'
  ];
  var list = $("#areaList"), panel = $("#areaPanel"), copy = $("#areaCopy"), visual = $("#areaVisual"), icon = $("#areaIcon");
  if (list && panel && copy && visual && icon) {
    var tabs = [], imgs = [], cur = -1, job = null;
    AREAS.forEach(function (a, i) {
      var t = document.createElement("button");
      t.type = "button"; t.className = "areas__tab"; t.setAttribute("role", "tab");
      t.id = "tab" + i; t.textContent = a[0]; t.setAttribute("aria-selected", "false"); t.tabIndex = -1;
      t.setAttribute("data-reveal", "up"); t.style.setProperty("--d", (i * 0.05) + "s");
      t.addEventListener("click", function () { show(i, false); });
      t.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") n = (i + 1) % AREAS.length;
        if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = (i - 1 + AREAS.length) % AREAS.length;
        if (e.key === "Home") n = 0; if (e.key === "End") n = AREAS.length - 1;
        if (n !== null) { e.preventDefault(); show(n, true); }
      });
      list.appendChild(t); tabs.push(t);
    });
    IMG.forEach(function (src) {
      var im = document.createElement("img");
      im.className = "areas__img"; im.alt = ""; im.loading = "lazy"; im.referrerPolicy = "no-referrer";
      im.onerror = function () { im.remove(); };
      im.src = src; visual.insertBefore(im, icon); imgs.push(im);
    });
    var show = function (i, focus) {
      if (i === cur) return; cur = i;
      tabs.forEach(function (t, k) { var on = k === i; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
      imgs.forEach(function (im, k) { im.classList.toggle("is-on", k === i % IMG.length); });
      panel.setAttribute("aria-labelledby", "tab" + i);
      icon.innerHTML = ICONS[i]; icon.classList.remove("is-swap"); void icon.offsetWidth; icon.classList.add("is-swap");
      if (job) job.stop();
      copy.innerHTML = "";
      var h = document.createElement("h3"), p = document.createElement("p"), a = document.createElement("a");
      h.textContent = AREAS[i][0]; p.textContent = AREAS[i][1];
      h.setAttribute("aria-label", AREAS[i][0]); p.setAttribute("aria-label", AREAS[i][1]);
      a.className = "areas__more"; a.href = "our-work.html"; a.textContent = "See related programmes";
      copy.appendChild(h); copy.appendChild(p); copy.appendChild(a);
      var chars = split(h).concat(split(p));
      if (reduce) { showAll(chars); a.classList.add("on"); }
      else job = type(chars, 11, function () { a.classList.add("on"); endCaret(chars, 1200); });
      if (focus) tabs[i].focus();
    };
    show(0, false);
  }

  /* ---------- how we work: photo follows the active row ---------- */
  var how = $("#how");
  if (how) {
    var hrows = $$(".hrow", how), himgs = $$(".how__view img", how), hcur = 0, htimer = null, hinview = false, hpaused = false;
    var setHow = function (i) {
      hcur = i;
      hrows.forEach(function (r, k) { r.classList.remove("is-on"); r.setAttribute("aria-pressed", "false"); });
      void how.offsetWidth;
      hrows[i].classList.add("is-on"); hrows[i].setAttribute("aria-pressed", "true");
      himgs.forEach(function (m, k) { m.classList.toggle("is-on", k === i); });
    };
    var runHow = function () {
      clearInterval(htimer);
      if (reduce || hpaused || !hinview) return;
      htimer = setInterval(function () { setHow((hcur + 1) % hrows.length); }, 4500);
    };
    hrows.forEach(function (r, i) {
      r.addEventListener("click", function () { hpaused = true; clearInterval(htimer); setHow(i); });
      r.addEventListener("mouseenter", function () { if (finePointer) { hpaused = true; clearInterval(htimer); setHow(i); } });
      r.addEventListener("focus", function () { hpaused = true; clearInterval(htimer); setHow(i); });
    });
    new IntersectionObserver(function (en) { hinview = en[0].isIntersecting; runHow(); }, { threshold: 0.35 }).observe(how);
  }

  /* ====================================================================
     Motion layer + inner pages
     ==================================================================== */
  var LEAF = '<svg viewBox="0 0 24 24"><path d="M20 3C9 3 4 9 4 15c0 2 .7 3.6 1.7 4.7C7 15 10 11.5 15 9c-3.5 3-5.6 6.4-6.6 10.2.9.5 2 .8 3.1.8 6 0 9-5.5 8.5-17z"/></svg>';

  /* drifting leaves in page heroes */
  if (!reduce) {
    $$(".leaves").forEach(function (box) {
      var n = window.innerWidth < 700 ? 6 : 12;
      for (var i = 0; i < n; i++) {
        var l = document.createElement("span");
        l.className = "leaf";
        l.style.setProperty("--x", (Math.random() * 100).toFixed(1) + "%");
        l.style.setProperty("--s", (14 + Math.random() * 20).toFixed(0) + "px");
        l.style.setProperty("--t", (9 + Math.random() * 9).toFixed(1) + "s");
        l.style.setProperty("--dl", (-Math.random() * 14).toFixed(1) + "s");
        l.innerHTML = LEAF;
        box.appendChild(l);
      }
    });
  }

  /* icons that draw themselves (Our work) */
  $$("[data-icon]").forEach(function (el) {
    el.innerHTML = ICONS[+el.getAttribute("data-icon")] || "";
    $$("path,circle,rect,line,polyline,ellipse", el).forEach(function (n) { n.setAttribute("pathLength", "1"); });
  });

  /* mark blocks as in view (for CSS-driven sequences) */
  var inObs = new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); inObs.unobserve(e.target); } });
  }, { threshold: 0.25 });
  $$("[data-area]").forEach(function (a) { inObs.observe(a); });

  /* scroll-spy for the Our work side navigation */
  var awLinks = $$(".aw__nav a");
  if (awLinks.length) {
    var awBar = $("#awBar"), awEls = awLinks.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
    var spy = function () {
      var cur = 0, mid = window.innerHeight * 0.4;
      awEls.forEach(function (el, i) { if (el && el.getBoundingClientRect().top < mid) cur = i; });
      awLinks.forEach(function (a, i) { a.classList.toggle("is-on", i === cur); });
      var list = $(".aw__list"); if (list && awBar) {
        var r = list.getBoundingClientRect(), p = Math.min(1, Math.max(0, (window.innerHeight * 0.4 - r.top) / r.height));
        awBar.style.height = (p * 100).toFixed(1) + "%";
      }
    };
    window.addEventListener("scroll", spy, { passive: true }); spy();
  }

  /* FAQ accordion + search */
  var faqList = $("#faqList");
  if (faqList) {
    var qas = $$(".qa", faqList);
    qas.forEach(function (qa) {
      var q = $(".qa__q", qa);
      q.addEventListener("click", function () {
        var open = !qa.classList.contains("is-open");
        qas.forEach(function (o) { o.classList.remove("is-open"); $(".qa__q", o).setAttribute("aria-expanded", "false"); });
        if (open) { qa.classList.add("is-open"); q.setAttribute("aria-expanded", "true"); }
      });
    });
    var fs = $("#faqSearch"), fn = $("#faqNone");
    if (fs) fs.addEventListener("input", function () {
      var v = fs.value.trim().toLowerCase(), shown = 0;
      qas.forEach(function (qa) {
        var hit = !v || qa.textContent.toLowerCase().indexOf(v) > -1;
        qa.hidden = !hit; if (hit) shown++;
      });
      if (fn) fn.hidden = shown > 0;
    });
  }

  /* 3D tilt with light glare */
  if (finePointer && !reduce) {
    $$("[data-tilt]").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.classList.add("is-tilting");
        el.style.transform = "perspective(900px) rotateY(" + ((x - 0.5) * 10).toFixed(2) + "deg) rotateX(" + ((0.5 - y) * 8).toFixed(2) + "deg)";
        el.style.setProperty("--gx", (x * 100).toFixed(0) + "%"); el.style.setProperty("--gy", (y * 100).toFixed(0) + "%");
      });
      el.addEventListener("pointerleave", function () { el.classList.remove("is-tilting"); el.style.transform = ""; });
    });
  }

  /* cursor follower */
  if (finePointer && !reduce) {
    var ring = document.createElement("div"), dot = document.createElement("div");
    ring.className = "cur"; dot.className = "cur-dot"; ring.setAttribute("aria-hidden", "true"); dot.setAttribute("aria-hidden", "true");
    document.body.appendChild(ring); document.body.appendChild(dot);
    var cx = 0, cy = 0, tx = 0, ty = 0, started = false;
    window.addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = "translate(" + tx + "px," + ty + "px)";
      if (!started) { started = true; cx = tx; cy = ty; ring.classList.add("on"); dot.classList.add("on"); }
      ring.classList.toggle("big", !!e.target.closest && !!e.target.closest("a,button,.hrow,.vcard,.ccard,[data-tilt],input,select,textarea,label"));
    }, { passive: true });
    document.addEventListener("mouseleave", function () { ring.classList.remove("on"); dot.classList.remove("on"); started = false; });
    (function loop() { cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18; ring.style.transform = "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px)"; requestAnimationFrame(loop); })();
  }

  /* page-to-page curtain */
  var pt = document.createElement("div");
  pt.className = "pt"; pt.setAttribute("aria-hidden", "true");
  pt.innerHTML = '<img src="assets/img/logo.png" alt="">';
  document.body.appendChild(pt);
  if (!reduce) {
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (a.target && a.target !== "_self") return;
      var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
      if (u.origin !== location.origin || !/\.html?$|\/$/.test(u.pathname)) return;
      if (u.pathname === location.pathname) return;
      e.preventDefault();
      try { sessionStorage.setItem("bgf-nav", "1"); } catch (x) {}
      pt.classList.add("leave");
      setTimeout(function () { location.href = u.href; }, 620);
    });
    window.addEventListener("pageshow", function (e) { if (e.persisted) pt.classList.remove("leave"); });
  }

  /* toast */
  var toastEl = null, toastT = 0;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add("on"); clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("on"); }, 2200);
  }
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = b.getAttribute("data-copy");
      var done = function () { toast("Email address copied"); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { toast(t); });
      else { var ta = document.createElement("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (x) { toast(t); } ta.remove(); }
    });
  });

  /* "I would like to" follows the route you picked */
  var intSel = $("select[name=interest]");
  $$("[data-interest]").forEach(function (a) {
    a.addEventListener("click", function () { if (intSel) { intSel.value = a.getAttribute("data-interest"); intSel.dispatchEvent(new Event("change")); } });
  });
  if (intSel && location.hash) {
    var map = { "#partner": "Partner with the Foundation", "#volunteer": "Volunteer or offer expertise", "#support": "Support or fund our work" };
    if (map[location.hash] && $("option[value='" + map[location.hash] + "']", intSel)) intSel.value = map[location.hash];
  }

  /* forms: validate, send (Web3Forms) or fall back to the visitor's email app */
  function burst(x, y) {
    if (reduce) return;
    for (var i = 0; i < 26; i++) {
      var c = document.createElement("span"); c.className = "confetti"; c.innerHTML = LEAF;
      c.style.left = x + "px"; c.style.top = y + "px";
      c.style.color = ["#4f9a52", "#b4d96b", "#e7b04a", "#1f7f86"][i % 4];
      var ang = Math.random() * Math.PI * 2, d = 90 + Math.random() * 190;
      c.style.setProperty("--dx", (Math.cos(ang) * d).toFixed(0) + "px"); c.style.setProperty("--dy", (Math.sin(ang) * d + 80).toFixed(0) + "px"); c.style.setProperty("--r", (Math.random() * 540 - 270).toFixed(0) + "deg");
      document.body.appendChild(c); setTimeout(function (n) { return function () { n.remove(); }; }(c), 1900);
    }
  }
  $$("form[data-form]").forEach(function (f) {
    var err = $(".form__err", f), ok = $(".form__ok", f), go = $(".form__go", f);
    var showErr = function (m) { err.textContent = m; err.hidden = false; };
    $$("input,select,textarea", f).forEach(function (el) { el.addEventListener("input", function () { var w = el.closest(".fld"); if (w) w.classList.remove("is-bad"); err.hidden = true; }); });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); err.hidden = true;
      var bad = null;
      $$("[required]", f).forEach(function (el) {
        var okv = el.type === "checkbox" ? el.checked : el.value.trim() && (el.type !== "email" || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value.trim()));
        var w = el.closest(".fld"); if (w) w.classList.toggle("is-bad", !okv);
        if (!okv && !bad) bad = el;
      });
      if (bad) { bad.focus(); showErr(bad.type === "checkbox" ? "Please tick the box so we can reply to you." : "Please complete the highlighted fields."); return; }
      if ($("[name=botcheck]", f) && $("[name=botcheck]", f).checked) return;
      var data = new FormData(f), key = (data.get("access_key") || "").toString();
      var finish = function () {
        var m = $("[data-mail]", ok); if (m) m.textContent = (data.get("email") || "").toString();
        ok.hidden = false; void ok.offsetWidth; ok.classList.add("is-show");
        var r = go.getBoundingClientRect(); burst(r.left + r.width / 2, r.top);
      };
      if (!key || key.indexOf("YOUR_") === 0) {
        var body = "Name: " + data.get("name") + "\nEmail: " + data.get("email") + (data.get("organisation") ? "\nOrganisation: " + data.get("organisation") : "") + "\nTopic: " + (data.get("interest") || "") + "\n\n" + data.get("message");
        window.location.href = "mailto:info.biogreenfoundation@gmail.com?subject=" + encodeURIComponent("Website enquiry: " + (data.get("interest") || "General")) + "&body=" + encodeURIComponent(body);
        finish(); return;
      }
      go.classList.add("is-busy");
      fetch(f.action, { method: "POST", headers: { Accept: "application/json" }, body: data })
        .then(function (r) { return r.json(); })
        .then(function (j) { go.classList.remove("is-busy"); if (j && j.success) { finish(); f.reset(); } else showErr("We could not send your message. Please email info.biogreenfoundation@gmail.com instead."); })
        .catch(function () { go.classList.remove("is-busy"); showErr("We could not send your message. Please check your connection or email info.biogreenfoundation@gmail.com."); });
    });
  });

  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
})();
