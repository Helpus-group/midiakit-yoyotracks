/* Yoyotracks · Mídia Kit 2027 · v2 */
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

  /* ---------- abertura: a bola cai como ioiô, o "yoyo" encaixa e a logo voa para a hero ---------- */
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

  /* ---------- copiar release ---------- */
  function textoDe(sel) { return $$(sel + " p").map(function (p) { return p.textContent.replace(/\s+/g, " ").trim(); }).join("\n\n"); }
  $$("[data-copiar]").forEach(function (b) {
    b.addEventListener("click", function () {
      var longa = b.dataset.copiar === "longa";
      var t = "Yoyotracks\n\n" + (longa ? textoDe(".cap-txt") : textoDe(".bio-texto"));
      var ok = function () { avisar(longa ? "Biografia copiada" : "Release copiado"); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, function () { prompt("Copie o texto:", t); });
      else prompt("Copie o texto:", t);
    });
  });

  /* ---------- hero: lente que revela a foto natural (cursor) ---------- */
  var hf = $("#hero-foto");
  function lente(x, y, r) { hf.style.setProperty("--mx", x + "px"); hf.style.setProperty("--my", y + "px"); hf.style.setProperty("--r", r + "px"); }
  if (hf) {
    var raio = function () { return Math.round(Math.min(170, Math.max(110, hf.clientWidth * .2))); };
    hf.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var r = hf.getBoundingClientRect(); hf.classList.add("ativo"); lente(e.clientX - r.left, e.clientY - r.top, raio());
    });
    hf.addEventListener("pointerleave", function () { hf.classList.remove("ativo"); hf.style.setProperty("--r", "0px"); });
    var tToque;
    hf.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "touch") return;
      var r = hf.getBoundingClientRect(); hf.classList.add("ativo"); lente(e.clientX - r.left, e.clientY - r.top, raio() * 1.2);
      clearTimeout(tToque); tToque = setTimeout(function () { hf.classList.remove("ativo"); hf.style.setProperty("--r", "0px"); }, 1800);
    });
    if (toque) $(".hf-dica", hf).textContent = "Toque na foto";
  }

  /* ---------- "Guto Guerra" com letras que deformam e deixam eco laranja (ref. Linda) ---------- */
  var letras = [];
  $$(".letras .l1, .letras .l2").forEach(function (linha) {
    var t = linha.textContent; linha.textContent = "";
    t.split("").forEach(function (ch) {
      var le = document.createElement("span"); le.className = "le"; le.setAttribute("aria-hidden", "true");
      le.innerHTML = '<span class="e2">' + ch + '</span><span class="e1">' + ch + '</span><span class="m">' + ch + "</span>";
      linha.appendChild(le); letras.push(le);
    });
  });
  var bio = $(".bio"), ult = null, tParado;
  function zeraLetras() { letras.forEach(function (le) { $$("span", le).forEach(function (s) { s.style.transform = ""; }); }); }
  if (bio && !reduz) bio.addEventListener("pointermove", function (e) {
    var r = bio.getBoundingClientRect();
    bio.style.setProperty("--mx", (e.clientX - r.left) + "px"); bio.style.setProperty("--my", (e.clientY - r.top) + "px");
    if (ult) {
      var vx = clamp(e.clientX - ult.x, -60, 60), vy = clamp(e.clientY - ult.y, -60, 60);
      letras.forEach(function (le) {
        var q = le.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2;
        var d = Math.hypot(e.clientX - cx, e.clientY - cy), f = Math.exp(-(d * d) / (2 * 220 * 220));
        if (f < .02) return;
        var dx = vx * f * 1.2, dy = vy * f * 1.2;
        le.children[2].style.transform = "translate(" + dx * .35 + "px," + dy * .35 + "px) skewX(" + (-dx * .35) + "deg) scaleY(" + (1 + Math.abs(dy) * .004) + ")";
        le.children[1].style.transform = "translate(" + dx * .8 + "px," + dy * .8 + "px) skewX(" + (-dx * .5) + "deg)";
        le.children[0].style.transform = "translate(" + dx * 1.4 + "px," + dy * 1.4 + "px) skewX(" + (-dx * .7) + "deg)";
      });
    }
    ult = { x: e.clientX, y: e.clientY };
    clearTimeout(tParado); tParado = setTimeout(zeraLetras, 120);
  });
  if (bio) bio.addEventListener("pointerleave", function () { ult = null; zeraLetras(); });

  /* ---------- conceito: fotos em camadas de profundidade (ref. Substance) ---------- */
  var CENA = [
    ["r-e-d", -30, -18, 230], ["e-1-d", 26, 14, 300], ["r-s-d", 32, -22, 210], ["clube-d", -28, 20, 320],
    ["r-l-d", -6, -30, 190], ["e-3-d", 30, 22, 280], ["r-o-d", -34, -4, 220], ["a-jimmy2-d", 8, 28, 300],
    ["r-v-d", 24, -12, 200], ["e-4-d", -24, 26, 290], ["o-14-d", 36, 4, 180], ["r-h-d", -10, -26, 330]
  ];
  var cena = $(".cc-cena"), fotosCena = [], PASSO = 700;
  CENA.forEach(function (c, i) {
    var f = document.createElement("figure"); f.className = "cc-foto";
    var w = vw < 700 ? c[3] * .62 : c[3];
    f.style.width = w + "px"; f.style.aspectRatio = /^(e-|clube|a-|r-h)/.test(c[0]) ? "3 / 2" : "3 / 4";
    f.innerHTML = '<img src="assets/fotos/' + c[0] + '.jpg" alt="" loading="lazy"><span>(' + String(i + 1).padStart(2, "0") + ")</span>";
    cena.appendChild(f);
    fotosCena.push({ el: f, x: c[1] * (vw < 700 ? .8 : 1), y: c[2], z: -i * PASSO - 300 });
  });
  var ccN = $(".cc-n");

  /* ---------- artistas: galeria que corre ao lado (ref. Esfera) ---------- */
  var art = $(".artistas"), trilho = $(".art-trilho"), artFs = $$(".art-f"), artW = 0, artVis = 0, artIdx = -1;
  var artProg = $(".art-prog");
  var artNome = $(".art-nome"), artInfo = $(".art-info"), artN = $(".art-idx b");
  $(".art-idx").lastChild.textContent = " / " + String(artFs.length).padStart(2, "0");

  /* ---------- medidas ---------- */
  var conceito = $("#conceito");
  function medir() {
    vh = innerHeight; vw = innerWidth;
    if (trilho) {
      var ultima = artFs[artFs.length - 1];
      artW = ultima.offsetLeft + ultima.offsetWidth + 60;
      artVis = trilho.parentElement.clientWidth - (vw > 900 ? $(".art-painel").offsetWidth : 0);
      art.style.height = Math.max(vh * 1.2, artW - artVis + vh) + "px";
    }
    rolar();
  }

  /* ---------- rolagem ---------- */
  var pilSec = $(".pilula-sec"), pilSticky = $(".pilula-sticky");
  function prog(el) { var r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - vh)); }
  function rolar() {
    if (conceito) {
      var r = conceito.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) {
        var pc = prog(conceito), cam = pc * (CENA.length * PASSO + 200);
        fotosCena.forEach(function (o) {
          var z = o.z + cam, op = clamp((z + 3200) / 900) * (1 - clamp((z - 250) / 350));
          o.el.style.opacity = op.toFixed(3);
          o.el.style.visibility = op <= 0 ? "hidden" : "visible";
          if (op > 0) o.el.style.transform = "translate3d(calc(-50% + " + o.x + "vw), calc(-50% + " + o.y + "vh), " + z.toFixed(1) + "px)";
        });
        ccN.textContent = String(Math.min(6, Math.floor(pc * 6) + 1)).padStart(2, "0");
      }
    }
    if (pilSec) {
      var pp = prog(pilSec);
      pilSticky.style.setProperty("--pp", clamp((pp - .05) / .75).toFixed(3));
      pilSticky.style.setProperty("--px", (-(pp - .5) * vw * .5).toFixed(1) + "px");
    }
    if (art && trilho) {
      var pa = prog(art), dx = -pa * Math.max(0, artW - artVis);
      if (artProg) artProg.style.setProperty("--ap", pa.toFixed(3));
      trilho.style.transform = "translate3d(" + dx.toFixed(1) + "px,0,0)";
      var centro = artVis * .45 - dx, melhor = 0, dist = 1e9;
      artFs.forEach(function (f, i) { var c = f.offsetLeft + f.offsetWidth / 2, d = Math.abs(c - centro); if (d < dist) { dist = d; melhor = i; } });
      if (melhor !== artIdx) {
        artIdx = melhor; var f = artFs[melhor];
        artNome.textContent = f.dataset.nome; artInfo.textContent = f.dataset.info; artN.textContent = String(melhor + 1).padStart(2, "0");
      }
    }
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
  $$(".num, .rede, .clipe, .acc-item, .difs li, .tabela div").forEach(function (el) { el.classList.add("rev-in"); ioR.observe(el); });

  /* ---------- fotos com filtro: a cor natural aparece no hover ---------- */
  $$(".foto-duo img[data-cor]").forEach(function (img) {
    img.parentElement.addEventListener("mouseenter", function () {
      if (img.nextElementSibling && img.nextElementSibling.classList.contains("cor")) return;
      var c = document.createElement("img"); c.className = "cor"; c.src = img.dataset.cor; c.alt = "";
      c.style.height = img.offsetHeight + "px"; c.style.objectFit = "cover";
      img.insertAdjacentElement("afterend", c);
    }, { once: true });
  });

  /* ---------- abas do Ouça + YouTube sob demanda ---------- */
  var abas = $$('.abas [role="tab"]');
  function abrirAba(b) {
    abas.forEach(function (x) { var on = x === b; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute("aria-controls")).hidden = !on; });
    $$(".painel-video iframe").forEach(function (f) { if (f.closest(".painel").hidden) { var pv = f.parentElement; pv.removeChild(f); montarCapa(pv); } });
  }
  abas.forEach(function (b, i) {
    b.addEventListener("click", function () { abrirAba(b); });
    b.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0; if (!d) return;
      e.preventDefault(); var n = abas[(i + d + abas.length) % abas.length]; n.focus(); abrirAba(n);
    });
  });
  function montarCapa(pv) {
    pv.style.backgroundImage = "url(https://i.ytimg.com/vi/" + pv.dataset.yt + "/hqdefault.jpg)";
    var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Tocar vídeo"); b.innerHTML = "<span>▶</span>";
    b.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + pv.dataset.yt + "?list=" + pv.dataset.lista + "&autoplay=1&rel=0";
      f.title = "YouTube"; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
      pv.innerHTML = ""; pv.appendChild(f);
    });
    pv.appendChild(b);
  }
  $$(".painel-video").forEach(montarCapa);

  /* ---------- clipes com som no modal ---------- */
  var modal = $("#modal"), mVid = $("video", modal);
  function fecharModal() { if (modal.hidden) return; mVid.pause(); mVid.removeAttribute("src"); mVid.load(); modal.hidden = true; }
  $$(".clipe").forEach(function (c) {
    c.addEventListener("click", function () { mVid.src = c.dataset.src; modal.hidden = false; mVid.muted = false; var p = mVid.play(); if (p) p.catch(function () {}); });
  });
  $(".modal-fechar").addEventListener("click", fecharModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) fecharModal(); });

  /* ---------- semicírculos e a bola do booking entram quando aparecem ---------- */
  // observa a seção (o semicírculo começa fora da tela, então não serve de alvo)
  var ioSol = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target._sol.classList.add("on"); ioSol.unobserve(e.target); } }); }, { threshold: .25 });
  [[".bio-sol", ".bio-nome"], [".hist-sol", ".capitulos .cab"], [".booking", ".bk-grade"]].forEach(function (par) {
    var el = $(par[0]), alvo = $(par[1]); if (!el || !alvo) return;
    if (reduz) { el.classList.add("on"); return; }
    alvo._sol = el; ioSol.observe(alvo);
  });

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

  /* ---------- pasta da biografia: abas, setas e relógio de Brasília ---------- */
  var pAbas = $$(".pasta-abas .aba"), pIdx = $(".pasta-idx"), pAtual = 0;
  function abrirCap(i, foco) {
    pAtual = (i + pAbas.length) % pAbas.length;
    pAbas.forEach(function (a, k) {
      var on = k === pAtual, pp = document.getElementById(a.getAttribute("aria-controls"));
      a.classList.toggle("ativa", on); a.setAttribute("aria-selected", on); a.tabIndex = on ? 0 : -1;
      pp.classList.toggle("ativo", on); if (on) pp.removeAttribute("inert"); else pp.setAttribute("inert", "");
    });
    if (pIdx) pIdx.textContent = String(pAtual + 1).padStart(2, "0");
    if (foco) pAbas[pAtual].focus();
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

  /* ---------- créditos em acordeão: um aberto por vez ---------- */
  var accItens = $$(".acc-item");
  accItens.forEach(function (it) {
    var b = $(".acc-btn", it), corpo = $(".acc-corpo", it);
    b.addEventListener("click", function () {
      var abrir = !it.classList.contains("aberto");
      accItens.forEach(function (o) {
        var on = o === it && abrir;
        o.classList.toggle("aberto", on); $(".acc-btn", o).setAttribute("aria-expanded", on);
        if (on) $(".acc-corpo", o).removeAttribute("inert"); else $(".acc-corpo", o).setAttribute("inert", "");
      });
    });
  });

  /* ---------- diferenciais: a foto dele aparece e segue o cursor ---------- */
  var difs = $("#difs"), difFoto = $(".dif-foto"), difImg = difFoto && $("img", difFoto);
  if (difs && difFoto && !toque) {
    $$("li[data-foto]", difs).forEach(function (li) { var i = new Image(); i.src = li.dataset.foto; });
    var alvo = { x: 0, y: 0 }, pos = { x: 0, y: 0 }, vel = 0, anda = false;
    var passoF = function () {
      var dx = alvo.x - pos.x, dy = alvo.y - pos.y;
      pos.x += dx * .16; pos.y += dy * .14; vel += (dy * .025 - vel) * .2;
      difFoto.style.setProperty("--fx", pos.x.toFixed(1) + "px"); difFoto.style.setProperty("--fy", pos.y.toFixed(1) + "px");
      difFoto.style.setProperty("--fr", clamp(vel, -8, 8).toFixed(2) + "deg");
      if (anda) requestAnimationFrame(passoF);
    };
    $$("li[data-foto]", difs).forEach(function (li) {
      li.addEventListener("pointerenter", function (e) {
        if (difImg.getAttribute("src") !== li.dataset.foto) difImg.src = li.dataset.foto;
        if (!difFoto.classList.contains("on")) { pos.x = alvo.x = colunaX(); pos.y = alvo.y = limitaY(e.clientY); }
        difFoto.classList.add("on");
        if (!anda) { anda = true; requestAnimationFrame(passoF); }
      });
    });
    var colunaX = function () { var r = difs.getBoundingClientRect(); return r.right - Math.min(320, Math.max(200, innerWidth * .21)) / 2 - 20; };
    var limitaY = function (y) { var r = difs.getBoundingClientRect(), h = Math.min(320, Math.max(200, innerWidth * .21)) * 1.25; return clamp(y, r.top + h / 2, r.bottom - h / 2); };
    difs.addEventListener("pointermove", function (e) { alvo.x = colunaX(); alvo.y = limitaY(e.clientY); });
    difs.addEventListener("pointerleave", function () { difFoto.classList.remove("on"); setTimeout(function () { if (!difFoto.classList.contains("on")) anda = false; }, 400); });
    addEventListener("scroll", function () { if (difFoto.classList.contains("on") && !difs.matches(":hover")) difFoto.classList.remove("on"); }, { passive: true });
  }

  /* ---------- rodapé: a bola da logo desce e volta como um ioiô ---------- */
  var rod = $("#rod-logo");
  if (rod && !reduz) {
    var bola = $(".yo-bola", rod);
    var soltar = function () { if (rod.classList.contains("solta")) return; rod.classList.add("solta"); };
    bola.addEventListener("animationend", function () { rod.classList.remove("solta"); });
    new IntersectionObserver(function (es) { if (es[0].isIntersecting) soltar(); }, { threshold: .7 }).observe(rod);
    rod.addEventListener("mouseenter", soltar);
    rod.addEventListener("click", soltar);
    rod.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); soltar(); } });
  }
})();
