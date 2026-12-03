(function () {
  "use strict";

  const config = window.civIQ_CONFIG;
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

  const bindText = (selector, value) => {
    $$(selector).forEach((element) => {
      element.textContent = value;
    });
  };

  if (config) {
    bindText("[data-brand-name]", config.brand.name);
    bindText("[data-brand-descriptor]", config.brand.descriptor);
    bindText("[data-brand-claim]", config.brand.claim);
    bindText("[data-brand-international-claim]", config.brand.internationalClaim);
    bindText("[data-contact-email]", config.contact.email);
    bindText("[data-contact-location]", config.contact.location);
    bindText("[data-current-year]", new Date().getFullYear());

    $$('[data-contact-email-link]').forEach((link) => {
      link.href = `mailto:${config.contact.email}`;
    });

    $$('[data-whatsapp-link]').forEach((link) => {
      const subject = link.dataset.whatsappSubject || "civIQ";
      const message = subject === "civIQ" ? "Hola, quiero hablar con civIQ." : `Hola, quiero información sobre ${subject}.`;
      link.href = `https://wa.me/${config.contact.whatsapp}?text=${encodeURIComponent(message)}`;
    });
  }

  const header = $("[data-site-header]");
  const menuButton = $("[data-menu-button]");
  const mobileNav = $("[data-mobile-nav]");

  const closeMenu = () => {
    if (!menuButton || !mobileNav) return;
    menuButton.setAttribute("aria-expanded", "false");
    mobileNav.classList.remove("is-open");
    document.body.classList.remove("menu-open");
  };

  menuButton?.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!open));
    mobileNav?.classList.toggle("is-open", !open);
    document.body.classList.toggle("menu-open", !open);
  });

  $$("a", mobileNav || document).forEach((link) => link.addEventListener("click", closeMenu));

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || menuButton?.getAttribute("aria-expanded") !== "true") return;
    closeMenu();
    menuButton.focus();
  });

  window.addEventListener("scroll", () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 24);
  }, { passive: true });

  const demoTabs = $$("[data-demo-tab]");
  const demoPanels = $$("[data-demo-panel]");
  // Sin JavaScript se ven todos los ejemplos; con JavaScript, uno por vez.
  demoPanels.forEach((panel, index) => { panel.hidden = index > 0; });
  demoTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.demoTab;
      demoTabs.forEach((item) => item.setAttribute("aria-pressed", String(item === tab)));
      demoPanels.forEach((panel) => {
        panel.hidden = panel.dataset.demoPanel !== target;
      });
    });
  });

  // Demostración de EZpost: arma una placa en el navegador. No guarda ni envía datos.
  const maker = $("[data-maker]");
  if (maker) {
    const canvas = $("[data-mk-canvas]", maker);
    const ctx = canvas.getContext("2d");
    const status = $("[data-mk-status]", maker);
    const styles = {
      urgente: { main: "#c8102e", dark: "#111418", accent: "#ffd21f", ink: "#ffffff", tag: "ÚLTIMO MOMENTO" },
      acto: { main: "#0a4a8f", dark: "#082c55", accent: "#8fd0f5", ink: "#ffffff", tag: "ACTO OFICIAL" },
      obra: { main: "#ffc61a", dark: "#111418", accent: "#111418", ink: "#111418", tag: "OBRA EN MARCHA" },
      servicio: { main: "#00756a", dark: "#003f3a", accent: "#8ff0d0", ink: "#ffffff", tag: "SERVICIO" },
      evento: { main: "#5a1fc0", dark: "#2c0b6b", accent: "#ff5c9e", ink: "#ffffff", tag: "AGENDA" }
    };
    let style = "urgente";
    let photo = null;

    const wrap = (text, width) => {
      const lines = [""];
      text.split(/\s+/).filter(Boolean).forEach((word) => {
        let rest = word;
        while (ctx.measureText(rest).width > width && rest.length > 1) {
          let cut = rest.length;
          while (cut > 1 && ctx.measureText(rest.slice(0, cut)).width > width) cut -= 1;
          if (lines[lines.length - 1]) lines.push("");
          lines[lines.length - 1] = rest.slice(0, cut);
          lines.push("");
          rest = rest.slice(cut);
        }
        const last = lines[lines.length - 1];
        const next = last ? `${last} ${rest}` : rest;
        if (ctx.measureText(next).width > width && last) lines.push(rest);
        else lines[lines.length - 1] = next;
      });
      return lines;
    };
    const shape = (color, points) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      points.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.fill();
    };

    const paint = () => {
      const { width: W, height: H } = canvas;
      const c = styles[style];
      // En historias, las redes tapan la parte de arriba y la de abajo.
      const top = H > 1400 ? 230 : 0;
      const bottom = H > 1400 ? H - 220 : H;
      ctx.fillStyle = c.dark;
      ctx.fillRect(0, 0, W, H);

      let size = 128;
      let title;
      do {
        ctx.font = `700 ${size}px "Space Grotesk", sans-serif`;
        title = wrap($("[data-mk-title]", maker).value || "Escribí qué pasa", W - 128);
        size -= 8;
      } while (title.length > 3 && size > 64);
      size += 8;
      ctx.font = "600 40px Inter, sans-serif";
      const detail = wrap($("[data-mk-detail]", maker).value || "Día, hora y lugar", W - 128);
      const detailY = bottom - 120 - detail.length * 52;
      const titleY = detailY - 60 - title.length * size * 0.98;
      const edge = titleY - 60;

      if (photo) {
        const h = edge + 130;
        const scale = Math.max(W / photo.width, h / photo.height);
        const pw = photo.width * scale;
        const ph = photo.height * scale;
        ctx.drawImage(photo, (W - pw) / 2, (h - ph) / 2, pw, ph);
      }
      shape(c.main, [[0, edge + 40], [W, edge - 70], [W, H], [0, H]]);
      shape(c.dark, [[0, detailY - 34], [W, detailY - 64], [W, H], [0, H]]);
      shape(c.accent, [[0, edge + 40], [W, edge - 70], [W, edge - 52], [0, edge + 58]]);

      ctx.font = '700 44px "Space Grotesk", sans-serif';
      const tagW = ctx.measureText(c.tag).width;
      shape(c.main, [[0, top], [tagW + 150, top], [tagW + 100, top + 104], [0, top + 104]]);
      ctx.fillStyle = c.ink;
      ctx.fillText(c.tag, 64, top + 69);

      ctx.font = `700 ${size}px "Space Grotesk", sans-serif`;
      title.forEach((line, i) => ctx.fillText(line, 60, titleY + (i + 0.82) * size * 0.98));
      ctx.fillStyle = "#ffffff";
      ctx.font = "600 40px Inter, sans-serif";
      detail.forEach((line, i) => ctx.fillText(line, 64, detailY + 40 + i * 52));
      let nameSize = 36;
      do { ctx.font = `700 ${nameSize}px "Space Grotesk", sans-serif`; nameSize -= 2; }
      while (ctx.measureText($("[data-mk-name]", maker).value).width > 700 && nameSize > 18);
      ctx.fillStyle = style === "obra" ? c.main : c.accent;
      ctx.fillText($("[data-mk-name]", maker).value, 64, bottom - 42);
      ctx.fillStyle = "#ffffff";
      ctx.font = "500 24px Inter, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("Prueba de EZpost", W - 64, bottom - 42);
      ctx.textAlign = "left";
    };

    const loadPhoto = (source, revoke) => {
      const image = new Image();
      image.onload = () => { photo = image; status.textContent = ""; paint(); if (revoke) URL.revokeObjectURL(source); };
      image.onerror = () => { status.textContent = "No pudimos abrir esa imagen. Probá con una foto JPG o PNG."; if (revoke) URL.revokeObjectURL(source); };
      image.src = source;
    };
    $("[data-mk-photo]", maker).addEventListener("change", (event) => {
      const file = event.target.files[0];
      if (!file) return;
      if (file.size > 20 * 1024 * 1024) { status.textContent = "La foto es muy pesada. Elegí una de menos de 20 MB."; return; }
      loadPhoto(URL.createObjectURL(file), true);
    });
    $$("[data-mk-title], [data-mk-detail], [data-mk-name]", maker).forEach((input) => input.addEventListener("input", paint));
    const choose = (selector, action) => $$(selector, maker).forEach((button, _, all) => button.addEventListener("click", () => {
      all.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      action(button);
      paint();
    }));
    choose("[data-mk-style]", (button) => { style = button.dataset.mkStyle; });
    choose("[data-mk-format]", (button) => { canvas.height = Number(button.dataset.mkFormat); });
    $("[data-mk-download]", maker).addEventListener("click", (event) => { event.currentTarget.href = canvas.toDataURL("image/png"); });
    maker.hidden = false;
    paint();
    loadPhoto("/civiq/assets/ezpost/ruta.jpg", false);
    if (document.fonts) Promise.all([document.fonts.load('700 40px "Space Grotesk"'), document.fonts.load("600 40px Inter")]).then(paint).catch(() => {});
  }

  const filterButtons = $$("[data-project-filter]");
  const projectCards = $$("[data-project-category]");
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.projectFilter;
      filterButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      projectCards.forEach((card) => {
        const categories = card.dataset.projectCategory.split(" ");
        card.hidden = filter !== "todos" && !categories.includes(filter);
      });
    });
  });

  const leadContextKey = "civiq_lead_context";
  const query = new URLSearchParams(window.location.search);
  const campaignContext = {
    source: query.get("utm_source") || "direct",
    medium: query.get("utm_medium") || "none",
    campaign: query.get("utm_campaign") || "none",
    landing: window.location.pathname
  };

  try {
    const previous = JSON.parse(sessionStorage.getItem(leadContextKey) || "null");
    sessionStorage.setItem(leadContextKey, JSON.stringify(previous || campaignContext));
  } catch (_) {
    // La captura de procedencia es opcional y nunca bloquea el formulario.
  }

  const requestedInterest = query.get("interes");
  const interestSelect = $("select[name='interest']");
  if (requestedInterest && interestSelect) {
    const normalized = requestedInterest.toLocaleLowerCase("es");
    const matchingOption = [...interestSelect.options].find((option) => {
      const value = option.value.toLocaleLowerCase("es");
      return value !== "" && value === normalized;
    });
    if (matchingOption) interestSelect.value = matchingOption.value;
  }

  const track = (eventName, parameters = {}) => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: eventName, ...parameters });
    window.dispatchEvent(new CustomEvent("civiq:analytics", { detail: { eventName, parameters } }));
  };

  $$('[data-track]').forEach((element) => {
    element.addEventListener("click", () => track(element.dataset.track, {
      label: element.dataset.trackLabel || element.textContent.trim(),
      path: window.location.pathname
    }));
  });

  $$('[data-lead-form]').forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const data = new FormData(form);
      let context = campaignContext;
      try {
        context = JSON.parse(sessionStorage.getItem(leadContextKey) || "null") || campaignContext;
      } catch (_) {
        context = campaignContext;
      }

      const fields = [
        ["Nombre", data.get("name")],
        ["Localidad", data.get("city")],
        ["Cargo", data.get("role")],
        ["Me interesa", data.get("interest")],
        ["Mensaje", data.get("need")]
      ].filter(([, value]) => value && String(value).trim());

      const message = [
        "Hola, quiero recibir información de civIQ.",
        "",
        ...fields.map(([label, value]) => `${label}: ${String(value).trim()}`),
        "",
        `Origen: ${context.source} / ${context.medium} / ${context.campaign}`,
        `Página: ${window.location.origin}${window.location.pathname}`
      ].join("\n");

      track("generate_lead", {
        interest: data.get("interest") || "General",
        form_id: form.id || "lead-form",
        source: context.source
      });

      const status = $("[data-form-status]", form);
      if (status) status.textContent = "Abriendo WhatsApp con tu consulta preparada…";
      window.open(`https://wa.me/${config.contact.whatsapp}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    });
  });

  document.documentElement.classList.add("reveal-ready");

  const revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.02 })
    : null;

  $$('[data-reveal]').forEach((element) => {
    if (revealObserver) revealObserver.observe(element);
    else element.classList.add("is-visible");
  });
})();
