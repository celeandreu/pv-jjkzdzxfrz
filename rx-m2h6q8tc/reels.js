/* Pózovník™ — Reels & pózy v pohybu */
(function () {
  var D = window.RD, M = {}, app = document.getElementById("app"), KEY = "pv-reels-lista";
  D.mov.forEach(function (x) { M[x.m] = x; });
  var E = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var poster = function (m) { return "v/" + m + ".jpg"; }, clip = function (m) { return "v/" + m + ".mp4"; };
  var filtre = { kat: "", sz: "" };

  function lista() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function kaydet(l) { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) {} sayac(); }
  function sayac() { document.getElementById("lc").textContent = lista().length; }
  function var_(m) { return lista().some(function (x) { return x.m === m; }); }
  function ekle(m) { var l = lista(); if (!l.some(function (x) { return x.m === m; })) { l.push({ m: m, k: false }); kaydet(l); return true; } return false; }
  function cikar(m) { kaydet(lista().filter(function (x) { return x.m !== m; })); }
  function toast(t) { var d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1600); }

  function sekme(t) { document.querySelectorAll(".tabs a").forEach(function (a) { a.classList.toggle("on", a.dataset.t === t); }); }

  function kart(x) {
    return '<div class="mk" data-m="' + x.m + '"><div class="v" style="background-image:url(' + poster(x.m) + ')">' +
      '<span class="no">' + x.m + '</span><span class="sz">' + E(x.szerep) + '</span><span class="play">▶</span></div>' +
      '<button class="ekle' + (var_(x.m) ? " on" : "") + '" data-e="' + x.m + '" aria-label="Do seznamu záběrů">' + (var_(x.m) ? "✓" : "+") + '</button>' +
      '<div class="t"><b>' + E(x.nev) + '</b><i>' + E(x.kat) + '</i></div></div>';
  }

  function mozgasok() {
    sekme("m");
    var kats = []; D.mov.forEach(function (x) { if (kats.indexOf(x.kat) < 0) kats.push(x.kat); });
    var l = D.mov.filter(function (x) { return (!filtre.kat || x.kat === filtre.kat) && (!filtre.sz || x.szerep === filtre.sz); });
    var h = '<h1>80 nápadů na pohyb</h1><p class="alt">Každý vychází ze skutečné pózové karty a má 5sekundový ukázkový klip.</p>' +
      '<div class="giris">Ťukni na kartu: <b>uvidíš ukázkový klip</b> a dostaneš větu, kterou řekneš modelce či modelovi, i nastavení kamery. Tlačítkem <b>+</b> si pohyb přidáš do <b>seznamu záběrů</b>.</div>' +
      '<div class="filtre"><button class="chip' + (!filtre.sz ? " on" : "") + '" data-sz="">Vše</button>' +
      ["Úvod", "Střed", "Závěr"].map(function (s) { return '<button class="chip' + (filtre.sz === s ? " on" : "") + '" data-sz="' + s + '">' + s + '</button>'; }).join("") + '</div>' +
      '<div class="filtre"><button class="chip' + (!filtre.kat ? " on" : "") + '" data-kat="">Všechny kategorie</button>' +
      kats.map(function (k) { return '<button class="chip' + (filtre.kat === k ? " on" : "") + '" data-kat="' + E(k) + '">' + E(k) + '</button>'; }).join("") + '</div>' +
      '<p class="alt" style="margin-bottom:8px">' + l.length + ' pohybů</p><div class="izgara">' + l.map(kart).join("") + '</div>' +
      '<h2>PDF ke stažení</h2><div class="pdfs">' + D.pdf.map(function (p) { return '<a href="' + p.dosya + '" target="_blank" rel="noopener">' + E(p.ad) + '<span>PDF ↓</span></a>'; }).join("") + '</div>';
    app.innerHTML = h;
  }

  function detay(m) {
    var x = M[m]; if (!x) return;
    var d = document.createElement("div"); d.className = "det";
    d.innerHTML = '<div class="ic"><button class="kapat" aria-label="Zavřít">✕</button>' +
      '<video src="' + clip(m) + '" poster="' + poster(m) + '" autoplay muted loop playsinline controls></video><div class="gov">' +
      '<p class="alt">' + x.m + ' · ' + E(x.kat) + ' · ' + E(x.szerep) + '</p><h1>' + E(x.nev) + '</h1>' +
      '<div class="alan"><small>Pohyb (5 s)</small>' + E(x.mozdulat) + '</div>' +
      '<div class="alan mondd"><small>Řekni tohle</small>' + E(x.mondd) + '</div>' +
      '<div class="alan"><small>Kamera</small>' + E(x.kamera) + '</div>' +
      '<div class="alan"><small>Lichotivý tip</small>' + E(x.tipp) + '</div>' +
      '<p class="alt">Výchozí póza: pózová karta ' + E(x.card) + ' v Pózovníku</p>' +
      '<button class="btn" data-de="' + m + '">' + (var_(m) ? "✓ Je v seznamu záběrů" : "+ Do seznamu záběrů") + '</button></div></div>';
    document.body.appendChild(d); document.body.style.overflow = "hidden";
    d.addEventListener("click", function (ev) {
      if (ev.target === d || ev.target.classList.contains("kapat")) { d.remove(); document.body.style.overflow = ""; yenile(); }
      var b = ev.target.closest("[data-de]");
      if (b) { if (var_(m)) { cikar(m); b.textContent = "+ Do seznamu záběrů"; } else { ekle(m); b.textContent = "✓ Je v seznamu záběrů"; toast("Přidáno do seznamu"); } }
    });
  }

  function receptler() {
    sekme("r");
    app.innerHTML = '<h1>15 receptů na Reels</h1><p class="alt">Připravené k natáčení, načasované do rytmu: úvod, střed, závěr.</p>' +
      '<div class="giris">Vyber recept, ťukni na <b>Nahrát do seznamu záběrů</b> a na focení si odškrtávej, co už máš natočené. Při stříhání pak klipy jen poskládáš do rytmu.</div>' +
      D.rec.map(function (r) {
        return '<div class="rc"><h3>' + r.r + ' · ' + E(r.cim) + '</h3><p class="meta">' + E(r.hossz) + ' · ' + E(r.tempo) + '</p><p>' + E(r.cel) + '</p>' +
          r.lepesek.map(function (s) {
            var x = M[s.m] || {};
            return '<div class="adim"><div class="th" style="background-image:url(' + poster(s.m) + ')" data-m="' + s.m + '"></div><div><b>' + E(s.ido) + ' · ' + E(s.resz) + ' · ' + s.m + ' ' + E(x.nev || "") + '</b><p>' + E(s.mit) + '</p>' + (s.szoveg ? '<q>' + E(s.szoveg) + '</q>' : "") + '</div></div>';
          }).join("") +
          '<div class="alan"><small>Popisek</small><div class="felirat">' + E(r.felirat) + '</div></div>' +
          '<div class="alan"><small>Tip ke střihu</small>' + E(r.tipp) + '</div>' +
          '<button class="btn" data-rec="' + r.r + '">Nahrát do seznamu záběrů</button>' +
          '<button class="btn ikinci" data-cp="' + r.r + '">Zkopírovat popisek</button></div>';
      }).join("");
  }

  function listeS() {
    sekme("l");
    var l = lista();
    var h = '<h1>Seznam záběrů</h1><p class="alt">Tohle dnes na focení natočíš. Seznam zůstane v telefonu.</p>';
    if (!l.length) { app.innerHTML = h + '<p class="bos">Zatím je prázdný. Přidej pohyby tlačítkem <b>+</b>, nebo nahraj recept.</p><a class="btn" href="#/">Otevřít pohyby</a>'; return; }
    var kesz = l.filter(function (x) { return x.k; }).length;
    h += '<p class="alt" style="margin:8px 0">' + kesz + ' / ' + l.length + ' natočeno</p>' +
      l.map(function (it, i) {
        var x = M[it.m] || {};
        return '<div class="ls' + (it.k ? " kesz" : "") + '"><input type="checkbox" data-k="' + it.m + '"' + (it.k ? " checked" : "") + '>' +
          '<div class="th" style="background-image:url(' + poster(it.m) + ')" data-m="' + it.m + '"></div>' +
          '<div class="yuk" data-m="' + it.m + '"><b>' + (i + 1) + '. ' + E(x.nev) + '</b><i>' + it.m + ' · ' + E(x.szerep) + ' · ' + E(x.kamera).slice(0, 60) + '…</i></div>' +
          '<button class="sil" data-s="' + it.m + '" aria-label="Smazat">✕</button></div>';
      }).join("") +
      '<div class="alt-bar"><button data-act="kopya">Zkopírovat seznam</button><button data-act="sifir">Zrušit odškrtnutí</button><button data-act="bosalt">Vyprázdnit seznam</button></div>';
    app.innerHTML = h;
  }

  function ajandek() {
    sekme("a");
    var a = D.aj;
    app.innerHTML = '<p class="alt">Dárek</p><h1>' + E(a.cim) + '</h1><div class="giris">' + E(a.bevezeto) + '</div>' +
      a.beallitasok.map(function (b) {
        return '<div class="bl"><h3><span>' + b.n + '.</span>' + E(b.nev) + '</h3><p class="alt">' + E(b.mikor) + '</p><ol>' +
          b.lepesek.map(function (s) { return '<li>' + E(s) + '</li>'; }).join("") + '</ol><div class="hiba"><b>Častá chyba:</b> ' + E(b.hiba) + '</div></div>';
      }).join("") + '<p class="alt" style="margin:10px 0">' + E(a.zaro) + '</p>';
  }

  function yenile() {
    var h = location.hash.replace(/^#\/?/, "");
    window.scrollTo(0, 0);
    if (h === "receptek") receptler();
    else if (h === "lista") listeS();
    else if (h === "ajandek") ajandek();
    else if (/^M\d\d$/.test(h)) { mozgasok(); detay(h); }
    else mozgasok();
    sayac();
  }

  function kopyala(t, msg) {
    var ok = function () { toast(msg); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { prompt("Zkopíruj si:", t); });
    else prompt("Zkopíruj si:", t);
  }

  app.addEventListener("click", function (ev) {
    var t = ev.target;
    var c = t.closest(".chip");
    if (c) { if ("kat" in c.dataset) filtre.kat = c.dataset.kat; if ("sz" in c.dataset) filtre.sz = c.dataset.sz; mozgasok(); return; }
    var e = t.closest("[data-e]");
    if (e) { var m = e.dataset.e; if (var_(m)) cikar(m); else { ekle(m); toast("Přidáno do seznamu"); } e.classList.toggle("on", var_(m)); e.textContent = var_(m) ? "✓" : "+"; return; }
    var r = t.closest("[data-rec]");
    if (r) { var rc = D.rec.filter(function (x) { return x.r === r.dataset.rec; })[0], n = 0; rc.lepesek.forEach(function (s) { if (ekle(s.m)) n++; }); toast(n + " pohybů přidáno do seznamu"); return; }
    var cp = t.closest("[data-cp]");
    if (cp) { var rr = D.rec.filter(function (x) { return x.r === cp.dataset.cp; })[0]; kopyala(rr.felirat, "Popisek zkopírován"); return; }
    var k = t.closest("[data-k]");
    if (k) { var l = lista(); l.forEach(function (x) { if (x.m === k.dataset.k) x.k = k.checked; }); kaydet(l); listeS(); return; }
    var s = t.closest("[data-s]");
    if (s) { cikar(s.dataset.s); listeS(); return; }
    var act = t.closest("[data-act]");
    if (act) {
      var a = act.dataset.act, ll = lista();
      if (a === "kopya") kopyala(ll.map(function (x, i) { var y = M[x.m] || {}; return (i + 1) + ". " + x.m + " " + y.nev + " — " + y.mondd; }).join("\n"), "Seznam zkopírován");
      if (a === "sifir") { ll.forEach(function (x) { x.k = false; }); kaydet(ll); listeS(); }
      if (a === "bosalt" && confirm("Opravdu vyprázdnit seznam?")) { kaydet([]); listeS(); }
      return;
    }
    var mk = t.closest("[data-m]");
    if (mk) detay(mk.dataset.m);
  });

  window.addEventListener("hashchange", yenile);
  yenile();
})();
