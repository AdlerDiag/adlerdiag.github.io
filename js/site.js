/* AdlerDiag — Interactividad (VIN, catálogo, UI) */
(function () {
  "use strict";

  const PRICE = "149 €";
  const CAT = window.ADLER_CATALOG;
  if (!CAT) {
    console.error("ADLER_CATALOG no cargado");
    return;
  }

  document.querySelectorAll("[data-ad-price]").forEach((el) => {
    el.textContent = PRICE;
  });

  /* ---------- Lightbox ---------- */
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCap");
  const lbClose = document.getElementById("lbClose");

  function openLightbox(src, cap) {
    if (!lb || !lbImg) return;
    lbImg.src = src;
    lbImg.alt = cap || "";
    if (lbCap) lbCap.textContent = cap || "";
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lb) return;
    lb.classList.remove("open");
    document.body.style.overflow = "";
  }

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lb) {
    lb.addEventListener("click", (e) => {
      if (e.target === lb) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  /* ---------- Hero product gallery ---------- */
  const heroImg = document.getElementById("heroMainImg");
  const heroCap = document.getElementById("heroCaption");
  const heroWrap = document.getElementById("heroMainWrap");

  document.querySelectorAll("#productThumbs .p-thumb").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#productThumbs .p-thumb").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (heroImg) heroImg.src = btn.dataset.src;
      if (heroCap) heroCap.textContent = btn.dataset.cap || "";
    });
  });

  function bindZoom(el, getSrc, getCap) {
    if (!el) return;
    const open = () => openLightbox(getSrc(), getCap());
    el.addEventListener("click", open);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  }

  bindZoom(
    heroWrap,
    () => (heroImg ? heroImg.src : ""),
    () => (heroCap ? heroCap.textContent : "")
  );

  document.querySelectorAll("[data-zoom]").forEach((el) => {
    bindZoom(
      el,
      () => el.dataset.zoom,
      () => el.dataset.zcap || ""
    );
  });

  /* ---------- Mobile drawer ---------- */
  const burger = document.getElementById("btnBurger");
  const drawer = document.getElementById("mobileDrawer");
  if (burger && drawer) {
    burger.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    drawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        drawer.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Year letter (pos. 10) ---------- */
  const YEAR_MAP = {
    A: 2010, B: 2011, C: 2012, D: 2013, E: 2014, F: 2015, G: 2016, H: 2017,
    J: 2018, K: 2019, L: 2020, M: 2021, N: 2022, P: 2023, R: 2024, S: 2025,
    T: 2026, V: 2027, W: 1998, X: 1999, Y: 2000,
    "1": 2001, "2": 2002, "3": 2003, "4": 2004, "5": 2005,
    "6": 2006, "7": 2007, "8": 2008, "9": 2009
  };

  const WMI = {
    WVW: "Volkswagen",
    WV1: "Volkswagen",
    WV2: "Volkswagen",
    WVG: "Volkswagen",
    WAU: "Audi",
    WUA: "Audi",
    TRU: "Audi",
    VSS: "SEAT",
    TMB: "Skoda",
    TMP: "Skoda"
  };

  function statusBadge(status) {
    if (status === "can") return '<span class="badge b-full">Compatible CAN</span>';
    if (status === "transition") return '<span class="badge b-part">Transición / Dudoso · K-line próximamente</span>';
    return '<span class="badge b-no">Solo K-line · Próximamente</span>';
  }

  function statusClass(status) {
    if (status === "can") return "ok";
    if (status === "transition") return "warn";
    return "err";
  }

  function findChassis(code, year, brand) {
    const amb = CAT.ambiguous && CAT.ambiguous[code];
    if (amb && year) {
      const hit = amb.find((a) => year >= a.yFrom && year <= a.yTo);
      if (hit) {
        return {
          code,
          model: hit.model,
          status: hit.status,
          proto: hit.proto,
          platform: hit.platform,
          sfd: !!hit.sfd,
          yFrom: hit.yFrom,
          yTo: hit.yTo,
          brands: brand ? [brand] : null
        };
      }
    }

    const list = CAT.vinChassis.filter((c) => c.code === code);
    if (!list.length) return null;

    let candidates = list;
    if (brand) {
      const byBrand = list.filter(
        (c) => !c.brands || c.brands.includes(brand)
      );
      if (byBrand.length) candidates = byBrand;
    }

    if (year) {
      const byYear = candidates.filter((c) => year >= c.yFrom && year <= c.yTo);
      if (byYear.length) return byYear[0];
    }
    return candidates[0];
  }

  function checkVin() {
    const inp = document.getElementById("vinInput");
    const box = document.getElementById("vinResult");
    if (!inp || !box) return;

    const vin = inp.value.trim().toUpperCase().replace(/[\s-]/g, "");
    box.style.display = "block";

    const fail = (html) => {
      box.className = "vin-result err";
      box.innerHTML = html;
    };

    if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) {
      return fail(
        "<b>VIN no válido:</b> debe tener exactamente 17 caracteres alfanuméricos (sin letras I, O ni Q)."
      );
    }

    const wmi = vin.slice(0, 3);
    const brand = WMI[wmi];
    if (!brand) {
      return fail(
        `<b>No compatible (${wmi}):</b> el prefijo del fabricante no corresponde a vehículos del grupo VAG soportados (VW, Audi, SEAT, Skoda).`
      );
    }

    const chassis = vin.slice(6, 8); // positions 7–8 (1-indexed)
    const yearChar = vin.charAt(9);
    const year = YEAR_MAP[yearChar] || null;
    const entry = findChassis(chassis, year, brand);

    if (!entry) {
      box.className = "vin-result warn";
      box.innerHTML =
        `<span class="badge b-part">NO RECONOCIDO EN MAPA VIN</span> ` +
        `<b>${brand}</b> · código chasis <code>${chassis}</code>` +
        (year ? ` · año estimado ${year}` : "") +
        `<br><span class="muted">No aparece en nuestra tabla de códigos. Escríbenos con el VIN completo antes de comprar y lo confirmamos.</span>`;
      return;
    }

    const sfdWarn =
      entry.sfd ||
      (entry.platform && /MQB Evo/i.test(entry.platform)) ||
      (year && year >= 2020 && /MQB/i.test(entry.platform || "") && /Evo|8Y|Golf 8|Octavia IV|León KL|Formentor|8Y/i.test(entry.model + entry.platform));

    let html =
      statusBadge(entry.status) +
      ` <b>${brand} — ${entry.model}</b>` +
      (year ? ` <span class="muted">(~${year})</span>` : "") +
      `<br><span class="muted">Chasis <code>${chassis}</code> · Protocolo: <b>${entry.proto}</b>` +
      (entry.platform ? ` · Plataforma: ${entry.platform}` : "") +
      `</span>`;

    if (entry.status === "can") {
      html +=
        `<br><span class="muted">Escaneo de centralitas, lectura/borrado de averías, mediciones en vivo, codificación larga/corta, adaptaciones y login (salvo bloqueos SFD).</span>`;
    } else if (entry.status === "transition") {
      html +=
        `<br><span class="muted">Zona de transición: puede requerir K-line (soporte en desarrollo). No lo demos por compatible CAN sin confirmar contigo el modelo exacto.</span>`;
    } else {
      html +=
        `<br><span class="muted">Arquitectura exclusivamente K-line (aprox. anterior a ~2004). Soporte K-line próximamente; por ahora marcado como no compatible.</span>`;
    }

    if (sfdWarn && entry.status === "can") {
      html +=
        `<div class="sfd-note"><b>Aviso SFD / SFD2:</b> en vehículos MQB Evo ~2020+ (p. ej. Golf 8, A3 8Y, Octavia NX) AdlerDiag permite <b>escaneo, lectura/borrado de DTCs y datos en vivo / operaciones menores</b>, pero <b>no</b> codificación ni adaptaciones bloqueadas por SFD/SFD2. AdlerDiag no bypasea SFD/SFD2.</div>`;
    }

    box.className = "vin-result " + statusClass(entry.status);
    box.innerHTML = html;
  }

  const btnVin = document.getElementById("btnCheckVin");
  const vinInput = document.getElementById("vinInput");
  if (btnVin) btnVin.addEventListener("click", checkVin);
  if (vinInput) {
    vinInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        checkVin();
      }
    });
  }
  document.querySelectorAll(".vin-sample").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!vinInput) return;
      vinInput.value = btn.getAttribute("data-vin") || "";
      checkVin();
    });
  });

  /* ---------- Featured sheets ---------- */
  const featRoot = document.getElementById("featuredGrid");
  if (featRoot) {
    const featured = CAT.models.filter((m) => m.featured);
    featRoot.innerHTML = featured
      .map((m) => {
        const tag = m.capture
          ? '<span class="badge b-full">Captura real</span>'
          : '<span class="badge b-part">Catálogo</span>';
        return (
          `<article class="featured-card">` +
          `<h3>${m.brand} ${m.model}</h3>` +
          `<p class="meta">${m.platform || m.code} · ${m.years}<br>${m.proto}</p>` +
          `<div class="tags">${tag}<span class="badge b-full">Ficha completa</span></div>` +
          `</article>`
        );
      })
      .join("");
  }

  /* ---------- Catalog filters ---------- */
  const grid = document.getElementById("catalogGrid");
  const countEl = document.getElementById("catalogCount");
  const searchEl = document.getElementById("catalogSearch");
  let brandFilter = "all";
  let statusFilter = "all";

  function brandKey(b) {
    if (b === "Volkswagen") return "vw";
    if (b === "Audi") return "audi";
    if (b === "SEAT") return "seat";
    if (b === "Skoda") return "skoda";
    return b.toLowerCase();
  }

  function matchesStatus(m) {
    if (statusFilter === "all") return true;
    if (statusFilter === "sheet") return !!m.sheet || !!m.featured;
    if (statusFilter === "can") return m.status === "can";
    if (statusFilter === "transition") return m.status === "transition" || m.status === "kline";
    return true;
  }

  function renderCatalog() {
    if (!grid) return;
    const q = (searchEl && searchEl.value ? searchEl.value : "").trim().toLowerCase();
    const list = CAT.models.filter((m) => {
      if (brandFilter !== "all" && brandKey(m.brand) !== brandFilter) return false;
      if (!matchesStatus(m)) return false;
      if (!q) return true;
      const hay = `${m.brand} ${m.model} ${m.code} ${m.years} ${m.platform} ${m.proto}`.toLowerCase();
      return hay.includes(q);
    });

    const brandStats = CAT.stats.brands;
    if (countEl) {
      countEl.textContent =
        `Mostrando ${list.length} de ${CAT.stats.total} gamas · ` +
        `VW ${brandStats.Volkswagen || 0} · Audi ${brandStats.Audi || 0} · ` +
        `SEAT ${brandStats.SEAT || 0} · Skoda ${brandStats.Skoda || 0} · ` +
        `${CAT.stats.status.can || 0} CAN · ${CAT.stats.status.transition || 0} transición · ${CAT.stats.status.kline || 0} K-line`;
    }

    if (!list.length) {
      grid.innerHTML = '<p class="muted">Ningún modelo coincide con los filtros.</p>';
      return;
    }

    grid.innerHTML = list
      .map((m) => {
        const extra = m.sfd
          ? ' <span class="badge b-part">SFD aviso</span>'
          : "";
        const sheet = m.featured
          ? ' <span class="badge b-full">Ficha</span>'
          : "";
        return (
          `<article class="model-card">` +
          `<h3>${m.brand} ${m.model}</h3>` +
          `<p class="model-meta">Chasis <code>${m.code}</code> · ${m.years}` +
          (m.platform ? ` · ${m.platform}` : "") +
          `</p>` +
          `<div class="row">${statusBadge(m.status)}${sheet}${extra}` +
          `<span class="muted" style="font-size:12px">${m.proto}</span></div>` +
          `</article>`
        );
      })
      .join("");
  }

  document.querySelectorAll("[data-brand-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      brandFilter = btn.getAttribute("data-brand-filter") || "all";
      document.querySelectorAll("[data-brand-filter]").forEach((b) =>
        b.classList.toggle("is-active", b === btn)
      );
      renderCatalog();
    });
  });

  document.querySelectorAll("[data-status-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      statusFilter = btn.getAttribute("data-status-filter") || "all";
      document.querySelectorAll("[data-status-filter]").forEach((b) =>
        b.classList.toggle("is-active", b === btn)
      );
      renderCatalog();
    });
  });

  if (searchEl) {
    searchEl.addEventListener("input", renderCatalog);
  }
  renderCatalog();

  /* ---------- Page guide rail / progress (compact) ---------- */
  (function initGuide() {
    const items = [
      { id: "problemas", num: "01", label: "Problemas" },
      { id: "vin", num: "02", label: "Tu coche" },
      { id: "capacidades", num: "03", label: "Funciones" },
      { id: "uso", num: "04", label: "Uso" },
      { id: "hardware", num: "05", label: "Hardware" },
      { id: "comparativa", num: "06", label: "Comparativa" },
      { id: "precio", num: "07", label: `Precio · ${PRICE}`, price: true },
      { id: "faq", num: "08", label: "FAQ" }
    ]
      .map((s) => ({ ...s, el: document.getElementById(s.id) }))
      .filter((s) => s.el);
    if (items.length < 3) return;

    const prog = document.createElement("div");
    prog.className = "scroll-progress-bar";
    prog.setAttribute("aria-hidden", "true");
    document.body.appendChild(prog);

    const rail = document.createElement("nav");
    rail.className = "page-guide-rail";
    rail.setAttribute("aria-label", "Secciones");
    rail.innerHTML = items
      .map(
        (s) =>
          `<a class="guide-rail-item${s.price ? " is-price" : ""}" href="#${s.id}" data-gid="${s.id}">` +
          `<span class="guide-rail-num">${s.num}</span><span>${s.label}</span></a>`
      )
      .join("");
    document.body.appendChild(rail);

    const header = document.querySelector("header");
    let bar = null;
    if (header) {
      bar = document.createElement("nav");
      bar.className = "page-guide-bar";
      bar.setAttribute("aria-label", "Secciones");
      bar.innerHTML =
        `<div class="page-guide-bar-inner">${items
          .map(
            (s) =>
              `<a class="guide-bar-pill${s.price ? " is-price" : ""}" href="#${s.id}" data-gid="${s.id}">` +
              `<b>${s.num}</b><span>${s.label}</span></a>`
          )
          .join("")}</div>`;
      header.insertAdjacentElement("afterend", bar);
    }

    const railLinks = Array.from(rail.querySelectorAll("a"));
    const barLinks = bar ? Array.from(bar.querySelectorAll("a")) : [];
    let currentId = "";

    function setActive(id) {
      if (!id || id === currentId) return;
      currentId = id;
      const activeIdx = items.findIndex((s) => s.id === id);
      railLinks.forEach((a, i) => {
        a.classList.toggle("is-active", i === activeIdx);
        a.classList.toggle("is-passed", i < activeIdx);
      });
      barLinks.forEach((a, i) => {
        a.classList.toggle("is-active", i === activeIdx);
      });
    }

    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        prog.style.width = `${Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)).toFixed(1)}%`;
        const probe = window.scrollY + Math.min(220, window.innerHeight * 0.32);
        let active = items[0].id;
        for (const s of items) {
          const top = s.el.getBoundingClientRect().top + window.scrollY;
          if (top <= probe) active = s.id;
        }
        if (window.scrollY + window.innerHeight >= doc.scrollHeight - 40) {
          active = items[items.length - 1].id;
        }
        setActive(active);
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();
  })();
})();
