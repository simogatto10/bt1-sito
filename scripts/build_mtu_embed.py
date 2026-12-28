"""Genera assets/mtu-embed.js (mappa aperta nella home) da market-trend-update/index.html.
Rilanciare solo se cambia quella pagina; i dati mensili vengono letti da soli da market-trend-update/edizioni/."""
import json, re
s = open('market-trend-update/index.html', encoding='utf-8').read()
css = s[s.index('<style>') + 7:s.index('</style>')]
js = s[s.rindex('<script>') + 8:s.rindex('</script>')]
stage = s[s.index('<section class="st"'):s.index('<main class="w an"')]

fonts = ''.join(re.findall(r'@font-face\{.*?\}', css, re.S))
css = re.sub(r'@font-face\{.*?\}', '', css, flags=re.S)

def r(a, b, n=1):
    global js
    assert js.count(a) == n, (a, js.count(a))
    js = js.replace(a, b)

css = css.replace(':root{', ':host{', 1)
a = 'html{background:var(--bg);color-scheme:light}body{margin:0;'
assert css.count(a) == 1
css = css.replace(a, ':host{display:block;color-scheme:light}.root{')
css += '.ar p{max-width:none}.ar .cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 40px;margin-top:6px}.w{max-width:1160px;padding:0 24px}@media(max-width:800px){.ar .cols{grid-template-columns:minmax(0,1fr)}.w{padding:0 18px}}.ar{padding-top:52px;padding-bottom:52px}'

r("$=i=>document.getElementById(i)", "$=i=>R0OT.getElementById(i)")
r("document.querySelector(", "R0OT.querySelector(", 3)
r("document.addEventListener('click'", "R0OT.addEventListener('click'")
r("document.addEventListener('keydown',e=>{", "R0OT.addEventListener('keydown',e=>{")
r("L=['it','en','es'].includes(location.hash.slice(1))?location.hash.slice(1):'it'", "L=LANG")
r("document.documentElement.lang=L;", "")
r("try{history.replaceState(null,'','#'+L)}catch(e){}", "")
r("fetch(`edizioni/${i}.json`)", "fetch(`/market-trend-update/edizioni/${i}.json`)")
r("['geo.json','edizioni/elenco.json']", "['/market-trend-update/geo.json','/market-trend-update/edizioni/elenco.json']")
# nella home la rotellina deve scorrere la pagina: zoom solo con Ctrl, pulsanti o tutto schermo
r("if(!FULL&&!e.ctrlKey&&zz()<=1.05)return", "if(!FULL&&!e.ctrlKey)return")
# nella home niente analisi del mese (resta nella pagina completa): solo fonti e metodo
i, j = js.index("$('an').innerHTML="), js.index("$('ar').innerHTML=")
js = js[:i] + js[j:]
r("`<h2>${c.ch}</h2>${D.cambi[li()].map(x=>`<p>${x}</p>`).join('')}<section class=\"met\"><h2>${c.met}</h2>${c.mt.map(x=>`<p>${x}</p>`).join('')}",
  "`<section class=\"met\"><h2>${c.met}</h2><div class=\"cols\">${c.mt.map(x=>`<p>${x}</p>`).join('')}</div>")
r("$('h1').textContent='B31';$('su').textContent='Dati non caricati: ricarica la pagina.';",
  "$('pn').textContent={it:'Dati non caricati: ricarica la pagina.',en:'Data not loaded: please reload the page.',es:'Datos no cargados: recarga la página.'}[L];")

html = ('<style>' + css + '</style><div class="root"><div hidden><div id="old"></div><a id="bk"></a><nav id="mn"></nav><label id="edl"></label>'
        '<select id="ed"></select><div id="lg"></div><p id="kk"></p><p id="h1"></p><p id="su"></p></div>'
        + stage + '<section class="w ar" id="ar"></section></div>')
out = ('/* Generato da scripts/build_mtu_embed.py: non modificare a mano */\n(function(){\n'
       'const HOST=document.getElementById("mtu-live");if(!HOST)return;\n'
       'const LANG=["it","en","es"].includes(document.documentElement.lang)?document.documentElement.lang:"it";\n'
       'const FONTS=' + json.dumps(fonts) + ',HTML=' + json.dumps(html, ensure_ascii=False) + ';\n'
       'function start(){document.head.append(Object.assign(document.createElement("style"),{textContent:FONTS}));\n'
       'const R0OT=HOST.attachShadow({mode:"open"});R0OT.innerHTML=HTML;HOST.style.minHeight="";\n' + js +
       '\nHOST.setLang=l=>{L=l;if(D){text();stage()}};}\n'
       'if(!("IntersectionObserver" in window))return start();\n'
       'const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();start()}},{rootMargin:"900px"});io.observe(HOST);\n})();\n')
open('assets/mtu-embed.js', 'w', encoding='utf-8').write(out)
print('assets/mtu-embed.js', len(out))
