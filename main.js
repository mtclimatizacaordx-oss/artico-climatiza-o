const WHATSAPP_NUMBER = "559491513593";
const INSTALLATION_ESTIMATE_CONFIG = {
  standardPrice: 350,
  maximumEstimate: 780,
  standardCapacity: 12000,
  maximumCapacity: 36000,
  complexityFactors: {
    relocation: 0.1,
    missingInfrastructure: 0.2,
    unknownInfrastructure: 0.1,
    difficultAccess: 0.15
  }
};

const toggle = document.getElementById("menuToggle");
const links = document.getElementById("navLinks");
const siteHeader = document.querySelector(".site-header");

function updateHeaderOnScroll() {
  if (!siteHeader) return;
  siteHeader.classList.toggle("is-scrolled", window.scrollY > 24);
}

updateHeaderOnScroll();
window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });

if (toggle && links) {
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  });
  links.addEventListener("click", event => {
    if (event.target.closest("a")) {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu");
    }
  });
}

const serviceCards = Array.from(document.querySelectorAll(".service-card"));
let activeService = Math.max(0, serviceCards.findIndex(card => card.classList.contains("is-active")));
let serviceOpenTimeout = null;
const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

serviceCards.forEach(card => {
  const art = card.querySelector(".service-art");
  const image = art && art.querySelector("img");
  if (art && image) {
    const imageUrl = new URL(image.getAttribute("src"), document.baseURI).href;
    art.style.setProperty("--service-image", `url("${imageUrl}")`);
  }
});

function selectService(index) {
  const nextService = (index + serviceCards.length) % serviceCards.length;
  const changed = nextService !== activeService;
  activeService = nextService;
  serviceCards.forEach((card, cardIndex) => {
    const active = cardIndex === activeService;
    if (!active) card.classList.remove("is-active");
    if (active) card.setAttribute("aria-current", "true");
    else card.removeAttribute("aria-current");
    card.tabIndex = active ? 0 : -1;
    card.querySelector(".service-content strong").getAnimations().forEach(animation => animation.cancel());
  });

  if (changed) {
    if (serviceOpenTimeout !== null) window.clearTimeout(serviceOpenTimeout);
    const openSelectedService = () => {
      serviceOpenTimeout = null;
      if (activeService !== nextService) return;
      const selectedCard = serviceCards[nextService];
      selectedCard.classList.add("is-active");
      if (!reduceMotionQuery.matches) {
        const title = selectedCard.querySelector(".service-content strong");
        title.animate(
          [
            { opacity: 0, filter: "blur(8px)", transform: "translateY(8px)" },
            { opacity: 1, filter: "blur(0)", transform: "translateY(0)" }
          ],
          { duration: 700, delay: 120, easing: "cubic-bezier(.22,1,.36,1)" }
        );
      }
    };
    if (reduceMotionQuery.matches) openSelectedService();
    else serviceOpenTimeout = window.setTimeout(openSelectedService, 1000);
  }
}

serviceCards.forEach((card, index) => {
  card.addEventListener("mouseenter", () => {
    if (!finePointerQuery.matches) return;
    selectService(index);
  });
  card.addEventListener("click", () => {
    selectService(index);
  });
  card.addEventListener("keydown", event => {
    if (event.target !== card) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectService(index);
      return;
    }
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = activeService;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = activeService - 1;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = activeService + 1;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = serviceCards.length - 1;
    nextIndex = (nextIndex + serviceCards.length) % serviceCards.length;
    selectService(nextIndex);
    serviceCards[nextIndex].focus();
  });
});

selectService(activeService);

const revealTargets = document.querySelectorAll(
  ".intro-block, .section-heading, .service-card, .process-grid article, .audience-grid article, .faq-intro, .faq-list, .quote-copy"
);
revealTargets.forEach(el => el.classList.add("reveal"));

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach(el => observer.observe(el));
} else {
  revealTargets.forEach(el => el.classList.add("is-visible"));
}

document.getElementById("year").textContent = new Date().getFullYear();

const quoteDialog = document.getElementById("quoteDialog");
const quoteForm = document.getElementById("quoteForm");
const quoteTitle = document.getElementById("quoteTitle");
const installationQuestions = document.getElementById("installationQuestions");
const maintenanceQuestions = document.getElementById("maintenanceQuestions");
const hygieneQuestions = document.getElementById("hygieneQuestions");
const technicalQuestions = document.getElementById("technicalQuestions");
const serviceQuestionGroups = {
  installation: installationQuestions,
  maintenance: maintenanceQuestions,
  hygiene: hygieneQuestions,
  technical: technicalQuestions
};
const quoteServiceNames = {
  installation: "instalação",
  maintenance: "manutenção",
  hygiene: "higienização",
  technical: "assistência técnica"
};
const relocationQuestion = document.getElementById("relocationQuestion");
const purchaseStatusInput = quoteForm.elements.purchaseStatus;
const houseNumberInput = quoteForm.elements.houseNumber;
const noHouseNumberInput = quoteForm.elements.noHouseNumber;
const quoteConfirmation = document.getElementById("quoteConfirmation");
const quoteMessage = document.getElementById("quoteMessage");
const installationEstimateOutput = document.getElementById("installationEstimate");
const confirmationTitle = document.getElementById("confirmationTitle");
const confirmationDescription = document.getElementById("confirmationDescription");
const whatsappLink = document.getElementById("whatsappLink");
const copyFeedback = document.getElementById("copyFeedback");
let selectedQuoteService = "installation";
let preparedMessage = "";
let currentInstallationEstimate = null;

function updateRelocationQuestion() {
  const isUsedAppliance = selectedQuoteService === "installation" && purchaseStatusInput.value === "Usado";
  relocationQuestion.hidden = !isUsedAppliance;
  relocationQuestion.disabled = !isUsedAppliance;
  if (!isUsedAppliance) {
    relocationQuestion.querySelectorAll('input[name="relocation"]').forEach(input => {
      input.checked = false;
    });
  }
}

function updateHouseNumberRequirement() {
  const noHouseNumber = noHouseNumberInput.checked;
  houseNumberInput.disabled = noHouseNumber;
  houseNumberInput.required = !noHouseNumber;
  if (noHouseNumber) houseNumberInput.value = "";
}

function getSelectedAnswer(name) {
  const selectedInput = quoteForm.querySelector(`input[name="${name}"]:checked`);
  return selectedInput ? selectedInput.value : "";
}

function updateInstallationEstimate() {
  currentInstallationEstimate = null;
  if (selectedQuoteService !== "installation") return;

  const capacityValue = quoteForm.elements.capacity.value;
  if (capacityValue === "unknown") {
    installationEstimateOutput.textContent = "Informe os BTUs para calcular a estimativa.";
    return;
  }

  const capacity = Number(capacityValue.replace(/\D/g, ""));
  const purchaseStatus = purchaseStatusInput.value;
  const relocation = getSelectedAnswer("relocation");
  const infrastructure = getSelectedAnswer("infrastructure");
  const accessDifficulty = getSelectedAnswer("accessDifficulty");
  if (
    !capacity ||
    !purchaseStatus ||
    !infrastructure ||
    !accessDifficulty ||
    (purchaseStatus === "Usado" && !relocation)
  ) {
    installationEstimateOutput.textContent = "Responda às perguntas da instalação para calcular a estimativa.";
    return;
  }

  const config = INSTALLATION_ESTIMATE_CONFIG;
  const interpolatedPrice = capacity <= config.standardCapacity
    ? config.standardPrice
    : config.standardPrice + (
      (Math.min(capacity, config.maximumCapacity) - config.standardCapacity) /
      (config.maximumCapacity - config.standardCapacity)
    ) * (config.maximumEstimate - config.standardPrice);
  let complexityWeight = 0;
  if (purchaseStatus === "Usado" && relocation === "Sim") {
    complexityWeight += config.complexityFactors.relocation;
  }
  if (infrastructure === "Não") {
    complexityWeight += config.complexityFactors.missingInfrastructure;
  } else if (infrastructure === "Não sei") {
    complexityWeight += config.complexityFactors.unknownInfrastructure;
  }
  if (accessDifficulty === "Sim") {
    complexityWeight += config.complexityFactors.difficultAccess;
  }

  currentInstallationEstimate = Math.min(
    config.maximumEstimate,
    interpolatedPrice + (config.maximumEstimate - config.standardPrice) * complexityWeight
  );
  installationEstimateOutput.textContent = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(currentInstallationEstimate);
}

function openQuote(service) {
  const serviceName = quoteServiceNames[service];
  if (!serviceName || !serviceQuestionGroups[service]) {
    throw new Error(`Serviço de orçamento não reconhecido: ${service}`);
  }
  selectedQuoteService = service;
  const isInstallation = service === "installation";
  quoteTitle.textContent = `Solicitar ${serviceName}`;
  Object.keys(serviceQuestionGroups).forEach(serviceName => {
    const selected = serviceName === service;
    serviceQuestionGroups[serviceName].hidden = !selected;
    serviceQuestionGroups[serviceName].disabled = !selected;
  });
  updateRelocationQuestion();
  updateInstallationEstimate();
  quoteForm.hidden = false;
  quoteConfirmation.hidden = true;
  copyFeedback.textContent = "";
  whatsappLink.hidden = true;
  if (!quoteDialog.open) quoteDialog.showModal();
  quoteForm.elements.customerName.focus();
}

document.querySelectorAll(".request-quote").forEach(button => {
  button.addEventListener("click", event => {
    event.stopPropagation();
    openQuote(button.dataset.service);
  });
});

purchaseStatusInput.addEventListener("change", updateRelocationQuestion);
noHouseNumberInput.addEventListener("change", updateHouseNumberRequirement);
quoteForm.addEventListener("input", updateInstallationEstimate);
quoteForm.addEventListener("change", updateInstallationEstimate);

document.querySelector(".quote-dialog-close").addEventListener("click", () => quoteDialog.close());
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && quoteDialog.open) {
    event.preventDefault();
    quoteDialog.close();
  }
});
quoteDialog.addEventListener("click", event => {
  if (event.target === quoteDialog) quoteDialog.close();
});

document.getElementById("editRequest").addEventListener("click", () => {
  quoteConfirmation.hidden = true;
  quoteForm.hidden = false;
  quoteForm.elements.customerName.focus();
});

function validatePreferredDate() {
  const value = preferredDateInput.value.trim();
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!value || !match) {
    preferredDateInput.setCustomValidity(value ? "Informe a data no formato dd/mm/aaaa." : "");
    return;
  }

  const [, dayText, monthText, yearText] = match;
  const day = Number(dayText);
  const month = Number(monthText);
  const year = Number(yearText);
  const requestedDate = new Date(year, month - 1, day);
  if (
    requestedDate.getFullYear() !== year ||
    requestedDate.getMonth() !== month - 1 ||
    requestedDate.getDate() !== day
  ) {
    preferredDateInput.setCustomValidity("Informe uma data válida.");
    return;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  preferredDateInput.setCustomValidity(
    requestedDate < today ? "Escolha hoje ou uma data futura." : ""
  );
}

function buildQuoteMessage(formData) {
  const serviceName = quoteServiceNames[selectedQuoteService];
  const capacity = formData.get("capacity") === "unknown" ? "Não sei informar" : formData.get("capacity");
  const lines = [
    `*Solicitação de ${serviceName} - Ártico Climatização*`,
    "",
    "*Dados do cliente*",
    `Nome: ${formData.get("customerName")}`,
    `WhatsApp: ${formData.get("customerPhone")}`,
    `Estado: ${formData.get("state")}`,
    `Cidade: ${formData.get("city")}`,
    `Bairro: ${formData.get("neighborhood")}`,
    `Rua/avenida: ${formData.get("street")}`,
    `Número: ${formData.get("noHouseNumber") ? "Sem número" : formData.get("houseNumber")}`,
    "",
    "*Equipamento*",
    `Tipo: ${formData.get("applianceType")}`,
    `Capacidade: ${capacity}`,
    `Quantidade: ${formData.get("quantity")}`,
    "",
    "*Preferência de atendimento*",
    `Data: ${formData.get("preferredDate")}`,
    `Período: ${formData.get("preferredPeriod")}`
  ];

  if (selectedQuoteService === "installation") {
    const purchaseStatus = formData.get("purchaseStatus");
    lines.push(
      "",
      "*Detalhes da instalação*",
      `Aparelho: ${purchaseStatus}`
    );
    if (purchaseStatus === "Usado") lines.push(`Realocação: ${formData.get("relocation")}`);
    lines.push(`Ponto elétrico e tubulação: ${formData.get("infrastructure")}`);
    lines.push(`Dificuldade de acesso ou necessidade especial: ${formData.get("accessDifficulty")}`);
    const accessDetails = String(formData.get("accessDetails") || "").trim();
    if (formData.get("accessDifficulty") === "Sim" && accessDetails) {
      lines.push(`Detalhes: ${accessDetails}`);
    }
    const estimatedPrice = currentInstallationEstimate === null
      ? "Não calculada (capacidade não informada)"
      : new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(currentInstallationEstimate);
    lines.push(`Estimativa preliminar: ${estimatedPrice}`);
    lines.push("Valor sujeito à confirmação após avaliação do local.");
  } else if (selectedQuoteService === "maintenance") {
    lines.push(
      "",
      "*Detalhes da manutenção*",
      `Tipo de atendimento: ${formData.get("maintenanceType")}`,
      `Última manutenção: ${formData.get("lastMaintenance")}`,
      `O que está acontecendo: ${formData.get("problemDescription")}`,
      "Valor: depende da avaliação da equipe."
    );
  } else if (selectedQuoteService === "hygiene") {
    lines.push(
      "",
      "*Detalhes da higienização*",
      `Última higienização: ${formData.get("lastCleaning")}`,
      `Mau cheiro ou sujeira visível: ${formData.get("hygieneIssue")}`,
      `Detalhes: ${String(formData.get("hygieneDetails") || "").trim() || "Nenhum"}`
    );
  } else if (selectedQuoteService === "technical") {
    lines.push(
      "",
      "*Detalhes da assistência técnica*",
      `O que está acontecendo: ${formData.get("problemDescription")}`,
      `Quando começou: ${formData.get("problemStart")}`,
      `O aparelho liga: ${formData.get("appliancePowersOn")}`,
      `Código de erro: ${String(formData.get("errorCode") || "").trim() || "Não informado"}`
    );
  } else {
    throw new Error(`Serviço de orçamento não reconhecido: ${selectedQuoteService}`);
  }

  const observations = String(formData.get("observations") || "").trim();
  lines.push("", "*Observações adicionais*", observations || "Nenhuma");
  lines.push("", "_Data e período são preferências e dependem da confirmação da equipe._");
  return lines.join("\n");
}

function showQuoteConfirmation(message) {
  preparedMessage = message;
  quoteMessage.textContent = message;
  const configuredNumber = WHATSAPP_NUMBER.replace(/\D/g, "");
  const validNumber = /^\d{10,15}$/.test(configuredNumber);

  if (validNumber) {
    const whatsappUrl = `https://wa.me/${configuredNumber}?text=${encodeURIComponent(message)}`;
    whatsappLink.href = whatsappUrl;
    whatsappLink.hidden = false;
    confirmationTitle.textContent = "Mensagem pronta para revisar";
    confirmationDescription.textContent = "O WhatsApp foi aberto para você revisar e enviar a mensagem. A data e o período ainda dependem da confirmação da equipe. Se a conversa não abriu em outra aba, use o botão abaixo.";
    const conversation = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    if (conversation) conversation.opener = null;
  } else {
    whatsappLink.hidden = true;
    confirmationTitle.textContent = "Solicitação pronta para copiar";
    confirmationDescription.textContent = WHATSAPP_NUMBER.trim()
      ? "O número configurado para o WhatsApp parece inválido. Copie a mensagem e envie à equipe. O atendimento depende da confirmação da equipe."
      : "Copie a mensagem abaixo para compartilhar com a equipe. O atendimento e o horário dependem da confirmação da equipe.";
  }

  quoteForm.hidden = true;
  quoteConfirmation.hidden = false;
  document.getElementById("copyMessage").focus();
}

quoteForm.addEventListener("submit", event => {
  event.preventDefault();
  validatePreferredDate();
  if (!quoteForm.reportValidity()) return;
  updateInstallationEstimate();
  showQuoteConfirmation(buildQuoteMessage(new FormData(quoteForm)));
});

document.getElementById("copyMessage").addEventListener("click", async () => {
  copyFeedback.textContent = "";
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(preparedMessage);
      copyFeedback.textContent = "Mensagem copiada.";
      return;
    } catch (error) {
      copyFeedback.textContent = "A cópia direta não funcionou; tentando uma alternativa.";
    }
  }

  const temporaryField = document.createElement("textarea");
  temporaryField.value = preparedMessage;
  temporaryField.setAttribute("readonly", "");
  temporaryField.style.position = "fixed";
  temporaryField.style.left = "-9999px";
  document.body.appendChild(temporaryField);
  temporaryField.select();
  try {
    if (document.execCommand("copy")) {
      copyFeedback.textContent = "Mensagem copiada.";
    } else {
      copyFeedback.textContent = "Não foi possível copiar automaticamente. Selecione e copie o texto da mensagem.";
    }
  } catch (error) {
    copyFeedback.textContent = "Não foi possível copiar automaticamente. Selecione e copie o texto da mensagem.";
  } finally {
    temporaryField.remove();
  }
});

const preferredDateInput = quoteForm.elements.preferredDate;
preferredDateInput.addEventListener("input", validatePreferredDate);
