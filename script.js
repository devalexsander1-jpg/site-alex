/* =========================================================
   ✏️ CONFIGURAÇÃO — edite aqui seus dados, contatos e projetos
   ========================================================= */
const CONFIG = {
  // Número com DDI + DDD, só dígitos. Ex.: 5511999998888
  whatsapp: "5534992709215",
  email: "dev.alexsander1@gmail.com",
  github: "https://github.com/devalexsander1-jpg",
  linkedin: "https://www.linkedin.com/in/alexsander-martins-sales-3552ab436/",
  instagram: "https://www.instagram.com/dev.alexsander1",

  // Mensagem padrão dos botões de WhatsApp
  mensagemWhatsapp: "Olá, Alex! Vi seu site e quero conversar sobre um projeto.",

  // Tecnologias que aparecem na faixa animada (só as usadas no PedeJá e no Vimerc)
  stack: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Vite", "Tailwind", "Node.js", "Fastify", "Express", "PostgreSQL", "Prisma", "Supabase", "Stripe", "Three.js", "IA / Claude API", "PWA", "Vitest", "Git"],

  // Os projetos (estudos de caso) ficam direto no index.html, na seção #projetos,
  // para que o Google e as prévias de link consigam ler o conteúdo.
};

/* =========================================================
   Daqui para baixo é o funcionamento do site
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Foto que não carregou some, em vez de mostrar o ícone de imagem quebrada.
// (Fica aqui, e não num onerror="" no HTML, porque a Content-Security-Policy bloqueia JS dentro do HTML.)
$$("img[data-some-se-falhar]").forEach((img) => {
  if (img.complete && img.naturalWidth === 0) img.remove();
  else img.addEventListener("error", () => img.remove(), { once: true });
});

const waLink = (texto) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;

/* ---------- Links de contato ---------- */
const links = {
  whatsapp: waLink(CONFIG.mensagemWhatsapp),
  email: `mailto:${CONFIG.email}`,
  github: CONFIG.github,
  linkedin: CONFIG.linkedin,
  instagram: CONFIG.instagram,
};
$$("[data-link]").forEach((a) => {
  const url = links[a.dataset.link];
  if (url) a.href = url;
  else a.remove();
});
$$("[data-show='email']").forEach((el) => (el.textContent = CONFIG.email));
$("#year").textContent = new Date().getFullYear();

/* ---------- Header ao rolar ---------- */
const header = $(".header");
const onScrollHeader = () => header.classList.toggle("is-scrolled", window.scrollY > 20);
window.addEventListener("scroll", onScrollHeader, { passive: true });
onScrollHeader();

/* ---------- Faixa de tecnologias (duplicada para loop infinito) ---------- */
const track = $("#stack-track");
const items = CONFIG.stack.map((t) => `<span class="marquee__item">${t}</span>`).join("");
track.innerHTML = items + items.replaceAll('class="marquee__item"', 'class="marquee__item" aria-hidden="true"');

/* ---------- Peso real do código desta página (aba "Rápido no celular") ---------- */
// Soma o que o navegador baixou de HTML, CSS e JS deste site (sem fontes e imagens).
window.addEventListener("load", () => {
  const alvo = $("[data-peso]");
  if (!alvo || !performance.getEntriesByType) return;
  const nav = performance.getEntriesByType("navigation")[0];
  const recursos = performance.getEntriesByType("resource").filter((r) =>
    r.name.startsWith(location.origin) && /\.(css|js)(\?|$)/.test(r.name)
  );
  // encodedBodySize = tamanho baixado (já comprimido), igual com ou sem cache
  const bytes = [nav, ...recursos].reduce((t, r) => t + ((r && r.encodedBodySize) || 0), 0);
  if (bytes > 0) alvo.textContent = `"${Math.max(1, Math.round(bytes / 1024))} KB"`;
});

/* ---------- Animação de entrada ---------- */
const revealObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("is-in");
        revealObs.unobserve(en.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);
$$(".reveal").forEach((el) => revealObs.observe(el));

/* ---------- Contadores ---------- */
// O número real já está no HTML. Só zera para animar se houver animação,
// e o contador começa assim que o número entra na tela.
const contadores = $$("[data-count]");
if (!reduceMotion) contadores.forEach((el) => (el.innerHTML = "0" + (el.querySelector("em")?.outerHTML || "")));
const countObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      countObs.unobserve(en.target);
      const el = en.target;
      const alvo = +el.dataset.count;
      const sufixo = el.querySelector("em")?.outerHTML || "";
      if (reduceMotion) { el.innerHTML = alvo + sufixo; return; }
      const inicio = performance.now();
      const dur = 1400;
      const tick = (t) => {
        const p = Math.min((t - inicio) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.innerHTML = Math.round(alvo * eased) + sufixo;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  },
  { threshold: 0.1 }
);
contadores.forEach((el) => countObs.observe(el));

/* ---------- Título que “acende” palavra por palavra ---------- */
const scrub = $("[data-scrub]");
if (scrub) {
  scrub.innerHTML = scrub.textContent
    .trim()
    .split(/\s+/)
    .map((w) => `<span class="w">${w}</span>`)
    .join(" ");
}
const words = scrub ? $$(".w", scrub) : [];

/* ---------- Texto gigante que desliza na horizontal ---------- */
const bigline = $("[data-marquee-scroll]");

const onScrollFx = () => {
  const vh = window.innerHeight;

  if (words.length) {
    const r = scrub.getBoundingClientRect();
    // progresso de 0 a 1 enquanto o título passa do fim da tela até o meio
    const p = Math.min(Math.max((vh - r.top) / (vh * 0.55), 0), 1);
    const n = reduceMotion ? words.length : Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("is-lit", i < n));
  }

  if (bigline && !reduceMotion) {
    const r = bigline.getBoundingClientRect();
    const p = Math.min(Math.max((vh - r.top) / (vh + r.height), 0), 1);
    const sobra = bigline.scrollWidth - window.innerWidth;
    const inicio = window.innerWidth * 0.15;
    const x = inicio - p * (sobra + inicio + window.innerWidth * 0.08);
    bigline.style.transform = `translateX(${x}px)`;
  }
};
window.addEventListener("scroll", onScrollFx, { passive: true });
window.addEventListener("resize", onScrollFx);
onScrollFx();

/* ---------- Abas com barra de progresso (troca sozinha) ---------- */
const tabsRoot = $("[data-tabs]");
if (tabsRoot) {
  const tabs = $$(".tab", tabsRoot);
  const panels = $$(".tabs__panel", tabsRoot);
  const DUR = 5000;
  let atual = 0;
  let inicio = performance.now();
  let visivel = false;
  // Pausa enquanto o mouse está em cima ou o foco do teclado está nas abas,
  // e para de vez quando a pessoa escolhe uma aba (WCAG 2.2.2)
  let pausado = false;
  let parado = false;

  const ativar = (i, focar = false) => {
    atual = i;
    inicio = performance.now();
    tabs.forEach((t, j) => {
      t.classList.toggle("is-active", j === i);
      t.setAttribute("aria-selected", j === i);
      t.tabIndex = j === i ? 0 : -1;
      $(".tab__progress span", t).style.width = "0%";
    });
    panels.forEach((p, j) => p.classList.toggle("is-active", j === i));
    if (focar) tabs[i].focus();
  };
  tabs.forEach((t, i) => t.addEventListener("click", () => { parado = true; ativar(i); }));

  // Setas do teclado trocam de aba
  tabsRoot.addEventListener("keydown", (e) => {
    const n = tabs.length;
    const mapa = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (!(e.key in mapa) || !e.target.closest(".tab")) return;
    e.preventDefault();
    parado = true;
    ativar((atual + mapa[e.key] + n) % n, true);
  });

  tabsRoot.addEventListener("mouseenter", () => (pausado = true));
  tabsRoot.addEventListener("mouseleave", () => (pausado = false));
  tabsRoot.addEventListener("focusin", () => (pausado = true));
  tabsRoot.addEventListener("focusout", () => (pausado = false));

  new IntersectionObserver(([en]) => {
    visivel = en.isIntersecting;
    if (visivel) inicio = performance.now();
  }).observe(tabsRoot);

  if (!reduceMotion) {
    const loop = (t) => {
      if (parado) {
        $(".tab__progress span", tabs[atual]).style.width = "100%";
        return;
      }
      if (visivel && !pausado) {
        const p = Math.min((t - inicio) / DUR, 1);
        $(".tab__progress span", tabs[atual]).style.width = p * 100 + "%";
        if (p >= 1) ativar((atual + 1) % tabs.length);
      } else {
        inicio = t - (parseFloat($(".tab__progress span", tabs[atual]).style.width) || 0) / 100 * DUR;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

/* ---------- Formulário em etapas → WhatsApp ---------- */
const form = $("#stepper");
if (form) {
  const steps = $$(".step", form);
  const bars = $$(".stepper__bar span", form);
  const btnNext = $("[data-next]", form);
  const btnBack = $("[data-back]", form);
  const erro = $("[data-error]", form);
  const num = $("[data-step-num]", form);
  let etapa = 0;

  const mostrar = (i) => {
    etapa = i;
    steps.forEach((s, j) => s.classList.toggle("is-active", j === i));
    bars.forEach((b, j) => b.classList.toggle("is-done", j <= i));
    num.textContent = i + 1;
    btnBack.hidden = i === 0;
    btnNext.textContent = i === steps.length - 1 ? "Enviar pelo WhatsApp" : "Continuar";
    erro.textContent = "";
  };

  const valido = () => {
    const s = steps[etapa];
    const radios = $$("input[type=radio]", s);
    if (radios.length && !radios.some((r) => r.checked)) return "Escolha uma opção para continuar.";
    const nome = $("#f-nome", s);
    if (nome && !nome.value.trim()) return "Digite seu nome.";
    return "";
  };

  btnNext.addEventListener("click", () => {
    const msg = valido();
    if (msg) { erro.textContent = msg; return; }
    if (etapa < steps.length - 1) return mostrar(etapa + 1);

    const d = new FormData(form);
    let texto = `Olá, Alex! Meu nome é ${d.get("nome").trim()}.\n` +
      `Preciso de: ${d.get("tipo")}\n` +
      `Prazo: ${d.get("prazo")}`;
    const extra = (d.get("mensagem") || "").trim();
    if (extra) texto += `\n\nSobre o projeto: ${extra}`;
    window.open(waLink(texto), "_blank", "noopener");
  });

  btnBack.addEventListener("click", () => mostrar(Math.max(etapa - 1, 0)));

  // Avança sozinho ao escolher uma opção
  form.addEventListener("change", (e) => {
    if (e.target.type === "radio") setTimeout(() => btnNext.click(), 250);
  });
  form.addEventListener("submit", (e) => { e.preventDefault(); btnNext.click(); });
}

/* ---------- Carrossel de projetos ---------- */
const carrossel = $(".pcarousel");
if (carrossel) {
  const trilho = $(".pcarousel__track", carrossel);
  const [btnAnt, btnProx] = $$(".pcarousel__btn", carrossel);
  const passo = () => {
    const card = $(".pcard", trilho);
    return card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(trilho).columnGap || 0) : trilho.clientWidth;
  };
  const atualizar = () => {
    const max = trilho.scrollWidth - trilho.clientWidth - 2;
    btnAnt.disabled = trilho.scrollLeft <= 2;
    btnProx.disabled = trilho.scrollLeft >= max;
    // Sem nada para rolar (tela larga), as setas somem
    carrossel.classList.toggle("is-static", max <= 0);
  };
  [btnAnt, btnProx].forEach((b) =>
    b.addEventListener("click", () =>
      trilho.scrollBy({ left: +b.dataset.dir * passo(), behavior: reduceMotion ? "auto" : "smooth" })
    )
  );
  let espera;
  trilho.addEventListener("scroll", () => { clearTimeout(espera); espera = setTimeout(atualizar, 60); }, { passive: true });
  window.addEventListener("resize", atualizar);
  atualizar();
}

/* ---------- Pop-up do estudo de caso ---------- */
// Os estudos de caso completos estão no HTML (#estudos). Ao abrir um projeto,
// o <article> é levado para dentro do <dialog>; ao fechar, volta para o lugar.
const modal = $("#case-modal");
const estudos = $("#estudos");
if (modal && estudos && typeof modal.showModal === "function") {
  document.documentElement.classList.add("has-modal");
  const casos = $$(".case", estudos);
  const conteudo = $(".modal__content", modal);
  const contador = $(".modal__count", modal);
  const marcadores = casos.map((c) => {
    const m = document.createComment("lugar do estudo de caso");
    c.before(m);
    return m;
  });
  let atual = -1;
  let origem = null;

  const indice = (hash) => casos.findIndex((c) => c.getAttribute("aria-labelledby") === hash.replace("#", ""));
  const devolver = () => { if (atual >= 0) marcadores[atual].after(casos[atual]); };

  const mostrar = (i) => {
    devolver();
    atual = (i + casos.length) % casos.length;
    const caso = casos[atual];
    $$(".reveal", caso).forEach((el) => el.classList.add("is-in"));
    conteudo.replaceChildren(caso);
    modal.setAttribute("aria-labelledby", caso.getAttribute("aria-labelledby"));
    contador.textContent = `${atual + 1} de ${casos.length}`;
    $(".modal__inner", modal).scrollTop = 0;
    history.replaceState(null, "", "#" + caso.getAttribute("aria-labelledby"));
  };

  const abrir = (i, quem) => {
    origem = quem || document.activeElement;
    mostrar(i);
    if (!modal.open) {
      document.documentElement.classList.add("modal-open");
      modal.showModal();
      $(".modal__close", modal).focus();
    }
  };

  modal.addEventListener("close", () => {
    devolver();
    atual = -1;
    document.documentElement.classList.remove("modal-open");
    history.replaceState(null, "", location.pathname + location.search);
    if (origem && origem.focus) origem.focus({ preventScroll: true });
  });

  // Cards, links dos serviços e qualquer link #case-… abrem o pop-up
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#case-"]');
    if (!a) return;
    const i = indice(a.getAttribute("href"));
    if (i < 0) return;
    e.preventDefault();
    abrir(i, a);
  });

  $$(".modal__btn[data-step]", modal).forEach((b) =>
    b.addEventListener("click", () => mostrar(atual + +b.dataset.step))
  );
  $(".modal__close", modal).addEventListener("click", () => modal.close());
  // Clique fora da janela (no fundo escuro) fecha
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });
  // Setas do teclado trocam de projeto (fora de campos e links de texto)
  modal.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") mostrar(atual + 1);
    if (e.key === "ArrowLeft") mostrar(atual - 1);
  });

  // Link direto para um projeto (ex.: site/#case-vimerc) já abre o pop-up
  const inicial = indice(location.hash);
  if (inicial >= 0) abrir(inicial, $(`.pcard__link[href="${location.hash}"]`));
}

/* ---------- Fundo que muda de tom conforme a seção ---------- */
// Cada seção diz o tom em data-tone; o <body> troca de cor quando ela chega ao meio da tela.
const tons = $$("[data-tone]");
if (tons.length && "IntersectionObserver" in window) {
  const tomObs = new IntersectionObserver(
    (entries) => entries.forEach((en) => { if (en.isIntersecting) document.body.dataset.tone = en.target.dataset.tone; }),
    { rootMargin: "-50% 0px -50% 0px" }
  );
  tons.forEach((s) => tomObs.observe(s));
}

/* ---------- Mosaico do topo: afasta de leve ao rolar ---------- */
const heroEl = $(".hero");
if (heroEl && !reduceMotion) {
  let pedido = 0;
  const atualizarHero = () => {
    pedido = 0;
    const p = Math.min(Math.max(window.scrollY / heroEl.offsetHeight, 0), 1);
    heroEl.style.setProperty("--hp", p.toFixed(3));
  };
  window.addEventListener("scroll", () => { if (!pedido) pedido = requestAnimationFrame(atualizarHero); }, { passive: true });
  atualizarHero();
}
