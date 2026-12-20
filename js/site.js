/* AdlerDiag — Interactividad (VIN, catálogo, UI) ES / EN / FR / DE */
(function () {
  "use strict";

  // Persist manual language choice (header + mobile drawer) before navigating.
  document.querySelectorAll(".lang-switcher a[hreflang], .mobile-lang a[hreflang]").forEach((a) => {
    a.addEventListener("click", () => {
      const lang = (a.getAttribute("hreflang") || a.getAttribute("lang") || "")
        .slice(0, 2)
        .toLowerCase();
      if (/^(es|en|fr|de)$/.test(lang)) {
        try {
          localStorage.setItem("adler_lang", lang);
        } catch (_) {}
      }
    });
  });

  const PRICE = "149 €";
  const LANG = (document.documentElement.lang || "es").slice(0, 2).toLowerCase();
  const CAT = window.ADLER_CATALOG;
  if (!CAT) {
    console.error("ADLER_CATALOG no cargado");
    return;
  }

  document.querySelectorAll("[data-ad-price]").forEach((el) => {
    el.textContent = PRICE;
  });

  const STR = {
    es: {
      badgeCan: "Compatible CAN",
      badgeTransition: "Transición / Dudoso · K-line próximamente",
      badgeKline: "Solo K-line · Próximamente",
      vinInvalid:
        "<b>VIN no válido:</b> debe tener exactamente 17 caracteres alfanuméricos (sin letras I, O ni Q).",
      vinNoBrand: (w) =>
        `<b>No compatible (${w}):</b> el prefijo del fabricante no corresponde a vehículos del grupo VAG soportados (VW, Audi, SEAT, Skoda).`,
      vinUnknown: (brand, chassis, year) =>
        `<span class="badge b-part">NO RECONOCIDO EN MAPA VIN</span> ` +
        `<b>${brand}</b> · código chasis <code>${chassis}</code>` +
        (year ? ` · año estimado ${year}` : "") +
        `<br><span class="muted">No aparece en nuestra tabla de códigos. Escríbenos con el VIN completo antes de comprar y lo confirmamos.</span>`,
      chassisLine: (chassis, proto, platform) =>
        `<span class="muted">Chasis <code>${chassis}</code> · Protocolo: <b>${proto}</b>` +
        (platform ? ` · Plataforma: ${platform}` : "") +
        `</span>`,
      canOk:
        `<br><span class="muted">Escaneo de centralitas, lectura/borrado de averías, mediciones en vivo, codificación larga/corta, adaptaciones y login (salvo bloqueos SFD).</span>`,
      transitionNote:
        `<br><span class="muted">Zona de transición: puede requerir K-line (soporte en desarrollo). No lo demos por compatible CAN sin confirmar contigo el modelo exacto.</span>`,
      klineNote:
        `<br><span class="muted">Arquitectura exclusivamente K-line (aprox. anterior a ~2004). Soporte K-line próximamente; por ahora marcado como no compatible.</span>`,
      sfdNote:
        `<div class="sfd-note"><b>Aviso SFD / SFD2:</b> en vehículos MQB Evo ~2020+ (p. ej. Golf 8, A3 8Y, Octavia NX) AdlerDiag permite <b>escaneo, lectura/borrado de DTCs y datos en vivo / operaciones menores</b>, pero <b>no</b> codificación ni adaptaciones bloqueadas por SFD/SFD2. AdlerDiag no bypasea SFD/SFD2.</div>`,
      catalogCount: (shown, total, brands, can, transition, kline) =>
        `Mostrando ${shown} de ${total} gamas · ` +
        `VW ${brands.Volkswagen || 0} · Audi ${brands.Audi || 0} · ` +
        `SEAT ${brands.SEAT || 0} · Skoda ${brands.Skoda || 0} · ` +
        `${can || 0} CAN · ${transition || 0} transición · ${kline || 0} K-line`,
      catalogEmpty: "Ningún modelo coincide con los filtros.",
      captureBadge: "Captura real",
      catalogBadge: "Catálogo",
      sheetBadge: "Ficha completa",
      sheetShort: "Ficha",
      sfdBadge: "SFD aviso",
      chassisMeta: (code, years, platform) =>
        `Chasis <code>${code}</code> · ${years}` + (platform ? ` · ${platform}` : "")
    },
    en: {
      badgeCan: "CAN compatible",
      badgeTransition: "Transition / Uncertain · K-line coming soon",
      badgeKline: "K-line only · Coming soon",
      vinInvalid:
        "<b>Invalid VIN:</b> must be exactly 17 alphanumeric characters (no letters I, O or Q).",
      vinNoBrand: (w) =>
        `<b>Not compatible (${w}):</b> manufacturer prefix does not match supported VAG-group vehicles (VW, Audi, SEAT, Skoda).`,
      vinUnknown: (brand, chassis, year) =>
        `<span class="badge b-part">NOT ON VIN MAP</span> ` +
        `<b>${brand}</b> · chassis code <code>${chassis}</code>` +
        (year ? ` · estimated year ${year}` : "") +
        `<br><span class="muted">It is not in our code table. Send us the full VIN before you buy and we will confirm.</span>`,
      chassisLine: (chassis, proto, platform) =>
        `<span class="muted">Chassis <code>${chassis}</code> · Protocol: <b>${proto}</b>` +
        (platform ? ` · Platform: ${platform}` : "") +
        `</span>`,
      canOk:
        `<br><span class="muted">ECU scan, read/clear faults, live data, long/short coding, adaptations and login (except SFD locks).</span>`,
      transitionNote:
        `<br><span class="muted">Transition zone: may need K-line (support in progress). Do not treat as CAN-compatible until we confirm the exact model with you.</span>`,
      klineNote:
        `<br><span class="muted">K-line-only architecture (roughly pre-~2004). K-line support coming soon; currently marked as not compatible.</span>`,
      sfdNote:
        `<div class="sfd-note"><b>SFD / SFD2 notice:</b> on MQB Evo ~2020+ vehicles (e.g. Golf 8, A3 8Y, Octavia NX) AdlerDiag supports <b>scan, read/clear DTCs and live data / minor operations</b>, but <b>not</b> coding or adaptations locked by SFD/SFD2. AdlerDiag does not bypass SFD/SFD2.</div>`,
      catalogCount: (shown, total, brands, can, transition, kline) =>
        `Showing ${shown} of ${total} ranges · ` +
        `VW ${brands.Volkswagen || 0} · Audi ${brands.Audi || 0} · ` +
        `SEAT ${brands.SEAT || 0} · Skoda ${brands.Skoda || 0} · ` +
        `${can || 0} CAN · ${transition || 0} transition · ${kline || 0} K-line`,
      catalogEmpty: "No models match the filters.",
      captureBadge: "Real capture",
      catalogBadge: "Catalogue",
      sheetBadge: "Full sheet",
      sheetShort: "Sheet",
      sfdBadge: "SFD notice",
      chassisMeta: (code, years, platform) =>
        `Chassis <code>${code}</code> · ${years}` + (platform ? ` · ${platform}` : "")
    },
    fr: {
      badgeCan: "Compatible CAN",
      badgeTransition: "Transition / Incertain · K-line bientôt",
      badgeKline: "K-line uniquement · Bientôt",
      vinInvalid:
        "<b>VIN invalide :</b> il doit contenir exactement 17 caractères alphanumériques (sans les lettres I, O ni Q).",
      vinNoBrand: (w) =>
        `<b>Non compatible (${w}) :</b> ce préfixe constructeur ne correspond pas aux véhicules du groupe VAG pris en charge (VW, Audi, SEAT, Skoda).`,
      vinUnknown: (brand, chassis, year) =>
        `<span class="badge b-part">ABSENT DE LA CARTE VIN</span> ` +
        `<b>${brand}</b> · code châssis <code>${chassis}</code>` +
        (year ? ` · année estimée ${year}` : "") +
        `<br><span class="muted">Il n’apparaît pas dans notre table de codes. Envoyez-nous le VIN complet avant d’acheter, nous confirmerons.</span>`,
      chassisLine: (chassis, proto, platform) =>
        `<span class="muted">Châssis <code>${chassis}</code> · Protocole : <b>${proto}</b>` +
        (platform ? ` · Plateforme : ${platform}` : "") +
        `</span>`,
      canOk:
        `<br><span class="muted">Scan des calculateurs, lecture/effacement des défauts, mesures en direct, codage long/court, adaptations et login (sauf verrous SFD).</span>`,
      transitionNote:
        `<br><span class="muted">Zone de transition : peut nécessiter le K-line (support en cours). Ne pas considérer comme compatible CAN sans confirmation du modèle exact.</span>`,
      klineNote:
        `<br><span class="muted">Architecture exclusivement K-line (environ avant ~2004). Support K-line bientôt ; pour l’instant marqué comme non compatible.</span>`,
      sfdNote:
        `<div class="sfd-note"><b>Avis SFD / SFD2 :</b> sur les véhicules MQB Evo ~2020+ (p. ex. Golf 8, A3 8Y, Octavia NX) AdlerDiag permet le <b>scan, la lecture/effacement des DTC et les données en direct / opérations mineures</b>, mais <b>pas</b> le codage ni les adaptations verrouillées par SFD/SFD2. AdlerDiag ne contourne pas SFD/SFD2.</div>`,
      catalogCount: (shown, total, brands, can, transition, kline) =>
        `Affichage de ${shown} sur ${total} gammes · ` +
        `VW ${brands.Volkswagen || 0} · Audi ${brands.Audi || 0} · ` +
        `SEAT ${brands.SEAT || 0} · Skoda ${brands.Skoda || 0} · ` +
        `${can || 0} CAN · ${transition || 0} transition · ${kline || 0} K-line`,
      catalogEmpty: "Aucun modèle ne correspond aux filtres.",
      captureBadge: "Capture réelle",
      catalogBadge: "Catalogue",
      sheetBadge: "Fiche complète",
      sheetShort: "Fiche",
      sfdBadge: "Avis SFD",
      chassisMeta: (code, years, platform) =>
        `Châssis <code>${code}</code> · ${years}` + (platform ? ` · ${platform}` : "")
    },
    de: {
      badgeCan: "CAN-kompatibel",
      badgeTransition: "Übergang / Unsicher · K-Line demnächst",
      badgeKline: "Nur K-Line · Demnächst",
      vinInvalid:
        "<b>Ungültige FIN (VIN):</b> muss genau 17 alphanumerische Zeichen haben (ohne I, O oder Q).",
      vinNoBrand: (w) =>
        `<b>Nicht kompatibel (${w}):</b> Herstellerpräfix gehört nicht zu unterstützten VAG-Fahrzeugen (VW, Audi, SEAT, Skoda).`,
      vinUnknown: (brand, chassis, year) =>
        `<span class="badge b-part">NICHT IN VIN-KARTE</span> ` +
        `<b>${brand}</b> · Fahrgestellcode <code>${chassis}</code>` +
        (year ? ` · geschätztes Jahr ${year}` : "") +
        `<br><span class="muted">Nicht in unserer Codetabelle. Senden Sie uns die vollständige FIN vor dem Kauf — wir bestätigen.</span>`,
      chassisLine: (chassis, proto, platform) =>
        `<span class="muted">Fahrgestell <code>${chassis}</code> · Protokoll: <b>${proto}</b>` +
        (platform ? ` · Plattform: ${platform}` : "") +
        `</span>`,
      canOk:
        `<br><span class="muted">Steuergeräte-Scan, Fehler lesen/löschen, Live-Daten, Lang-/Kurzcodierung, Anpassungen und Login (außer SFD-Sperren).</span>`,
      transitionNote:
        `<br><span class="muted">Übergangsbereich: kann K-Line erfordern (Support in Arbeit). Nicht als CAN-kompatibel behandeln, bevor wir das genaue Modell bestätigen.</span>`,
      klineNote:
        `<br><span class="muted">Ausschließlich K-Line-Architektur (etwa vor ~2004). K-Line-Support demnächst; derzeit als nicht kompatibel markiert.</span>`,
      sfdNote:
        `<div class="sfd-note"><b>Hinweis SFD / SFD2:</b> Bei MQB-Evo-~2020+-Fahrzeugen (z. B. Golf 8, A3 8Y, Octavia NX) ermöglicht AdlerDiag <b>Scan, DTC lesen/löschen und Live-Daten / kleinere Operationen</b>, aber <b>keine</b> durch SFD/SFD2 gesperrte Codierung oder Anpassungen. AdlerDiag umgeht SFD/SFD2 nicht.</div>`,
      catalogCount: (shown, total, brands, can, transition, kline) =>
        `${shown} von ${total} Baureihen · ` +
        `VW ${brands.Volkswagen || 0} · Audi ${brands.Audi || 0} · ` +
        `SEAT ${brands.SEAT || 0} · Skoda ${brands.Skoda || 0} · ` +
        `${can || 0} CAN · ${transition || 0} Übergang · ${kline || 0} K-Line`,
      catalogEmpty: "Kein Modell entspricht den Filtern.",
      captureBadge: "Echte Aufnahme",
      catalogBadge: "Katalog",
      sheetBadge: "Vollständige Karte",
      sheetShort: "Karte",
      sfdBadge: "SFD-Hinweis",
      chassisMeta: (code, years, platform) =>
        `Fahrgestell <code>${code}</code> · ${years}` + (platform ? ` · ${platform}` : "")
    }
  };
  const T = STR[LANG] || STR.es;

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
    if (status === "can") return `<span class="badge b-full">${T.badgeCan}</span>`;
    if (status === "transition") return `<span class="badge b-part">${T.badgeTransition}</span>`;
    return `<span class="badge b-no">${T.badgeKline}</span>`;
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
      return fail(T.vinInvalid);
    }

    const wmi = vin.slice(0, 3);
    const brand = WMI[wmi];
    if (!brand) {
      return fail(T.vinNoBrand(wmi));
    }

    const chassis = vin.slice(6, 8); // positions 7–8 (1-indexed)
    const yearChar = vin.charAt(9);
    const year = YEAR_MAP[yearChar] || null;
    const entry = findChassis(chassis, year, brand);

    if (!entry) {
      box.className = "vin-result warn";
      box.innerHTML = T.vinUnknown(brand, chassis, year);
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
      `<br>` +
      T.chassisLine(chassis, entry.proto, entry.platform);

    if (entry.status === "can") {
      html += T.canOk;
    } else if (entry.status === "transition") {
      html += T.transitionNote;
    } else {
      html += T.klineNote;
    }

    if (sfdWarn && entry.status === "can") {
      html += T.sfdNote;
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
          ? `<span class="badge b-full">${T.captureBadge}</span>`
          : `<span class="badge b-part">${T.catalogBadge}</span>`;
        return (
          `<article class="featured-card">` +
          `<h3>${m.brand} ${m.model}</h3>` +
          `<p class="meta">${m.platform || m.code} · ${m.years}<br>${m.proto}</p>` +
          `<div class="tags">${tag}<span class="badge b-full">${T.sheetBadge}</span></div>` +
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
      countEl.textContent = T.catalogCount(
        list.length,
        CAT.stats.total,
        brandStats,
        CAT.stats.status.can,
        CAT.stats.status.transition,
        CAT.stats.status.kline
      );
    }

    if (!list.length) {
      grid.innerHTML = `<p class="muted">${T.catalogEmpty}</p>`;
      return;
    }

    grid.innerHTML = list
      .map((m) => {
        const extra = m.sfd
          ? ` <span class="badge b-part">${T.sfdBadge}</span>`
          : "";
        const sheet = m.featured
          ? ` <span class="badge b-full">${T.sheetShort}</span>`
          : "";
        return (
          `<article class="model-card">` +
          `<h3>${m.brand} ${m.model}</h3>` +
          `<p class="model-meta">${T.chassisMeta(m.code, m.years, m.platform)}</p>` +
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
})();
