/* Yoyo Tracks · Mídia Kit 2027 · v8 */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v)); };
  var reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var toque = window.matchMedia("(hover: none)").matches;
  var vh = innerHeight, vw = innerWidth;

  /* ---------- aviso ---------- */
  var aviso = $("#aviso"), tAviso;
  function avisar(t) { aviso.textContent = t; aviso.classList.add("on"); clearTimeout(tAviso); tAviso = setTimeout(function () { aviso.classList.remove("on"); }, 2400); }

  /* ---------- abertura: o sol nasce, o "yoyo" entra em foco e a logo voa para a hero ---------- */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  var intro = $("#intro"), introLogo = $("#intro-logo"), heroLogo = $("#hero-logo"), topo = $("#topo"), introFeita = false;
  function mostrarTudo() { heroLogo.style.opacity = ""; topo.classList.add("on"); document.body.style.overflow = ""; }
  function fimIntro() {
    if (introFeita) return; introFeita = true;
    var a = introLogo.getBoundingClientRect(), b = heroLogo.getBoundingClientRect();
    topo.classList.add("on");
    if (reduz || !b.width) { intro.classList.add("fora"); mostrarTudo(); return; }
    var s = b.width / a.width;
    introLogo.style.transition = "transform 1.1s cubic-bezier(.7,0,.2,1)";
    introLogo.style.transform = "translate(" + (b.left - a.left) + "px," + (b.top - a.top) + "px) scale(" + s + ")";
    intro.classList.add("voa");
    setTimeout(function () { heroLogo.style.transition = "none"; mostrarTudo(); intro.classList.add("fora"); }, 1120);
  }
  if (location.hash) { intro.classList.add("fora"); introFeita = true; mostrarTudo(); }
  else {
    heroLogo.style.opacity = "0";
    scrollTo(0, 0); document.body.style.overflow = "hidden";
    setTimeout(fimIntro, reduz ? 500 : 3000);
    intro.addEventListener("click", fimIntro);
  }

  /* ---------- menu ---------- */
  var mBtn = $(".menu-btn"), menu = $("#menu");
  function menuAbre(v) { menu.classList.toggle("aberto", v); mBtn.setAttribute("aria-expanded", v); }
  mBtn.addEventListener("click", function () { menuAbre(!menu.classList.contains("aberto")); });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menuAbre(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { menuAbre(false); fecharModal(); } });

  /* ---------- PT / EN ---------- */
  var EN = window.EN || {}, lang = "pt", trad = $$("[data-t]"), tituloPt = document.title;
  trad.forEach(function (el) { el._pt = el.innerHTML; });
  function idioma(l) {
    lang = l === "en" ? "en" : "pt";
    trad.forEach(function (el) { var en = EN[el.dataset.t]; el.innerHTML = lang === "en" && en ? en : el._pt; });
    document.documentElement.lang = lang === "en" ? "en" : "pt-BR";
    document.title = lang === "en" ? EN._titulo : tituloPt;
    $$("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.lang === lang); });
    try { localStorage.setItem("yoyo-lang", lang); } catch (e) {}
  }
  $$("[data-lang]").forEach(function (b) { b.addEventListener("click", function () { idioma(b.dataset.lang); lugar(tAt); requestAnimationFrame(rolar); }); });
  var pedida = (location.search.match(/[?&]lang=(pt|en)/) || [])[1];
  try { pedida = pedida || localStorage.getItem("yoyo-lang"); } catch (e) {}
  if (pedida === "en") idioma("en");

  /* ---------- copiar release ---------- */
  function textoDe(sel) { return $$(sel + " p").map(function (p) { return p.textContent.replace(/\s+/g, " ").trim(); }).join("\n\n"); }
  $$("[data-copiar]").forEach(function (b) {
    b.addEventListener("click", function () {
      var longa = b.dataset.copiar === "longa", en = lang === "en";
      var t = "Yoyo Tracks\n\n" + (longa ? textoDe(".cap-txt") : textoDe(".bio-texto"));
      var ok = function () { avisar(longa ? (en ? EN._bio : "Biografia copiada") : (en ? EN._rel : "Release copiado")); };
      var manual = function () { prompt(en ? EN._copie : "Copie o texto:", t); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, manual); else manual();
    });
  });

  /* ---------- lente do cursor: hero (foto -> laranja) e bio (retícula -> foto real) ---------- */
  $$(".lente").forEach(function (hf) {
    var tToque;
    function lente(e, r) { var b = hf.getBoundingClientRect(); hf.classList.add("ativo"); hf.style.setProperty("--mx", (e.clientX - b.left) + "px"); hf.style.setProperty("--my", (e.clientY - b.top) + "px"); hf.style.setProperty("--r", r + "px"); }
    function some() { hf.classList.remove("ativo"); hf.style.setProperty("--r", "0px"); }
    function raio() { return Math.round(Math.min(170, Math.max(110, hf.clientWidth * .2))); }
    hf.addEventListener("pointermove", function (e) { if (e.pointerType !== "touch") lente(e, raio()); });
    hf.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") some(); });
    hf.addEventListener("pointerdown", function (e) { if (e.pointerType !== "touch") return; lente(e, raio() * 1.2); clearTimeout(tToque); tToque = setTimeout(some, 1800); });
  });

  /* ---------- galeria em profundidade: fotos inteiras, sem filtro ---------- */
  var CENA = [ // [foto, x vw, y vh, largura px]
    ["r-e", -25, -4, 470], ["r-s", 26, 6, 470], ["clube", -20, 14, 720], ["n-1", 27, -6, 470],
    ["a-jimmy2", -6, 18, 700], ["r-i", -28, 2, 460], ["r-l", 24, 4, 420], ["o-4", -20, -14, 640],
    ["n-3", 27, 3, 480], ["e-4", -22, 12, 680], ["r-q", 8, -2, 470], ["n-2", -25, 2, 490]
  ];
  // duas cenas iguais: a das fotos e a da "câmera de calor", que só aparece dentro das letras
  var cenas = $$(".cc-cena"), fotosCena = [], PASSO = 700, fatorC = vw < 700 ? .56 : Math.min(1.25, vw / 1440);
  CENA.forEach(function (c, i) {
    var els = cenas.map(function (cena, k) {
      var f = document.createElement("figure"); f.className = "cc-foto"; f.style.width = Math.round(c[3] * fatorC) + "px";
      f.innerHTML = '<img src="assets/fotos/' + c[0] + (k ? "-q" : "") + '.jpg" alt="">';
      cena.appendChild(f); return f;
    });
    fotosCena.push({ els: els, img: els.map(function (f) { return f.firstChild; }), x: c[1] * (vw < 700 ? .7 : 1), y: c[2], z: -i * PASSO - 300 });
  });

  /* ---------- medidas e rolagem ---------- */
  var heroEl = $("#hero"), conceito = $("#conceito"), solSec = $(".solar-sec"), solSt = $(".solar-sticky"), solEl = $(".solar-sol"), solTx = $$(".solar-texto span"), fios = $$(".fio");
  function medir() { vh = innerHeight; vw = innerWidth; rolar(); }
  function prog(el) { var r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - vh)); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function rolar() {
    if (conceito) {
      var r = conceito.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) {
        var pc = prog(conceito), cam = pc * (CENA.length * PASSO + 200);
        fotosCena.forEach(function (o) {
          var z = o.z + cam, op = clamp((z + 3200) / 900) * (1 - clamp((z - 250) / 350));
          if (!o.img[0].naturalWidth || !o.img[1].naturalWidth) op = 0; // as duas versões entram juntas
          o.els.forEach(function (el) {
            el.style.opacity = op.toFixed(3); el.style.visibility = op <= 0 ? "hidden" : "visible";
            if (op > 0) el.style.transform = "translate3d(calc(-50% + " + o.x + "vw), calc(-50% + " + o.y + "vh), " + z.toFixed(1) + "px)";
          });
        });
      }
    }
    if (solSec) {
      var rs = solSec.getBoundingClientRect();
      if (rs.top < vh && rs.bottom > 0) {
        // parado até .1 (texto inteiro, sol atrás); depois as palavras se afastam, o sol cresce até tomar a tela e a foto surge nele
        var p = prog(solSec), k = clamp((p - .1) / .55), r0 = Math.min(vh * .3, vw * .34), rf = Math.hypot(vw, vh) / 2 + 4;
        k = k * k * (3 - 2 * k);
        solEl.style.clipPath = "circle(" + mix(r0, rf, k * k).toFixed(1) + "px at 50% 50%)";
        solTx[0].style.transform = "translateY(" + (-k * vh * .75).toFixed(1) + "px)"; solTx[1].style.transform = "translateY(" + (k * vh * .75).toFixed(1) + "px)";
        solSt.style.setProperty("--foto", clamp((p - .42) / .2).toFixed(3)); solSt.style.setProperty("--zoom", (1.14 - .14 * clamp((p - .42) / .5)).toFixed(4));
      }
    }
    fios.forEach(function (f) { var r = f.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) f.style.setProperty("--fp", reduz ? .5 : (f.closest(".rodape") ? .565 * clamp((vh - r.top) / 70) : clamp((vh - r.top) / vh)).toFixed(4)); });
    topo.classList.toggle("na-hero", scrollY < heroEl.offsetHeight - 90); topo.classList.toggle("rolou", scrollY > 6);
  }
  var pedido = false;
  addEventListener("scroll", function () { if (!pedido) { pedido = true; requestAnimationFrame(function () { pedido = false; rolar(); }); } }, { passive: true });
  addEventListener("resize", function () { clearTimeout(medir.t); medir.t = setTimeout(medir, 150); });
  addEventListener("load", medir);
  medir();

  /* ---------- contadores ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      var el = e.target, ate = +el.dataset.ate, t0 = performance.now(), dur = reduz ? 1 : 1600;
      (function passo(t) { var k = clamp((t - t0) / dur), v = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(ate * v); if (k < 1) requestAnimationFrame(passo); })(t0);
    });
  }, { threshold: .6 });
  $$(".conta").forEach(function (c) { io.observe(c); });

  /* ---------- vídeos automáticos só na tela ---------- */
  var ioV = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { if (v.preload === "none") v.preload = "auto"; var pr = v.play(); if (pr) pr.catch(function () {}); }
      else v.pause();
    });
  }, { threshold: .25 });
  $$("video[data-auto]").forEach(function (v) { ioV.observe(v); });

  /* ---------- entrada suave ---------- */
  var ioR = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); ioR.unobserve(e.target); } }); }, { threshold: .15 });
  $$(".num, .rede, .clipe, .faixas iframe").forEach(function (el) { el.classList.add("rev-in"); ioR.observe(el); });

  /* ---------- ouça: as três propostas juntas; o clique abre uma, com som ---------- */
  var ids = $("#ids"), idPs = $$(".id-p", ids);
  function fecharId(p) {
    if (!p.classList.contains("aberto")) return;
    p.classList.remove("aberto"); $(".id-player", p).innerHTML = ""; $(".id-abre", p).setAttribute("aria-expanded", "false");
  }
  idPs.forEach(function (p) {
    $(".id-abre", p).addEventListener("click", function () {
      idPs.forEach(fecharId);
      var pl = $(".id-player", p), f = document.createElement("iframe"), x = document.createElement("button");
      f.src = "https://www.youtube-nocookie.com/embed/" + p.dataset.yt + "?list=" + p.dataset.lista + "&autoplay=1&rel=0";
      f.title = $(".id-nome", p).textContent; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
      x.type = "button"; x.className = "id-fecha mono"; x.setAttribute("aria-label", "Fechar"); x.textContent = "✕";
      x.addEventListener("click", function () { fecharId(p); ids.classList.remove("tem"); $(".id-abre", p).focus(); });
      pl.appendChild(f); pl.appendChild(x);
      p.classList.add("aberto"); ids.classList.add("tem"); this.setAttribute("aria-expanded", "true"); x.focus({ preventScroll: true });
    });
  });

  /* ---------- letreiros: duplica a lista para o laço sem emenda ---------- */
  $$(".letreiro-anda").forEach(function (ul) {
    var d = $(".destaque", ul); if (d && vw <= 900) ul.insertBefore(d, ul.children[1]); /* no celular, Steve Aoki é o 2º */ if (d) d.innerHTML = "<b>" + d.textContent + "</b>";
    $$("li", ul).forEach(function (li) { var c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); ul.appendChild(c); });
    // nº ímpar de nomes: a 2ª metade inverteria as cores; fixa a cor de cada nome
    var n = ul.children.length / 2;
    $$("li", ul).forEach(function (li, i) { if (!li.classList.contains("destaque")) li.style.color = (i % n) % 2 ? "var(--cor)" : "var(--tinta)"; });
  });

  /* ---------- redes: barras do Spotify; rodapé: reflexo do sol na água ---------- */
  var eq = $(".rede-eq"), refl = $("#reflexo"), n;
  for (n = 0; eq && n < 18; n++) { var b1 = document.createElement("s"); b1.style.cssText = "--a:" + (.45 + .55 * Math.abs(Math.sin(n * 1.7))).toFixed(2) + ";animation-delay:-" + (n * .37 % 1.4).toFixed(2) + "s;animation-duration:" + (.9 + (n * .29 % .9)).toFixed(2) + "s"; eq.appendChild(b1); }
  for (n = 0; refl && n < 22; n++) { var b2 = document.createElement("s"); b2.style.cssText = "width:" + Math.round((190 - n * 5) * (.55 + .45 * Math.abs(Math.sin(n * 2.3)))) + "px;opacity:" + (.95 - n * .04).toFixed(2) + ";animation-delay:-" + (n * .43 % 3).toFixed(2) + "s;animation-duration:" + (2.4 + n * .31 % 1.6).toFixed(2) + "s"; refl.appendChild(b2); }

  /* ---------- clipes com som no modal ---------- */
  var modal = $("#modal"), mVid = $("video", modal);
  function fecharModal() { if (modal.hidden) return; mVid.pause(); mVid.removeAttribute("src"); mVid.load(); modal.hidden = true; }
  $$(".clipe").forEach(function (c) {
    c.addEventListener("click", function () { mVid.src = c.dataset.src; modal.hidden = false; mVid.muted = false; var p = mVid.play(); if (p) p.catch(function () {}); });
  });
  $(".modal-fechar").addEventListener("click", fecharModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) fecharModal(); });

  /* ---------- os sóis (biografia, booking e rodapé) nascem quando aparecem ---------- */
  // observa a seção (o semicírculo começa fora da tela, então não serve de alvo)
  var ioSol = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target._sol.classList.add("on"); ioSol.unobserve(e.target); } }); }, { threshold: .25 });
  [[".hist-sol", ".capitulos .cab"], [".rodape", ".rod-ceu"]].forEach(function (par) {
    var el = $(par[0]), alvo = $(par[1]); if (!el || !alvo) return;
    if (reduz) { el.classList.add("on"); return; }
    alvo._sol = el; ioSol.observe(alvo);
  });

  /* ---------- só na tela: onde ele toca (uma foto por palavra) e polaroides (três por vez) ---------- */
  function roda(el, ms, passo, segue) { // chama passo() a cada ms, só com o bloco na tela e sem o mouse em cima
    var vis = false, sobre = false;
    new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }, { threshold: .3 }).observe(el);
    el.addEventListener("pointerenter", function (e) { if (!segue && e.pointerType !== "touch") sobre = true; });
    el.addEventListener("pointerleave", function () { sobre = false; });
    var t; function arma() { clearInterval(t); if (!reduz) t = setInterval(function () { if (vis && !sobre && !document.hidden) passo(); }, ms); }
    arma(); return arma;
  }
  var tiras = $$(".tira"), tAt = 0;
  function lugar(i) { // cada par guarda a sua foto aberta; a palavra acende só para a da vez
    tAt = i; var par = tiras[i].parentNode;
    $$(".tira", par).forEach(function (f) { f.classList.toggle("on", f === tiras[i]); });
    $$(".loc-a b").forEach(function (b) { b.classList.toggle("on", +b.dataset.l === i); });
  }
  var tArma = roda($("#locais"), 2600, function () { lugar((tAt + 1) % tiras.length); }, true);
  tiras.forEach(function (f, i) { f.addEventListener("pointerenter", function () { lugar(i); tArma(); }); f.addEventListener("click", function () { lugar(i); tArma(); }); });
  lugar(0);

  var polas = $$(".pola"), polasEl = $("#polas"), pMeio = 1, GIRO = [-5, 3, -2.5, 5, -4, 2, 4, -3];
  function polaroides() {
    var n = polas.length;
    polas.forEach(function (p, i) {
      var d = ((i - pMeio) % n + n) % n; if (d > n / 2) d -= n;
      p.style.setProperty("--d", Math.max(-2, Math.min(2, d))); p.style.setProperty("--g", GIRO[i] + "deg");
      p.classList.toggle("meio", d === 0); p.classList.toggle("some", Math.abs(d) > 1); p.setAttribute("aria-hidden", Math.abs(d) > 1);
    });
  }
  function polaAnda(q) { pMeio = (pMeio + q + polas.length) % polas.length; polaroides(); }
  var pArma = roda(polasEl, 3200, function () { polaAnda(1); }), pX = null;
  $$("[data-pola]").forEach(function (b) { b.addEventListener("click", function () { polaAnda(+b.dataset.pola); pArma(); }); });
  polasEl.addEventListener("pointerdown", function (e) { pX = e.clientX; });
  addEventListener("pointerup", function (e) { if (pX === null) return; var dx = e.clientX - pX; pX = null; if (Math.abs(dx) > 40) { polaAnda(dx < 0 ? 1 : -1); pArma(); } });
  polaroides();

  /* ---------- se a placa de vídeo derrubar o WebGL, some o canvas e fica o degradê do CSS ---------- */
  document.addEventListener("webglcontextlost", function (e) { e.target.classList.add("caiu"); }, true);
  document.addEventListener("webglcontextrestored", function (e) { e.target.classList.remove("caiu"); }, true);

  /* ---------- Dubs & blends no celular: carrossel, um vídeo e metade do próximo ---------- */
  var clipesEl = $("#clipes");
  function clipesFim() { var x = clipesEl.scrollLeft, m = clipesEl.scrollWidth - clipesEl.clientWidth; $("[data-clipe='-1']").disabled = x < 8; $("[data-clipe='1']").disabled = x > m - 8; }
  $$("[data-clipe]").forEach(function (b) { b.addEventListener("click", function () { var f = clipesEl.children; clipesEl.scrollBy({ left: b.dataset.clipe * (f[1].offsetLeft - f[0].offsetLeft), behavior: "smooth" }); }); });
  clipesEl.addEventListener("scroll", clipesFim, { passive: true }); clipesFim();

  /* ---------- letreiros: só começam a andar quando a pessoa chega no bloco ---------- */
  var cred = $("#creditos"), ioL = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { cred.classList.add("anda"); ioL.disconnect(); } }, { rootMargin: "0px 0px " + (vw <= 900 ? "-55%" : "-35%") + " 0px" });
  ioL.observe($(".letreiro", cred));

  /* ---------- produtor / DJ: o lado em foco cresce e mostra a cor original ---------- */
  $$(".dna-lado").forEach(function (lado) {
    var duo = $("video:not(.dna-cor)", lado), cor = $(".dna-cor", lado);
    function liga() {
      if (cor.preload === "none") cor.preload = "auto";
      try { cor.currentTime = duo.currentTime || 0; } catch (e) {}
      var pr = cor.play(); if (pr) pr.catch(function () {});
      lado.classList.add("cor");
    }
    function desliga() { lado.classList.remove("cor"); setTimeout(function () { if (!lado.classList.contains("cor")) cor.pause(); }, 650); }
    lado.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") liga(); });
    lado.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") desliga(); });
    lado.addEventListener("click", function () { if (!toque) return; if (lado.classList.contains("cor")) desliga(); else { $$(".dna-lado.cor").forEach(function (o) { o.classList.remove("cor"); }); liga(); } });
  });

  /* ---------- pasta da biografia: passa sozinha e só para com o mouse (ou o dedo) em cima ---------- */
  var pAbas = $$(".pasta-abas .aba"), pIdx = $(".pasta-idx"), pAtual = 0, pastaEl = $("#pasta"), pSobre = false, pVis = false;
  function abrirCap(i, foco) {
    pAtual = (i + pAbas.length) % pAbas.length;
    pAbas.forEach(function (a, k) {
      var on = k === pAtual, pp = document.getElementById(a.getAttribute("aria-controls"));
      a.classList.toggle("ativa", on); a.setAttribute("aria-selected", on); a.tabIndex = on ? 0 : -1;
      pp.classList.toggle("ativo", on); if (on) pp.removeAttribute("inert"); else pp.setAttribute("inert", "");
    });
    if (pIdx) pIdx.textContent = String(pAtual + 1);
    var tira = $(".pasta-abas"), at = pAbas[pAtual];
    if (tira.scrollWidth > tira.clientWidth) tira.scrollTo({ left: at.offsetLeft, behavior: "smooth" });
    if (foco) at.focus();
  }
  function pastaEstado() { pastaEl.classList.toggle("anda", pVis); pastaEl.classList.toggle("parada", pSobre); }
  if (pastaEl) pastaEl.addEventListener("animationend", function (e) { if (e.animationName === "tempo") abrirCap(pAtual + 1); });
  if (pastaEl && !reduz) {
    var segura = function (v) { pSobre = v; pastaEstado(); };
    pastaEl.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") segura(true); });
    pastaEl.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") segura(false); });
    document.addEventListener("pointerdown", function (e) { if (e.pointerType === "touch") segura(pastaEl.contains(e.target)); });
    pastaEl.addEventListener("focusin", function (e) { if (e.target.matches(":focus-visible")) segura(true); });
    pastaEl.addEventListener("focusout", function () { if (!pastaEl.matches(":hover")) segura(false); });
    new IntersectionObserver(function (es) {
      pVis = es[0].isIntersecting; if (!pVis && toque) pSobre = false; pastaEstado();
    }, { threshold: .35 }).observe(pastaEl);
  }
  pAbas.forEach(function (a, i) {
    a.addEventListener("click", function () { abrirCap(i); });
    a.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
      if (d) { e.preventDefault(); abrirCap(i + d, true); }
    });
  });
  $$(".pasta-nav [data-passo]").forEach(function (b) { b.addEventListener("click", function () { abrirCap(pAtual + +b.dataset.passo); }); });
  var relogio = $("#relogio");
  if (relogio) {
    var fmt = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    var bate = function () { relogio.textContent = fmt.format(new Date()); };
    bate(); setInterval(bate, 1000);
  }

})();
