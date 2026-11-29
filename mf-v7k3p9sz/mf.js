/* Pózovník™ — Balíčky minifocení */
(function () {
  var D = window.MF, app = document.getElementById("app"), P = {}, KEY = "pv-mf-v1";
  D.pk.forEach(function (p) { P[p.p] = p; });
  var E = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var img = function (id) { return "../img/" + id + ".jpg"; };
  var ft = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " Kč"; };
  function st() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function kay(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function sekme(t) { document.querySelectorAll(".tabs a").forEach(function (a) { a.classList.toggle("on", a.dataset.t === t); }); }
  function toast(t) { var d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1600); }
  function kopyala(t) {
    var ok = function () { toast("Zkopírováno ✓"); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { prompt("Zkopíruj si:", t); }); else prompt("Zkopíruj si:", t);
  }
  var SEK = [["diszlet", "Scéna"], ["kellekek", "Rekvizity"], ["menet", "Průběh & cena"], ["fotok", "Seznam fotek"], ["posztok", "Příspěvky"], ["uzenetek", "Zprávy"], ["tippek", "Tipy"]];

  function liste() {
    sekme("c");
    app.innerHTML = '<h1>6 hotových balíčků minifocení</h1><p class="alt">Plán scény, seznam rekvizit s českými cenami, seznam 10 fotek, příspěvky a zprávy.</p>' +
      '<div class="giris">Otevři balíček, <b>nakup rekvizity</b> (v seznamu si je odškrtáš), <b>postav scénu</b> podle půdorysu, pak si zkopíruj <b>příspěvky a zprávy</b> a naplň si kalendář.</div>' +
      D.pk.map(function (p) {
        return '<a class="pk" href="#/' + p.p + '"><div class="sw">' + p.szinek.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + '</div><div class="kp">' +
          p.fotolista.slice(0, 5).map(function (f) { return '<i style="background-image:url(' + img(f.card) + ')"></i>'; }).join("") +
          '</div><div class="t"><b>' + E(p.nev) + "</b><small>" + E(p.alcim) + "</small><br><small>📅 " + E(p.mikor) + "</small></div></a>";
      }).join("");
  }

  function sar(t, n) {
    var out = [], cur = "";
    t.split(/\s+/).forEach(function (w) { if (cur && cur.length + 1 + w.length > n) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim(); });
    if (cur) out.push(cur); return out;
  }
  function plan(p) {
    var R = { hatter: "#8A4E2C", kellek: "#C97A4A", ugyfel: "#E8B98F", kamera: "#161616", feny: "#F2C94C", ablak: "#7FB3D5", butor: "#A07855", novenyzet: "#6FA36F" };
    var s = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="100" height="100" fill="#f4ede3"/>';
    for (var i = 1; i < 10; i++) s += '<line x1="' + i * 10 + '" y1="0" x2="' + i * 10 + '" y2="100" stroke="#e3d6c6" stroke-width=".3"/><line x1="0" y1="' + i * 10 + '" x2="100" y2="' + i * 10 + '" stroke="#e3d6c6" stroke-width=".3"/>';
    p.alaprajz.forEach(function (a) {
      var c = R[a.t] || "#999", x = a.x * 10, y = a.y * 10, w = Math.max(a.w, .6) * 10, h = Math.max(a.h, .6) * 10;
      var dark = /kamera|hatter|butor/.test(a.t);
      s += (a.t === "ugyfel" || a.t === "feny") ? '<ellipse cx="' + (x + w / 2) + '" cy="' + (y + h / 2) + '" rx="' + w / 2 + '" ry="' + h / 2 + '" fill="' + c + '" opacity=".9"/>'
        : '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="1.5" fill="' + c + '" opacity=".92"/>';
      var L = sar(a.nev, Math.max(7, Math.floor(w / 1.45))), y0 = y + h / 2 + 1 - (L.length - 1) * 1.6;
      s += '<text font-size="2.6" text-anchor="middle" font-family="Segoe UI,Arial" font-weight="700" fill="' + (dark ? "#fff" : "#1d1a18") + '">' +
        L.map(function (l, i) { return '<tspan x="' + (x + w / 2) + '" y="' + (y0 + i * 3.2) + '">' + E(l) + "</tspan>"; }).join("") + "</text>";
    });
    return s + "</svg>";
  }

  function paket(p, sec) {
    sekme("c");
    sec = sec || "diszlet";
    var h = '<a class="alt" href="#/">‹ Všechny balíčky</a><h1 style="margin-top:8px">' + E(p.nev) + '</h1><p class="alt">' + E(p.alcim) + "</p>" +
      '<div class="alt-tabs">' + SEK.map(function (x) { return '<a href="#/' + p.p + "/" + x[0] + '" class="' + (x[0] === sec ? "on" : "") + '">' + x[1] + "</a>"; }).join("") + "</div>";
    var S = st(), ks = (S[p.p] = S[p.p] || {});
    if (sec === "diszlet") {
      h += '<div class="meta2"><div><small>Kdy</small>' + E(p.mikor) + "</div><div><small>Pro koho</small>" + E(p.kinek) + "</div><div><small>Místo</small>" + E(p.helyszin) + "</div><div><small>Světlo</small>" + E(p.feny) + "</div></div>" +
        '<div class="giris">' + E(p.hangulat) + "</div><h2>Barevná paleta</h2><div class=\"renkler\">" +
        p.szinek.map(function (c, i) { return '<div><i style="background:' + c + '"></i>' + E((p.szin_nevek || [])[i] || c) + "</div>"; }).join("") + "</div>" +
        '<h2>Půdorys (pohled shora)</h2><div class="plan">' + plan(p) + '</div><p class="alt">1 čtverec mřížky je cca 30 cm. Dole je fotoaparát.</p>' +
        '<h2>Jak scénu postavit</h2><ol class="liste">' + p.epites.map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ol>";
    } else if (sec === "kellekek") {
      var tot = 0, kesz = 0;
      h += '<p class="alt">Orientační ceny (2026). Odškrtni, co už máš: telefon si to zapamatuje.</p><div style="margin-top:8px">' +
        p.kellekek.map(function (k, i) {
          var t = (k.ar || 0) * (k.db || 1); tot += t; if (ks[i]) kesz += t;
          return '<label class="kl' + (ks[i] ? " ok" : "") + '"><input type="checkbox" data-k="' + i + '"' + (ks[i] ? " checked" : "") + "><span>" + E(k.nev) + " <small>" + (k.db || 1) + " ks · " + E(k.hol) + '</small></span><b class="ar">' + ft(t) + "</b></label>";
        }).join("") + '</div><div class="toplam"><span>Celkem</span><span>' + ft(tot) + '</span></div><p class="alt">Už pořízeno: ' + ft(kesz) + "</p>" +
        '<div class="bl" style="margin-top:10px"><h3>Ušetři</h3><p>' + E(p.koltseg_megjegyzes) + "</p></div>";
    } else if (sec === "menet") {
      var m = p.menet, a = p.arazas;
      h += '<div class="meta2"><div><small>Jedno focení</small>' + E(m.hossz) + " + " + E(m.puffer) + " rezerva</div><div><small>Jeden den</small>" + m.napi + " focení</div></div><p>" + E(m.beosztas) + "</p>" +
        '<h2>Tvorba harmonogramu</h2><div class="ctl">Začátek <input type="time" id="t0" value="' + (S._t0 || "09:00") + '"> Oběd po <input type="number" id="eb" min="0" max="20" value="' + Math.ceil(m.napi / 2) + '" style="width:60px"> foceních</div><div class="saat" id="saat"></div>' +
        '<button class="btn ikinci" id="kps">Zkopírovat termíny</button>' +
        '<h2>Cena</h2><div class="bl"><h3>' + E(a.ar) + "</h3><p>" + E(a.tartalom) + '</p><ul class="liste">' + (a.extra || []).map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + '</ul><p class="alt">Záloha: ' + E(a.foglalo) + "</p></div>" +
        '<div class="giris"><b>Tržba:</b> ' + E(a.bevetel) + "</div>";
    } else if (sec === "fotok") {
      var fk = (S[p.p + "_f"] = S[p.p + "_f"] || {});
      h += '<p class="alt">10 fotek s každým klientem podle karet z Pózovníku. Odškrtávej během focení.</p>' +
        p.fotolista.map(function (f, i) {
          return '<div class="lp"><div class="th" style="background-image:url(' + img(f.card) + ')"><span>' + (i + 1) + "</span></div><div><b>" + E(f.cad) + ' <small class="alt">' + f.card + "</small></b><p>" + E(f.mit) + '</p><label class="alt"><input type="checkbox" data-f="' + i + '"' + (fk[i] ? " checked" : "") + "> mám</label></div></div>";
        }).join("") + '<button class="btn ikinci" data-reset="f">Zrušit odškrtnutí</button>';
    } else if (sec === "posztok" || sec === "uzenetek") {
      var L = p[sec];
      h += '<p class="alt">' + (sec === "posztok" ? "Na Facebook a Instagram, v tomto pořadí." : "Do Messengeru, WhatsAppu nebo e-mailu.") + " Části v [hranatých závorkách] přepiš.</p>" +
        L.map(function (x, i) { return '<div class="metin"><h3>' + E(x.cim) + "</h3>" + (x.mikor ? '<small class="alt">' + E(x.mikor) + "</small>" : "") + "<pre>" + E(x.szoveg) + '</pre><button data-cp="' + sec + ":" + i + '">Kopírovat</button></div>'; }).join("");
    } else if (sec === "tippek") {
      h += '<h2>Zlaté tipy</h2><ul class="liste">' + p.tippek.map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ul>" +
        '<h2>Časté chyby</h2><ul class="liste">' + p.hibak.map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ul>";
    }
    kay(S);
    app.innerHTML = h;
    if (sec === "menet") { saatler(p); }
  }

  function saatler(p) {
    var t0 = document.getElementById("t0"), eb = document.getElementById("eb"), box = document.getElementById("saat");
    var dur = (parseInt(p.menet.hossz, 10) || 15) + (parseInt(p.menet.puffer, 10) || 5);
    function cizdir() {
      var S = st(); S._t0 = t0.value; kay(S);
      var hm = (t0.value || "09:00").split(":"), t = (+hm[0]) * 60 + (+hm[1]), out = [], txt = [];
      for (var i = 0; i < p.menet.napi; i++) {
        if (i === +eb.value && i > 0) { out.push('<div class="mola">Oběd 45 min</div>'); t += 45; }
        var s = ("0" + Math.floor(t / 60)).slice(-2) + ":" + ("0" + (t % 60)).slice(-2);
        out.push("<div>" + s + "</div>"); txt.push((i + 1) + ". " + s); t += dur;
      }
      box.innerHTML = out.join(""); box.dataset.txt = txt.join("\n");
    }
    t0.oninput = eb.oninput = cizdir; cizdir();
    document.getElementById("kps").onclick = function () { kopyala(box.dataset.txt); };
  }

  function hirdetes() {
    sekme("h");
    var H = D.hd;
    var h = '<p class="alt">Dárek</p><h1>' + E(H.cim) + '</h1><div class="giris">' + E(H.bevezeto) + "</div>" +
      '<div class="bl"><h3>Rozpočet</h3><p>' + E(H.keret) + "</p></div>" +
      '<h2>Příprava</h2><ul class="liste">' + H.elokeszites.map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ul>" +
      "<h2>Cílení</h2><div class=\"bl\"><p><b>Místo:</b> " + E(H.celzas.hely) + "</p><p><b>Věk:</b> " + E(H.celzas.kor) + "</p><p><b>Zájmy:</b> " + E((H.celzas.erdeklodes || []).join(", ")) + "</p><p><b>Vlastní publika:</b> " + E((H.celzas.egyeni || []).join(", ")) + "</p></div>" +
      "<h2>Plán na 7 dní</h2>" + H.napok.map(function (n) { return '<div class="gun"><b>' + E(n.nap) + "</b> · " + E(n.cel) + (n.keret ? ' <small class="alt">(' + E(n.keret) + ")</small>" : "") + "<ul>" + n.teendok.map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ul></div>"; }).join("") +
      "<h2>3 hotové reklamy</h2>" + H.hirdetesek.map(function (x, i) { return '<div class="metin"><h3>' + E(x.cim) + '</h3><small class="alt">' + E(x.tipus) + " · " + E(x.kreativ) + "</small><pre>" + E(x.szoveg) + '</pre><p class="alt">Titulek: ' + E(x.cim_sor) + " · Tlačítko: " + E(x.cta) + '</p><button data-cp="hd:' + i + '">Zkopírovat text</button></div>'; }).join("") +
      '<h2>Co sledovat</h2><ul class="liste">' + H.meres.map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ul>" +
      '<h2>Když je 4. den kalendář pořád poloprázdný</h2><ul class="liste">' + H.ha_nem_megy.map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ul>";
    app.innerHTML = h;
  }

  function pdf() {
    sekme("p");
    app.innerHTML = '<h1>PDF</h1><p class="alt">Celá sbírka balíčků v tisknutelné verzi.</p><div class="pdfs" style="margin-top:12px">' +
      D.pdf.map(function (p) { return '<a href="' + p.dosya + '" target="_blank" rel="noopener">' + E(p.ad) + "<span>PDF ↓</span></a>"; }).join("") + "</div>" +
      '<div class="giris"><b>Tip:</b> přidej si tuhle stránku na plochu a v den focení budeš mít seznam fotek na jedno ťuknutí.</div>';
  }

  function yenile() {
    var p = location.hash.replace(/^#\/?/, "").split("/");
    window.scrollTo(0, 0);
    if (p[0] === "hirdetes") hirdetes();
    else if (p[0] === "pdf") pdf();
    else if (P[p[0]]) paket(P[p[0]], p[1]);
    else liste();
  }

  app.addEventListener("click", function (ev) {
    var t = ev.target;
    var k = t.closest("[data-k]");
    if (k && k.tagName === "INPUT") { var p = location.hash.split("/")[1], S = st(); S[p] = S[p] || {}; S[p][k.dataset.k] = k.checked; kay(S); paket(P[p], "kellekek"); return; }
    var f = t.closest("[data-f]");
    if (f) { var p2 = location.hash.split("/")[1], S2 = st(); S2[p2 + "_f"] = S2[p2 + "_f"] || {}; S2[p2 + "_f"][f.dataset.f] = f.checked; kay(S2); return; }
    var r = t.closest("[data-reset]");
    if (r) { var p3 = location.hash.split("/")[1], S3 = st(); S3[p3 + "_f"] = {}; kay(S3); paket(P[p3], "fotok"); return; }
    var c = t.closest("[data-cp]");
    if (c) {
      var a = c.dataset.cp.split(":"), x;
      if (a[0] === "hd") x = D.hd.hirdetesek[+a[1]].szoveg; else x = P[location.hash.split("/")[1]][a[0]][+a[1]].szoveg;
      kopyala(x);
    }
  });
  window.addEventListener("hashchange", yenile);
  yenile();
})();
