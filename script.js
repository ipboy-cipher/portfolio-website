const toggle = document.getElementById("menuToggle");
const nav = document.getElementById("navMenu");

if (toggle && nav) {
  const closeMenu = () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu");
    toggle.textContent = "☰";
  };

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    toggle.textContent = open ? "×" : "☰";
  });

  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) closeMenu();
  });
}

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// Subtle cursor-responsive depth effect for the hero artwork.
const heroArt = document.getElementById("heroArt");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pointerFine = window.matchMedia("(pointer: fine)").matches;

if (heroArt && !reducedMotion && pointerFine) {
  let frame = null;

  heroArt.addEventListener("pointermove", event => {
    const rect = heroArt.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      heroArt.style.setProperty("--mx", `${(x * 22).toFixed(1)}px`);
      heroArt.style.setProperty("--my", `${(y * 18).toFixed(1)}px`);
    });
  });

  heroArt.addEventListener("pointerleave", () => {
    heroArt.style.setProperty("--mx", "0px");
    heroArt.style.setProperty("--my", "0px");
  });
}

// Keep the navigation's active item aligned with the section in view.
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll("#navMenu a[href^='#']");

if ("IntersectionObserver" in window && sections.length && navLinks.length) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        const active = link.getAttribute("href") === `#${entry.target.id}`;
        link.classList.toggle("active", active);
      });
    });
  }, { rootMargin: "-30% 0px -55% 0px" });

  sections.forEach(section => observer.observe(section));
}

 
// Project catalog: filter by status, search cards, and show details without leaving the site.
const projectCards = [...document.querySelectorAll("#projectGrid .project-card")];
const filterButtons = [...document.querySelectorAll(".filter-button")];
const searchInput = document.getElementById("projectSearch");
const catalogCount = document.getElementById("catalogCount");
const emptyProjects = document.getElementById("emptyProjects");
const projectDialog = document.getElementById("projectDialog");
let currentProjectFilter = "all";

function updateProjectCatalog() {
  const query = (searchInput?.value || "").trim().toLocaleLowerCase("pt");
  let visible = 0;
  projectCards.forEach(card => {
    const matchesFilter = currentProjectFilter === "all" || card.dataset.status === currentProjectFilter;
    const searchable = [card.dataset.title, card.dataset.description, card.dataset.category, card.dataset.technologies].join(" ").toLocaleLowerCase("pt");
    const matchesSearch = !query || searchable.includes(query);
    const show = matchesFilter && matchesSearch;
    card.hidden = !show;
    if (show) visible++;
  });
  if (catalogCount) catalogCount.textContent = visible === 1 ? "1 projeto no catálogo" : `${visible} projetos no catálogo`;
  if (emptyProjects) emptyProjects.hidden = visible !== 0;
}

filterButtons.forEach(button => button.addEventListener("click", () => {
  currentProjectFilter = button.dataset.filter || "all";
  filterButtons.forEach(item => {
    const active = item === button;
    item.classList.toggle("active", active);
    item.setAttribute("aria-pressed", String(active));
  });
  updateProjectCatalog();
}));
if (searchInput) searchInput.addEventListener("input", updateProjectCatalog);

function openProjectDetails(card) {
  if (!projectDialog || !card) return;
  const categoryNames = {software:"Desenvolvimento de software",security:"Cibersegurança ética",ai:"Inteligência artificial",gis:"SIG e geotecnologias",web:"Desenvolvimento web"};
  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value || "A confirmar";
  };
  setText("dialogTitle", card.dataset.title);
  setText("dialogDescription", card.dataset.description);
  setText("dialogCategory", categoryNames[card.dataset.category] || card.dataset.category);
  setText("dialogTechnologies", (card.dataset.technologies || "A confirmar").split("|").join(", "));
  setText("dialogCreated", card.dataset.created);
  setText("dialogFinished", card.dataset.finished);
  setText("dialogStatus", card.dataset.finished || (card.dataset.status === "completed" ? "Concluído" : "Em desenvolvimento"));
  const status = document.getElementById("dialogStatus");
  if (status) {
    status.className = "project-status " + (card.dataset.status === "completed" ? "status-completed" : "status-progress");
  }
  const features = document.getElementById("dialogFeatures");
  if (features) {
    features.replaceChildren();
    (card.dataset.features || "").split("|").filter(Boolean).forEach(feature => {
      const item = document.createElement("li");
      item.textContent = feature;
      features.appendChild(item);
    });
  }
  const repoLink = document.getElementById("dialogRepo");
  if (repoLink) repoLink.href = card.dataset.repo || "https://github.com/ipboy-cipher";
  const liveLink = document.getElementById("dialogLive");
  if (liveLink) {
    if (card.dataset.live) { liveLink.href = card.dataset.live; liveLink.hidden = false; }
    else { liveLink.removeAttribute("href"); liveLink.hidden = true; }
  }
  if (typeof projectDialog.showModal === "function") projectDialog.showModal();
  else projectDialog.setAttribute("open", "");
}

document.querySelectorAll("[data-open-project]").forEach(button => {
  button.addEventListener("click", () => openProjectDetails(button.closest(".project-card")));
});
if (projectDialog) {
  projectDialog.addEventListener("click", event => {
    if (event.target === projectDialog) projectDialog.close();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && projectDialog.open) projectDialog.close();
  });
}
updateProjectCatalog();


// IPBOY AI Agent portfolio chat. The API is public; no secret is stored in this frontend.
(() => {
  const API_URL = "https://ipboy-ai-agent.onrender.com/chat";
  const openButton = document.getElementById("ipboy-chat-open");
  const closeButton = document.getElementById("ipboy-chat-close");
  const panel = document.getElementById("ipboy-chat-widget");
  const form = document.getElementById("ipboy-chat-form");
  const input = document.getElementById("ipboy-chat-input");
  const sendButton = document.getElementById("ipboy-chat-send");
  const messages = document.getElementById("ipboy-chat-messages");
  const status = document.getElementById("ipboy-chat-status");
  if (!openButton || !closeButton || !panel || !form || !input || !sendButton || !messages || !status) return;

  let busy = false;
  const setOpen = (open) => {
    panel.hidden = !open;
    openButton.setAttribute("aria-expanded", String(open));
    if (open) window.setTimeout(() => input.focus(), 50);
  };
  openButton.addEventListener("click", () => setOpen(panel.hidden));
  closeButton.addEventListener("click", () => { setOpen(false); openButton.focus(); });

  function addMessage(role, text, extraClass = "") {
    const item = document.createElement("div");
    item.className = "ipboy-chat-message " + role + (extraClass ? " " + extraClass : "");
    const sender = document.createElement("span");
    sender.className = "ipboy-chat-sender";
    sender.textContent = role === "user" ? "TU" : "IPBOY AI";
    const body = document.createElement("p");
    body.textContent = text;
    item.append(sender, body);
    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;
    return item;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message || busy) return;
    if (message.length > 4000) {
      status.textContent = "A mensagem ultrapassa o limite de 4.000 caracteres.";
      return;
    }
    busy = true;
    input.value = "";
    input.style.height = "auto";
    addMessage("user", message);
    const pending = addMessage("assistant", "A pensar…");
    pending.querySelector("p").setAttribute("aria-label", "O agente está a preparar uma resposta");
    sendButton.disabled = true;
    input.disabled = true;
    status.textContent = "A contactar o agente…";
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 45000);
      let response;
      try {
        response = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message }),
          signal: controller.signal
        });
      } finally {
        window.clearTimeout(timeout);
      }
      let data = {};
      try { data = await response.json(); } catch (_) {}
      pending.remove();
      if (!response.ok) {
        let explanation = "O agente não conseguiu responder.";
        if (response.status === 429) explanation = "O limite temporário de pedidos foi atingido. Aguarda um pouco e tenta novamente.";
        else if (response.status === 502 || response.status === 503 || response.status === 504) explanation = "O serviço de IA está temporariamente indisponível. Tenta novamente mais tarde.";
        else if (response.status === 422) explanation = "A mensagem não foi aceite. Confirma o texto e tenta novamente.";
        else if (response.status === 404) explanation = "O endpoint do agente não foi encontrado.";
        addMessage("assistant", explanation, "error");
        status.textContent = "Pedido não concluído.";
        return;
      }
      if (typeof data.answer !== "string" || !data.answer.trim()) {
        addMessage("assistant", "O serviço respondeu num formato inesperado. Tenta novamente.", "error");
        status.textContent = "Resposta inválida.";
        return;
      }
      addMessage("assistant", data.answer);
      status.textContent = "Resposta recebida.";
    } catch (error) {
      pending.remove();
      const messageText = error && error.name === "AbortError"
        ? "A resposta demorou demasiado. Tenta novamente."
        : "Não foi possível ligar ao agente. Verifica a ligação ou a configuração CORS do servidor.";
      addMessage("assistant", messageText, "error");
      status.textContent = "Falha de ligação.";
    } finally {
      busy = false;
      sendButton.disabled = false;
      input.disabled = false;
      input.focus();
    }
  });

  input.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 115) + "px";
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
})();
