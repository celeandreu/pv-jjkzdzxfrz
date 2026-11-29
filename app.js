/* Pózovník™ — web app */
(function () {
  "use strict";
  var PD = window.PD, $app = document.getElementById("app");
  var BYID = {}, BYKAT = {};
  PD.kartlar.forEach(function (c, i) { c.i = i; BYID[c.id] = c; (BYKAT[c.k] = BYKAT[c.k] || []).push(c); });
  var KAT = {}; PD.kats.forEach(function (k) { KAT[k.slug] = k; });

  // ---------- úložiště ----------
  function oku(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function yaz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var FAV = oku("pd_fav", []), SEQ = oku("pd_seq", []);
  function isFav(id) { return FAV.indexOf(id) >= 0; }
  function favToggle(id) { var i = FAV.indexOf(id); if (i >= 0) FAV.splice(i, 1); else FAV.push(id); yaz("pd_fav", FAV); return i < 0; }

  // ---------- pomocné funkce ----------
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function norm(s) {
    return String(s).toLocaleLowerCase("cs").normalize("NFD").replace(/[̀-ͯ]/g, "");
  }
  function plural(n, a, b, c) { return n + " " + (n === 1 ? a : (n >= 2 && n <= 4 ? b : c)); }
  function pk(n) { return plural(n, "pózová karta", "pózové karty", "pózových karet"); }
  function kk(n) { return plural(n, "karta", "karty", "karet"); }
  function pz(n) { return plural(n, "póza", "pózy", "póz"); }
  function img(id) { return "img/" + id + ".jpg"; }
  function sil(id) { return "sil/" + id + ".png"; }
  function foto(c, cls) {
    return '<img loading="lazy" alt="' + esc(c.ad) + '" src="' + img(c.id) + '" onerror="this.outerHTML=\'<div class=yok>' + esc(c.ad).replace(/'/g, "") + '</div>\'"' + (cls ? ' class="' + cls + '"' : "") + ">";
  }
  function toast(t) { var e = document.getElementById("toast"); e.textContent = t; e.classList.add("gor"); clearTimeout(e._t); e._t = setTimeout(function () { e.classList.remove("gor"); }, 1600); }
  var KEYS = [["sv", "Úroveň"], ["kd", "Plán"], ["du", "Postoj"], ["me", "Místo"], ["ki", "Počet osob"]];
  var ORDER = {
    sv: ["Začátečník", "Pokročilý", "Expert"], kd: ["Detail", "Do pasu", "Polocelek", "Celá postava", "Celek"],
    du: ["Ve stoje", "V sedě", "V chůzi", "V pohybu", "V předklonu", "V kleku", "Vleže"],
    me: ["Kdekoli", "Ateliér", "Interiér", "Exteriér", "Město", "Příroda", "U vody"], ki: ["1 osoba", "2 osoby", "3–5 osob", "6+ osob"]
  };

  // ---------- seznam (kategorie / hledání / oblíbené) ----------
  var F = { q: "", sel: {}, kat: null, n: 40 };
  function listeHTML(havuz, baslik, alt) {
    var q = norm(F.q.trim()), sonuc = havuz.filter(function (c) {
      for (var k in F.sel) { if (F.sel[k].length && F.sel[k].indexOf(c[k]) < 0) return false; }
      if (!q) return true;
      var t = c._n || (c._n = norm([c.id, c.ad, c.so, c.ip, c.va.join(" "), c.sv, c.kd, c.du, c.me, c.ki, KAT[c.k].ad].join(" ")));
      return q.split(/\s+/).every(function (w) { return t.indexOf(w) >= 0; });
    });
    var h = '<h1>' + esc(baslik) + '</h1><p class="alt">' + esc(alt) + '</p>';
    h += '<div class="ara"><input id="q" type="search" placeholder="Hledat: páry v sedě, schody, smích…" value="' + esc(F.q) + '"></div>';
    if (!F.kat && havuz.length > 200) {
      h += '<div class="filtre"><span class="et">Kategorie</span>' + PD.kats.map(function (k) {
        return '<a class="chip" href="#/k/' + k.slug + '">' + esc(k.ad) + "</a>";
      }).join("") + "</div>";
    }
    KEYS.forEach(function (kv) {
      var k = kv[0], var_ = {}; havuz.forEach(function (c) { var_[c[k]] = 1; });
      var vals = ORDER[k].filter(function (v) { return var_[v]; }); if (vals.length < 2) return;
      h += '<div class="filtre"><span class="et">' + kv[1] + "</span>" + vals.map(function (v) {
        var on = (F.sel[k] || []).indexOf(v) >= 0;
        return '<button class="chip' + (on ? " on" : "") + '" data-f="' + k + '" data-v="' + esc(v) + '">' + esc(v) + "</button>";
      }).join("") + "</div>";
    });
    var aktif = Object.keys(F.sel).some(function (k) { return F.sel[k].length; }) || F.q;
    h += '<div class="sayac"><span>' + pk(sonuc.length) + "</span>" + (aktif ? '<button id="temizle">Zrušit filtry ✕</button>' : "") + "</div>";
    h += '<div class="izgara">' + sonuc.slice(0, F.n).map(mini).join("") + "</div>";
    if (sonuc.length > F.n) h += '<button class="tobb" id="tobb">Zobrazit další (' + (sonuc.length - F.n) + ")</button>";
    if (!sonuc.length) h += '<p class="alt" style="text-align:center;padding:30px">S těmito filtry tu není žádná karta. Zruš jeden z filtrů.</p>';
    return h;
  }
  function mini(c) {
    return '<a class="mini" href="#/karta/' + c.id + '"><div class="f">' + foto(c) + '</div><span class="fav' + (isFav(c.id) ? " on" : "") + '">♥</span><div class="t"><b>' + esc(c.ad) + "</b><small>" + c.id + " · " + esc(c.sv) + "</small></div></a>";
  }
  function listeBagla(render) {
    var q = document.getElementById("q");
    if (q) q.addEventListener("input", function () { F.q = q.value; F.n = 40; var p = q.selectionStart; render(); var q2 = document.getElementById("q"); q2.focus(); try { q2.setSelectionRange(p, p); } catch (e) {} });
    $app.querySelectorAll("[data-f]").forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.dataset.f, v = b.dataset.v, a = F.sel[k] = F.sel[k] || [], i = a.indexOf(v);
        if (i >= 0) a.splice(i, 1); else a.push(v); F.n = 40; render();
      });
    });
    var t = document.getElementById("temizle"); if (t) t.onclick = function () { F.sel = {}; F.q = ""; render(); };
    var d = document.getElementById("tobb"); if (d) d.onclick = function () { F.n += 60; render(); };
    $app.querySelectorAll(".mini .fav").forEach(function (f) {
      f.addEventListener("click", function (e) { e.preventDefault(); var id = f.parentNode.getAttribute("href").split("/").pop(); f.classList.toggle("on", favToggle(id)); });
    });
  }

  // ---------- stránky ----------
  function ana() {
    var h = '<h1>Už nikdy nezamrzneš uprostřed focení.</h1><p class="alt">1200 pózových karet v 15 kategoriích · Otevři, vyfiltruj, řekni větu a cvakni.</p>';
    h += '<form class="ara" id="araf"><input id="aq" type="search" placeholder="Hledat ve všech kartách…"></form>';
    h += '<div class="hizli"><a href="#/oblibene"><span>♥</span>Oblíbené</a><a href="#/foceni"><span>▶</span>Režim focení</a><a href="#/pokyny"><span>💬</span>300 pokynů</a></div>';
    h += "<h2>Kategorie</h2><div class=\"kats\">" + PD.kats.map(function (k) {
      var c = BYID[k.kapak] || BYKAT[k.slug][0];
      return '<a class="kat" href="#/k/' + k.slug + '">' + foto(c) + '<div class="ust"><b>' + esc(k.ad) + "</b><i>" + pk(BYKAT[k.slug].length) + "</i></div></a>";
    }).join("") + "</div>";
    h += '<h2>Bonusy & dárky</h2><a class="btn" href="#/bonusy">8 bonusů + 3 dárky → otevřít</a>';
    h += '<div class="kutu"><b>Používání offline:</b> Přidej si aplikaci na plochu a jednou ji otevři s internetem. Prohlédnuté karty se ti uloží do telefonu. Pokud chceš všechny fotky stáhnout předem: <a href="#/offline" style="color:var(--cu2)">Stáhnout offline</a>.</div>';
    $app.innerHTML = h;
    document.getElementById("araf").onsubmit = function (e) { e.preventDefault(); F.q = document.getElementById("aq").value; F.sel = {}; F.kat = null; F.n = 40; location.hash = "#/hledat"; };
  }
  function kategori(slug) {
    var k = KAT[slug]; if (!k) return ana();
    if (F.kat !== slug) { F = { q: "", sel: {}, kat: slug, n: 40 }; }
    function r() { $app.innerHTML = listeHTML(BYKAT[slug], k.ad, pk(BYKAT[slug].length) + " · filtry lze kombinovat"); listeBagla(r); }
    r();
  }
  function ara() {
    if (F.kat) { F = { q: F.q, sel: {}, kat: null, n: 40 }; }
    function r() { $app.innerHTML = listeHTML(PD.kartlar, "Všechny karty", "Hledej a filtruj mezi 1200 pózovými kartami"); listeBagla(r); }
    r();
  }
  function favoriler() {
    F = { q: "", sel: {}, kat: "__fav", n: 400 };
    var l = FAV.map(function (id) { return BYID[id]; }).filter(Boolean);
    if (!l.length) { $app.innerHTML = '<h1>Oblíbené</h1><p class="alt">Zatím nemáš žádné oblíbené. Ťukni na kartě na ♥ a budou se ti řadit sem.</p>'; return; }
    function r() { $app.innerHTML = listeHTML(l, "Oblíbené", kk(l.length)); listeBagla(r); }
    r();
  }
  function kart(id) {
    var c = BYID[id]; if (!c) return ana();
    var kk = BYKAT[c.k], j = kk.indexOf(c), on = kk[j - 1], son = kk[j + 1];
    var h = '<div class="kart"><div><div class="foto">' + foto(c) + '<div class="sil"><img alt="" src="' + sil(c.id) + '" onerror="this.parentNode.remove()"></div></div></div><div style="display:grid;gap:12px">';
    h += '<div><a class="etk" href="#/k/' + c.k + '">' + esc(KAT[c.k].ad) + " · #" + c.id.split("-")[1] + " · " + esc(c.sv) + "</a><h1>" + esc(c.ad) + "</h1></div>";
    h += '<div class="soyle"><small>Řekni tohle</small>„' + esc(c.so) + "“</div>";
    h += '<div class="ipucu"><small>Lichotivý tip</small>' + esc(c.ip) + "</div>";
    h += '<div class="vary"><small>Variace</small><div class="chips">' + c.va.map(function (v) { return "<span>" + esc(v) + "</span>"; }).join("") + "</div></div>";
    h += '<div class="etiketler">' + [c.kd, c.du, c.me, c.sv, c.ki].map(function (v) { return "<span>" + esc(v) + "</span>"; }).join("") + "</div>";
    h += '<div class="dugmeler"><button class="btn' + (isFav(c.id) ? " on" : "") + '" id="bfav">♥ Oblíbená</button><button class="btn" id="bek">+ Do focení</button><a class="btn ana" href="#/klient/' + c.id + '">⛶ Pohled pro klienta</a></div>';
    h += '<div class="gezin">' + (on ? '<a href="#/karta/' + on.id + '">‹ ' + esc(on.ad) + "</a>" : "<span></span>") + (son ? '<a href="#/karta/' + son.id + '">' + esc(son.ad) + " ›</a>" : "") + "</div></div></div>";
    $app.innerHTML = h;
    document.getElementById("bfav").onclick = function () { var x = favToggle(c.id); this.classList.toggle("on", x); toast(x ? "Přidáno do oblíbených" : "Odebráno z oblíbených"); };
    document.getElementById("bek").onclick = function () { cekimeEkle(c.id); };
    kaydir(on, son);
  }
  function kaydir(on, son) {
    var x0 = null, y0 = null;
    $app.ontouchstart = function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; };
    $app.ontouchend = function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) { var t = dx < 0 ? son : on; if (t) location.hash = "#/karta/" + t.id; }
    };
  }
  function musteri(id) {
    var c = BYID[id]; if (!c) return ana();
    var d = document.createElement("div"); d.className = "musteri";
    d.innerHTML = '<img src="' + img(c.id) + '" alt=""><button class="kapat">✕</button><button class="dondur">Zobrazit siluetu</button>';
    document.body.appendChild(d);
    var s = false; d.querySelector(".dondur").onclick = function () { s = !s; d.querySelector("img").src = s ? sil(c.id) : img(c.id); d.style.background = s ? "#F8F2E6" : "#000"; this.textContent = s ? "Zobrazit fotku" : "Zobrazit siluetu"; };
    d.querySelector(".kapat").onclick = function () { d.remove(); history.back(); };
    try { if (d.requestFullscreen) d.requestFullscreen().catch(function () {}); } catch (e) {}
    window.addEventListener("hashchange", function x() { d.remove(); try { document.exitFullscreen && document.fullscreenElement && document.exitFullscreen(); } catch (e) {} window.removeEventListener("hashchange", x); });
  }

  // ---------- režim focení ----------
  function cekimeEkle(id) {
    var s = document.createElement("div"); s.className = "sec";
    var h = '<div class="ic"><h3>Do kterého focení ji přidat?</h3>';
    SEQ.forEach(function (q, i) { h += '<button class="s" data-i="' + i + '">' + esc(q.ad) + " <small>(" + pz(q.k.length) + ")</small></button>"; });
    h += '<button class="s" data-i="yeni">+ Nové focení</button></div>';
    s.innerHTML = h; document.body.appendChild(s);
    s.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) { if (e.target === s) s.remove(); return; }
      var i = b.dataset.i;
      if (i === "yeni") { var ad = prompt("Název focení (např. Tereza & Jakub — Lipno):"); if (!ad) return; SEQ.push({ ad: ad, k: [id] }); }
      else SEQ[+i].k.push(id);
      yaz("pd_seq", SEQ); s.remove(); toast("Přidáno do focení");
    };
  }
  function cekim() {
    var h = '<h1>Režim focení</h1><p class="alt">Před focením si sestav pořadí póz a během focení ho sleduj krok za krokem.</p>';
    h += '<h2>Tvoje focení</h2>';
    if (!SEQ.length) h += '<p class="alt">Zatím nemáš žádné vlastní focení. Ťukni na kartě na „+ Do focení“, nebo si níže zkopíruj jeden z hotových scénářů.</p>';
    h += '<div class="liste">' + SEQ.map(function (q, i) {
      return '<a class="akis" href="#/foceni/s' + i + '"><div><b>' + esc(q.ad) + "</b><small>" + pz(q.k.length) + '</small></div><span class="ok">›</span></a>';
    }).join("") + "</div>";
    h += '<button class="btn" id="yeni" style="margin-top:8px;width:100%">+ Nové prázdné focení</button>';
    h += '<h2>Hotové scénáře focení <small class="alt">(bonus 3)</small></h2><div class="liste">' + PD.akislar.map(function (a, i) {
      return '<a class="akis" href="#/foceni/h' + i + '"><div><b>' + esc(a.ad) + "</b><small>" + pz(a.kartlar.length) + " · " + esc(a.sure || "") + '</small></div><span class="ok">›</span></a>';
    }).join("") + "</div>";
    $app.innerHTML = h;
    document.getElementById("yeni").onclick = function () { var ad = prompt("Název focení:"); if (!ad) return; SEQ.push({ ad: ad, k: [] }); yaz("pd_seq", SEQ); cekim(); };
  }
  function seqAl(key) {
    if (key[0] === "h") { var a = PD.akislar[+key.slice(1)]; return a && { ad: a.ad, k: a.kartlar, hazir: true, not: a.aciklama, asamalar: a.asamalar }; }
    var q = SEQ[+key.slice(1)]; return q && { ad: q.ad, k: q.k, hazir: false, ref: q };
  }
  function cekimDetay(key) {
    var q = seqAl(key); if (!q) return cekim();
    var h = '<a class="etk" href="#/foceni">‹ Režim focení</a><h1>' + esc(q.ad) + '</h1><p class="alt">' + pz(q.k.length) + (q.not ? " · " + esc(q.not) : "") + "</p>";
    h += '<a class="btn ana" style="margin:12px 0" href="#/prehrat/' + key + '/0">▶ Spustit focení</a>';
    h += '<div class="liste">' + q.k.map(function (id, i) {
      var c = BYID[id]; if (!c) return "";
      return '<div class="satir"><img src="' + img(id) + '" onerror="this.className=\'bos\';this.removeAttribute(\'src\')"><a class="ad" href="#/karta/' + id + '"><b>' + (i + 1) + ". " + esc(c.ad) + "</b><small>" + id + " · " + esc(c.kd) + "</small></a>" +
        (q.hazir ? "" : '<div class="k"><button data-a="u" data-i="' + i + '">↑</button><button data-a="d" data-i="' + i + '">↓</button><button data-a="x" data-i="' + i + '">✕</button></div>') + "</div>";
    }).join("") + "</div>";
    h += q.hazir ? '<button class="btn" id="kopya" style="margin-top:10px;width:100%">Zkopírovat a upravit</button>' : '<button class="btn" id="sil" style="margin-top:10px;width:100%;color:#ff8b8b">Smazat focení</button>';
    $app.innerHTML = h;
    $app.querySelectorAll("[data-a]").forEach(function (b) {
      b.onclick = function () {
        var i = +b.dataset.i, k = q.ref.k;
        if (b.dataset.a === "x") k.splice(i, 1);
        if (b.dataset.a === "u" && i > 0) k.splice(i - 1, 0, k.splice(i, 1)[0]);
        if (b.dataset.a === "d" && i < k.length - 1) k.splice(i + 1, 0, k.splice(i, 1)[0]);
        yaz("pd_seq", SEQ); cekimDetay(key);
      };
    });
    var kp = document.getElementById("kopya"); if (kp) kp.onclick = function () { SEQ.push({ ad: q.ad, k: q.k.slice() }); yaz("pd_seq", SEQ); location.hash = "#/foceni/s" + (SEQ.length - 1); toast("Zkopírováno"); };
    var sl = document.getElementById("sil"); if (sl) sl.onclick = function () { if (confirm("Opravdu smazat?")) { SEQ.splice(+key.slice(1), 1); yaz("pd_seq", SEQ); location.hash = "#/foceni"; } };
  }
  function oynat(key, n) {
    var q = seqAl(key); if (!q || !q.k.length) return cekim(); n = Math.max(0, Math.min(+n || 0, q.k.length - 1));
    var c = BYID[q.k[n]];
    var h = '<div class="oynat"><div class="ilerleme"><a class="etk" href="#/foceni/' + key + '">✕ ' + esc(q.ad) + '</a><span class="sayi">Póza ' + (n + 1) + " <small>/ " + q.k.length + "</small></span></div>";
    h += '<div class="bar"><i style="width:' + ((n + 1) / q.k.length * 100) + '%"></i></div>';
    h += '<div class="kart"><div class="foto">' + foto(c) + '<div class="sil"><img alt="" src="' + sil(c.id) + '" onerror="this.parentNode.remove()"></div></div><div style="display:grid;gap:10px"><h1>' + esc(c.ad) + '</h1><div class="soyle"><small>Řekni tohle</small>„' + esc(c.so) + '“</div><div class="ipucu"><small>Lichotivý tip</small>' + esc(c.ip) + "</div>" +
      '<a class="btn" href="#/klient/' + c.id + '">⛶ Pohled pro klienta</a></div></div>';
    h += '<div class="alt-bar"><a class="btn" href="#/prehrat/' + key + "/" + Math.max(0, n - 1) + '">‹ Předchozí</a>' + (n < q.k.length - 1 ? '<a class="btn ana" href="#/prehrat/' + key + "/" + (n + 1) + '">Další ›</a>' : '<a class="btn ana" href="#/foceni/' + key + '">✓ Hotovo</a>') + "</div></div>";
    $app.innerHTML = h;
    kaydir(n > 0 ? { id: null } : null, null);
    var x0 = null;
    $app.ontouchstart = function (e) { x0 = e.touches[0].clientX; };
    $app.ontouchend = function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 70) location.hash = "#/prehrat/" + key + "/" + (dx < 0 ? Math.min(n + 1, q.k.length - 1) : Math.max(n - 1, 0)); };
    if (q.k[n + 1]) { var pre = new Image(); pre.src = img(q.k[n + 1]); }
  }

  // ---------- pokyny & bonusy ----------
  function komutlar() {
    var K = PD.komut, h = '<a class="etk" href="#/bonusy">‹ Bonusy</a><h1>Scénář „Řekni tohle“</h1><p class="alt">300 pokynů k pózování · ' + esc(K.giris) + "</p>";
    h += '<div class="ara"><input id="kq" type="search" placeholder="Hledat v pokynech: úsměv, ruce, dítě…"></div><div id="kl"></div>';
    $app.innerHTML = h;
    function r(q) {
      q = norm(q || ""); var n = 0;
      document.getElementById("kl").innerHTML = K.bolumler.map(function (b) {
        var l = b.komutlar.filter(function (k) { return !q || norm(k.c + " " + (k.not || "")).indexOf(q) >= 0; }); n += l.length; if (!l.length) return "";
        return '<div class="bolum-k"><h2>' + esc(b.baslik) + ' <small class="alt">(' + b.komutlar.length + ")</small></h2><p class=\"alt\" style=\"margin:-6px 0 8px\">" + esc(b.aciklama) + "</p>" +
          l.map(function (k) { return '<div class="kmt">„' + esc(k.c) + "“" + (k.not ? "<small>" + esc(k.not) + "</small>" : "") + "</div>"; }).join("") + "</div>";
      }).join("") || '<p class="alt">Nic nenalezeno.</p>';
    }
    r(); document.getElementById("kq").oninput = function () { r(this.value); };
  }
  function bonuslar() {
    var h = "<h1>Bonusy & dárky</h1><p class=\"alt\">Všechno je součástí Prémiového balíčku. PDF si můžeš stáhnout do telefonu a používat je i offline.</p><h2>Začínáme</h2>";
    h += '<a class="bonus" href="pdf/' + PD.basla + '" target="_blank"><span class="no">▶</span><div><b>ZAČNI TADY</b><small>Dvoustránkový průvodce rychlým startem</small></div></a>';
    h += '<a class="bonus" href="pdf/' + PD.dizin + '" target="_blank"><span class="no">≡</span><div><b>Kompletní obsah</b><small>Všech 1200 karet podle kategorií</small></div></a>';
    h += "<h2>8 exkluzivních bonusů</h2>" + PD.bonuslar.filter(function (b) { return b.tur === "Bonus"; }).map(bonusHTML).join("");
    h += "<h2>3 dárky</h2>" + PD.bonuslar.filter(function (b) { return b.tur === "Ajandek"; }).map(bonusHTML).join("");
    h += "<h2>PDF podle kategorií (15)</h2>" + PD.kats.map(function (k, i) { return '<a class="bonus" href="pdf/' + k.pdf + '" target="_blank"><span class="no">' + (i + 1) + "</span><div><b>" + esc(k.ad) + "</b><small>" + pk(BYKAT[k.slug].length) + " · PDF</small></div></a>"; }).join("");
    $app.innerHTML = h;
  }
  function bonusHTML(b) {
    var href = b.ic ? "#/" + b.ic : (b.dosya ? "pdf/" + b.dosya : "#");
    return '<a class="bonus" href="' + href + '"' + (b.ic ? "" : ' target="_blank"') + '><span class="no">' + esc(b.no) + "</span><div><b>" + esc(b.ad) + "</b><small>" + esc(b.alt) + "</small></div></a>" +
      (b.ekler || []).map(function (e) { return '<a class="bonus" style="margin-left:24px" href="pdf/' + e.dosya + '" target="_blank"><span class="no" style="background:var(--bg3);color:var(--cu2)">↳</span><div><b>' + esc(e.ad) + "</b><small>" + esc(e.alt || "") + "</small></div></a>"; }).join("");
  }

  // ---------- offline ----------
  function ayarlar() {
    var h = "<h1>Stáhnout offline</h1><p class=\"alt\">Měj všechny fotky v telefonu, i když na místě focení nebude internet. Na Wi-Fi ťukni na kategorii.</p>";
    h += '<div class="liste" style="margin-top:12px">' + PD.kats.map(function (k) {
      return '<button class="akis" data-k="' + k.slug + '"><div style="text-align:left"><b>' + esc(k.ad) + "</b><small>" + kk(BYKAT[k.slug].length) + '</small></div><span class="ok" id="d_' + k.slug + '">↓</span></button>';
    }).join("") + '</div><button class="btn ana" id="hepsi" style="margin-top:12px;width:100%">Stáhnout vše (1200 karet)</button>';
    $app.innerHTML = h;
    function indir(slug) {
      if (!("caches" in window)) { toast("Tvůj prohlížeč to nepodporuje"); return Promise.resolve(); }
      var el = document.getElementById("d_" + slug), l = BYKAT[slug], i = 0, ok = 0;
      return caches.open("pv-img-v1").then(function (cache) {
        function next() {
          if (i >= l.length) { el.textContent = "✓"; return; }
          var id = l[i++], urls = [img(id), sil(id)];
          return Promise.all(urls.map(function (u) { return cache.match(u).then(function (m) { return m || fetch(u).then(function (r) { if (r.ok) return cache.put(u, r); }).catch(function () {}); }); }))
            .then(function () { ok++; el.textContent = Math.round(ok / l.length * 100) + "%"; return next(); });
        }
        return next();
      });
    }
    $app.querySelectorAll("[data-k]").forEach(function (b) { b.onclick = function () { indir(b.dataset.k).then(function () { toast("Staženo"); }); }; });
    document.getElementById("hepsi").onclick = function () {
      var p = Promise.resolve(); PD.kats.forEach(function (k) { p = p.then(function () { return indir(k.slug); }); }); p.then(function () { toast("1200 karet staženo ✓"); });
    };
  }

  // ---------- směrování ----------
  function yol() {
    var p = (location.hash || "#/").slice(2).split("/");
    window.scrollTo(0, 0); $app.ontouchstart = $app.ontouchend = null;
    switch (p[0]) {
      case "k": return kategori(p[1]);
      case "hledat": return ara();
      case "karta": return kart(p[1]);
      case "klient": kart(p[1]); return musteri(p[1]);
      case "oblibene": return favoriler();
      case "foceni": return p[1] ? cekimDetay(p[1]) : cekim();
      case "prehrat": return oynat(p[1], p[2]);
      case "pokyny": return komutlar();
      case "bonusy": return bonuslar();
      case "offline": return ayarlar();
      default: return ana();
    }
  }
  window.addEventListener("hashchange", yol); yol();
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
