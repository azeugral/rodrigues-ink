(function () {
  var d = document, WA = '5583981111384';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: o tempo passa, a arte fica ----------
     Uma luz dourada corre pela moldura do quadro-relógio (por fora da peça), acende as marcas e revela a próxima peça com borda suave.
     Duas camadas fixas (nada é criado ou apagado no meio da troca); a próxima peça só começa
     a ser revelada depois de decodificada, então nunca aparece fundo preto. Varredura de 2 s,
     peça parada por 3,8 s; o relógio pausa fora da tela, com a aba escondida, e não acelera na volta. */
  var hero = d.getElementById('inicio');
  var OB = [{"n": "espartano", "p": "Espartano", "e": "Realismo preto e cinza", "h": 10, "s": "numa sessão", "alt": "Elmo de espartano em realismo preto e cinza tatuado no braço"}, {"n": "looney", "p": "Looney Tunes", "e": "Fechamento de perna", "h": 20, "s": "em 4 sessões", "alt": "Perna fechada com personagens dos Looney Tunes em preto e cinza"}, {"n": "dragao", "p": "Dragão", "e": "Preto e cinza com flores", "h": 8, "s": "em 2 sessões", "alt": "Dragão em preto e cinza com flores vermelhas tatuado no quadril"}, {"n": "mariposa", "p": "Mariposa e lótus", "e": "Realismo preto e cinza", "h": 6, "s": "numa sessão", "alt": "Mariposa, flor de lótus e cristais tatuados na perna"}, {"n": "jogo", "p": "Azar no jogo", "e": "Realismo preto e cinza", "h": 5, "s": "numa sessão", "alt": "Cartas, roleta e dados em realismo tatuados no braço"}, {"n": "oriental", "p": "Dragão oriental", "e": "Coxa inteira", "h": 8, "s": "em 3 sessões", "alt": "Dragão oriental tatuado na coxa"}, {"n": "familia", "p": "Família", "e": "Traço fino e sombra", "h": 5, "s": "numa sessão", "alt": "Rosas e a palavra família tatuadas no braço"}];
  var VARRE = 2000, PARADA = 3800, BORDA = 34;
  var jan = d.getElementById('rJan'), luz = d.getElementById('rLuz'), rel = jan.parentNode;
  var marcas = [].slice.call(jan.querySelectorAll('.r-marcas line'));
  /* ponto da moldura no ângulo a (0° = 12 h, sentido horário), no meio da faixa entre a peça e a borda */
  function naMoldura(a) {
    var r = a * Math.PI / 180, dx = Math.sin(r), dy = -Math.cos(r);
    var pad = jan.offsetLeft, w = jan.offsetWidth / 2 + pad / 2, h = jan.offsetHeight / 2 + pad / 2;
    var t = Math.min(dx ? w / Math.abs(dx) : 1e9, dy ? h / Math.abs(dy) : 1e9);
    return [rel.clientWidth / 2 + dx * t, rel.clientHeight / 2 + dy * t];
  }
  var hPeca = d.getElementById('hPeca'), hEst = d.getElementById('hEst'), hHoras = d.getElementById('hHoras'), hSes = d.getElementById('hSes');
  var fPeca = d.getElementById('fPeca'), fTempo = d.getElementById('fTempo');
  var base = d.getElementById('hImg');
  var vem = base.cloneNode(false);
  vem.removeAttribute('id'); vem.removeAttribute('fetchpriority'); vem.className = 'oculta';
  base.parentNode.insertBefore(vem, base.nextSibling);
  var atual = 0, vis = true;
  /* máscara cônica calculada aqui, ponto a ponto (sem calc nem ângulo negativo, igual no Safari e no Chrome):
     opaco atrás da borda que avança, degradê de BORDA graus à frente, e o início da volta entra suave (k) */
  function mascara(im, a, k) {
    var s = [];
    for (var g = 0; g <= 360; g += 6) {
      var frente = Math.min(1, Math.max(0, (a + BORDA - g) / BORDA));
      var inicio = Math.min(1, k + (1 - k) * g / BORDA);
      s.push('rgba(0,0,0,' + (frente * inicio).toFixed(3) + ') ' + g + 'deg');
    }
    var m = 'conic-gradient(from 0deg at 50% 50%,' + s.join(',') + ')';
    im.style.webkitMaskImage = m; im.style.maskImage = m;
  }
  function suave(t) { return -(Math.cos(Math.PI * t) - 1) / 2; }
  function pronta(im) { return im.decode ? im.decode().catch(function () {}) : Promise.resolve(); }
  function carrega(im, o) {
    im.src = 'img/h/' + o.n + '.webp'; im.alt = o.alt;
    return im.complete && im.naturalWidth ? pronta(im) : new Promise(function (ok) { im.onload = function () { pronta(im).then(ok); }; im.onerror = ok; });
  }
  function textos(o) {
    fPeca.classList.add('troca');
    setTimeout(function () {
      hPeca.textContent = o.p; hEst.textContent = o.e; hSes.textContent = o.s;
      fPeca.classList.remove('troca');
    }, 380);
  }
  function varrer(o, fim) {
    mascara(vem, -BORDA, 0); vem.className = 'vem';
    luz.classList.add('anda');
    textos(o);
    var p = 0, ult = null, h0 = parseInt(hHoras.textContent, 10) || 1;
    function passo(t) {
      var dt = ult === null ? 0 : Math.min(t - ult, 34); ult = t;   /* teto por quadro: a aba voltando não pula a animação */
      p = Math.min(p + dt / VARRE, 1);
      var e = suave(p), a = -BORDA + e * (360 + BORDA);
      mascara(vem, a, Math.min(1, Math.max(0, (a - 300) / 60)));
      vem.style.transform = 'scale(' + (1.045 - .045 * e).toFixed(4) + ')';
      var ap = Math.max(0, a + BORDA / 2), xy = naMoldura(ap);
      luz.style.translate = xy[0].toFixed(1) + 'px ' + xy[1].toFixed(1) + 'px';
      for (var k = 0; k < 60; k++) marcas[k].classList.toggle('aceso', k * 6 <= ap);
      hHoras.textContent = Math.max(1, Math.round(h0 + (o.h - h0) * suave(Math.min(Math.max((p - .2) / .7, 0), 1))));
      if (p < 1) { requestAnimationFrame(passo); return; }
      /* a camada revelada vira a base; a antiga fica escondida e já recebe a próxima peça */
      vem.className = 'ativa'; vem.style.webkitMaskImage = ''; vem.style.maskImage = ''; vem.style.transform = '';
      base.className = 'oculta';
      var t = base; base = vem; vem = t;
      luz.classList.remove('anda');
      marcas.forEach(function (m) { m.classList.remove('aceso'); });   /* apagam devagar pela transição */
      fim();
    }
    requestAnimationFrame(passo);
  }
  function proxima() {
    if (!vis || d.hidden) { setTimeout(proxima, 400); return; }
    var i = (atual + 1) % OB.length, o = OB[i];
    carrega(vem, o).then(function () {
      atual = i;
      varrer(o, function () {
        carrega(vem, OB[(atual + 1) % OB.length]);   /* pré-decodifica a seguinte durante a parada */
        setTimeout(proxima, PARADA);
      });
    });
  }
  if (!reduz) {
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(jan);
    OB.forEach(function (o) { var im = new Image(); im.src = 'img/h/' + o.n + '.webp'; });
    carrega(vem, OB[1]);
    setTimeout(proxima, 2600);
  }
  requestAnimationFrame(function () { setTimeout(function () { hero.classList.add('pronto'); }, 30); });

  /* ---------- topo e gaveta ---------- */
  var topo = d.getElementById('topo'), gav = d.getElementById('gaveta'), burger = d.getElementById('burger');
  function rolar() { topo.classList.toggle('solido', scrollY > 30); }
  addEventListener('scroll', rolar, { passive: true }); rolar();
  function gaveta(a) { gav.hidden = !a; burger.setAttribute('aria-expanded', a); burger.setAttribute('aria-label', a ? 'Fechar menu' : 'Abrir menu'); d.body.style.overflow = a ? 'hidden' : ''; }
  burger.addEventListener('click', function () { gaveta(gav.hidden); });
  gav.addEventListener('click', function (e) { if (e.target.closest('a')) gaveta(false); });

  /* ---------- entrada ao rolar ---------- */
  var io = new IntersectionObserver(function (es) {
    var meio = innerWidth / 2; es.forEach(function (e) { if (!e.isIntersecting) return; var r = e.boundingClientRect, dist = Math.abs(r.left + r.width / 2 - meio) / meio; e.target.style.transitionDelay = Math.round(Math.min(1, dist) * 240) + 'ms'; e.target.classList.add('vis'); io.unobserve(e.target); });
  }, { rootMargin: '0px 0px -6% 0px' });
  function observar() { d.querySelectorAll('.rev:not(.vis),.item:not(.vis)').forEach(function (el) { io.observe(el); }); }

  /* ---------- portfólio ---------- */
  var grade = d.getElementById('grade'), mais = d.getElementById('mais'), filtro = 'todos';
  var passoN = matchMedia('(max-width:640px)').matches ? 12 : 24, limite = passoN;
  OBRAS.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'item'; f.tabIndex = 0; f.dataset.i = i;
    f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar: ' + p.t);
    f.innerHTML = '<div class="fr"><img src="img/p/' + p.c + '.webp" alt="' + p.t + ', tatuagem de Rodrigues Ink" width="720" height="900"></div>';
    grade.appendChild(f);
  });
  var itens = [].slice.call(grade.children);
  function visiveis() { return itens.filter(function (el) { return filtro === 'todos' || OBRAS[el.dataset.i].f === filtro; }); }
  function aplicar() {
    var v = visiveis();
    itens.forEach(function (el) { el.classList.add('sai'); });
    v.forEach(function (el, k) { if (k < limite) el.classList.remove('sai'); });
    mais.hidden = v.length <= limite;
    observar();
  }
  aplicar(); observar();
  mais.addEventListener('click', function () { limite += passoN; aplicar(); });

  /* lightbox */
  var lb = d.getElementById('lb'), lbImg = d.getElementById('lbImg'), lbCap = d.getElementById('lbCap'), at = 0, lista = [];
  function abrirLb(i) { lista = visiveis().map(function (el) { return +el.dataset.i; }); at = Math.max(0, lista.indexOf(i)); mostrar(); lb.hidden = false; d.body.style.overflow = 'hidden'; }
  function mostrar() { var p = OBRAS[lista[at]]; lbImg.src = 'img/g/' + p.c + '.webp'; lbImg.alt = p.t + ', tatuagem de Rodrigues Ink'; lbCap.textContent = p.t; }
  function passo(n) { at = (at + n + lista.length) % lista.length; mostrar(); }
  function fechar() { lb.hidden = true; d.body.style.overflow = ''; }
  grade.addEventListener('click', function (e) { var f = e.target.closest('.item'); if (f) abrirLb(+f.dataset.i); });
  grade.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var f = e.target.closest('.item'); if (f) { e.preventDefault(); abrirLb(+f.dataset.i); } } });
  d.getElementById('lbX').onclick = fechar;
  d.getElementById('lbP').onclick = function () { passo(-1); };
  d.getElementById('lbS').onclick = function () { passo(1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) fechar(); });
  addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') fechar(); if (e.key === 'ArrowLeft') passo(-1); if (e.key === 'ArrowRight') passo(1);
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 45) passo(dx < 0 ? 1 : -1); tx = null; });

  /* "Quero uma assim": preenche a ideia e leva ao formulário */
  var form = d.getElementById('form'), erro = d.getElementById('erro'), ideia = d.getElementById('ideia');
  d.getElementById('lbQuero').addEventListener('click', function () {
    var p = OBRAS[lista[at]];
    ideia.value = 'Quero uma tatuagem parecida com "' + p.t + '", que vi no seu portfólio. ';
    var mapa = {"pb": "Realismo preto e cinza", "bw": "Fine line"};
    var r = form.querySelector('input[name=estilo][value="' + mapa[p.f] + '"]'); if (r) r.checked = true;
    fechar();
    form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
  });

  d.querySelectorAll('[data-quero]').forEach(function (b) {
    b.addEventListener('click', function () {
      ideia.value = b.getAttribute('data-quero') + ' ';
      var v = b.getAttribute('data-estilo'); if (v) { var r = form.querySelector('input[name=estilo][value="' + v + '"]'); if (r) r.checked = true; }
      form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
    });
  });

  /* ---------- pedido pelo WhatsApp ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), nome = (f.get('nome') || '').trim();
    if (!nome) { erro.hidden = false; form.nome.focus(); return; }
    erro.hidden = true;
    var l = ['Olá, Rodrigues! Sou *' + nome + '* e quero um orçamento.', '',
      '*Estilo:* ' + f.get('estilo'),
      '*Cobertura:* ' + f.get('cob'),
      '*Local:* ' + ((f.get('local') || '').trim() || 'a definir'),
      '*Tamanho:* ' + f.get('tamanho'),
      '*Disponibilidade:* ' + f.get('quando')];
    var txt = (f.get('ideia') || '').trim();
    if (txt) l.push('', '*Ideia:* ' + txt);
    l.push('', '(pedido enviado pelo site)');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join('\n')), '_blank', 'noopener');
  });
})();
