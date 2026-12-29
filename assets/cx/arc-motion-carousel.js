/* Arc Motion Carousel · uso: <div data-cx="arc-motion-carousel"><img data-item ...></div> */
(function () {
  var poucoMov = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lerItens(el) {
    return [].slice.call(el.querySelectorAll(":scope > [data-item]")).map(function (it) {
      var d = it.dataset, t = it.tagName;
      return { el: it, d: d, img: d.imagem || (t === "IMG" ? it.getAttribute("src") : "") || "", video: d.video || (t === "VIDEO" ? it.getAttribute("src") || (it.querySelector("source") || {}).src : "") || "",
        poster: d.poster || it.getAttribute("poster") || "", titulo: d.titulo || it.getAttribute("alt") || "", texto: d.texto || "", link: d.link || it.getAttribute("href") || "" };
    });
  }
  function midia(m, cls) {
    cls = cls ? ' class="' + cls + '"' : "";
    return m.video ? '<video' + cls + ' src="' + m.video + '"' + (m.poster || m.img ? ' poster="' + (m.poster || m.img) + '"' : "") + ' muted loop playsinline preload="metadata"></video>'
      : '<img' + cls + ' src="' + m.img + '" alt="' + (m.titulo || "").replace(/"/g, "&quot;") + '" draggable="false">';
  }
  function num(v, p) { v = parseFloat(v); return isNaN(v) ? p : v; }
  function motor(el, n, aplicar, op) {
    op = op || {};
    var loop = op.loop !== false, pos = op.inicio || 0, alvo = pos, raf = 0, k = op.suave || .12, visivel = true, sobre = false, tAuto = 0;
    var passo = op.passo || function () { return el.clientWidth / 4; };
    function lim(v) { return loop ? v : Math.max(0, Math.min(n - 1, v)); }
    function rel(i, p) { var d = i - (p === undefined ? pos : p); if (loop) { d = ((d % n) + n) % n; if (d > n / 2) d -= n; } return d; }
    function quadro() { raf = 0; var d = alvo - pos; pos = (Math.abs(d) < .0008 || poucoMov) ? alvo : pos + d * k; aplicar(pos, rel); if (pos !== alvo) raf = requestAnimationFrame(quadro); }
    function mexer() { if (poucoMov) quadro(); else if (!raf) raf = requestAnimationFrame(quadro); }
    function atual() { return ((Math.round(alvo) % n) + n) % n; }
    var ultimo = -1;
    function ir(v) { alvo = lim(v); mexer(); var a = atual(); if (a !== ultimo) { ultimo = a; if (op.mudou) op.mudou(a); el.dispatchEvent(new CustomEvent("cx-slide", { detail: { indice: a } })); } agendar(); }
    var api = { rel: rel, atual: atual, ir: ir, prox: function () { ir(Math.round(alvo) + 1); }, ant: function () { ir(Math.round(alvo) - 1); },
      irPara: function (i) { ir(Math.round(alvo) + rel(i, Math.round(alvo))); }, redesenhar: function () { aplicar(pos, rel); }, get pos() { return pos; } };
    if (op.arrastar !== false) {
      var x0 = 0, a0 = 0, ativo = false, moveu = 0, pid = 0;
      el.style.touchAction = op.vertical ? "pan-x" : "pan-y";
      el.addEventListener("pointerdown", function (e) { if (e.button || e.target.closest("button,a,input,[data-sem-arraste]")) return; ativo = true; moveu = 0; pid = e.pointerId; x0 = op.vertical ? e.clientY : e.clientX; a0 = alvo; });
      el.addEventListener("pointermove", function (e) {
        if (!ativo) return; var dx = (op.vertical ? e.clientY : e.clientX) - x0; moveu = Math.max(moveu, Math.abs(dx));
        if (moveu > 6) { if (!el.classList.contains("is-arrastando")) { el.classList.add("is-arrastando"); try { el.setPointerCapture(pid); } catch (_) {} } alvo = lim(a0 - dx / passo() * (op.forca || 1)); mexer(); }
      });
      var soltar = function () { if (!ativo) return; ativo = false; el.classList.remove("is-arrastando"); if (moveu > 6) ir(Math.round(alvo)); };
      el.addEventListener("pointerup", soltar); el.addEventListener("pointercancel", soltar);
      el.addEventListener("click", function (e) { if (moveu > 6) { e.preventDefault(); e.stopPropagation(); moveu = 0; } }, true);
    }
    if (!el.hasAttribute("tabindex")) el.tabIndex = 0;
    el.addEventListener("keydown", function (e) {
      var a = op.vertical ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
      if (e.key === a[0]) { e.preventDefault(); api.ant(); } else if (e.key === a[1]) { e.preventDefault(); api.prox(); }
    });
    if (op.roda) {
      var acum = 0, trava = 0;
      el.addEventListener("wheel", function (e) {
        var d = op.roda === "horizontal" ? e.deltaX : (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY);
        if (!d || (op.roda === "horizontal" && Math.abs(e.deltaX) < Math.abs(e.deltaY))) return;
        var proximo = Math.round(alvo) + (d > 0 ? 1 : -1); if (!loop && (proximo < 0 || proximo > n - 1)) return;
        e.preventDefault(); acum += d; var agora = Date.now();
        if (Math.abs(acum) > 30 && agora - trava > 380) { trava = agora; acum = 0; ir(proximo); }
      }, { passive: false });
    }
    function agendar() {
      clearTimeout(tAuto); if (!op.auto || poucoMov || !visivel || sobre || document.hidden) return;
      tAuto = setTimeout(function () { if (!loop && Math.round(alvo) >= n - 1) ir(0); else api.prox(); }, op.auto);
    }
    if (op.auto) {
      if (op.pausar !== false) { el.addEventListener("pointerenter", function () { sobre = true; agendar(); }); el.addEventListener("pointerleave", function () { sobre = false; agendar(); }); }
      document.addEventListener("visibilitychange", agendar);
    }
    new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; el.classList.toggle("is-visivel", visivel); agendar(); }, { threshold: .2 }).observe(el);
    aplicar(pos, rel); ultimo = atual(); if (op.mudou) op.mudou(ultimo);
    return api;
  }
  function setas(el, api, cls) {
    var w = document.createElement("div"); w.className = cls || "cx-setas";
    w.innerHTML = '<button type="button" aria-label="Anterior"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button><button type="button" aria-label="Próximo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>';
    w.children[0].onclick = api.ant; w.children[1].onclick = api.prox; el.appendChild(w); return w;
  }
  function pontos(el, n, api, cls) {
    var w = document.createElement("div"); w.className = cls || "cx-pontos";
    for (var i = 0; i < n; i++) (function (i) { var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Ir para " + (i + 1)); b.onclick = function () { api.irPara(i); }; w.appendChild(b); })(i);
    el.appendChild(w); return function (a) { [].forEach.call(w.children, function (b, i) { b.classList.toggle("is-ativo", i === a); b.setAttribute("aria-current", i === a ? "true" : "false"); }); };
  }

  function preparar(el) {
    var o = el.dataset, its = lerItens(el), n = its.length, st = num(o.passo, 16), ea = num(o.escala, 1.12);
    el.classList.add("cx-amc"); el.style.setProperty("--cx-amc-w", num(o.largura, 220) + "px"); el.style.setProperty("--cx-amc-h", num(o.altura, 300) + "px"); el.style.setProperty("--cx-amc-grao", num(o.grao, .08));
    if (o.halo === "nao") el.classList.add("sem-halo"); if (o.regua === "nao") el.classList.add("sem-regua");
    var palco = document.createElement("div"); palco.className = "cx-amc-palco"; var roda = document.createElement("div"); roda.className = "cx-amc-roda"; palco.appendChild(roda);
    var reg = '<svg class="cx-amc-regua" viewBox="-100 -100 200 200" aria-hidden="true">'; for (var k = 0; k < 120; k++) { var an = k * 3 * Math.PI / 180, r1 = k % 5 ? 96 : 93; reg += '<line x1="' + (Math.sin(an) * r1).toFixed(2) + '" y1="' + (-Math.cos(an) * r1).toFixed(2) + '" x2="' + (Math.sin(an) * 99).toFixed(2) + '" y2="' + (-Math.cos(an) * 99).toFixed(2) + '"/>'; }
    roda.insertAdjacentHTML("beforeend", reg + "</svg>");
    its.forEach(function (m) { var c = document.createElement("div"); c.className = "cx-amc-card"; c.innerHTML = '<div class="cx-amc-in">' + midia(m) + "</div>"; roda.appendChild(c); m.el.remove(); });
    var tit = document.createElement("div"); tit.className = "cx-amc-tit"; palco.appendChild(tit); el.appendChild(palco);
    var cards = [].slice.call(roda.querySelectorAll(".cx-amc-card"));
    function raio() { return num(o.raioRoda, 0) || Math.max(420, Math.min(900, el.clientWidth * .62)); }
    function arrumar() { var R = raio(); el.style.setProperty("--cx-amc-R", R + "px"); }
    arrumar();
    var api = motor(palco, n, function (p, rel) {
      var R = raio(); roda.style.transform = "translate(-50%, 0) rotate(" + (-p * st).toFixed(3) + "deg)";
      cards.forEach(function (c, i) {
        var d = rel(i, p), a = Math.abs(d), ang = (p + d) * st, s = 1 + (ea - 1) * Math.max(0, 1 - a);
        c.style.transform = "rotate(" + ang.toFixed(3) + "deg) translateY(" + (-R).toFixed(0) + "px) scale(" + s.toFixed(3) + ")";
        c.style.opacity = Math.max(0, 1 - Math.max(0, a - 1.5) * .35).toFixed(2); c.style.zIndex = 50 - Math.round(a); c.classList.toggle("is-ativo", a < .5);
      });
    }, { passo: function () { return raio() * st * Math.PI / 180; }, auto: num(o.auto, 4) * 1000, suave: .08,
      mudou: function (i) { var m = its[i]; tit.innerHTML = m.link ? '<a href="' + m.link + '">' + m.titulo + "</a>" : "<span>" + m.titulo + "</span>"; tit.classList.remove("is-entrando"); void tit.offsetWidth; tit.classList.add("is-entrando"); } });
    cards.forEach(function (c, i) { c.addEventListener("click", function () { api.irPara(i); }); });
    if (o.setas !== "nao") setas(el, api, "cx-amc-setas");
    addEventListener("resize", function () { arrumar(); api.redesenhar(); });
  }
  function iniciar() { document.querySelectorAll('[data-cx="arc-motion-carousel"]').forEach(function (el) { if (!el.__cx) { el.__cx = 1; preparar(el); } }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
