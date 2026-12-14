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

  // Tecnologias que aparecem na faixa animada
  stack: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Vite", "Tailwind", "Node.js", "Fastify", "Express", "PostgreSQL", "Prisma", "Supabase", "Stripe", "Three.js", "IA / Claude API", "PWA", "Git"],

  // Projetos do portfólio.
  // imagem: caminho de um print da página (ex.: "assets/projetos/loja.jpg"). Um print alto
  //         fica ótimo, porque a imagem rola quando o mouse passa por cima.
  //         Se deixar vazio, aparece uma capa colorida com o nome do projeto.
  // cor: duas cores para a capa automática.
  projetos: [
    {
      titulo: "Vimerc",
      descricao: "App de criação de conteúdo com IA para criadores e influenciadores: a pessoa escolhe o nicho, descreve a ideia e recebe gancho, roteiro, legenda e hashtags prontos. Tem login, planos pagos e gamificação.",
      categoria: "Aplicação web",
      tags: ["React", "TypeScript", "Node.js", "Supabase", "Stripe", "IA"],
      imagem: "assets/projetos/vimerc.jpg",
      cor: ["#7c34ed", "#33105a"],
      link: "https://www.vimerc.com.br",
      codigo: "",
    },
    {
      titulo: "PedeJá",
      descricao: "Sistema de pedidos por QR Code para bares e restaurantes: o cliente pede e paga pelo celular, sem instalar app, e o pedido cai na hora no painel do estabelecimento. Tem cardápio com pratos em 3D e realidade aumentada, pagamento por Pix e planos por assinatura.",
      categoria: "SaaS",
      tags: ["React", "TypeScript", "Fastify", "PostgreSQL", "Prisma", "3D / AR"],
      imagem: "assets/projetos/pedeja-site.jpg",
      cor: ["#ff6b1a", "#3a1d0b"],
      link: "https://sistema-atendimento-9b9r.onrender.com/landing",
      codigo: "",
    },
  ],
};

/* =========================================================
   Daqui para baixo é o funcionamento do site
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

/* ---------- Projetos + filtros ---------- */
const grid = $("#projects-grid");
const escape = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

grid.innerHTML = CONFIG.projetos
  .map((p, i) => {
    const [c1, c2] = p.cor || ["#32696f", "#122325"];
    const thumb = p.imagem
      ? `<img src="${escape(p.imagem)}" alt="Página do projeto ${escape(p.titulo)}" loading="lazy">`
      : `<div class="project__cover" style="background:linear-gradient(135deg, ${c1}, ${c2})">${escape(p.titulo)}</div>`;
    const linkSite = p.link ? `<a href="${escape(p.link)}" target="_blank" rel="noopener"><svg><use href="#i-ext"/></svg>Ver site</a>` : "";
    const linkCode = p.codigo ? `<a href="${escape(p.codigo)}" target="_blank" rel="noopener"><svg><use href="#i-github"/></svg>Código</a>` : "";
    return `
      <article class="project reveal" style="--d:${(i % 3) * 80}ms" data-cat="${escape(p.categoria)}">
        <div class="project__thumb">${thumb}</div>
        <div class="project__info">
          <div class="project__tags">${p.tags.map((t) => `<span>${escape(t)}</span>`).join("")}</div>
          <h3>${escape(p.titulo)}</h3>
          <p>${escape(p.descricao)}</p>
          <div class="project__links">${linkSite}${linkCode}</div>
        </div>
      </article>`;
  })
  .join("");

const categorias = ["Todos", ...new Set(CONFIG.projetos.map((p) => p.categoria))];
const filters = $("#filters");
// Com poucos projetos o filtro não ajuda, então só aparece a partir de 4
if (CONFIG.projetos.length < 4) filters.remove();
filters.innerHTML = categorias
  .map((c, i) => `<button class="filter${i === 0 ? " is-active" : ""}" data-filter="${escape(c)}">${escape(c)}</button>`)
  .join("");
filters.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter");
  if (!btn) return;
  $$(".filter", filters).forEach((b) => b.classList.toggle("is-active", b === btn));
  const cat = btn.dataset.filter;
  $$(".project", grid).forEach((card) => {
    card.classList.toggle("is-hidden", cat !== "Todos" && card.dataset.cat !== cat);
  });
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
  { threshold: 0.5 }
);
$$("[data-count]").forEach((el) => countObs.observe(el));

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

  const ativar = (i) => {
    atual = i;
    inicio = performance.now();
    tabs.forEach((t, j) => {
      t.classList.toggle("is-active", j === i);
      t.setAttribute("aria-selected", j === i);
      $(".tab__progress span", t).style.width = "0%";
    });
    panels.forEach((p, j) => p.classList.toggle("is-active", j === i));
  };
  tabs.forEach((t, i) => t.addEventListener("click", () => ativar(i)));

  new IntersectionObserver(([en]) => {
    visivel = en.isIntersecting;
    if (visivel) inicio = performance.now();
  }).observe(tabsRoot);

  if (!reduceMotion) {
    const loop = (t) => {
      if (visivel) {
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
