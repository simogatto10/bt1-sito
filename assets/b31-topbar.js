/* B31 topbar: ora, fusi orari, meteo e titoli delle notizie.
   Si aggiunge a qualsiasi pagina con un tag script che punta a /assets/b31-topbar.js */
(function () {
  if (document.getElementById("b31tb")) return;

  var LANG = (document.documentElement.lang || "it").slice(0, 2);
  if (["it", "en", "es"].indexOf(LANG) < 0) LANG = "it";
  var LOC = { it: "it-IT", en: "en-GB", es: "es-ES" }[LANG];

  var CITIES = [
    { tz: "Europe/Rome",         lat: 41.89, lon: 12.48,   n: { it: "Roma",              en: "Rome",        es: "Roma" } },
    { tz: "America/Mexico_City", lat: 19.43, lon: -99.13,  n: { it: "Città del Messico", en: "Mexico City", es: "Ciudad de México" } },
    { tz: "America/New_York",    lat: 40.71, lon: -74.01,  n: { it: "New York",          en: "New York",    es: "Nueva York" } },
    { tz: "Europe/London",       lat: 51.51, lon: -0.13,   n: { it: "Londra",            en: "London",      es: "Londres" } },
    { tz: "Asia/Shanghai",       lat: 31.23, lon: 121.47,  n: { it: "Shanghai",          en: "Shanghai",    es: "Shanghái" } },
    { tz: "America/Santiago",    lat: -33.45, lon: -70.67, n: { it: "Santiago del Cile", en: "Santiago",    es: "Santiago de Chile" } }
  ];
  var TXT = {
    it: { live: "Notizie", next: "Cambia città", load: "Caricamento titoli…" },
    en: { live: "News",    next: "Next city",    load: "Loading headlines…" },
    es: { live: "Noticias", next: "Cambiar ciudad", load: "Cargando titulares…" }
  }[LANG];

  var NEWS_URLS = [
    "https://raw.githubusercontent.com/simogatto10/bt1-sito/main/data/news.json",
    "/data/news.json"
  ];

  var S = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  var ICON = {
    sun:   '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon:  '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    part:  '<path d="M8 4.5V3M3.5 8H2M4.6 4.6l-1-1M12 6.4A4 4 0 0 0 4.6 10"/><path d="M8 20h9a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.5 1.5A3.3 3.3 0 0 0 8 20z"/>',
    cloud: '<path d="M7 19h10a4.5 4.5 0 0 0 .5-9 6 6 0 0 0-11.6 1.8A3.6 3.6 0 0 0 7 19z"/>',
    fog:   '<path d="M4 9h16M3 13h18M5 17h14"/>',
    rain:  '<path d="M7 15h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.6A3.2 3.2 0 0 0 7 15z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>',
    snow:  '<path d="M7 15h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.6A3.2 3.2 0 0 0 7 15z"/><path d="M8 19h.01M12 21h.01M16 19h.01"/>',
    storm: '<path d="M7 15h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.6A3.2 3.2 0 0 0 7 15z"/><path d="M12 15l-2 4h4l-2 3"/>'
  };
  function icon(code, day) {
    var k = code == null ? null
      : code <= 1 ? (day ? "sun" : "moon")
      : code === 2 ? "part"
      : code === 3 ? "cloud"
      : code === 45 || code === 48 ? "fog"
      : (code >= 71 && code <= 77) || code === 85 || code === 86 ? "snow"
      : code >= 95 ? "storm" : "rain";
    return k ? '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" ' + S + ">" + ICON[k] + "</svg>" : "";
  }

  var css =
    "#b31tb{--tb-bg:#0e2738;--tb-fg:#f7f6f1;--tb-mu:rgba(247,246,241,.62);--tb-ln:rgba(247,246,241,.14);--tb-ac:#e7a3b8;--tb-am:#771534;" +
    "background:var(--tb-bg);color:var(--tb-fg);font:15px/1 system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;position:relative;z-index:31;-webkit-font-smoothing:antialiased}" +
    "#b31tb *{box-sizing:border-box;min-height:0;min-width:0;max-width:none;margin:0;float:none;text-transform:none;letter-spacing:normal}#b31tb{display:block;flex:none;min-height:0;margin:0}" +
    "#b31tb .b31-tb{max-width:1160px;margin:0 auto;padding:0 24px;display:flex;align-items:center;height:44px;gap:20px}" +
    "#b31tb .b31-ck{display:flex;align-items:center;gap:8px;white-space:nowrap}" +
    "#b31tb .b31-t{font-variant-numeric:tabular-nums;font-weight:600;letter-spacing:.02em;font-size:17px}" +
    "#b31tb .b31-t i{font-style:normal;animation:b31blink 2s steps(1) infinite}" +
    "#b31tb .b31-c{color:var(--tb-mu);font-size:12.5px;letter-spacing:.12em;text-transform:uppercase}" +
    "#b31tb .b31-d{color:var(--tb-mu);font-size:14px}" +
    "#b31tb .b31-w{display:inline-flex;align-items:center;gap:4px;color:var(--tb-fg);font-variant-numeric:tabular-nums}" +
    "#b31tb .b31-w svg{color:var(--tb-ac)}" +
    "#b31tb .b31-sep{width:1px;height:16px;background:var(--tb-ln);flex:none}" +
    "#b31tb .b31-alt{cursor:pointer;border:1px solid var(--tb-ln);border-radius:999px;padding:4px 12px 4px 10px;background:none;color:inherit;font:inherit;display:flex;align-items:center;gap:8px;overflow:hidden;transition:border-color .25s}" +
    "#b31tb .b31-alt:hover,#b31tb .b31-alt:focus-visible{border-color:var(--tb-ac);outline:none}" +
    "#b31tb .b31-alt .b31-in{display:flex;align-items:center;gap:8px;transition:transform .35s ease,opacity .35s ease}" +
    "#b31tb .b31-alt .b31-in.b31-out{transform:translateY(-110%);opacity:0}" +
    "#b31tb .b31-alt .b31-in.b31-pre{transform:translateY(110%);opacity:0;transition:none}" +
    "#b31tb .b31-alt .b31-off{font-size:12px;color:var(--tb-ac);letter-spacing:.04em}" +
    "#b31tb .b31-nw{flex:1;min-width:0;display:flex;align-items:center;gap:10px}" +
    "#b31tb .b31-lv{display:flex;align-items:center;gap:6px;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:var(--tb-ac);font-weight:600;white-space:nowrap}" +
    "#b31tb .b31-dot{width:6px;height:6px;border-radius:50%;background:#e74f6f;box-shadow:0 0 0 0 rgba(231,79,111,.6);animation:b31pulse 2s infinite}" +
    "#b31tb .b31-vp{flex:1;min-width:0;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 40px),transparent);mask-image:linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 40px),transparent)}" +
    "#b31tb .b31-tr{display:inline-flex;white-space:nowrap;will-change:transform}" +
    "#b31tb .b31-tr.b31-run{animation:b31tick var(--dur,60s) linear infinite}" +
    "#b31tb .b31-vp:hover .b31-tr{animation-play-state:paused}" +
    "#b31tb .b31-it{display:inline-flex;align-items:center;gap:8px;padding-right:34px;color:var(--tb-fg);text-decoration:none}" +
    "#b31tb .b31-it:hover .b31-h{color:var(--tb-ac)}" +
    "#b31tb .b31-src{font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;background:var(--tb-am);color:#fff;border-radius:3px;padding:3px 6px}" +
    "#b31tb .b31-h{transition:color .2s}" +
    "#b31tb .b31-ld{color:var(--tb-mu)}" +
    "@keyframes b31tick{from{transform:translateX(0)}to{transform:translateX(-50%)}}" +
    "@keyframes b31pulse{0%{box-shadow:0 0 0 0 rgba(231,79,111,.55)}70%{box-shadow:0 0 0 7px rgba(231,79,111,0)}100%{box-shadow:0 0 0 0 rgba(231,79,111,0)}}" +
    "@keyframes b31blink{50%{opacity:.25}}" +
    "@media(max-width:820px){#b31tb .b31-tb{flex-wrap:wrap;height:auto;padding:7px 18px;row-gap:7px;gap:12px}#b31tb .b31-d{display:none}#b31tb .b31-nw{flex-basis:100%;order:3}#b31tb .b31-sep.b31-s2{display:none}}" +
    "@media(max-width:520px){#b31tb .b31-tb{gap:8px;padding:7px 14px}#b31tb .b31-sep{display:none}#b31tb .b31-c{letter-spacing:.04em;font-size:11.5px}#b31tb .b31-t{font-size:15px}#b31tb .b31-alt{padding:3px 9px;gap:6px}#b31tb .b31-alt .b31-in{gap:6px}#b31tb .b31-alt .b31-off{display:none}#b31tb .b31-ck{gap:6px}#b31tb .b31-c.b31-home{display:none}}" +
    "@media(prefers-reduced-motion:reduce){#b31tb .b31-tr.b31-run{animation:none}#b31tb .b31-t i,#b31tb .b31-dot{animation:none}#b31tb .b31-alt .b31-in{transition:none}}" +
    "@media print{#b31tb{display:none}}";

  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  var bar = document.createElement("div");
  bar.id = "b31tb";
  bar.setAttribute("role", "region");
  bar.setAttribute("aria-label", "Ora, meteo e notizie");
  bar.innerHTML =
    '<div class="b31-tb">' +
      '<div class="b31-ck"><span class="b31-c b31-home"></span><span class="b31-t" id="b31t0"></span><span class="b31-d" id="b31d0"></span><span class="b31-w" id="b31w0"></span></div>' +
      '<span class="b31-sep"></span>' +
      '<button class="b31-alt" type="button" id="b31alt" title="' + TXT.next + '"><span class="b31-in" id="b31in"></span></button>' +
      '<span class="b31-sep b31-s2"></span>' +
      '<div class="b31-nw"><span class="b31-lv"><span class="b31-dot"></span>' + TXT.live + '</span><div class="b31-vp"><div class="b31-tr" id="b31tr"><span class="b31-it b31-ld">' + TXT.load + "</span></div></div></div>" +
    "</div>";
  document.body.insertBefore(bar, document.body.firstChild);
  bar.querySelector(".b31-c.b31-home").textContent = CITIES[0].n[LANG];

  var WX = {};
  var idx = 1;

  function parts(tz) {
    var p = new Intl.DateTimeFormat(LOC, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tz }).formatToParts(new Date());
    var h = "", m = "";
    p.forEach(function (x) { if (x.type === "hour") h = x.value; if (x.type === "minute") m = x.value; });
    return h + "<i>:</i>" + m;
  }
  function offset(tz) {
    function wall(z) {
      var o = {};
      new Intl.DateTimeFormat("en-US", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: z })
        .formatToParts(new Date()).forEach(function (x) { o[x.type] = +x.value; });
      return Date.UTC(o.year, o.month - 1, o.day, o.hour % 24, o.minute);
    }
    var d = Math.round((wall(tz) - wall(CITIES[0].tz)) / 36e5 * 2) / 2;
    if (isNaN(d)) return "";
    return d === 0 ? "" : (d > 0 ? "+" : "−") + Math.abs(d) + "h";
  }
  function wx(i) {
    var w = WX[i];
    return w ? icon(w.code, w.day) + "<span>" + Math.round(w.temp) + "°</span>" : "";
  }
  function altHTML(i) {
    var c = CITIES[i];
    return '<span class="b31-c">' + c.n[LANG] + '</span><span class="b31-t">' + parts(c.tz) + '</span><span class="b31-off">' + offset(c.tz) + '</span><span class="b31-w">' + wx(i) + "</span>";
  }
  function tick() {
    document.getElementById("b31t0").innerHTML = parts(CITIES[0].tz);
    document.getElementById("b31d0").textContent = new Intl.DateTimeFormat(LOC, { weekday: "short", day: "numeric", month: "short", timeZone: CITIES[0].tz }).format(new Date());
    document.getElementById("b31w0").innerHTML = wx(0);
    var inn = document.getElementById("b31in");
    if (!inn.classList.contains("b31-out")) inn.innerHTML = altHTML(idx);
  }
  function rotate() {
    var inn = document.getElementById("b31in");
    idx = idx % (CITIES.length - 1) + 1;
    inn.classList.add("b31-out");
    setTimeout(function () {
      inn.classList.remove("b31-out");
      inn.classList.add("b31-pre");
      inn.innerHTML = altHTML(idx);
      void inn.offsetWidth;
      inn.classList.remove("b31-pre");
    }, 350);
  }
  var auto = setInterval(rotate, 7000);
  document.getElementById("b31alt").addEventListener("click", function () {
    clearInterval(auto); rotate(); auto = setInterval(rotate, 7000);
  });
  tick();
  setInterval(tick, 1000);

  function loadWeather() {
    var url = "https://api.open-meteo.com/v1/forecast?latitude=" + CITIES.map(function (c) { return c.lat; }).join(",") +
      "&longitude=" + CITIES.map(function (c) { return c.lon; }).join(",") +
      "&current=temperature_2m,weather_code,is_day&timezone=auto";
    fetch(url).then(function (r) { return r.json(); }).then(function (d) {
      (Array.isArray(d) ? d : [d]).forEach(function (x, i) {
        if (x && x.current) WX[i] = { temp: x.current.temperature_2m, code: x.current.weather_code, day: x.current.is_day === 1 };
      });
      tick();
    }).catch(function () {});
  }
  var EXT = typeof window.B31TB_LOAD === "function";
  if (!EXT) { loadWeather(); setInterval(loadWeather, 30 * 60 * 1000); }

  function safeUrl(u) { return /^https?:\/\//i.test(u || "") ? u : null; }
  function renderNews(items) {
    var tr = document.getElementById("b31tr");
    if (!items || !items.length) return;
    tr.textContent = "";
    var frag = document.createDocumentFragment();
    for (var k = 0; k < 2; k++) {
      items.forEach(function (n) {
        var u = safeUrl(n.u);
        if (!n.t || !u) return;
        var a = document.createElement("a");
        a.className = "b31-it"; a.href = u; a.target = "_blank"; a.rel = "noopener";
        if (k) a.setAttribute("aria-hidden", "true"), a.tabIndex = -1;
        var s = document.createElement("span"); s.className = "b31-src"; s.textContent = n.s || "";
        var h = document.createElement("span"); h.className = "b31-h"; h.textContent = n.t;
        a.appendChild(s); a.appendChild(h); frag.appendChild(a);
      });
    }
    tr.appendChild(frag);
    requestAnimationFrame(function () {
      var px = tr.scrollWidth / 2;
      tr.style.setProperty("--dur", Math.max(30, px / 55) + "s");
      tr.classList.add("b31-run");
    });
  }
  function loadNews(i) {
    if (i >= NEWS_URLS.length) { bar.querySelector(".b31-nw").style.display = "none"; return; }
    fetch(NEWS_URLS[i] + "?v=" + Math.floor(Date.now() / 6e5), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) { if (!d.items || !d.items.length) throw 0; renderNews(d.items); })
      .catch(function () { loadNews(i + 1); });
  }
  if (!EXT) loadNews(0);
  else window.B31TB_LOAD({
    weather: function (list) { list.forEach(function (w, i) { if (w && !isNaN(w.temp)) WX[i] = w; }); tick(); },
    news: function (items) { if (items && items.length) { bar.querySelector(".b31-nw").style.display = ""; renderNews(items); } else bar.querySelector(".b31-nw").style.display = "none"; }
  });
})();
