// Viaje por Chile: un mapa que se colorea a medida que proteges cada zona,
// y un certificado especial de "Embajador" cuando completas las 4.
window.Journey = (() => {
  const $ = (s) => document.querySelector(s);
  const KEY = "gdc-journey";
  // Franja de latitudes (grados sur) que pinta cada zona en el mapa
  const BANDS = { atacama: [17.5, 29], valdiviano: [37, 41.2], chiloe: [41.3, 44.6], patagonia: [45, 56] };
  // Fases: 0 sin visitar, 1 visitada, 2 protegida, 3 protegida con honores
  const PHASES = [
    { name: "Sin explorar", icon: "❔" },
    { name: "Visitada", icon: "👣" },
    { name: "Protegida", icon: "✅" },
    { name: "Protegida con honores", icon: "🌟" }
  ];

  const load = () => JSON.parse(localStorage.getItem(KEY) || "{}");
  const save = (j) => localStorage.setItem(KEY, JSON.stringify(j));
  const phase = (j, k) => (j[k] ? j[k].phase : 0);
  const done = (j = load()) => Object.keys(window.ECOSYSTEMS).filter((k) => phase(j, k) >= 2).length;
  const complete = (j = load()) => done(j) === Object.keys(window.ECOSYSTEMS).length;

  const SX = 1.8; // el mapa se ensancha para que se vea mejor (Chile es muy angosto)
  const LABEL_SHIFT = { valdiviano: -10, chiloe: 14 };
  const y = (l) => 12 + ((l - 17.5) / (56 - 17.5)) * 376;
  const COAST = [[30, 17.5], [27, 23], [26, 28], [25, 33], [23, 38], [21, 41.5], [16, 44], [14, 48], [17, 52], [24, 55.5], [34, 54], [36, 50], [37, 45], [36, 40], [37, 35], [38, 30], [40, 24], [40, 17.5]];

  function fill(k, ph) {
    const t = window.ECOSYSTEMS[k].theme;
    return ph === 0 ? "#d9ded6" : ph === 1 ? "#f3d36b" : t.back;
  }

  // Mapa grande con las 4 zonas; selected = zona elegida en este momento
  function svg(selected) {
    const j = load();
    const pts = COAST.map(([x, l]) => `${x},${y(l).toFixed(1)}`).join(" ");
    const zones = Object.entries(window.ECOSYSTEMS).map(([k, e]) => {
      const ph = phase(j, k);
      const [a, b] = BANDS[k];
      const mid = y(e.lat);
      const ly = mid + (LABEL_SHIFT[k] || 0); // las etiquetas de zonas vecinas no se tapan
      const sel = k === selected;
      return `
        <g class="jz ${sel ? "sel" : ""} ph${ph}" data-eco="${k}">
          <g transform="scale(${SX},1)">
            <rect x="0" y="${y(a)}" width="60" height="${y(b) - y(a)}" fill="${fill(k, ph)}" clip-path="url(#jclip)" class="jband"/>
            ${ph === 3 ? `<rect x="0" y="${y(a)}" width="60" height="${y(b) - y(a)}" fill="url(#jshine)" clip-path="url(#jclip)"/>` : ""}
          </g>
          <polyline points="${42 * SX},${mid} ${66 * SX - 4},${mid} ${70 * SX},${ly}" fill="none" stroke="#7b8f7d" stroke-width=".8" stroke-dasharray="2 2"/>
          <text x="${70 * SX + 2}" y="${ly + 4}" font-size="13" class="jemoji">${e.emoji}</text>
          <text x="${70 * SX + 20}" y="${ly - 1}" font-size="10" font-weight="700" fill="#1d3b2a">${e.name}</text>
          <text x="${70 * SX + 20}" y="${ly + 10}" font-size="8.5" fill="#5b7464">${PHASES[ph].icon} ${PHASES[ph].name}</text>
          ${sel ? `<circle cx="${30 * SX}" cy="${mid}" r="10" fill="${e.theme.back}" opacity=".3"><animate attributeName="r" values="7;14;7" dur="1.8s" repeatCount="indefinite"/></circle>
                   <circle cx="${30 * SX}" cy="${mid}" r="5" fill="#fff" stroke="${e.theme.back}" stroke-width="2"/>` : ""}
        </g>`;
    }).join("");
    return `<svg viewBox="0 0 ${70 * SX + 130} 400" role="img" aria-label="Mapa de Chile con tu progreso">
      <defs>
        <clipPath id="jclip"><polygon points="${pts}"/></clipPath>
        <linearGradient id="jshine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fff6c4" stop-opacity=".0"/><stop offset=".5" stop-color="#fff6c4" stop-opacity=".7"/><stop offset="1" stop-color="#fff6c4" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <polygon points="${pts}" fill="#eef1ea" transform="scale(${SX},1)"/>
      ${zones}
      <polygon points="${pts}" fill="none" stroke="#9db59a" stroke-width="1.2" transform="scale(${SX},1)" vector-effect="non-scaling-stroke"/>
    </svg>`;
  }

  function render(selected) {
    const box = $("#journey");
    if (!box) return;
    const j = load();
    const n = done(j);
    const total = Object.keys(window.ECOSYSTEMS).length;
    box.innerHTML = `
      <div class="journey-map">${svg(selected)}</div>
      <div class="journey-info">
        <h2>Tu viaje por Chile</h2>
        <p class="muted">Protege las 4 zonas, de norte a sur. Cada zona cambia de color según lo que lograste en ella.</p>
        <div class="journey-bar"><i style="width:${(n / total) * 100}%"></i></div>
        <p class="journey-count"><b>${n} de ${total}</b> zonas protegidas</p>
        <ul class="journey-legend">
          ${PHASES.map((p, i) => `<li><span class="sw ph${i}"></span>${p.icon} ${p.name}</li>`).join("")}
        </ul>
        <p class="small muted">${n === total ? "¡Completaste el viaje!" : "👣 Visitada: jugaste, pero la zona no resistió · 🌟 Honores: terminas con Naturaleza 70 o más"}</p>
        ${complete(j) ? `<button type="button" class="btn primary" id="grand-open">🏅 Ver mi certificado de Embajador</button>` : ""}
      </div>`;
    $("#grand-open")?.addEventListener("click", () => openGrand());
  }

  // Se llama al terminar una partida. Devuelve true si se acaba de completar el viaje.
  function record(ecoKey, { won, nature, title, score }) {
    const j = load();
    const before = complete(j);
    const prev = j[ecoKey] || { phase: 0, best: 0 };
    const ph = !won ? 1 : nature >= 70 ? 3 : 2;
    j[ecoKey] = {
      phase: Math.max(prev.phase, ph),
      best: Math.max(prev.best || 0, score),
      title: score >= (prev.best || 0) ? title : prev.title
    };
    save(j);
    return !before && complete(j);
  }

  // Mini mapa con el cambio de esta partida, para la pantalla final
  function renderEnd(ecoKey, oldPhase) {
    const box = $("#end-journey");
    if (!box) return;
    const j = load();
    const ph = phase(j, ecoKey);
    const e = window.ECOSYSTEMS[ecoKey];
    const up = ph > oldPhase;
    box.innerHTML = `
      <div class="journey-map small-map">${svg(ecoKey)}</div>
      <div>
        <p class="eyebrow">Tu viaje por Chile · ${done(j)} de 4</p>
        <p><b>${e.emoji} ${e.name}:</b> ${up ? `ahora está <b>${PHASES[ph].icon} ${PHASES[ph].name}</b>` : `sigue ${PHASES[ph].icon} ${PHASES[ph].name}`}</p>
        <p class="small muted">${nextHint(j)}</p>
      </div>`;
  }
  function nextHint(j) {
    const left = Object.entries(window.ECOSYSTEMS).filter(([k]) => phase(j, k) < 2);
    if (!left.length) return "¡Recorriste todo Chile! Tu certificado de Embajador te espera.";
    const [, e] = left[0];
    return `Próxima parada sugerida: ${e.emoji} ${e.name}. ¿Qué especies vas a conocer allá?`;
  }

  // ---------- Certificado de Embajador ----------
  function drawGrand(player) {
    const cv = $("#grand-cert");
    const g = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    const j = load();
    const grad = g.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#f9d77e");
    grad.addColorStop(0.5, "#7fb7a4");
    grad.addColorStop(1, "#2f6d8a");
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(255,255,255,0.94)";
    rr(g, 46, 46, W - 92, H - 92, 30); g.fill();
    g.strokeStyle = "#c9a23a"; g.lineWidth = 5;
    rr(g, 66, 66, W - 132, H - 132, 22); g.stroke();
    g.setLineDash([4, 8]); g.lineWidth = 2;
    rr(g, 82, 82, W - 164, H - 164, 16); g.stroke();
    g.setLineDash([]);

    g.textAlign = "center";
    g.fillStyle = "#8a6a14";
    g.font = "700 26px system-ui, sans-serif";
    g.fillText("GUARDIANES DE CHILE · CERTIFICADO ESPECIAL", W / 2, 140);
    g.fillStyle = "#1d3b2a";
    g.font = "700 50px Georgia, serif";
    g.fillText("Embajador de la Naturaleza de Chile", W / 2, 205);
    g.font = "26px system-ui, sans-serif";
    g.fillStyle = "#3d5a48";
    g.fillText("Se otorga a", W / 2, 260);
    g.font = "italic 700 68px Georgia, serif";
    g.fillStyle = "#1d3b2a";
    g.fillText(player, W / 2, 340);
    g.font = "25px system-ui, sans-serif";
    g.fillStyle = "#3d5a48";
    g.fillText("por recorrer Chile de norte a sur y proteger sus cuatro grandes ecosistemas.", W / 2, 390);

    // Las 4 zonas con su mejor título
    const keys = Object.keys(window.ECOSYSTEMS);
    const colW = (W - 220) / keys.length;
    keys.forEach((k, i) => {
      const e = window.ECOSYSTEMS[k];
      const x = 110 + colW * i + colW / 2;
      g.font = '56px "Noto Color Emoji", serif';
      g.fillText(e.emoji, x, 475);
      g.font = "700 20px system-ui, sans-serif";
      g.fillStyle = "#1d3b2a";
      g.fillText(e.name, x, 512);
      g.font = "17px system-ui, sans-serif";
      g.fillStyle = "#5b7464";
      g.fillText(`${PHASES[j[k].phase].icon} ${j[k].title || PHASES[j[k].phase].name}`, x, 540);
      g.fillStyle = "#3d5a48";
    });

    const album = JSON.parse(localStorage.getItem("gdc-album") || "{}");
    const photos = Object.values(album).reduce((s, l) => s + l.length, 0);
    const medals = JSON.parse(localStorage.getItem("gdc-medals") || "[]").length;
    g.font = "600 22px system-ui, sans-serif";
    g.fillStyle = "#1d3b2a";
    g.fillText(`📸 ${photos} especies fotografiadas   ·   🏅 ${medals} medallas`, W / 2, 600);

    g.font = "italic 23px Georgia, serif";
    g.fillStyle = "#3d5a48";
    g.fillText("Gracias por jugar y por interesarte en la naturaleza y la cultura de Chile.", W / 2, 645);
    g.fillText("La curiosidad es el primer paso para proteger lo que amamos. ¡Sigue explorando!", W / 2, 677);
    g.font = "18px system-ui, sans-serif";
    g.fillStyle = "#5b7464";
    g.fillText(`${new Date().toLocaleDateString("es-CL")} · Ñuke Mapu: «Madre Tierra» en mapudungun`, W / 2, 712);
  }
  function rr(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  function openGrand(player) {
    player = player || (JSON.parse(localStorage.getItem("gdc-player") || "{}").name) || $("#player-name").value || "Guardián";
    $("#grand-cert").dataset.player = player;
    drawGrand(player);
    $("#grand-dialog").showModal();
    window.Sound?.play("medal");
    window.Sound?.speak(`¡Felicitaciones, ${player}! Recorriste Chile de norte a sur y protegiste sus cuatro ecosistemas. Gracias por interesarte en la naturaleza y la cultura de este país. La curiosidad es el primer paso para proteger lo que amamos.`, "narrator");
  }

  $("#grand-close").addEventListener("click", () => { window.Sound?.stopVoice(); $("#grand-dialog").close(); });
  $("#grand-download").addEventListener("click", () => {
    const a = document.createElement("a");
    a.download = `embajador-de-chile-${($("#grand-cert").dataset.player || "guardian").replace(/\s+/g, "-")}.png`;
    a.href = $("#grand-cert").toDataURL("image/png");
    a.click();
  });
  // Clic en una zona del mapa = elegir ese ecosistema
  document.addEventListener("click", (ev) => {
    const z = ev.target.closest("#journey .jz");
    if (z) document.querySelector(`#eco-grid .eco[data-eco="${z.dataset.eco}"]`)?.click();
  });

  return { render, record, renderEnd, openGrand, phase: (k) => phase(load(), k) };
})();
