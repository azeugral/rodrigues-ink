(function () {
  var d = document, WA = '5583981111384';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: o tempo passa, a arte fica ----------
     O ponteiro dourado dá uma volta no quadro-relógio e revela a próxima peça;
     a ficha conta as horas reais de sessão. Varredura de 1,4 s, ciclo de 5 s. */
  var hero = d.getElementById('inicio');
  var OB = [{"n": "espartano", "p": "Espartano", "e": "Realismo preto e cinza", "h": 10, "s": "numa sessão", "alt": "Elmo de espartano em realismo preto e cinza tatuado no braço"}, {"n": "looney", "p": "Looney Tunes", "e": "Fechamento de perna", "h": 20, "s": "em 4 sessões", "alt": "Perna fechada com personagens dos Looney Tunes em preto e cinza"}, {"n": "dragao", "p": "Dragão", "e": "Preto e cinza com flores", "h": 8, "s": "em 2 sessões", "alt": "Dragão em preto e cinza com flores vermelhas tatuado no quadril"}, {"n": "mariposa", "p": "Mariposa e lótus", "e": "Realismo preto e cinza", "h": 6, "s": "numa sessão", "alt": "Mariposa, flor de lótus e cristais tatuados na perna"}, {"n": "jogo", "p": "Azar no jogo", "e": "Realismo preto e cinza", "h": 5, "s": "numa sessão", "alt": "Cartas, roleta e dados em realismo tatuados no braço"}, {"n": "oriental", "p": "Dragão oriental", "e": "Coxa inteira", "h": 8, "s": "em 3 sessões", "alt": "Dragão oriental tatuado na coxa"}, {"n": "familia", "p": "Família", "e": "Traço fino e sombra", "h": 5, "s": "numa sessão", "alt": "Rosas e a palavra família tatuadas no braço"}];
  var CICLO = 5000, VARRE = 1400;
  var jan = d.getElementById('rJan'), pont = d.getElementById('rPont');
  var hPeca = d.getElementById('hPeca'), hEst = d.getElementById('hEst'), hHoras = d.getElementById('hHoras'), hSes = d.getElementById('hSes');
  var fPeca = d.getElementById('fPeca'), fTempo = d.getElementById('fTempo');
  OB.forEach(function (o) { var im = new Image(); im.src = 'img/h/' + o.n + '.webp'; o.src = im.src; });
  function suave(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function varrer(i, primeira) {
    var o = OB[i], im;
    if (primeira) { im = d.getElementById('hImg'); }
    else {
      im = d.createElement('img'); im.src = o.src; im.alt = o.alt; im.width = 960; im.height = 1200; im.draggable = false;
      jan.insertBefore(im, jan.querySelector('.r-marcas'));
      fPeca.classList.add('troca');
      setTimeout(function () { hPeca.textContent = o.p; hEst.textContent = o.e; hSes.textContent = o.s; fPeca.classList.remove('troca'); }, 260);
    }
    im.classList.add('nova'); im.style.setProperty('--a', '0deg');
    pont.classList.add('anda');
    var t0 = performance.now();
    (function passo(t) {
      var p = Math.min((t - t0) / VARRE, 1), e = suave(p), a = e * 360;
      im.style.setProperty('--a', a.toFixed(2) + 'deg');
      pont.style.transform = 'rotate(' + a.toFixed(2) + 'deg)';
      hHoras.textContent = Math.max(1, Math.round(o.h * e));
      if (p < 1) { requestAnimationFrame(passo); return; }
      im.classList.remove('nova'); im.style.removeProperty('--a');
      pont.classList.remove('anda');
      [].slice.call(jan.querySelectorAll('img')).forEach(function (v) { if (v !== im) v.remove(); });
    })(t0);
  }
  if (!reduz) {
    var atual = 0, vis = true;
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(jan);
    setTimeout(function () { varrer(0, true); }, 250);
    setInterval(function () { if (!vis || d.hidden) return; atual = (atual + 1) % OB.length; varrer(atual); }, CICLO);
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
